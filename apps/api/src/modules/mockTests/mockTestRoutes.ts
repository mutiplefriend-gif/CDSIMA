import {
  adminCreateMockTestSchema,
  adminUpdateMockTestSchema,
  mockTestFilterSchema,
  saveAttemptAnswerSchema,
  submitAttemptSchema,
} from '@cdsima/shared';
import { Router } from 'express';
import { AppError } from '../../middleware/errorHandler.js';
import type { AuthRepository } from '../auth/authRepository.js';
import {
  createRequireAuth,
  requireRole,
  type AuthenticatedRequest,
} from '../auth/authMiddleware.js';
import { extractSessionIdFromRequest, type SessionStore } from '../auth/session.js';
import type { MockTestRepository } from './mockTestRepository.js';

export interface MockTestsRouterDeps {
  mockTestRepo: MockTestRepository;
  authRepo?: AuthRepository;
  sessionStore?: SessionStore;
  sessionSecret?: string;
}

function extractSingleParam(raw: string | string[] | undefined, name: string): string {
  if (typeof raw !== 'string') {
    throw new AppError(400, 'VALIDATION_ERROR', `Invalid route parameter "${name}".`);
  }
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    throw new AppError(400, 'VALIDATION_ERROR', `Route parameter "${name}" must not be empty.`);
  }
  return trimmed;
}

function formatIssues(issues: Array<{ path: readonly PropertyKey[]; message: string }>) {
  return issues.map((issue) => ({
    field: issue.path.map(String).join('.'),
    message: issue.message,
  }));
}

export function createMockTestsRouter(deps: MockTestsRouterDeps): Router {
  const router = Router();
  const hasAuth = Boolean(deps.authRepo && deps.sessionStore && deps.sessionSecret);
  const requireAuth = hasAuth
    ? createRequireAuth(deps.authRepo!, deps.sessionStore!, deps.sessionSecret!)
    : null;

  async function tryResolveViewerId(req: AuthenticatedRequest): Promise<string | undefined> {
    if (!hasAuth) return undefined;
    try {
      const sid = extractSessionIdFromRequest(req, deps.sessionSecret!);
      if (!sid) return undefined;
      const session = await deps.sessionStore!.get(sid);
      if (!session) return undefined;
      const user = await deps.authRepo!.findById(session.userId);
      if (!user || !user.isActive) return undefined;
      return user.id;
    } catch {
      return undefined;
    }
  }

  // Public catalogue
  router.get('/', async (req: AuthenticatedRequest, res, next) => {
    try {
      const parsed = mockTestFilterSchema.safeParse(req.query);
      if (!parsed.success) {
        next(
          new AppError(
            400,
            'VALIDATION_ERROR',
            'Invalid mock test filter parameters.',
            formatIssues(parsed.error.issues),
          ),
        );
        return;
      }
      const viewerId = await tryResolveViewerId(req);
      const data = await deps.mockTestRepo.listTests(parsed.data, viewerId);
      res.status(200).json(data);
    } catch (err) {
      next(err);
    }
  });

  // Personal attempt routes MUST be registered before /:id
  if (requireAuth) {
    router.get(
      '/admin/list',
      requireAuth,
      requireRole('editor', 'admin'),
      async (_req, res, next) => {
        try {
          if (!deps.mockTestRepo.listAdminTests) {
            next(new AppError(501, 'NOT_IMPLEMENTED', 'Admin mock test listing unavailable.'));
            return;
          }
          const items = await deps.mockTestRepo.listAdminTests();
          res.status(200).json({ items });
        } catch (err) {
          next(err);
        }
      },
    );

    router.post(
      '/admin',
      requireAuth,
      requireRole('editor', 'admin'),
      async (req, res, next) => {
        try {
          if (!deps.mockTestRepo.createAdminTest) {
            next(new AppError(501, 'NOT_IMPLEMENTED', 'Admin mock test creation unavailable.'));
            return;
          }
          const parsed = adminCreateMockTestSchema.safeParse(req.body);
          if (!parsed.success) {
            next(
              new AppError(
                400,
                'VALIDATION_ERROR',
                'Invalid mock test payload.',
                formatIssues(parsed.error.issues),
              ),
            );
            return;
          }
          const result = await deps.mockTestRepo.createAdminTest(parsed.data);
          if ('conflict' in result) {
            if (result.conflict === 'UNPUBLISHED_QUESTIONS') {
              next(
                new AppError(
                  400,
                  'UNPUBLISHED_QUESTIONS',
                  'Cannot publish a mock test containing unpublished draft questions.',
                ),
              );
              return;
            }
            next(new AppError(400, 'INVALID_QUESTIONS', 'One or more questionIds do not exist.'));
            return;
          }
          res.status(201).json(result);
        } catch (err) {
          next(err);
        }
      },
    );

    router.patch(
      '/admin/:id',
      requireAuth,
      requireRole('editor', 'admin'),
      async (req, res, next) => {
        try {
          if (!deps.mockTestRepo.updateAdminTest) {
            next(new AppError(501, 'NOT_IMPLEMENTED', 'Admin mock test update unavailable.'));
            return;
          }
          const id = extractSingleParam(req.params.id, 'id');
          const parsed = adminUpdateMockTestSchema.safeParse(req.body);
          if (!parsed.success) {
            next(
              new AppError(
                400,
                'VALIDATION_ERROR',
                'Invalid mock test update payload.',
                formatIssues(parsed.error.issues),
              ),
            );
            return;
          }
          const result = await deps.mockTestRepo.updateAdminTest(id, parsed.data);
          if ('conflict' in result) {
            if (result.conflict === 'NOT_FOUND') {
              next(new AppError(404, 'TEST_NOT_FOUND', 'Mock test not found.'));
              return;
            }
            if (result.conflict === 'EMPTY_PUBLISH') {
              next(new AppError(400, 'EMPTY_PUBLISH', 'Cannot publish an empty mock test.'));
              return;
            }
            if (result.conflict === 'MISSING_SOURCE') {
              next(
                new AppError(
                  400,
                  'MISSING_SOURCE',
                  'Official-provenance mock tests require a verified sourceReference.',
                ),
              );
              return;
            }
            if (result.conflict === 'UNPUBLISHED_QUESTIONS') {
              next(
                new AppError(
                  400,
                  'UNPUBLISHED_QUESTIONS',
                  'Cannot publish a mock test containing unpublished draft questions.',
                ),
              );
              return;
            }
            next(new AppError(400, 'INVALID_QUESTIONS', 'One or more questionIds do not exist.'));
            return;
          }
          res.status(200).json(result);
        } catch (err) {
          next(err);
        }
      },
    );

    router.delete(
      '/admin/:id',
      requireAuth,
      requireRole('admin'),
      async (req, res, next) => {
        try {
          if (!deps.mockTestRepo.deleteAdminTest) {
            next(new AppError(501, 'NOT_IMPLEMENTED', 'Admin mock test deletion unavailable.'));
            return;
          }
          const id = extractSingleParam(req.params.id, 'id');
          const deleted = await deps.mockTestRepo.deleteAdminTest(id);
          if (!deleted) {
            next(new AppError(404, 'TEST_NOT_FOUND', 'Mock test not found.'));
            return;
          }
          res.status(200).json({ deleted: true, id });
        } catch (err) {
          next(err);
        }
      },
    );

    router.get('/attempts/me', requireAuth, async (req: AuthenticatedRequest, res, next) => {
      try {
        const rawLimit = Number(req.query.limit ?? 20);
        if (!Number.isFinite(rawLimit) || rawLimit < 1 || rawLimit > 50) {
          next(
            new AppError(400, 'VALIDATION_ERROR', 'Limit must be an integer between 1 and 50.'),
          );
          return;
        }
        const items = await deps.mockTestRepo.listAttemptHistory(req.user!.id, Math.trunc(rawLimit));
        res.status(200).json({ items });
      } catch (err) {
        next(err);
      }
    });

    router.get('/attempts/:attemptId', requireAuth, async (req: AuthenticatedRequest, res, next) => {
      try {
        const attemptId = extractSingleParam(req.params.attemptId, 'attemptId');
        const attempt = await deps.mockTestRepo.getActiveAttempt(req.user!.id, attemptId);
        if (!attempt) {
          next(new AppError(404, 'ATTEMPT_NOT_FOUND', 'Mock test attempt not found.'));
          return;
        }
        // Server-authoritative deadline enforcement: auto-submit if past expiresAt
        if (attempt.status === 'in_progress' && attempt.remainingSeconds === 0) {
          await deps.mockTestRepo.submitAttempt(req.user!.id, attemptId, 'timeout');
          const updated = await deps.mockTestRepo.getActiveAttempt(req.user!.id, attemptId);
          res.status(200).json({ attempt: updated, autoSubmitted: true });
          return;
        }
        res.status(200).json({ attempt, autoSubmitted: false });
      } catch (err) {
        next(err);
      }
    });

    router.put(
      '/attempts/:attemptId/answers',
      requireAuth,
      async (req: AuthenticatedRequest, res, next) => {
        try {
          const attemptId = extractSingleParam(req.params.attemptId, 'attemptId');
          const parsed = saveAttemptAnswerSchema.safeParse(req.body);
          if (!parsed.success) {
            next(
              new AppError(
                400,
                'VALIDATION_ERROR',
                'Invalid answer payload.',
                formatIssues(parsed.error.issues),
              ),
            );
            return;
          }
          const outcome = await deps.mockTestRepo.saveAnswer(req.user!.id, attemptId, parsed.data);
          if ('conflict' in outcome) {
            if (outcome.conflict === 'NOT_FOUND') {
              next(new AppError(404, 'ATTEMPT_NOT_FOUND', 'Mock test attempt not found.'));
              return;
            }
            if (outcome.conflict === 'INVALID_QUESTION') {
              next(new AppError(400, 'INVALID_QUESTION', 'Question does not belong to this test.'));
              return;
            }
            next(
              new AppError(
                409,
                outcome.conflict === 'EXPIRED' ? 'ATTEMPT_EXPIRED' : 'ATTEMPT_ALREADY_SUBMITTED',
                'This attempt can no longer be modified.',
              ),
            );
            return;
          }
          res.status(200).json(outcome);
        } catch (err) {
          next(err);
        }
      },
    );

    router.post(
      '/attempts/:attemptId/submit',
      requireAuth,
      async (req: AuthenticatedRequest, res, next) => {
        try {
          const attemptId = extractSingleParam(req.params.attemptId, 'attemptId');
          const parsed = submitAttemptSchema.safeParse(req.body ?? {});
          if (!parsed.success) {
            next(
              new AppError(
                400,
                'VALIDATION_ERROR',
                'Invalid submission payload.',
                formatIssues(parsed.error.issues),
              ),
            );
            return;
          }
          const submitted = await deps.mockTestRepo.submitAttempt(
            req.user!.id,
            attemptId,
            parsed.data.reason,
          );
          if (!submitted) {
            next(new AppError(404, 'ATTEMPT_NOT_FOUND', 'Mock test attempt not found.'));
            return;
          }
          res.status(200).json(submitted);
        } catch (err) {
          next(err);
        }
      },
    );

    router.get(
      '/attempts/:attemptId/result',
      requireAuth,
      async (req: AuthenticatedRequest, res, next) => {
        try {
          const attemptId = extractSingleParam(req.params.attemptId, 'attemptId');
          const result = await deps.mockTestRepo.getAttemptResult(req.user!.id, attemptId);
          if (!result) {
            next(new AppError(404, 'RESULT_NOT_FOUND', 'Result not found for this attempt.'));
            return;
          }
          res.status(200).json({ result });
        } catch (err) {
          next(err);
        }
      },
    );

    router.get(
      '/attempts/:attemptId/review',
      requireAuth,
      async (req: AuthenticatedRequest, res, next) => {
        try {
          const attemptId = extractSingleParam(req.params.attemptId, 'attemptId');
          const items = await deps.mockTestRepo.getAttemptReview(req.user!.id, attemptId);
          if (!items) {
            next(
              new AppError(
                403,
                'REVIEW_NOT_AVAILABLE',
                'Answer review is only available after the attempt is submitted.',
              ),
            );
            return;
          }
          res.status(200).json({ items });
        } catch (err) {
          next(err);
        }
      },
    );

    router.post('/:id/attempts', requireAuth, async (req: AuthenticatedRequest, res, next) => {
      try {
        const testId = extractSingleParam(req.params.id, 'id');
        const attempt = await deps.mockTestRepo.startOrResumeAttempt(req.user!.id, testId);
        if (!attempt) {
          next(new AppError(404, 'TEST_NOT_FOUND', 'Mock test not found.'));
          return;
        }
        res.status(201).json({ attempt });
      } catch (err) {
        next(err);
      }
    });
  } else {
    const authRequired = (_req: AuthenticatedRequest, _res: unknown, next: (e: unknown) => void) => {
      next(new AppError(401, 'UNAUTHENTICATED', 'Authentication required.'));
    };
    router.get('/attempts/me', authRequired);
    router.get('/attempts/:attemptId', authRequired);
    router.put('/attempts/:attemptId/answers', authRequired);
    router.post('/attempts/:attemptId/submit', authRequired);
    router.get('/attempts/:attemptId/result', authRequired);
    router.get('/attempts/:attemptId/review', authRequired);
    router.post('/:id/attempts', authRequired);
  }

  // Public test details & instructions
  router.get('/:id', async (req: AuthenticatedRequest, res, next) => {
    try {
      const testId = extractSingleParam(req.params.id, 'id');
      const viewerId = await tryResolveViewerId(req);
      const test = await deps.mockTestRepo.getTestDetail(testId, viewerId);
      if (!test) {
        next(new AppError(404, 'TEST_NOT_FOUND', 'Mock test not found.'));
        return;
      }
      res.status(200).json({ test });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
