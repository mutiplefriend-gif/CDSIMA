import {
  createDefenceAttemptSchema,
  defenceCompletionSchema,
  defenceNoteSchema,
  defenceSlugSchema,
} from '@cdsima/shared';
import { z } from 'zod';
import { Router } from 'express';
import { AppError } from '../../middleware/errorHandler.js';
import type { AuthRepository } from '../auth/authRepository.js';
import { createRequireAuth, type AuthenticatedRequest } from '../auth/authMiddleware.js';
import type { SessionStore } from '../auth/session.js';
import type { DefenceRepository } from './defenceRepository.js';

export interface DefenceRouterDeps {
  defenceRepo: DefenceRepository;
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

function parseSlug(raw: string | string[] | undefined): string {
  const parsed = defenceSlugSchema.safeParse(typeof raw === 'string' ? raw : '');
  if (!parsed.success) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Invalid defence chapter slug.');
  }
  return parsed.data;
}

export function createDefenceRouter(deps: DefenceRouterDeps): Router {
  const router = Router();
  const hasAuth = Boolean(deps.authRepo && deps.sessionStore && deps.sessionSecret);
  const requireAuth = hasAuth
    ? createRequireAuth(deps.authRepo!, deps.sessionStore!, deps.sessionSecret!)
    : (_req: AuthenticatedRequest, _res: unknown, next: (e: unknown) => void) => {
        next(new AppError(401, 'UNAUTHENTICATED', 'Authentication required.'));
      };

  // All defence persistence endpoints require authentication & are strictly scoped to req.user.id
  router.get('/progress', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const progress = await deps.defenceRepo.getProgress(req.user!.id);
      res.status(200).json(progress);
    } catch (err) {
      next(err);
    }
  });

  router.put(
    '/chapters/:slug/completion',
    requireAuth,
    async (req: AuthenticatedRequest, res, next) => {
      try {
        const slug = parseSlug(req.params.slug);
        const parsed = defenceCompletionSchema.safeParse(req.body);
        if (!parsed.success) {
          next(
            new AppError(
              400,
              'VALIDATION_ERROR',
              'Invalid completion payload.',
              formatIssues(parsed.error.issues),
            ),
          );
          return;
        }
        const chapter = await deps.defenceRepo.setChapterCompletion(
          req.user!.id,
          slug,
          parsed.data.isRevised,
        );
        res.status(200).json({ chapter });
      } catch (err) {
        next(err);
      }
    },
  );

  router.post(
    '/chapters/:slug/bookmark',
    requireAuth,
    async (req: AuthenticatedRequest, res, next) => {
      try {
        const slug = parseSlug(req.params.slug);
        const chapter = await deps.defenceRepo.setChapterBookmark(req.user!.id, slug, true);
        res.status(200).json({ chapter });
      } catch (err) {
        next(err);
      }
    },
  );

  router.delete(
    '/chapters/:slug/bookmark',
    requireAuth,
    async (req: AuthenticatedRequest, res, next) => {
      try {
        const slug = parseSlug(req.params.slug);
        const chapter = await deps.defenceRepo.setChapterBookmark(req.user!.id, slug, false);
        res.status(200).json({ chapter });
      } catch (err) {
        next(err);
      }
    },
  );

  router.put(
    '/chapters/:slug/note',
    requireAuth,
    async (req: AuthenticatedRequest, res, next) => {
      try {
        const slug = parseSlug(req.params.slug);
        const parsed = defenceNoteSchema.safeParse(req.body);
        if (!parsed.success) {
          next(
            new AppError(
              400,
              'VALIDATION_ERROR',
              'Invalid note payload.',
              formatIssues(parsed.error.issues),
            ),
          );
          return;
        }
        const chapter = await deps.defenceRepo.saveChapterNote(
          req.user!.id,
          slug,
          parsed.data.noteText,
        );
        res.status(200).json({ chapter });
      } catch (err) {
        next(err);
      }
    },
  );

  router.delete(
    '/chapters/:slug/note',
    requireAuth,
    async (req: AuthenticatedRequest, res, next) => {
      try {
        const slug = parseSlug(req.params.slug);
        const chapter = await deps.defenceRepo.saveChapterNote(req.user!.id, slug, null);
        res.status(200).json({ chapter });
      } catch (err) {
        next(err);
      }
    },
  );

  router.post('/attempts', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const parsed = createDefenceAttemptSchema.safeParse(req.body);
      if (!parsed.success) {
        next(
          new AppError(
            400,
            'VALIDATION_ERROR',
            'Invalid defence attempt payload.',
            formatIssues(parsed.error.issues),
          ),
        );
        return;
      }
      const outcome = await deps.defenceRepo.recordAttempt(req.user!.id, parsed.data);
      res.status(201).json(outcome);
    } catch (err) {
      next(err);
    }
  });

  router.get('/attempts', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const rawSlug = typeof req.query.chapterSlug === 'string' ? req.query.chapterSlug.trim() : undefined;
      const rawLimit = Number(req.query.limit ?? 30);
      const limit = Number.isFinite(rawLimit) && rawLimit >= 1 ? Math.min(100, Math.trunc(rawLimit)) : 30;
      const items = await deps.defenceRepo.listAttempts(req.user!.id, rawSlug || undefined, limit);
      res.status(200).json({ items });
    } catch (err) {
      next(err);
    }
  });

  const migrateDefenceSchema = z
    .object({
      chapters: z
        .array(
          z
            .object({
              chapterSlug: defenceSlugSchema,
              isRevised: z.boolean().optional(),
              isBookmarked: z.boolean().optional(),
              noteText: z.union([z.string().max(4000), z.null()]).optional(),
              lastAccuracyPct: z.union([z.number().min(0).max(100), z.null()]).optional(),
            })
            .strict(),
        )
        .max(100)
        .default([]),
    })
    .strict();

  router.post('/migrate', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const parsed = migrateDefenceSchema.safeParse(req.body);
      if (!parsed.success) {
        next(
          new AppError(
            400,
            'VALIDATION_ERROR',
            'Invalid defence migration payload.',
            formatIssues(parsed.error.issues),
          ),
        );
        return;
      }
      const result = await deps.defenceRepo.migrateGuestProgress(req.user!.id, parsed.data.chapters);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
