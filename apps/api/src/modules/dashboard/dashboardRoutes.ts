import { Router } from 'express';
import { AppError } from '../../middleware/errorHandler.js';
import type { AuthRepository } from '../auth/authRepository.js';
import { createRequireAuth, type AuthenticatedRequest } from '../auth/authMiddleware.js';
import type { SessionStore } from '../auth/session.js';
import type { DashboardRepository } from './dashboardRepository.js';

export interface DashboardRouterDeps {
  authRepo: AuthRepository;
  sessionStore: SessionStore;
  sessionSecret: string;
  dashboardRepo: DashboardRepository;
}

export function createDashboardRouter(deps: DashboardRouterDeps): Router {
  const router = Router();
  const requireAuth = createRequireAuth(deps.authRepo, deps.sessionStore, deps.sessionSecret);

  // Strictly scoped to req.user.id — never accepts query/param userId.
  router.get('/summary', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const summary = await deps.dashboardRepo.getDashboardSummary(req.user!.id);
      if (!summary) {
        next(new AppError(404, 'PROFILE_NOT_FOUND', 'Dashboard data not found for account.'));
        return;
      }
      res.status(200).json({ summary });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
