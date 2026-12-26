import {
  createPpdtAttemptSchema,
  FIFTEEN_OLQS,
  oirFilterSchema,
  saveOirAnswerSchema,
  startOirAttemptSchema,
  submitOirAttemptSchema,
  updatePpdtAttemptSchema,
  updateSsbProgressSchema,
} from '@cdsima/shared';
import { Router } from 'express';
import { AppError } from '../../middleware/errorHandler.js';
import type { AuthRepository } from '../auth/authRepository.js';
import { createRequireAuth, type AuthenticatedRequest } from '../auth/authMiddleware.js';
import type { SessionStore } from '../auth/session.js';
import { createPsychologyRouter } from './psychologyRoutes.js';
import type { SsbPsychologyRepository } from './psychologyRepository.js';
import { createGtoRouter } from './gtoRoutes.js';
import type { SsbGtoRepository } from './gtoRepository.js';
import { createInterviewRouter } from './interviewRoutes.js';
import type { SsbInterviewRepository } from './interviewRepository.js';
import { SSB_OVERVIEW_STAGES, SSB_RESOURCES } from './ssbData.js';
import type { SsbRepository } from './ssbRepository.js';

export interface SsbRouterDeps {
  ssbRepo: SsbRepository;
  psychRepo?: SsbPsychologyRepository;
  gtoRepo?: SsbGtoRepository;
  interviewRepo?: SsbInterviewRepository;
  authRepo?: AuthRepository;
  sessionStore?: SessionStore;
  sessionSecret?: string;
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function extractUuidParam(raw: string | string[] | undefined, name: string): string {
  if (typeof raw !== 'string') {
    throw new AppError(400, 'VALIDATION_ERROR', `Invalid route parameter "${name}".`);
  }
  const trimmed = raw.trim();
  if (!UUID_REGEX.test(trimmed)) {
    throw new AppError(400, 'VALIDATION_ERROR', `Route parameter "${name}" must be a valid UUID.`);
  }
  return trimmed;
}

function formatIssues(issues: Array<{ path: readonly PropertyKey[]; message: string }>) {
  return issues.map((issue) => ({ field: issue.path.map(String).join('.'), message: issue.message }));
}

export function createSsbRouter(deps: SsbRouterDeps): Router {
  const router = Router();
  const hasAuth = Boolean(deps.authRepo && deps.sessionStore && deps.sessionSecret);
  const requireAuth = hasAuth
    ? createRequireAuth(deps.authRepo!, deps.sessionStore!, deps.sessionSecret!)
    : (_req: AuthenticatedRequest, _res: unknown, next: (e: unknown) => void) => {
        next(new AppError(401, 'UNAUTHENTICATED', 'Authentication required.'));
      };

  // --- Public SSB Overview, OLQs & Resources ---
  router.get('/overview', async (_req, res, next) => {
    try {
      const [topics, exercises] = await Promise.all([
        deps.ssbRepo.listOirTopics(),
        deps.ssbRepo.listPpdtExercises(),
      ]);
      res.status(200).json({
        title: 'SSB Preparation Foundation',
        disclaimer:
          'Educational preparation guidance only. No online score or self-assessment predicts actual SSB selection.',
        stages: SSB_OVERVIEW_STAGES,
        olqCount: FIFTEEN_OLQS.length,
        oirTopicCount: topics.length,
        ppdtExerciseCount: exercises.length,
      });
    } catch (err) {
      next(err);
    }
  });

  router.get('/olqs', (req, res) => {
    const factor = typeof req.query.factor === 'string' ? req.query.factor.trim() : '';
    const items = factor
      ? FIFTEEN_OLQS.filter((o) => o.factor.toLowerCase() === factor.toLowerCase())
      : FIFTEEN_OLQS;
    res.status(200).json({ items, total: items.length });
  });

  router.get('/resources', (_req, res) => {
    res.status(200).json({ items: SSB_RESOURCES });
  });

  // --- SSB Module Progress (Authenticated) ---
  router.get('/progress/me', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const items = await deps.ssbRepo.getProgress(req.user!.id);
      res.status(200).json({ items });
    } catch (err) {
      next(err);
    }
  });

  router.put('/progress/me', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const parsed = updateSsbProgressSchema.safeParse(req.body);
      if (!parsed.success) {
        next(
          new AppError(
            400,
            'VALIDATION_ERROR',
            'Invalid SSB progress payload.',
            formatIssues(parsed.error.issues),
          ),
        );
        return;
      }
      const progress = await deps.ssbRepo.upsertProgress(
        req.user!.id,
        parsed.data.moduleSlug,
        parsed.data.completionPct,
      );
      res.status(200).json({ progress });
    } catch (err) {
      next(err);
    }
  });

  // --- OIR Public Endpoints (repository-backed, answers stripped) ---
  router.get('/oir/topics', async (_req, res, next) => {
    try {
      const items = await deps.ssbRepo.listOirTopics();
      res.status(200).json({ items });
    } catch (err) {
      next(err);
    }
  });

  router.get('/oir/questions', async (req, res, next) => {
    try {
      const parsed = oirFilterSchema.safeParse(req.query);
      if (!parsed.success) {
        next(
          new AppError(
            400,
            'VALIDATION_ERROR',
            'Invalid OIR filter parameters.',
            formatIssues(parsed.error.issues),
          ),
        );
        return;
      }
      const { page, limit } = parsed.data;
      const { items, total } = await deps.ssbRepo.listOirQuestions(parsed.data);
      res.status(200).json({
        items,
        page,
        limit,
        total,
        totalPages: total === 0 ? 0 : Math.ceil(total / limit),
      });
    } catch (err) {
      next(err);
    }
  });

  router.get('/oir/questions/:id', async (req, res, next) => {
    try {
      const id = extractUuidParam(req.params.id, 'id');
      const question = await deps.ssbRepo.getOirQuestionById(id);
      if (!question) {
        next(new AppError(404, 'OIR_QUESTION_NOT_FOUND', 'OIR question not found.'));
        return;
      }
      res.status(200).json({ question });
    } catch (err) {
      next(err);
    }
  });

  // --- OIR Authenticated Repository-Backed Endpoints ---
  router.post('/oir/attempts', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const parsed = startOirAttemptSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        next(
          new AppError(
            400,
            'VALIDATION_ERROR',
            'Invalid OIR attempt parameters.',
            formatIssues(parsed.error.issues),
          ),
        );
        return;
      }
      const questionIds = await deps.ssbRepo.selectOirQuestionIds({
        topic: parsed.data.topic,
        difficulty: parsed.data.difficulty,
        limit: parsed.data.questionCount,
      });

      if (questionIds.length === 0) {
        next(new AppError(404, 'NO_MATCHING_QUESTIONS', 'No OIR questions match the selected filters.'));
        return;
      }
      const attempt = await deps.ssbRepo.createOirAttempt({
        userId: req.user!.id,
        topicSlug: parsed.data.topic ?? null,
        difficulty: parsed.data.difficulty ?? null,
        questionIds,
        durationSeconds: parsed.data.durationSeconds,
      });
      res.status(201).json({ attempt });
    } catch (err) {
      next(err);
    }
  });

  router.get('/oir/attempts/me', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const items = await deps.ssbRepo.listOirAttempts(req.user!.id);
      res.status(200).json({ items });
    } catch (err) {
      next(err);
    }
  });

  router.get('/oir/attempts/:attemptId', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const attemptId = extractUuidParam(req.params.attemptId, 'attemptId');
      const attempt = await deps.ssbRepo.getOirAttempt(req.user!.id, attemptId);
      if (!attempt) {
        next(new AppError(404, 'ATTEMPT_NOT_FOUND', 'OIR attempt not found.'));
        return;
      }
      res.status(200).json({ attempt });
    } catch (err) {
      next(err);
    }
  });

  router.put(
    '/oir/attempts/:attemptId/answers',
    requireAuth,
    async (req: AuthenticatedRequest, res, next) => {
      try {
        const attemptId = extractUuidParam(req.params.attemptId, 'attemptId');
        const parsed = saveOirAnswerSchema.safeParse(req.body);
        if (!parsed.success) {
          next(
            new AppError(
              400,
              'VALIDATION_ERROR',
              'Invalid OIR answer payload.',
              formatIssues(parsed.error.issues),
            ),
          );
          return;
        }
        const outcome = await deps.ssbRepo.saveOirAnswer(
          req.user!.id,
          attemptId,
          parsed.data.questionId,
          parsed.data.selectedOption,
        );
        if ('conflict' in outcome) {
          if (outcome.conflict === 'NOT_FOUND') {
            next(new AppError(404, 'ATTEMPT_NOT_FOUND', 'OIR attempt not found.'));
            return;
          }
          if (outcome.conflict === 'QUESTION_NOT_IN_ATTEMPT') {
            next(
              new AppError(
                404,
                'QUESTION_NOT_IN_ATTEMPT',
                'Question does not belong to this OIR attempt.',
              ),
            );
            return;
          }
          next(
            new AppError(
              409,
              'ATTEMPT_ALREADY_SUBMITTED',
              'Cannot modify answers for a submitted OIR attempt.',
            ),
          );
          return;
        }
        res.status(200).json({
          saved: true,
          questionId: parsed.data.questionId,
          selectedOption: parsed.data.selectedOption,
        });
      } catch (err) {
        next(err);
      }
    },
  );

  router.post(
    '/oir/attempts/:attemptId/submit',
    requireAuth,
    async (req: AuthenticatedRequest, res, next) => {
      try {
        const attemptId = extractUuidParam(req.params.attemptId, 'attemptId');
        const parsed = submitOirAttemptSchema.safeParse(req.body);
        if (!parsed.success) {
          next(
            new AppError(
              400,
              'VALIDATION_ERROR',
              'Invalid OIR answers payload.',
              formatIssues(parsed.error.issues),
            ),
          );
          return;
        }
        const outcome = await deps.ssbRepo.submitOirAttempt(
          req.user!.id,
          attemptId,
          parsed.data.answers,
        );
        if ('conflict' in outcome) {
          if (outcome.conflict === 'NOT_FOUND') {
            next(new AppError(404, 'ATTEMPT_NOT_FOUND', 'OIR attempt not found.'));
            return;
          }
          next(
            new AppError(
              409,
              'ATTEMPT_ALREADY_SUBMITTED',
              'This OIR attempt has already been submitted.',
            ),
          );
          return;
        }
        res.status(200).json({ result: outcome.result });
      } catch (err) {
        next(err);
      }
    },
  );

  router.get(
    '/oir/attempts/:attemptId/result',
    requireAuth,
    async (req: AuthenticatedRequest, res, next) => {
      try {
        const attemptId = extractUuidParam(req.params.attemptId, 'attemptId');
        const result = await deps.ssbRepo.getOirResult(req.user!.id, attemptId);
        if (!result) {
          next(new AppError(404, 'RESULT_NOT_FOUND', 'OIR result not found.'));
          return;
        }
        res.status(200).json({ result });
      } catch (err) {
        next(err);
      }
    },
  );

  // --- PPDT Public Endpoints (repository-backed) ---
  router.get('/ppdt/exercises', async (_req, res, next) => {
    try {
      const items = await deps.ssbRepo.listPpdtExercises();
      res.status(200).json({ items });
    } catch (err) {
      next(err);
    }
  });

  router.get('/ppdt/exercises/:id', async (req, res, next) => {
    try {
      const id = extractUuidParam(req.params.id, 'id');
      const exercise = await deps.ssbRepo.getPpdtExerciseById(id);
      if (!exercise) {
        next(new AppError(404, 'EXERCISE_NOT_FOUND', 'PPDT exercise not found.'));
        return;
      }
      res.status(200).json({ exercise });
    } catch (err) {
      next(err);
    }
  });

  // --- PPDT Authenticated Repository-Backed Endpoints ---
  router.post('/ppdt/attempts', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const parsed = createPpdtAttemptSchema.safeParse(req.body);
      if (!parsed.success) {
        next(
          new AppError(
            400,
            'VALIDATION_ERROR',
            'Invalid PPDT attempt payload.',
            formatIssues(parsed.error.issues),
          ),
        );
        return;
      }
      const attempt = await deps.ssbRepo.createPpdtAttempt(req.user!.id, parsed.data.exerciseId);
      if (!attempt) {
        next(new AppError(404, 'EXERCISE_NOT_FOUND', 'PPDT exercise not found.'));
        return;
      }
      res.status(201).json({ attempt });
    } catch (err) {
      next(err);
    }
  });

  router.get('/ppdt/attempts/me', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const items = await deps.ssbRepo.listPpdtAttempts(req.user!.id);
      res.status(200).json({ items });
    } catch (err) {
      next(err);
    }
  });

  router.get('/ppdt/attempts/:attemptId', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const attemptId = extractUuidParam(req.params.attemptId, 'attemptId');
      const attempt = await deps.ssbRepo.getPpdtAttempt(req.user!.id, attemptId);
      if (!attempt) {
        next(new AppError(404, 'ATTEMPT_NOT_FOUND', 'PPDT attempt not found.'));
        return;
      }
      res.status(200).json({ attempt });
    } catch (err) {
      next(err);
    }
  });

  router.put('/ppdt/attempts/:attemptId', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const attemptId = extractUuidParam(req.params.attemptId, 'attemptId');
      const parsed = updatePpdtAttemptSchema.safeParse(req.body);
      if (!parsed.success) {
        next(
          new AppError(
            400,
            'VALIDATION_ERROR',
            'Invalid PPDT draft payload.',
            formatIssues(parsed.error.issues),
          ),
        );
        return;
      }
      const outcome = await deps.ssbRepo.updatePpdtAttempt(req.user!.id, attemptId, parsed.data);
      if ('conflict' in outcome) {
        if (outcome.conflict === 'NOT_FOUND') {
          next(new AppError(404, 'ATTEMPT_NOT_FOUND', 'PPDT attempt not found.'));
          return;
        }
        next(
          new AppError(
            409,
            'ATTEMPT_ALREADY_SUBMITTED',
            'Submitted PPDT stories cannot be edited.',
          ),
        );
        return;
      }
      res.status(200).json({ attempt: outcome.attempt });
    } catch (err) {
      next(err);
    }
  });

  router.post(
    '/ppdt/attempts/:attemptId/submit',
    requireAuth,
    async (req: AuthenticatedRequest, res, next) => {
      try {
        const attemptId = extractUuidParam(req.params.attemptId, 'attemptId');
        const outcome = await deps.ssbRepo.submitPpdtAttempt(req.user!.id, attemptId);
        if ('conflict' in outcome) {
          if (outcome.conflict === 'NOT_FOUND') {
            next(new AppError(404, 'ATTEMPT_NOT_FOUND', 'PPDT attempt not found.'));
            return;
          }
          next(
            new AppError(
              409,
              'ATTEMPT_ALREADY_SUBMITTED',
              'PPDT story has already been submitted.',
            ),
          );
          return;
        }
        res.status(200).json({ attempt: outcome.attempt });
      } catch (err) {
        next(err);
      }
    },
  );

  if (deps.psychRepo) {
    router.use(
      '/psychology',
      createPsychologyRouter({
        psychRepo: deps.psychRepo,
        requireAuth,
      }),
    );
  }

  if (deps.gtoRepo) {
    router.use(
      '/gto',
      createGtoRouter({
        gtoRepo: deps.gtoRepo,
        requireAuth,
      }),
    );
  }

  if (deps.interviewRepo) {
    router.use(
      '/interview',
      createInterviewRouter({
        interviewRepo: deps.interviewRepo,
        requireAuth,
      }),
    );
  }

  return router;
}
