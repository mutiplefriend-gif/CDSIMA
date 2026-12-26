import {
  createObstacleLogSchema,
  getGtoModuleMeta,
  GTO_DISCLAIMER,
  GTO_MODULE_METADATA,
  GTO_PROVENANCE_LABEL,
  gtoFilterSchema,
  gtoModuleSlugSchema,
  saveGtoDraftSchema,
  startGtoAttemptSchema,
  submitGtoAttemptSchema,
  updateGtoReflectionSchema,
} from '@cdsima/shared';
import { Router, type RequestHandler } from 'express';
import { AppError } from '../../middleware/errorHandler.js';
import type { AuthenticatedRequest } from '../auth/authMiddleware.js';
import { GTO_RESOURCES } from './gtoData.js';
import type { GtoConflict, SsbGtoRepository } from './gtoRepository.js';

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

function conflictToError(conflict: GtoConflict, existingAttemptId?: string): AppError {
  switch (conflict) {
    case 'NOT_FOUND':
      return new AppError(404, 'GTO_ATTEMPT_NOT_FOUND', 'GTO attempt not found.');
    case 'ALREADY_SUBMITTED':
      return new AppError(
        409,
        'ATTEMPT_ALREADY_SUBMITTED',
        'Submitted GTO attempts are locked and cannot be edited.',
      );
    case 'ACTIVE_ATTEMPT_EXISTS':
      return new AppError(
        409,
        'ACTIVE_ATTEMPT_EXISTS',
        'You already have an active in-progress attempt for this GTO module. Resume it first.',
        existingAttemptId ? [{ field: 'existingAttemptId', message: existingAttemptId }] : undefined,
      );
    case 'CONTENT_NOT_FOUND':
      return new AppError(404, 'GTO_CONTENT_NOT_FOUND', 'GTO practice item not found.');
  }
}

export interface GtoRouterDeps {
  gtoRepo: SsbGtoRepository;
  requireAuth: RequestHandler;
}

export function createGtoRouter(deps: GtoRouterDeps): Router {
  const router = Router();
  const { gtoRepo, requireAuth } = deps;

  // --- Public Instructions, Resources & Practice Catalogues ---
  router.get('/instructions', (req, res, next) => {
    const rawSlug = typeof req.query.moduleSlug === 'string' ? req.query.moduleSlug.trim() : '';
    if (rawSlug) {
      const parsed = gtoModuleSlugSchema.safeParse(rawSlug);
      if (!parsed.success) {
        next(new AppError(400, 'VALIDATION_ERROR', 'Invalid moduleSlug query parameter.'));
        return;
      }
      res.status(200).json({
        disclaimer: GTO_DISCLAIMER,
        provenanceLabel: GTO_PROVENANCE_LABEL,
        item: getGtoModuleMeta(parsed.data),
      });
      return;
    }
    res.status(200).json({
      disclaimer: GTO_DISCLAIMER,
      provenanceLabel: GTO_PROVENANCE_LABEL,
      items: Object.values(GTO_MODULE_METADATA),
    });
  });

  router.get('/resources', (_req, res) => {
    res.status(200).json({
      disclaimer: GTO_DISCLAIMER,
      items: GTO_RESOURCES,
    });
  });

  router.get('/content', async (req, res, next) => {
    try {
      const parsed = gtoFilterSchema.safeParse(req.query);
      if (!parsed.success) {
        next(
          new AppError(
            400,
            'VALIDATION_ERROR',
            'Invalid GTO content filters.',
            formatIssues(parsed.error.issues),
          ),
        );
        return;
      }
      const items = await gtoRepo.listContent(parsed.data);
      res.status(200).json({ provenanceLabel: GTO_PROVENANCE_LABEL, items });
    } catch (err) {
      next(err);
    }
  });

  router.get('/content/:moduleSlug', async (req, res, next) => {
    try {
      const parsed = gtoModuleSlugSchema.safeParse(req.params.moduleSlug);
      if (!parsed.success) {
        next(new AppError(400, 'VALIDATION_ERROR', 'Invalid GTO module slug.'));
        return;
      }
      const items = await gtoRepo.listContent({ moduleSlug: parsed.data });
      res.status(200).json({
        provenanceLabel: GTO_PROVENANCE_LABEL,
        moduleSlug: parsed.data,
        items,
      });
    } catch (err) {
      next(err);
    }
  });

  // --- Authenticated User-Scoped Overview & Progress ---
  router.get('/overview', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const overview = await gtoRepo.getOverview(req.user!.id);
      res.status(200).json(overview);
    } catch (err) {
      next(err);
    }
  });

  router.get('/progress', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const progress = await gtoRepo.getProgress(req.user!.id);
      res.status(200).json({ progress });
    } catch (err) {
      next(err);
    }
  });

  // --- Authenticated Individual Obstacle Logs ---
  router.get('/obstacle-logs', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const items = await gtoRepo.listObstacleLogs(req.user!.id);
      res.status(200).json({ items });
    } catch (err) {
      next(err);
    }
  });

  router.post('/obstacle-logs', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const parsed = createObstacleLogSchema.safeParse(req.body);
      if (!parsed.success) {
        next(
          new AppError(
            400,
            'VALIDATION_ERROR',
            'Invalid obstacle practice log payload.',
            formatIssues(parsed.error.issues),
          ),
        );
        return;
      }
      const outcome = await gtoRepo.createObstacleLog(req.user!.id, parsed.data);
      if ('conflict' in outcome) {
        next(conflictToError(outcome.conflict));
        return;
      }
      res.status(201).json({ log: outcome.log });
    } catch (err) {
      next(err);
    }
  });

  // --- Authenticated Attempts Lifecycle ---
  router.get('/attempts', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const rawMod = typeof req.query.moduleSlug === 'string' ? req.query.moduleSlug.trim() : '';
      let moduleSlug = undefined;
      if (rawMod) {
        const parsed = gtoModuleSlugSchema.safeParse(rawMod);
        if (!parsed.success) {
          next(new AppError(400, 'VALIDATION_ERROR', 'Invalid moduleSlug query parameter.'));
          return;
        }
        moduleSlug = parsed.data;
      }
      const items = await gtoRepo.listAttempts(req.user!.id, moduleSlug);
      res.status(200).json({ items });
    } catch (err) {
      next(err);
    }
  });

  router.post('/attempts', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const parsed = startGtoAttemptSchema.safeParse(req.body);
      if (!parsed.success) {
        next(
          new AppError(
            400,
            'VALIDATION_ERROR',
            'Invalid GTO attempt start payload.',
            formatIssues(parsed.error.issues),
          ),
        );
        return;
      }
      const outcome = await gtoRepo.startAttempt(req.user!.id, parsed.data);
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
      const attempt = await gtoRepo.getAttempt(req.user!.id, attemptId);
      if (!attempt) {
        next(new AppError(404, 'GTO_ATTEMPT_NOT_FOUND', 'GTO attempt not found.'));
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
        const outcome = await gtoRepo.resumeAttempt(req.user!.id, attemptId);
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
        const parsed = saveGtoDraftSchema.safeParse(req.body);
        if (!parsed.success) {
          next(
            new AppError(
              400,
              'VALIDATION_ERROR',
              'Invalid GTO draft payload.',
              formatIssues(parsed.error.issues),
            ),
          );
          return;
        }
        const outcome = await gtoRepo.saveDraft(
          req.user!.id,
          attemptId,
          parsed.data.payload,
          parsed.data.reflectionNotes,
          parsed.data.selfEval,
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

  router.post(
    '/attempts/:attemptId/submit',
    requireAuth,
    async (req: AuthenticatedRequest, res, next) => {
      try {
        const attemptId = extractUuidParam(req.params.attemptId, 'attemptId');
        const parsed = submitGtoAttemptSchema.safeParse(req.body ?? {});
        if (!parsed.success) {
          next(
            new AppError(
              400,
              'VALIDATION_ERROR',
              'Invalid GTO submission payload.',
              formatIssues(parsed.error.issues),
            ),
          );
          return;
        }
        const outcome = await gtoRepo.submitAttempt(
          req.user!.id,
          attemptId,
          parsed.data.payload,
          parsed.data.reflectionNotes,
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
        const review = await gtoRepo.getReview(req.user!.id, attemptId);
        if (!review) {
          next(new AppError(404, 'GTO_ATTEMPT_NOT_FOUND', 'GTO attempt not found.'));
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
        const parsed = updateGtoReflectionSchema.safeParse(req.body);
        if (!parsed.success) {
          next(
            new AppError(
              400,
              'VALIDATION_ERROR',
              'Invalid GTO reflection payload.',
              formatIssues(parsed.error.issues),
            ),
          );
          return;
        }
        const outcome = await gtoRepo.updateReflection(req.user!.id, attemptId, parsed.data);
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
