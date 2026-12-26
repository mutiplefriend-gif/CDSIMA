import {
  getPsychologyInstructions,
  PSYCHOLOGY_DISCLAIMER,
  PSYCHOLOGY_PROVENANCE_LABEL,
  PSYCHOLOGY_TEST_METADATA,
  psychologyTestTypeSchema,
  savePsychologyDraftSchema,
  savePsychologyResponseSchema,
  startPsychologyAttemptSchema,
  submitPsychologyAttemptSchema,
  updatePsychologyReflectionSchema,
} from '@cdsima/shared';
import { Router, type RequestHandler } from 'express';
import { AppError } from '../../middleware/errorHandler.js';
import type { AuthenticatedRequest } from '../auth/authMiddleware.js';
import type { PsychConflict, SsbPsychologyRepository } from './psychologyRepository.js';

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

function conflictToError(conflict: PsychConflict, existingAttemptId?: string): AppError {
  switch (conflict) {
    case 'NOT_FOUND':
      return new AppError(404, 'PSYCHOLOGY_ATTEMPT_NOT_FOUND', 'Psychology attempt not found.');
    case 'ALREADY_SUBMITTED':
      return new AppError(
        409,
        'ATTEMPT_ALREADY_SUBMITTED',
        'Submitted psychology attempts are locked and cannot be edited.',
      );
    case 'ATTEMPT_EXPIRED':
      return new AppError(
        409,
        'ATTEMPT_EXPIRED',
        'This attempt has passed its server-authoritative deadline.',
      );
    case 'ACTIVE_ATTEMPT_EXISTS':
      return new AppError(
        409,
        'ACTIVE_ATTEMPT_EXISTS',
        'You already have an active attempt for this test. Resume it before starting a new one.',
        existingAttemptId ? [{ field: 'existingAttemptId', message: existingAttemptId }] : undefined,
      );
    case 'ITEM_NOT_IN_ATTEMPT':
      return new AppError(
        404,
        'ITEM_NOT_IN_ATTEMPT',
        'The requested item does not belong to this attempt.',
      );
    case 'CONTENT_UNAVAILABLE':
      return new AppError(
        404,
        'CONTENT_UNAVAILABLE',
        'No published practice content is available for this test.',
      );
    case 'NOT_COMPLETED':
      return new AppError(409, 'ATTEMPT_NOT_COMPLETED', 'Complete the attempt before reviewing.');
  }
}

export interface PsychologyRouterDeps {
  psychRepo: SsbPsychologyRepository;
  requireAuth: RequestHandler;
}

export function createPsychologyRouter(deps: PsychologyRouterDeps): Router {
  const router = Router();
  const { psychRepo, requireAuth } = deps;

  // --- Public Instructions & Practice Content Endpoints ---
  router.get('/instructions', (req, res, next) => {
    const rawType = typeof req.query.testType === 'string' ? req.query.testType.trim() : '';
    if (rawType) {
      const parsed = psychologyTestTypeSchema.safeParse(rawType);
      if (!parsed.success) {
        next(new AppError(400, 'VALIDATION_ERROR', 'Invalid testType query parameter.'));
        return;
      }
      res.status(200).json({
        disclaimer: PSYCHOLOGY_DISCLAIMER,
        provenanceLabel: PSYCHOLOGY_PROVENANCE_LABEL,
        item: getPsychologyInstructions(parsed.data),
      });
      return;
    }
    res.status(200).json({
      disclaimer: PSYCHOLOGY_DISCLAIMER,
      provenanceLabel: PSYCHOLOGY_PROVENANCE_LABEL,
      items: Object.values(PSYCHOLOGY_TEST_METADATA),
    });
  });

  router.get('/tat/exercises', async (_req, res, next) => {
    try {
      const items = await psychRepo.listTatExercises();
      res.status(200).json({
        provenanceLabel: PSYCHOLOGY_PROVENANCE_LABEL,
        disclaimer: PSYCHOLOGY_DISCLAIMER,
        items,
      });
    } catch (err) {
      next(err);
    }
  });

  router.get('/wat/sets', async (_req, res, next) => {
    try {
      const items = await psychRepo.listWatSets();
      res.status(200).json({
        provenanceLabel: PSYCHOLOGY_PROVENANCE_LABEL,
        disclaimer: PSYCHOLOGY_DISCLAIMER,
        items,
      });
    } catch (err) {
      next(err);
    }
  });

  router.get('/srt/situations', async (_req, res, next) => {
    try {
      const items = await psychRepo.listSrtSituations();
      res.status(200).json({
        provenanceLabel: PSYCHOLOGY_PROVENANCE_LABEL,
        disclaimer: PSYCHOLOGY_DISCLAIMER,
        items,
      });
    } catch (err) {
      next(err);
    }
  });

  router.get('/sdt/sections', async (_req, res, next) => {
    try {
      const items = await psychRepo.listSdtSections();
      res.status(200).json({
        provenanceLabel: PSYCHOLOGY_PROVENANCE_LABEL,
        disclaimer: PSYCHOLOGY_DISCLAIMER,
        items,
      });
    } catch (err) {
      next(err);
    }
  });

  // --- Authenticated User-Scoped Overview & Progress ---
  router.get('/overview', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const overview = await psychRepo.getOverview(req.user!.id);
      res.status(200).json(overview);
    } catch (err) {
      next(err);
    }
  });

  router.get('/progress', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const progress = await psychRepo.getProgress(req.user!.id);
      res.status(200).json({ progress });
    } catch (err) {
      next(err);
    }
  });

  // --- Authenticated Attempts Lifecycle ---
  router.get('/attempts', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const rawType = typeof req.query.testType === 'string' ? req.query.testType.trim() : '';
      let testType: 'tat' | 'wat' | 'srt' | 'sdt' | undefined;
      if (rawType) {
        const parsed = psychologyTestTypeSchema.safeParse(rawType);
        if (!parsed.success) {
          next(new AppError(400, 'VALIDATION_ERROR', 'Invalid testType query parameter.'));
          return;
        }
        testType = parsed.data;
      }
      const items = await psychRepo.listAttempts(req.user!.id, testType);
      res.status(200).json({ items });
    } catch (err) {
      next(err);
    }
  });

  router.post('/attempts', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const parsed = startPsychologyAttemptSchema.safeParse(req.body);
      if (!parsed.success) {
        next(
          new AppError(
            400,
            'VALIDATION_ERROR',
            'Invalid psychology attempt start payload.',
            formatIssues(parsed.error.issues),
          ),
        );
        return;
      }
      const outcome = await psychRepo.startAttempt(req.user!.id, parsed.data);
      if ('conflict' in outcome) {
        next(conflictToError(outcome.conflict, outcome.existingAttemptId));
        return;
      }
      res.status(201).json({ attempt: outcome.attempt });
    } catch (err) {
      next(err);
    }
  });

  router.get('/attempts/:attemptId', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const attemptId = extractUuidParam(req.params.attemptId, 'attemptId');
      const attempt = await psychRepo.getAttempt(req.user!.id, attemptId);
      if (!attempt) {
        next(new AppError(404, 'PSYCHOLOGY_ATTEMPT_NOT_FOUND', 'Psychology attempt not found.'));
        return;
      }
      res.status(200).json({ attempt });
    } catch (err) {
      next(err);
    }
  });

  router.post(
    '/attempts/:attemptId/resume',
    requireAuth,
    async (req: AuthenticatedRequest, res, next) => {
      try {
        const attemptId = extractUuidParam(req.params.attemptId, 'attemptId');
        const outcome = await psychRepo.resumeAttempt(req.user!.id, attemptId);
        if ('conflict' in outcome) {
          next(conflictToError(outcome.conflict));
          return;
        }
        res.status(200).json({ attempt: outcome.attempt });
      } catch (err) {
        next(err);
      }
    },
  );

  router.put(
    '/attempts/:attemptId/draft',
    requireAuth,
    async (req: AuthenticatedRequest, res, next) => {
      try {
        const attemptId = extractUuidParam(req.params.attemptId, 'attemptId');
        const parsed = savePsychologyDraftSchema.safeParse(req.body);
        if (!parsed.success) {
          next(
            new AppError(
              400,
              'VALIDATION_ERROR',
              'Invalid psychology draft payload.',
              formatIssues(parsed.error.issues),
            ),
          );
          return;
        }
        const outcome = await psychRepo.saveDraft(
          req.user!.id,
          attemptId,
          parsed.data.responses,
          parsed.data.reflectionNotes,
        );
        if ('conflict' in outcome) {
          next(conflictToError(outcome.conflict));
          return;
        }
        res.status(200).json({ attempt: outcome.attempt });
      } catch (err) {
        next(err);
      }
    },
  );

  router.put(
    '/attempts/:attemptId/responses',
    requireAuth,
    async (req: AuthenticatedRequest, res, next) => {
      try {
        const attemptId = extractUuidParam(req.params.attemptId, 'attemptId');
        const parsed = savePsychologyResponseSchema.safeParse(req.body);
        if (!parsed.success) {
          next(
            new AppError(
              400,
              'VALIDATION_ERROR',
              'Invalid psychology response payload.',
              formatIssues(parsed.error.issues),
            ),
          );
          return;
        }
        const outcome = await psychRepo.saveResponse(req.user!.id, attemptId, parsed.data);
        if ('conflict' in outcome) {
          next(conflictToError(outcome.conflict));
          return;
        }
        res.status(200).json({ saved: true, ...outcome });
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
        const attemptId = extractUuidParam(req.params.attemptId, 'attemptId');
        const parsed = submitPsychologyAttemptSchema.safeParse(req.body ?? {});
        if (!parsed.success) {
          next(
            new AppError(
              400,
              'VALIDATION_ERROR',
              'Invalid psychology submission payload.',
              formatIssues(parsed.error.issues),
            ),
          );
          return;
        }
        const outcome = await psychRepo.submitAttempt(
          req.user!.id,
          attemptId,
          parsed.data.responses,
          parsed.data.reflectionNotes,
        );
        if ('conflict' in outcome) {
          next(conflictToError(outcome.conflict));
          return;
        }
        res.status(200).json({
          attempt: outcome.attempt,
          alreadySubmitted: outcome.alreadySubmitted,
        });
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
        const attemptId = extractUuidParam(req.params.attemptId, 'attemptId');
        const review = await psychRepo.getReview(req.user!.id, attemptId);
        if (!review) {
          next(new AppError(404, 'PSYCHOLOGY_ATTEMPT_NOT_FOUND', 'Psychology attempt not found.'));
          return;
        }
        res.status(200).json({ review });
      } catch (err) {
        next(err);
      }
    },
  );

  router.put(
    '/attempts/:attemptId/reflection',
    requireAuth,
    async (req: AuthenticatedRequest, res, next) => {
      try {
        const attemptId = extractUuidParam(req.params.attemptId, 'attemptId');
        const parsed = updatePsychologyReflectionSchema.safeParse(req.body);
        if (!parsed.success) {
          next(
            new AppError(
              400,
              'VALIDATION_ERROR',
              'Invalid reflection payload.',
              formatIssues(parsed.error.issues),
            ),
          );
          return;
        }
        const outcome = await psychRepo.updateReflection(req.user!.id, attemptId, parsed.data);
        if ('conflict' in outcome) {
          next(conflictToError(outcome.conflict));
          return;
        }
        res.status(200).json({ attempt: outcome.attempt });
      } catch (err) {
        next(err);
      }
    },
  );

  return router;
}
