import { changePasswordSchema, loginSchema, registerSchema } from '@cdsima/shared';
import { Router, type Response } from 'express';
import rateLimit from 'express-rate-limit';
import { AppError, isDuplicateKeyDatabaseError, mapDatabaseError } from '../../middleware/errorHandler.js';
import type { AuthRepository } from './authRepository.js';
import { createRequireAuth, type AuthenticatedRequest } from './authMiddleware.js';
import { hashPassword, verifyPassword } from './password.js';
import {
  clearSessionCookie,
  extractSessionIdFromRequest,
  generateSessionId,
  SESSION_TTL_MS,
  setSessionCookie,
  signSessionId,
  type SessionStore,
} from './session.js';

const DUMMY_PASSWORD_HASH = `scrypt:${'0'.repeat(32)}:${'0'.repeat(128)}`;

export interface AuthRouterDeps {
  authRepo: AuthRepository;
  sessionStore: SessionStore;
  sessionSecret: string;
  isProduction: boolean;
  dbAvailable?: () => Promise<boolean>;
}

function formatZodIssues(issues: Array<{ path: readonly PropertyKey[]; message: string }>) {
  return issues.map((issue) => ({
    field: issue.path.map(String).join('.'),
    message: issue.message,
  }));
}

function handleDbError(err: unknown): AppError | null {
  if (isDuplicateKeyDatabaseError(err)) {
    return new AppError(409, 'EMAIL_EXISTS', 'An account with this email already exists.');
  }
  return mapDatabaseError(err);
}

export function createAuthRouter(deps: AuthRouterDeps): Router {
  const router = Router();
  const requireAuth = createRequireAuth(deps.authRepo, deps.sessionStore, deps.sessionSecret);

  const authRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: {
        code: 'RATE_LIMITED',
        message: 'Too many authentication attempts. Please try again later.',
      },
    },
  });

  async function issueSession(
    req: AuthenticatedRequest,
    res: Response,
    userId: string,
  ): Promise<void> {
    const previousSessionId = extractSessionIdFromRequest(req, deps.sessionSecret);
    if (previousSessionId) {
      await deps.sessionStore.destroy(previousSessionId);
    }
    const sessionId = generateSessionId();
    const now = new Date();
    const expiresAt = new Date(now.getTime() + SESSION_TTL_MS);
    await deps.sessionStore.create(sessionId, {
      userId,
      createdAt: now.toISOString(),
      expiresAt: expiresAt.toISOString(),
    });
    const signed = signSessionId(sessionId, deps.sessionSecret);
    setSessionCookie(res, signed, deps.isProduction);
  }

  router.post('/register', authRateLimiter, async (req, res, next) => {
    try {
      const parsed = registerSchema.safeParse(req.body);
      if (!parsed.success) {
        next(
          new AppError(
            400,
            'VALIDATION_ERROR',
            'Please correct the highlighted registration fields.',
            formatZodIssues(parsed.error.issues),
          ),
        );
        return;
      }

      const existing = await deps.authRepo.findByEmail(parsed.data.email);
      if (existing) {
        next(new AppError(409, 'EMAIL_EXISTS', 'An account with this email already exists.'));
        return;
      }

      const passwordHash = await hashPassword(parsed.data.password);
      // Role is ALWAYS forced to 'aspirant' on public registration — never from client input
      const user = await deps.authRepo.createUser({
        email: parsed.data.email,
        passwordHash,
        fullName: parsed.data.fullName,
        targetAcademy: parsed.data.targetAcademy,
        role: 'aspirant',
      });

      await issueSession(req, res, user.id);
      res.status(201).json({ user });
    } catch (err) {
      next(handleDbError(err) ?? err);
    }
  });

  router.post('/login', authRateLimiter, async (req, res, next) => {
    try {
      const parsed = loginSchema.safeParse(req.body);
      if (!parsed.success) {
        next(
          new AppError(
            400,
            'VALIDATION_ERROR',
            'Enter a valid email address and password.',
            formatZodIssues(parsed.error.issues),
          ),
        );
        return;
      }

      const user = await deps.authRepo.findByEmail(parsed.data.email);
      if (!user || !user.isActive) {
        await verifyPassword(parsed.data.password, DUMMY_PASSWORD_HASH);
        next(new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.'));
        return;
      }

      const valid = await verifyPassword(parsed.data.password, user.passwordHash);
      if (!valid) {
        next(new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.'));
        return;
      }

      await deps.authRepo.updateLastLogin(user.id);
      await issueSession(req, res, user.id);
      res.status(200).json({
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          role: user.role,
          targetAcademy: user.targetAcademy,
          isActive: user.isActive,
          createdAt: user.createdAt,
        },
      });
    } catch (err) {
      next(handleDbError(err) ?? err);
    }
  });

  router.post('/logout', async (req: AuthenticatedRequest, res, next) => {
    try {
      const requireFn = createRequireAuth(deps.authRepo, deps.sessionStore, deps.sessionSecret);
      await new Promise<void>((resolve) => {
        void requireFn(req, res, () => resolve());
      });
      if (req.sessionId) {
        await deps.sessionStore.destroy(req.sessionId);
      }
      clearSessionCookie(res, deps.isProduction);
      res.status(200).json({ status: 'logged_out' });
    } catch (err) {
      next(err);
    }
  });

  router.get('/me', requireAuth, (req: AuthenticatedRequest, res) => {
    res.status(200).json({ user: req.user });
  });

  router.post('/change-password', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const parsed = changePasswordSchema.safeParse(req.body);
      if (!parsed.success) {
        next(
          new AppError(
            400,
            'VALIDATION_ERROR',
            'Please check your password fields.',
            formatZodIssues(parsed.error.issues),
          ),
        );
        return;
      }

      const stored = await deps.authRepo.findById(req.user!.id);
      if (!stored) {
        next(new AppError(401, 'UNAUTHENTICATED', 'Account not found.'));
        return;
      }

      const valid = await verifyPassword(parsed.data.currentPassword, stored.passwordHash);
      if (!valid) {
        next(new AppError(400, 'INVALID_CURRENT_PASSWORD', 'Current password is incorrect.'));
        return;
      }

      const nextHash = await hashPassword(parsed.data.newPassword);
      await deps.authRepo.updatePasswordAndRevokeSessions(stored.id, nextHash);
      clearSessionCookie(res, deps.isProduction);
      res.status(200).json({ status: 'password_updated' });
    } catch (err) {
      next(handleDbError(err) ?? err);
    }
  });

  return router;
}
