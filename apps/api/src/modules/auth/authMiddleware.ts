import type { AuthenticatedUserDTO, UserRole } from '@cdsima/shared';
import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../../middleware/errorHandler.js';
import type { AuthRepository } from './authRepository.js';
import { extractSessionIdFromRequest, type SessionStore } from './session.js';

export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUserDTO;
  sessionId?: string;
}

function normalizeOrigin(value: string): string | null {
  try {
    return new URL(value).origin;
  } catch {
    return null;
  }
}

export function createCsrfOriginGuard(allowedOrigin: string) {
  const normalizedAllowed = normalizeOrigin(allowedOrigin) ?? allowedOrigin.replace(/\/+$/, '');
  return (req: Request, _res: Response, next: NextFunction): void => {
    const method = req.method.toUpperCase();
    if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
      next();
      return;
    }
    const origin = req.headers.origin;
    if (origin) {
      const normalizedOrigin = normalizeOrigin(origin);
      if (normalizedOrigin !== normalizedAllowed) {
        next(new AppError(403, 'CSRF_ORIGIN_MISMATCH', 'Request origin is not permitted.'));
        return;
      }
      next();
      return;
    }
    const referer = req.headers.referer;
    if (referer) {
      const refererOrigin = normalizeOrigin(referer);
      if (refererOrigin !== normalizedAllowed) {
        next(new AppError(403, 'CSRF_ORIGIN_MISMATCH', 'Request referer is not permitted.'));
        return;
      }
    }
    next();
  };
}

export function createRequireAuth(
  authRepo: AuthRepository,
  sessionStore: SessionStore,
  sessionSecret: string,
) {
  return async (
    req: AuthenticatedRequest,
    _res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const sessionId = extractSessionIdFromRequest(req, sessionSecret);
      if (!sessionId) {
        next(new AppError(401, 'UNAUTHENTICATED', 'Authentication required.'));
        return;
      }

      const session = await sessionStore.get(sessionId);
      if (!session) {
        next(new AppError(401, 'SESSION_EXPIRED', 'Session is invalid or expired.'));
        return;
      }

      const user = await authRepo.findById(session.userId);
      if (!user || !user.isActive) {
        await sessionStore.destroy(sessionId);
        next(new AppError(401, 'UNAUTHENTICATED', 'Account is unavailable.'));
        return;
      }

      req.sessionId = sessionId;
      req.user = {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        targetAcademy: user.targetAcademy,
        isActive: user.isActive,
        createdAt: user.createdAt,
      };
      next();
    } catch (err) {
      next(err);
    }
  };
}

export function requireRole(...allowedRoles: UserRole[]) {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError(401, 'UNAUTHENTICATED', 'Authentication required.'));
      return;
    }
    if (!allowedRoles.includes(req.user.role)) {
      next(new AppError(403, 'FORBIDDEN', 'You do not have permission for this resource.'));
      return;
    }
    next();
  };
}
