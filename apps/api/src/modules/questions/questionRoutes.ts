import { questionFilterSchema, submitQuestionAttemptSchema } from '@cdsima/shared';
import { Router } from 'express';
import { AppError } from '../../middleware/errorHandler.js';
import type { AuthRepository } from '../auth/authRepository.js';
import { createRequireAuth, type AuthenticatedRequest } from '../auth/authMiddleware.js';
import { extractSessionIdFromRequest, type SessionStore } from '../auth/session.js';
import type { QuestionRepository } from './questionRepository.js';

export interface QuestionsRouterDeps {
  questionRepo: QuestionRepository;
  authRepo?: AuthRepository;
  sessionStore?: SessionStore;
  sessionSecret?: string;
}

function formatIssues(issues: Array<{ path: (string | number)[]; message: string }>) {
  return issues.map((issue) => ({
    field: issue.path.join('.'),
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
