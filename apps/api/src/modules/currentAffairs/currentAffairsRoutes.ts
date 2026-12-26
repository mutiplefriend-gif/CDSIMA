import {
  bulkImportCurrentAffairsSchema,
  caEntryKeySchema,
  caQuizStatsSchema,
  createCaPersonalEntrySchema,
  createCurrentAffairsEntrySchema,
  currentAffairsFilterSchema,
  migrateCaPersonalSchema,
  saveCaNoteSchema,
  updateCaUserStateSchema,
  updateCurrentAffairsEntrySchema,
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
import type { CurrentAffairsRepository } from './currentAffairsRepository.js';

export interface CurrentAffairsRouterDeps {
  caRepo: CurrentAffairsRepository;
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

function extractParam(raw: string | string[] | undefined, name: string): string {
  if (typeof raw !== 'string' || !raw.trim()) {
    throw new AppError(400, 'VALIDATION_ERROR', `Invalid route parameter "${name}".`);
  }
  return raw.trim();
}

export function createCurrentAffairsRouter(deps: CurrentAffairsRouterDeps): Router {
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

  // Public list & coverage
  router.get('/', async (req: AuthenticatedRequest, res, next) => {
    try {
      const parsed = currentAffairsFilterSchema.safeParse(req.query);
      if (!parsed.success) {
        next(
          new AppError(
            400,
            'VALIDATION_ERROR',
            'Invalid current affairs filter parameters.',
            formatIssues(parsed.error.issues),
          ),
        );
        return;
      }
      const viewerId = await tryResolveViewerId(req);
      const data = await deps.caRepo.listEntries(parsed.data, viewerId);
      res.status(200).json(data);
    } catch (err) {
      next(err);
    }
  });

  router.get('/coverage', async (_req, res, next) => {
    try {
      const coverage = await deps.caRepo.getCoverage();
      res.status(200).json({ coverage });
    } catch (err) {
      next(err);
    }
  });

  if (requireAuth) {
    // Admin routes (before /:id)
    router.get(
      '/admin/list',
      requireAuth,
      requireRole('editor', 'admin'),
      async (req, res, next) => {
        try {
          const category = typeof req.query.category === 'string' ? req.query.category : undefined;
          const monthKey = typeof req.query.monthKey === 'string' ? req.query.monthKey : undefined;
          const rawPub = typeof req.query.isPublished === 'string' ? req.query.isPublished : undefined;
          const isPublished = rawPub === 'true' ? true : rawPub === 'false' ? false : undefined;
          const q = typeof req.query.q === 'string' ? req.query.q : undefined;
          const page = Math.max(1, Math.trunc(Number(req.query.page ?? 1)) || 1);
          const limit = Math.min(50, Math.max(1, Math.trunc(Number(req.query.limit ?? 20)) || 20));
          const data = await deps.caRepo.listAdminEntries({
            category,
            monthKey,
            isPublished,
            q,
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
          const parsed = createCurrentAffairsEntrySchema.safeParse(req.body);
          if (!parsed.success) {
            next(
              new AppError(
                400,
                'VALIDATION_ERROR',
                'Invalid current affairs entry.',
                formatIssues(parsed.error.issues),
              ),
            );
            return;
          }
          const result = await deps.caRepo.createEntry(parsed.data);
          if ('conflict' in result) {
            next(
              new AppError(
                409,
                'DUPLICATE_ENTRY',
                'An entry with the same title and event date already exists.',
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
          const parsed = bulkImportCurrentAffairsSchema.safeParse(req.body);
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
          const summary = await deps.caRepo.bulkImportEntries(parsed.data.items);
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
          const id = extractParam(req.params.id, 'id');
          const parsed = updateCurrentAffairsEntrySchema.safeParse(req.body);
          if (!parsed.success) {
            next(
              new AppError(
                400,
                'VALIDATION_ERROR',
                'Invalid update payload.',
                formatIssues(parsed.error.issues),
              ),
            );
            return;
          }
          const result = await deps.caRepo.updateEntry(id, parsed.data);
          if ('conflict' in result) {
            if (result.conflict === 'NOT_FOUND') {
              next(new AppError(404, 'ENTRY_NOT_FOUND', 'Current affairs entry not found.'));
              return;
            }
            if (result.conflict === 'UNVERIFIED_PUBLISH') {
              next(
                new AppError(
                  400,
                  'UNVERIFIED_PUBLISH',
                  'Entries cannot be published until verificationStatus is "verified".',
                ),
              );
              return;
            }
            next(
              new AppError(
                409,
                'DUPLICATE_ENTRY',
                'An entry with the same title and event date already exists.',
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
          const id = extractParam(req.params.id, 'id');
          const deleted = await deps.caRepo.deleteEntry(id);
          if (!deleted) {
            next(new AppError(404, 'ENTRY_NOT_FOUND', 'Current affairs entry not found.'));
            return;
          }
          res.status(200).json({ deleted: true, id });
        } catch (err) {
          next(err);
        }
      },
    );

    // Personal state, manual entries, quiz stats & safe guest migration (authenticated, user-scoped)
    router.get('/me/state', requireAuth, async (req: AuthenticatedRequest, res, next) => {
      try {
        const overview = await deps.caRepo.getPersonalOverview(req.user!.id);
        res.status(200).json(overview);
      } catch (err) {
        next(err);
      }
    });

    router.put('/me/state/:entryKey', requireAuth, async (req: AuthenticatedRequest, res, next) => {
      try {
        const keyParsed = caEntryKeySchema.safeParse(
          typeof req.params.entryKey === 'string' ? req.params.entryKey : '',
        );
        if (!keyParsed.success) {
          next(new AppError(400, 'VALIDATION_ERROR', 'Invalid entry key.'));
          return;
        }
        const parsed = updateCaUserStateSchema.safeParse(req.body);
        if (!parsed.success) {
          next(
            new AppError(
              400,
              'VALIDATION_ERROR',
              'Invalid current affairs state payload.',
              formatIssues(parsed.error.issues),
            ),
          );
          return;
        }
        const state = await deps.caRepo.upsertUserState(req.user!.id, keyParsed.data, parsed.data);
        res.status(200).json({ state });
      } catch (err) {
        next(err);
      }
    });

    router.post('/me/personal-entries', requireAuth, async (req: AuthenticatedRequest, res, next) => {
      try {
        const parsed = createCaPersonalEntrySchema.safeParse(req.body);
        if (!parsed.success) {
          next(
            new AppError(
              400,
              'VALIDATION_ERROR',
              'Invalid personal current affairs entry.',
              formatIssues(parsed.error.issues),
            ),
          );
          return;
        }
        const result = await deps.caRepo.createPersonalEntry(req.user!.id, parsed.data);
        if ('conflict' in result) {
          next(
            new AppError(
              409,
              'DUPLICATE_ENTRY',
              'A personal entry with the same title and event date already exists.',
            ),
          );
          return;
        }
        res.status(201).json(result);
      } catch (err) {
        next(err);
      }
    });

    router.delete(
      '/me/personal-entries/:id',
      requireAuth,
      async (req: AuthenticatedRequest, res, next) => {
        try {
          const id = extractParam(req.params.id, 'id');
          const deleted = await deps.caRepo.deletePersonalEntry(req.user!.id, id);
          if (!deleted) {
            next(new AppError(404, 'ENTRY_NOT_FOUND', 'Personal current affairs entry not found.'));
            return;
          }
          res.status(200).json({ deleted: true, id });
        } catch (err) {
          next(err);
        }
      },
    );

    router.put('/me/quiz-stats', requireAuth, async (req: AuthenticatedRequest, res, next) => {
      try {
        const parsed = caQuizStatsSchema.safeParse(req.body);
        if (!parsed.success) {
          next(
            new AppError(
              400,
              'VALIDATION_ERROR',
              'Invalid quiz stats payload.',
              formatIssues(parsed.error.issues),
            ),
          );
          return;
        }
        const quizStats = await deps.caRepo.saveQuizStats(req.user!.id, parsed.data);
        res.status(200).json({ quizStats });
      } catch (err) {
        next(err);
      }
    });

    router.post('/me/migrate', requireAuth, async (req: AuthenticatedRequest, res, next) => {
      try {
        const parsed = migrateCaPersonalSchema.safeParse(req.body);
        if (!parsed.success) {
          next(
            new AppError(
              400,
              'VALIDATION_ERROR',
              'Invalid current affairs migration payload.',
              formatIssues(parsed.error.issues),
            ),
          );
          return;
        }
        const result = await deps.caRepo.migratePersonalData(req.user!.id, parsed.data);
        res.status(200).json(result);
      } catch (err) {
        next(err);
      }
    });

    // Personal bookmarks & notes
    router.get('/me/bookmarks', requireAuth, async (req: AuthenticatedRequest, res, next) => {
      try {
        const items = await deps.caRepo.listBookmarked(req.user!.id);
        res.status(200).json({ items });
      } catch (err) {
        next(err);
      }
    });

    router.post('/:id/bookmark', requireAuth, async (req: AuthenticatedRequest, res, next) => {
      try {
        const id = extractParam(req.params.id, 'id');
        const ok = await deps.caRepo.setBookmark(req.user!.id, id, true);
        if (!ok) {
          next(new AppError(404, 'ENTRY_NOT_FOUND', 'Current affairs entry not found.'));
          return;
        }
        res.status(200).json({ entryId: id, bookmarked: true });
      } catch (err) {
        next(err);
      }
    });

    router.delete('/:id/bookmark', requireAuth, async (req: AuthenticatedRequest, res, next) => {
      try {
        const id = extractParam(req.params.id, 'id');
        const ok = await deps.caRepo.setBookmark(req.user!.id, id, false);
        if (!ok) {
          next(new AppError(404, 'ENTRY_NOT_FOUND', 'Current affairs entry not found.'));
          return;
        }
        res.status(200).json({ entryId: id, bookmarked: false });
      } catch (err) {
        next(err);
      }
    });

    router.put('/:id/note', requireAuth, async (req: AuthenticatedRequest, res, next) => {
      try {
        const id = extractParam(req.params.id, 'id');
        const parsed = saveCaNoteSchema.safeParse(req.body);
        if (!parsed.success) {
          next(new AppError(400, 'VALIDATION_ERROR', 'Invalid note payload.'));
          return;
        }
        const ok = await deps.caRepo.saveNote(req.user!.id, id, parsed.data.noteText);
        if (!ok) {
          next(new AppError(404, 'ENTRY_NOT_FOUND', 'Current affairs entry not found.'));
          return;
        }
        res.status(200).json({ entryId: id, saved: true });
      } catch (err) {
        next(err);
      }
    });

    router.delete('/:id/note', requireAuth, async (req: AuthenticatedRequest, res, next) => {
      try {
        const id = extractParam(req.params.id, 'id');
        await deps.caRepo.deleteNote(req.user!.id, id);
        res.status(200).json({ entryId: id, deleted: true });
      } catch (err) {
        next(err);
      }
    });
  }

  return router;
}
