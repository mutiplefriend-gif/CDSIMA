import {
  migrateStudySubjectSchema,
  studyChapterSlugSchema,
  studySubjectSchema,
  updateStudyChapterSchema,
  upsertVocabItemSchema,
  type StudySubject,
} from '@cdsima/shared';
import { Router } from 'express';
import { AppError } from '../../middleware/errorHandler.js';
import type { AuthRepository } from '../auth/authRepository.js';
import { createRequireAuth, type AuthenticatedRequest } from '../auth/authMiddleware.js';
import type { SessionStore } from '../auth/session.js';
import type { StudyRepository } from './studyRepository.js';

export interface StudyRouterDeps {
  studyRepo: StudyRepository;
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

function parseSubject(raw: string | string[] | undefined): StudySubject {
  const parsed = studySubjectSchema.safeParse(typeof raw === 'string' ? raw : '');
  if (!parsed.success) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Invalid study subject. Use mathematics, english, or gk.');
  }
  return parsed.data;
}

function parseSlug(raw: string | string[] | undefined): string {
  const parsed = studyChapterSlugSchema.safeParse(typeof raw === 'string' ? raw : '');
  if (!parsed.success) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Invalid chapter slug.');
  }
  return parsed.data;
}

export function createStudyRouter(deps: StudyRouterDeps): Router {
  const router = Router();
  const hasAuth = Boolean(deps.authRepo && deps.sessionStore && deps.sessionSecret);
  const requireAuth = hasAuth
    ? createRequireAuth(deps.authRepo!, deps.sessionStore!, deps.sessionSecret!)
    : (_req: AuthenticatedRequest, _res: unknown, next: (e: unknown) => void) => {
        next(new AppError(401, 'UNAUTHENTICATED', 'Authentication required.'));
      };

  // English Vocabulary Lab endpoints (registered before /:subject routes)
  router.put('/english/vocab', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const parsed = upsertVocabItemSchema.safeParse(req.body);
      if (!parsed.success) {
        next(
          new AppError(
            400,
            'VALIDATION_ERROR',
            'Invalid vocabulary item payload.',
            formatIssues(parsed.error.issues),
          ),
        );
        return;
      }
      const item = await deps.studyRepo.upsertVocabItem(req.user!.id, parsed.data);
      res.status(200).json({ item });
    } catch (err) {
      next(err);
    }
  });

  router.delete('/english/vocab/:entryId', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const entryId = typeof req.params.entryId === 'string' ? req.params.entryId.trim() : '';
      if (!entryId || entryId.length > 120) {
        next(new AppError(400, 'VALIDATION_ERROR', 'Invalid vocabulary entry ID.'));
        return;
      }
      const deleted = await deps.studyRepo.deleteVocabItem(req.user!.id, entryId);
      if (!deleted) {
        next(new AppError(404, 'NOT_FOUND', 'Vocabulary entry not found.'));
        return;
      }
      res.status(200).json({ deleted: true });
    } catch (err) {
      next(err);
    }
  });

  router.get('/:subject', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const subject = parseSubject(req.params.subject);
      const progress = await deps.studyRepo.getSubjectProgress(req.user!.id, subject);
      res.status(200).json(progress);
    } catch (err) {
      next(err);
    }
  });

  router.put(
    '/:subject/chapters/:slug',
    requireAuth,
    async (req: AuthenticatedRequest, res, next) => {
      try {
        const subject = parseSubject(req.params.subject);
        const slug = parseSlug(req.params.slug);
        const parsed = updateStudyChapterSchema.safeParse(req.body);
        if (!parsed.success) {
          next(
            new AppError(
              400,
              'VALIDATION_ERROR',
              'Invalid chapter progress payload.',
              formatIssues(parsed.error.issues),
            ),
          );
          return;
        }
        const chapter = await deps.studyRepo.updateChapter(req.user!.id, subject, slug, parsed.data);
        res.status(200).json({ chapter });
      } catch (err) {
        next(err);
      }
    },
  );

  router.post('/:subject/migrate', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const subject = parseSubject(req.params.subject);
      const parsed = migrateStudySubjectSchema.safeParse(req.body);
      if (!parsed.success) {
        next(
          new AppError(
            400,
            'VALIDATION_ERROR',
            'Invalid migration payload.',
            formatIssues(parsed.error.issues),
          ),
        );
        return;
      }
      const result = await deps.studyRepo.migrateSubject(req.user!.id, subject, parsed.data);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
