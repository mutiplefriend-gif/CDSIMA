import {
  CONFERENCE_CHECKLIST_ITEMS,
  finalizePiqSchema,
  INTERVIEW_DISCLAIMER,
  INTERVIEW_PROVENANCE_LABEL,
  interviewFilterSchema,
  PIQ_PRIVACY_NOTICE,
  PIQ_SECTION_DEFINITIONS,
  saveInterviewResponseSchema,
  savePiqDraftSchema,
  startInterviewAttemptSchema,
  submitInterviewAttemptSchema,
  updateConferenceProgressSchema,
  updateInterviewSelfEvalSchema,
} from '@cdsima/shared';
import { Router, type RequestHandler } from 'express';
import { AppError } from '../../middleware/errorHandler.js';
import type { AuthenticatedRequest } from '../auth/authMiddleware.js';
import { CONFERENCE_GUIDANCE, RAPID_FIRE_SETS } from './interviewData.js';
import type { InterviewConflict, SsbInterviewRepository } from './interviewRepository.js';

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

function conflictToError(conflict: InterviewConflict, existingAttemptId?: string): AppError {
  switch (conflict) {
    case 'NOT_FOUND':
      return new AppError(404, 'INTERVIEW_ATTEMPT_NOT_FOUND', 'Interview attempt not found.');
    case 'ALREADY_SUBMITTED':
      return new AppError(
        409,
        'ATTEMPT_ALREADY_SUBMITTED',
        'Submitted interview attempts are locked and cannot be edited.',
      );
    case 'ATTEMPT_EXPIRED':
      return new AppError(
        409,
        'ATTEMPT_EXPIRED',
        'This timed interview session has passed its server-authoritative deadline.',
      );
    case 'ACTIVE_ATTEMPT_EXISTS':
      return new AppError(
        409,
        'ACTIVE_ATTEMPT_EXISTS',
        'You already have an active in-progress session of this type. Resume it first.',
        existingAttemptId ? [{ field: 'existingAttemptId', message: existingAttemptId }] : undefined,
      );
    case 'QUESTION_NOT_IN_ATTEMPT':
      return new AppError(404, 'QUESTION_NOT_IN_ATTEMPT', 'Question does not belong to this attempt.');
    case 'NO_QUESTIONS':
      return new AppError(404, 'NO_QUESTIONS', 'No published interview questions match the selected filters.');
  }
}

export interface InterviewRouterDeps {
  interviewRepo: SsbInterviewRepository;
  requireAuth: RequestHandler;
}

export function createInterviewRouter(deps: InterviewRouterDeps): Router {
  const router = Router();
  const { interviewRepo, requireAuth } = deps;

  // --- Public Question Bank & Guidance Endpoints (Never expose PIQ data) ---
  router.get('/questions', async (req, res, next) => {
    try {
      const parsed = interviewFilterSchema.safeParse(req.query);
      if (!parsed.success) {
        next(
          new AppError(
            400,
            'VALIDATION_ERROR',
            'Invalid interview question filters.',
            formatIssues(parsed.error.issues),
          ),
        );
        return;
      }
      const items = await interviewRepo.listQuestions(parsed.data);
      res.status(200).json({
        disclaimer: INTERVIEW_DISCLAIMER,
        provenanceLabel: INTERVIEW_PROVENANCE_LABEL,
        items,
      });
    } catch (err) {
      next(err);
    }
  });

  router.get('/rapid-fire/sets', (_req, res) => {
    res.status(200).json({
      disclaimer: INTERVIEW_DISCLAIMER,
      items: RAPID_FIRE_SETS,
    });
  });

  router.get('/piq/schema', (_req, res) => {
    res.status(200).json({
      privacyNotice: PIQ_PRIVACY_NOTICE,
      sections: PIQ_SECTION_DEFINITIONS,
    });
  });

  router.get('/conference/guidance', (_req, res) => {
    res.status(200).json({
      guidance: CONFERENCE_GUIDANCE,
      checklistItems: CONFERENCE_CHECKLIST_ITEMS,
    });
  });

  // --- Authenticated Overview ---
  router.get('/overview', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const overview = await interviewRepo.getOverview(req.user!.id);
      res.status(200).json(overview);
    } catch (err) {
      next(err);
    }
  });

  // --- Strictly Private PIQ Routes (Never public, never logged) ---
  router.get('/piq', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const profile = await interviewRepo.getPiqProfile(req.user!.id);
      res.status(200).json({
        privacyNotice: PIQ_PRIVACY_NOTICE,
        sections: PIQ_SECTION_DEFINITIONS,
        profile,
      });
    } catch (err) {
      next(err);
    }
  });

  router.put('/piq', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const parsed = savePiqDraftSchema.safeParse(req.body);
      if (!parsed.success) {
        next(
          new AppError(
            400,
            'VALIDATION_ERROR',
            'Invalid PIQ draft payload.',
            formatIssues(parsed.error.issues),
          ),
        );
        return;
      }
      const profile = await interviewRepo.savePiqDraft(req.user!.id, parsed.data);
      res.status(200).json({ profile });
    } catch (err) {
      next(err);
    }
  });

  router.post('/piq/finalize', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const parsed = finalizePiqSchema.safeParse(req.body);
      if (!parsed.success) {
        next(
          new AppError(
            400,
            'VALIDATION_ERROR',
            'Invalid PIQ finalize payload.',
            formatIssues(parsed.error.issues),
          ),
        );
        return;
      }
      const profile = await interviewRepo.finalizePiq(req.user!.id, parsed.data);
      res.status(200).json({ profile });
    } catch (err) {
      next(err);
    }
  });

  router.get('/piq/revisions', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const items = await interviewRepo.listPiqRevisions(req.user!.id);
      res.status(200).json({ items });
    } catch (err) {
      next(err);
    }
  });

  // --- Authenticated Conference Progress ---
  router.get('/conference/progress', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const progress = await interviewRepo.getConferenceProgress(req.user!.id);
      res.status(200).json({ progress });
    } catch (err) {
      next(err);
    }
  });

  router.put('/conference/progress', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const parsed = updateConferenceProgressSchema.safeParse(req.body);
      if (!parsed.success) {
        next(
          new AppError(
            400,
            'VALIDATION_ERROR',
            'Invalid conference progress payload.',
            formatIssues(parsed.error.issues),
          ),
        );
        return;
      }
      const progress = await interviewRepo.updateConferenceProgress(req.user!.id, parsed.data);
      res.status(200).json({ progress });
    } catch (err) {
      next(err);
    }
  });

  // --- Authenticated Interview Attempts Lifecycle ---
  router.get('/attempts', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const items = await interviewRepo.listAttempts(req.user!.id);
      res.status(200).json({ items });
    } catch (err) {
      next(err);
    }
  });

  router.post('/attempts', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const parsed = startInterviewAttemptSchema.safeParse(req.body);
      if (!parsed.success) {
        next(
          new AppError(
            400,
            'VALIDATION_ERROR',
            'Invalid interview attempt start payload.',
            formatIssues(parsed.error.issues),
          ),
        );
        return;
      }
      const outcome = await interviewRepo.startAttempt(req.user!.id, parsed.data);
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
      const attempt = await interviewRepo.getAttempt(req.user!.id, attemptId);
      if (!attempt) {
        next(new AppError(404, 'INTERVIEW_ATTEMPT_NOT_FOUND', 'Interview attempt not found.'));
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
        const outcome = await interviewRepo.resumeAttempt(req.user!.id, attemptId);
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
        const parsed = saveInterviewResponseSchema.safeParse(req.body);
        if (!parsed.success) {
          next(
            new AppError(
              400,
              'VALIDATION_ERROR',
              'Invalid interview response payload.',
              formatIssues(parsed.error.issues),
            ),
          );
          return;
        }
        const outcome = await interviewRepo.saveResponse(req.user!.id, attemptId, parsed.data);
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
        const parsed = submitInterviewAttemptSchema.safeParse(req.body ?? {});
        if (!parsed.success) {
          next(
            new AppError(
              400,
              'VALIDATION_ERROR',
              'Invalid interview submission payload.',
              formatIssues(parsed.error.issues),
            ),
          );
          return;
        }
        const outcome = await interviewRepo.submitAttempt(
          req.user!.id,
          attemptId,
          parsed.data.improvementNotes,
          parsed.data.selfEval,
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
        const review = await interviewRepo.getReview(req.user!.id, attemptId);
        if (!review) {
          next(new AppError(404, 'INTERVIEW_ATTEMPT_NOT_FOUND', 'Interview attempt not found.'));
          return;
        }
        res.status(200).json({ review });
      } catch (err) {
        next(err);
      }
    },
  );

  router.put(
    '/attempts/:attemptId/self-eval',
    requireAuth,
    async (req: AuthenticatedRequest, res, next) => {
      try {
        const attemptId = extractUuidParam(req.params.attemptId, 'attemptId');
        const parsed = updateInterviewSelfEvalSchema.safeParse(req.body);
        if (!parsed.success) {
          next(
            new AppError(
              400,
              'VALIDATION_ERROR',
              'Invalid self-evaluation payload.',
              formatIssues(parsed.error.issues),
            ),
          );
          return;
        }
        const outcome = await interviewRepo.updateSelfEval(req.user!.id, attemptId, parsed.data);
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
