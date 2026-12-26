import { updateDocumentChecklistSchema, updateProfileSchema } from '@cdsima/shared';
import { Router } from 'express';
import { AppError } from '../../middleware/errorHandler.js';
import type { AuthRepository } from '../auth/authRepository.js';
import { createRequireAuth, type AuthenticatedRequest } from '../auth/authMiddleware.js';
import type { SessionStore } from '../auth/session.js';
import type { UserProfileRepository } from './userProfileRepository.js';

export interface UsersRouterDeps {
  authRepo: AuthRepository;
  sessionStore: SessionStore;
  sessionSecret: string;
  profileRepo: UserProfileRepository;
}

export function createUsersRouter(deps: UsersRouterDeps): Router {
  const router = Router();
  const requireAuth = createRequireAuth(deps.authRepo, deps.sessionStore, deps.sessionSecret);

  // Strictly scoped to req.user.id — never accepts a target userId parameter.
  router.get('/profile', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const profile = await deps.profileRepo.getProfileByUserId(req.user!.id);
      if (!profile) {
        next(new AppError(404, 'PROFILE_NOT_FOUND', 'Profile not found.'));
        return;
      }
      res.status(200).json({ profile });
    } catch (err) {
      next(err);
    }
  });

  router.patch('/profile', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const parsed = updateProfileSchema.safeParse(req.body);
      if (!parsed.success) {
        next(
          new AppError(
            400,
            'VALIDATION_ERROR',
            'Please check the profile fields and try again.',
            parsed.error.issues.map((issue) => ({
              field: issue.path.join('.'),
              message: issue.message,
            })),
          ),
        );
        return;
      }

      if (Object.keys(parsed.data).length === 0) {
        next(
          new AppError(
            400,
            'VALIDATION_ERROR',
            'Provide at least one profile field to update.',
          ),
        );
        return;
      }

      const updated = await deps.profileRepo.updateProfileByUserId(
        req.user!.id,
        parsed.data,
      );
      if (!updated) {
        next(new AppError(404, 'PROFILE_NOT_FOUND', 'Profile not found.'));
        return;
      }
      res.status(200).json({ profile: updated });
    } catch (err) {
      next(err);
    }
  });

  router.put('/profile/document-checklist', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const parsed = updateDocumentChecklistSchema.safeParse(req.body);
      if (!parsed.success) {
        next(
          new AppError(
            400,
            'VALIDATION_ERROR',
            'Invalid document checklist payload.',
            parsed.error.issues.map((issue) => ({
              field: issue.path.join('.'),
              message: issue.message,
            })),
          ),
        );
        return;
      }

      const documentChecklist = await deps.profileRepo.updateDocumentChecklist(
        req.user!.id,
        parsed.data,
      );
      if (!documentChecklist) {
        next(new AppError(404, 'PROFILE_NOT_FOUND', 'Profile not found.'));
        return;
      }
      res.status(200).json({ documentChecklist });
    } catch (err) {
      next(err);
    }
  });

  // Explicitly deny accessing arbitrary user profiles by ID
  router.all('/:userId/profile', requireAuth, (_req, _res, next) => {
    next(
      new AppError(
        403,
        'FORBIDDEN',
        'You can only access or modify your own profile.',
      ),
    );
  });

  return router;
}
