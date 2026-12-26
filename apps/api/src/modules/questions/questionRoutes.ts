import {
  adminBulkImportQuestionsSchema,
  adminCreateQuestionSchema,
  adminUpdateQuestionSchema,
  QUESTION_SOURCE_TYPES,
  QUESTION_SUBJECT_SLUGS,
  questionFilterSchema,
  submitQuestionAttemptSchema,
  type QuestionSourceType,
  type QuestionSubjectSlug,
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
import type { QuestionRepository } from './questionRepository.js';

export interface QuestionsRouterDeps {
  questionRepo: QuestionRepository;
  authRepo?: AuthRepository;
  sessionStore?: SessionStore;
  sessionSecret?: string;
}

function formatIssues(issues: Array<{ path: readonly PropertyKey[]; message: string }>) {
  return issues.map((issue) => ({
    field: issue.path.map(String).join('.'),
    message: issue.message,
  }));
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

export function createQuestionsRouter(deps: QuestionsRouterDeps): Router {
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

  // Public filtered question list with strict Zod validation & pagination limits
  router.get('/', async (req: AuthenticatedRequest, res, next) => {
    try {
      const parsed = questionFilterSchema.safeParse(req.query);
      if (!parsed.success) {
        next(
          new AppError(
            400,
            'VALIDATION_ERROR',
            'Invalid question filter parameters.',
            formatIssues(parsed.error.issues),
          ),
        );
        return;
      }
      const viewerId = await tryResolveViewerId(req);
      const data = await deps.questionRepo.listQuestions(parsed.data, viewerId);
      res.status(200).json(data);
    } catch (err) {
      next(err);
    }
  });

  // Authenticated personal endpoints (registered BEFORE /:id to avoid route shadowing)
  if (requireAuth) {
    router.get(
      '/admin/coverage',
      requireAuth,
      requireRole('editor', 'admin'),
      async (_req, res, next) => {
        try {
          if (!deps.questionRepo.getQuestionCoverage) {
            next(new AppError(501, 'NOT_IMPLEMENTED', 'Question coverage is not available.'));
            return;
          }
          const coverage = await deps.questionRepo.getQuestionCoverage();
          res.status(200).json({ coverage });
        } catch (err) {
          next(err);
        }
      },
    );

    router.get(
      '/admin/list',
      requireAuth,
      requireRole('editor', 'admin'),
      async (req, res, next) => {
        try {
          if (!deps.questionRepo.listAdminQuestions) {
            next(new AppError(501, 'NOT_IMPLEMENTED', 'Admin question listing is not available.'));
            return;
          }
          const rawSubject = typeof req.query.subject === 'string' ? req.query.subject : undefined;
          const rawSource = typeof req.query.sourceType === 'string' ? req.query.sourceType : undefined;
          const rawPublished = typeof req.query.isPublished === 'string' ? req.query.isPublished : undefined;
          const rawQ = typeof req.query.q === 'string' ? req.query.q : undefined;
          const page = Math.max(1, Math.trunc(Number(req.query.page ?? 1)) || 1);
          const limit = Math.min(50, Math.max(1, Math.trunc(Number(req.query.limit ?? 20)) || 20));

          const subject = rawSubject && (QUESTION_SUBJECT_SLUGS as readonly string[]).includes(rawSubject)
            ? (rawSubject as QuestionSubjectSlug)
            : undefined;
          const sourceType = rawSource && (QUESTION_SOURCE_TYPES as readonly string[]).includes(rawSource)
            ? (rawSource as QuestionSourceType)
            : undefined;
          const isPublished =
            rawPublished === 'true' ? true : rawPublished === 'false' ? false : undefined;

          const data = await deps.questionRepo.listAdminQuestions({
            subject,
            sourceType,
            isPublished,
            q: rawQ,
            page,
            limit,
          });
          res.status(200).json(data);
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
          if (!deps.questionRepo.createAdminQuestion) {
            next(new AppError(501, 'NOT_IMPLEMENTED', 'Admin question creation is not available.'));
            return;
          }
          const parsed = adminCreateQuestionSchema.safeParse(req.body);
          if (!parsed.success) {
            next(
              new AppError(
                400,
                'VALIDATION_ERROR',
                'Invalid question payload.',
                formatIssues(parsed.error.issues),
              ),
            );
            return;
          }
          const result = await deps.questionRepo.createAdminQuestion(parsed.data);
          if ('conflict' in result) {
            next(
              new AppError(
                409,
                'DUPLICATE_QUESTION',
                'A question with the same subject and wording already exists.',
              ),
            );
            return;
          }
          res.status(201).json(result);
        } catch (err) {
          next(err);
        }
      },
    );

    router.post(
      '/admin/bulk',
      requireAuth,
      requireRole('editor', 'admin'),
      async (req, res, next) => {
        try {
          if (!deps.questionRepo.bulkImportQuestions) {
            next(new AppError(501, 'NOT_IMPLEMENTED', 'Bulk question import is not available.'));
            return;
          }
          const parsed = adminBulkImportQuestionsSchema.safeParse(req.body);
          if (!parsed.success) {
            next(
              new AppError(
                400,
                'VALIDATION_ERROR',
                'Invalid bulk import payload.',
                formatIssues(parsed.error.issues),
              ),
            );
            return;
          }
          const summary = await deps.questionRepo.bulkImportQuestions(parsed.data.items);
          res.status(200).json({ summary });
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
          if (!deps.questionRepo.updateAdminQuestion) {
            next(new AppError(501, 'NOT_IMPLEMENTED', 'Admin question update is not available.'));
            return;
          }
          const questionId = extractSingleParam(req.params.id, 'id');
          const parsed = adminUpdateQuestionSchema.safeParse(req.body);
          if (!parsed.success) {
            next(
              new AppError(
                400,
                'VALIDATION_ERROR',
                'Invalid question update payload.',
                formatIssues(parsed.error.issues),
              ),
            );
            return;
          }
          const result = await deps.questionRepo.updateAdminQuestion(questionId, parsed.data);
          if ('conflict' in result) {
            if (result.conflict === 'NOT_FOUND') {
              next(new AppError(404, 'QUESTION_NOT_FOUND', 'Question not found.'));
              return;
            }
            if (result.conflict === 'UNVERIFIED_OFFICIAL_PYQ') {
              next(
                new AppError(
                  400,
                  'UNVERIFIED_OFFICIAL_PYQ',
                  'Official UPSC PYQs cannot be published without verification status, exam year, session, and official source reference.',
                ),
              );
              return;
            }
            next(
              new AppError(
                409,
                'DUPLICATE_QUESTION',
                'A question with the same subject and wording already exists.',
              ),
            );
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
          if (!deps.questionRepo.deleteAdminQuestion) {
            next(new AppError(501, 'NOT_IMPLEMENTED', 'Admin question deletion is not available.'));
            return;
          }
          const questionId = extractSingleParam(req.params.id, 'id');
          const deleted = await deps.questionRepo.deleteAdminQuestion(questionId);
          if (typeof deleted === 'object' && deleted.conflict === 'REFERENCED_BY_TEST') {
            next(
              new AppError(
                409,
                'QUESTION_REFERENCED_BY_TEST',
                'Cannot delete a question that is assigned to a mock test. Remove it from the mock test first.',
              ),
            );
            return;
          }
          if (!deleted) {
            next(new AppError(404, 'QUESTION_NOT_FOUND', 'Question not found.'));
            return;
          }
          res.status(200).json({ deleted: true, id: questionId });
        } catch (err) {
          next(err);
        }
      },
    );

    router.get('/me/bookmarks', requireAuth, async (req: AuthenticatedRequest, res, next) => {
      try {
        const items = await deps.questionRepo.listBookmarkedQuestions(req.user!.id);
        res.status(200).json({ items });
      } catch (err) {
        next(err);
      }
    });

    router.get('/me/attempts', requireAuth, async (req: AuthenticatedRequest, res, next) => {
      try {
        const rawLimit = Number(req.query.limit ?? 20);
        if (!Number.isFinite(rawLimit) || rawLimit < 1 || rawLimit > 50) {
          next(
            new AppError(400, 'VALIDATION_ERROR', 'Limit must be an integer between 1 and 50.'),
          );
          return;
        }
        const items = await deps.questionRepo.listUserAttempts(req.user!.id, Math.trunc(rawLimit));
        res.status(200).json({ items });
      } catch (err) {
        next(err);
      }
    });

    router.post('/:id/bookmark', requireAuth, async (req: AuthenticatedRequest, res, next) => {
      try {
        const questionId = extractSingleParam(req.params.id, 'id');
        const ok = await deps.questionRepo.setBookmark(req.user!.id, questionId, true);
        if (!ok) {
          next(new AppError(404, 'QUESTION_NOT_FOUND', 'Question not found.'));
          return;
        }
        res.status(200).json({ questionId, bookmarked: true });
      } catch (err) {
        next(err);
      }
    });

    router.delete('/:id/bookmark', requireAuth, async (req: AuthenticatedRequest, res, next) => {
      try {
        const questionId = extractSingleParam(req.params.id, 'id');
        const ok = await deps.questionRepo.setBookmark(req.user!.id, questionId, false);
        if (!ok) {
          next(new AppError(404, 'QUESTION_NOT_FOUND', 'Question not found.'));
          return;
        }
        res.status(200).json({ questionId, bookmarked: false });
      } catch (err) {
        next(err);
      }
    });
  } else {
    const authUnavailable = (_req: AuthenticatedRequest, _res: unknown, next: (e: unknown) => void) => {
      next(new AppError(401, 'UNAUTHENTICATED', 'Authentication required.'));
    };
    router.get('/me/bookmarks', authUnavailable);
    router.get('/me/attempts', authUnavailable);
    router.post('/:id/bookmark', authUnavailable);
    router.delete('/:id/bookmark', authUnavailable);
  }

  // Question detail (hides correct answer until evaluated)
  router.get('/:id', async (req: AuthenticatedRequest, res, next) => {
    try {
      const questionId = extractSingleParam(req.params.id, 'id');
      const viewerId = await tryResolveViewerId(req);
      const question = await deps.questionRepo.getQuestionDetail(questionId, viewerId);
      if (!question) {
        next(new AppError(404, 'QUESTION_NOT_FOUND', 'Question not found.'));
        return;
      }
      res.status(200).json({ question });
    } catch (err) {
      next(err);
    }
  });

  // Evaluate submitted option and persist attempt when authenticated
  router.post('/:id/evaluate', async (req: AuthenticatedRequest, res, next) => {
    try {
      const questionId = extractSingleParam(req.params.id, 'id');
      const parsed = submitQuestionAttemptSchema.safeParse(req.body);
      if (!parsed.success) {
        next(
          new AppError(
            400,
            'VALIDATION_ERROR',
            'Invalid answer submission.',
            formatIssues(parsed.error.issues),
          ),
        );
        return;
      }
      const viewerId = await tryResolveViewerId(req);
      const review = await deps.questionRepo.evaluateAndRecordAttempt({
        questionId,
        selectedOption: parsed.data.selectedOption,
        timeSpentSeconds: parsed.data.timeSpentSeconds,
        userId: viewerId,
      });
      if (!review) {
        next(new AppError(404, 'QUESTION_NOT_FOUND', 'Question not found.'));
        return;
      }
      res.status(200).json({ review });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
