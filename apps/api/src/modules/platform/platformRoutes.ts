import {
  createNotificationSchema,
  createResourceSchema,
  createRevisionItemSchema,
  createRunLogSchema,
  createStudyTaskSchema,
  createWorkoutPlanSchema,
  updateResourceStatusSchema,
  updateRevisionItemSchema,
  updateStudyTaskSchema,
  updateWorkoutPlanSchema,
  type QaStatusDTO,
} from '@cdsima/shared';
import { Router } from 'express';
import { z } from 'zod';
import { AppError } from '../../middleware/errorHandler.js';
import { AdminContentAuditModel, UserModel, UserProfileModel } from '../../db/models.js';
import { withMongoTransaction } from '../../config/db.js';
import crypto from 'node:crypto';
import type { AuthRepository } from '../auth/authRepository.js';
import { createRequireAuth, requireRole, type AuthenticatedRequest } from '../auth/authMiddleware.js';
import type { SessionStore } from '../auth/session.js';
import { IMA_ARMY_CONTENT, MEDICAL_AWARENESS_GUIDE } from './platformData.js';
import type { PlatformRepository } from './platformRepository.js';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function extractUuidParam(raw: string | string[] | undefined, name: string): string {
  if (typeof raw !== 'string' || !UUID_REGEX.test(raw.trim())) {
    throw new AppError(400, 'VALIDATION_ERROR', `Route parameter "${name}" must be a valid UUID.`);
  }
  return raw.trim();
}

function formatIssues(issues: Array<{ path: (string | number)[]; message: string }>) {
  return issues.map((issue) => ({ field: issue.path.join('.'), message: issue.message }));
}

export interface PlatformRouterDeps {
  platformRepo: PlatformRepository;
  checkDatabase: () => Promise<boolean>;
  aiConfigured: boolean;
  authRepo?: AuthRepository;
  sessionStore?: SessionStore;
  sessionSecret?: string;
}

const MIGRATION_INVENTORY: QaStatusDTO['migrationsInventory'] = [
  { file: '001_initial_schema.sql', status: 'authored_not_executed' },
  { file: '002_question_bank_attempts_and_indexes.sql', status: 'authored_not_executed' },
  { file: '003_mock_test_engine_enhancements.sql', status: 'authored_not_executed' },
  { file: '004_ssb_foundation_oir_ppdt.sql', status: 'authored_not_executed' },
  { file: '005_ssb_psychology_tests.sql', status: 'authored_not_executed' },
  { file: '006_ssb_gto_tasks.sql', status: 'authored_not_executed' },
  { file: '007_ssb_personal_interview.sql', status: 'authored_not_executed' },
  { file: '008_phase17_final_preparation_modules.sql', status: 'authored_not_executed' },
];

export function createPlatformRouter(deps: PlatformRouterDeps): Router {
  const router = Router();
  const hasAuth = Boolean(deps.authRepo && deps.sessionStore && deps.sessionSecret);
  const requireAuth = hasAuth
    ? createRequireAuth(deps.authRepo!, deps.sessionStore!, deps.sessionSecret!)
    : (_req: AuthenticatedRequest, _res: unknown, next: (e: unknown) => void) => {
        next(new AppError(401, 'UNAUTHENTICATED', 'Authentication required.'));
      };
  const requireAdmin = requireRole('editor', 'admin');

  // --- Public Educational & Catalogue Routes ---
  router.get('/fitness/exercises', async (req, res, next) => {
    try {
      const category = typeof req.query.category === 'string' && req.query.category.trim() ? req.query.category.trim() : undefined;
      const items = await deps.platformRepo.listExercises(category);
      res.status(200).json({ items });
    } catch (err) {
      next(err);
    }
  });

  router.get('/medical/guide', (_req, res) => {
    res.status(200).json(MEDICAL_AWARENESS_GUIDE);
  });

  router.get('/ima/content', (_req, res) => {
    res.status(200).json(IMA_ARMY_CONTENT);
  });

  router.get('/resources', async (req, res, next) => {
    try {
      const category = typeof req.query.category === 'string' && req.query.category.trim() ? req.query.category.trim() : undefined;
      const classification = typeof req.query.classification === 'string' && req.query.classification.trim() ? req.query.classification.trim() : undefined;
      const items = await deps.platformRepo.listResources({ category, classification, includeUnpublished: false });
      res.status(200).json({ items });
    } catch (err) {
      next(err);
    }
  });

  // --- Authenticated Fitness Endpoints ---
  router.get('/fitness/overview', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const overview = await deps.platformRepo.getFitnessOverview(req.user!.id);
      res.status(200).json({ overview });
    } catch (err) {
      next(err);
    }
  });

  router.get('/fitness/runs', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const items = await deps.platformRepo.listRunLogs(req.user!.id);
      res.status(200).json({ items });
    } catch (err) {
      next(err);
    }
  });

  router.post('/fitness/runs', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const parsed = createRunLogSchema.safeParse(req.body);
      if (!parsed.success) {
        next(new AppError(400, 'VALIDATION_ERROR', 'Invalid run log payload.', formatIssues(parsed.error.issues)));
        return;
      }
      const run = await deps.platformRepo.createRunLog(req.user!.id, parsed.data);
      res.status(201).json({ run });
    } catch (err) {
      next(err);
    }
  });

  router.get('/fitness/workouts', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const items = await deps.platformRepo.listWorkoutPlans(req.user!.id);
      res.status(200).json({ items });
    } catch (err) {
      next(err);
    }
  });

  router.post('/fitness/workouts', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const parsed = createWorkoutPlanSchema.safeParse(req.body);
      if (!parsed.success) {
        next(new AppError(400, 'VALIDATION_ERROR', 'Invalid workout plan payload.', formatIssues(parsed.error.issues)));
        return;
      }
      const workout = await deps.platformRepo.createWorkoutPlan(req.user!.id, parsed.data);
      res.status(201).json({ workout });
    } catch (err) {
      next(err);
    }
  });

  router.patch('/fitness/workouts/:id', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const id = extractUuidParam(req.params.id, 'id');
      const parsed = updateWorkoutPlanSchema.safeParse(req.body);
      if (!parsed.success) {
        next(new AppError(400, 'VALIDATION_ERROR', 'Invalid workout update payload.', formatIssues(parsed.error.issues)));
        return;
      }
      const workout = await deps.platformRepo.updateWorkoutPlan(req.user!.id, id, parsed.data);
      if (!workout) {
        next(new AppError(404, 'WORKOUT_NOT_FOUND', 'Workout plan not found.'));
        return;
      }
      res.status(200).json({ workout });
    } catch (err) {
      next(err);
    }
  });

  // --- Authenticated Study Planner Endpoints ---
  router.get('/planner/tasks', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const items = await deps.platformRepo.listStudyTasks(req.user!.id);
      res.status(200).json({ items });
    } catch (err) {
      next(err);
    }
  });

  router.post('/planner/tasks', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const parsed = createStudyTaskSchema.safeParse(req.body);
      if (!parsed.success) {
        next(new AppError(400, 'VALIDATION_ERROR', 'Invalid study task payload.', formatIssues(parsed.error.issues)));
        return;
      }
      const task = await deps.platformRepo.createStudyTask(req.user!.id, parsed.data);
      res.status(201).json({ task });
    } catch (err) {
      next(err);
    }
  });

  router.patch('/planner/tasks/:id', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const id = extractUuidParam(req.params.id, 'id');
      const parsed = updateStudyTaskSchema.safeParse(req.body);
      if (!parsed.success) {
        next(new AppError(400, 'VALIDATION_ERROR', 'Invalid study task update payload.', formatIssues(parsed.error.issues)));
        return;
      }
      const task = await deps.platformRepo.updateStudyTask(req.user!.id, id, parsed.data);
      if (!task) {
        next(new AppError(404, 'TASK_NOT_FOUND', 'Study task not found.'));
        return;
      }
      res.status(200).json({ task });
    } catch (err) {
      next(err);
    }
  });

  router.delete('/planner/tasks/:id', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const id = extractUuidParam(req.params.id, 'id');
      const ok = await deps.platformRepo.deleteStudyTask(req.user!.id, id);
      if (!ok) {
        next(new AppError(404, 'TASK_NOT_FOUND', 'Study task not found.'));
        return;
      }
      res.status(200).json({ deleted: true });
    } catch (err) {
      next(err);
    }
  });

  // --- Authenticated Revision System Endpoints ---
  router.get('/revision/items', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const items = await deps.platformRepo.listRevisionItems(req.user!.id);
      res.status(200).json({ items });
    } catch (err) {
      next(err);
    }
  });

  router.post('/revision/items', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const parsed = createRevisionItemSchema.safeParse(req.body);
      if (!parsed.success) {
        next(new AppError(400, 'VALIDATION_ERROR', 'Invalid revision item payload.', formatIssues(parsed.error.issues)));
        return;
      }
      const item = await deps.platformRepo.createRevisionItem(req.user!.id, parsed.data);
      res.status(201).json({ item });
    } catch (err) {
      next(err);
    }
  });

  router.patch('/revision/items/:id', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const id = extractUuidParam(req.params.id, 'id');
      const parsed = updateRevisionItemSchema.safeParse(req.body);
      if (!parsed.success) {
        next(new AppError(400, 'VALIDATION_ERROR', 'Invalid revision update payload.', formatIssues(parsed.error.issues)));
        return;
      }
      const item = await deps.platformRepo.updateRevisionItem(req.user!.id, id, parsed.data);
      if (!item) {
        next(new AppError(404, 'REVISION_NOT_FOUND', 'Revision item not found.'));
        return;
      }
      res.status(200).json({ item });
    } catch (err) {
      next(err);
    }
  });

  router.delete('/revision/items/:id', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const id = extractUuidParam(req.params.id, 'id');
      const ok = await deps.platformRepo.deleteRevisionItem(req.user!.id, id);
      if (!ok) {
        next(new AppError(404, 'REVISION_NOT_FOUND', 'Revision item not found.'));
        return;
      }
      res.status(200).json({ deleted: true });
    } catch (err) {
      next(err);
    }
  });

  // --- Authenticated Analytics Summary ---
  router.get('/analytics/summary', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const summary = await deps.platformRepo.getAnalyticsSummary(req.user!.id);
      res.status(200).json({ summary });
    } catch (err) {
      next(err);
    }
  });

  // --- Authenticated In-App Notifications ---
  router.get('/notifications', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const items = await deps.platformRepo.listNotifications(req.user!.id);
      res.status(200).json({ items });
    } catch (err) {
      next(err);
    }
  });

  router.post('/notifications', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const parsed = createNotificationSchema.safeParse(req.body);
      if (!parsed.success) {
        next(new AppError(400, 'VALIDATION_ERROR', 'Invalid notification payload.', formatIssues(parsed.error.issues)));
        return;
      }
      const notification = await deps.platformRepo.createNotification(req.user!.id, parsed.data);
      res.status(201).json({ notification });
    } catch (err) {
      next(err);
    }
  });

  router.post('/notifications/read-all', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const count = await deps.platformRepo.markAllNotificationsRead(req.user!.id);
      res.status(200).json({ markedRead: count });
    } catch (err) {
      next(err);
    }
  });

  router.patch('/notifications/:id/read', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const id = extractUuidParam(req.params.id, 'id');
      const ok = await deps.platformRepo.markNotificationRead(req.user!.id, id);
      if (!ok) {
        next(new AppError(404, 'NOTIFICATION_NOT_FOUND', 'Notification not found.'));
        return;
      }
      res.status(200).json({ read: true });
    } catch (err) {
      next(err);
    }
  });

  router.patch('/notifications/:id/dismiss', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const id = extractUuidParam(req.params.id, 'id');
      const ok = await deps.platformRepo.dismissNotification(req.user!.id, id);
      if (!ok) {
        next(new AppError(404, 'NOTIFICATION_NOT_FOUND', 'Notification not found.'));
        return;
      }
      res.status(200).json({ dismissed: true });
    } catch (err) {
      next(err);
    }
  });

  // --- RBAC-Protected Admin CMS Routes ---
  router.get('/admin/resources', requireAuth, requireAdmin, async (_req, res, next) => {
    try {
      const items = await deps.platformRepo.listResources({ includeUnpublished: true });
      res.status(200).json({ items });
    } catch (err) {
      next(err);
    }
  });

  router.post('/admin/resources', requireAuth, requireAdmin, async (req: AuthenticatedRequest, res, next) => {
    try {
      const parsed = createResourceSchema.safeParse(req.body);
      if (!parsed.success) {
        next(new AppError(400, 'VALIDATION_ERROR', 'Invalid resource payload.', formatIssues(parsed.error.issues)));
        return;
      }
      const resource = await deps.platformRepo.createResource(req.user!.id, parsed.data);
      res.status(201).json({ resource });
    } catch (err) {
      next(err);
    }
  });

  router.patch('/admin/resources/:id', requireAuth, requireAdmin, async (req: AuthenticatedRequest, res, next) => {
    try {
      const id = extractUuidParam(req.params.id, 'id');
      const parsed = updateResourceStatusSchema.safeParse(req.body);
      if (!parsed.success) {
        next(new AppError(400, 'VALIDATION_ERROR', 'Invalid resource status payload.', formatIssues(parsed.error.issues)));
        return;
      }
      const resource = await deps.platformRepo.updateResourceStatus(req.user!.id, id, parsed.data);
      if (!resource) {
        next(new AppError(404, 'RESOURCE_NOT_FOUND', 'Resource not found.'));
        return;
      }
      res.status(200).json({ resource });
    } catch (err) {
      next(err);
    }
  });

  router.get('/admin/audit', requireAuth, requireAdmin, async (_req, res, next) => {
    try {
      const items = await deps.platformRepo.listAdminAudit();
      res.status(200).json({ items });
    } catch (err) {
      next(err);
    }
  });

  router.get('/admin/users', requireAuth, requireRole('admin'), async (_req, res, next) => {
    try {
      const [users, profiles] = await Promise.all([
        UserModel.find({})
          .select('_id email role isActive lastLoginAt createdAt')
          .sort({ createdAt: -1 })
          .limit(200)
          .lean()
          .exec(),
        UserProfileModel.find({}).select('_id fullName targetAcademy').lean().exec(),
      ]);
      const pMap = new Map(profiles.map((p) => [p._id, p]));
      res.status(200).json({
        items: users.map((u) => {
          const p = pMap.get(u._id);
          return {
            id: u._id,
            email: u.email,
            fullName: p?.fullName ?? '',
            targetAcademy: p?.targetAcademy ?? 'IMA',
            role: u.role,
            isActive: u.isActive,
            lastLoginAt: u.lastLoginAt ? u.lastLoginAt.toISOString() : null,
            createdAt: u.createdAt.toISOString(),
          };
        }),
      });
    } catch (err) {
      next(err);
    }
  });

  const updateRoleSchema = z.object({
    role: z.enum(['aspirant', 'editor', 'admin']),
    note: z.string().trim().max(240).optional().default('Role updated via Admin CMS'),
  });

  router.patch('/admin/users/:id/role', requireAuth, requireRole('admin'), async (req: AuthenticatedRequest, res, next) => {
    try {
      const targetId = extractUuidParam(req.params.id, 'id');
      const parsed = updateRoleSchema.safeParse(req.body);
      if (!parsed.success) {
        next(new AppError(400, 'VALIDATION_ERROR', 'Invalid role update payload.', formatIssues(parsed.error.issues)));
        return;
      }
      if (targetId === req.user!.id && parsed.data.role !== 'admin') {
        next(new AppError(400, 'SELF_DEMOTION_BLOCKED', 'Admins cannot remove their own admin role.'));
        return;
      }
      const updated = await withMongoTransaction(async (session) => {
        const user = await UserModel.findByIdAndUpdate(
          targetId,
          { $set: { role: parsed.data.role, updatedAt: new Date() } },
          { returnDocument: 'after', session },
        )
          .select('_id email role isActive createdAt')
          .lean()
          .exec();
        if (!user) return null;
        await AdminContentAuditModel.create(
          [
            {
              _id: crypto.randomUUID(),
              actorUserId: req.user!.id,
              entityType: 'user_role',
              entityId: user._id,
              action: `role:${parsed.data.role}`,
              note: parsed.data.note,
              createdAt: new Date(),
            },
          ],
          { session },
        );
        return user;
      });
      if (!updated) {
        next(new AppError(404, 'USER_NOT_FOUND', 'User not found.'));
        return;
      }
      res.status(200).json({
        user: {
          id: updated._id,
          email: updated.email,
          role: updated.role,
          isActive: updated.isActive,
          createdAt: updated.createdAt.toISOString(),
        },
      });
    } catch (err) {
      next(err);
    }
  });

  // --- RBAC-Protected QA Status Route (No secrets/credentials/SQL leaked) ---
  router.get('/qa/status', requireAuth, requireAdmin, async (_req, res, next) => {
    try {
      const databaseConnected = await deps.checkDatabase();
      const status: QaStatusDTO = {
        apiStatus: 'ok',
        databaseConnected,
        aiConfigured: deps.aiConfigured,
        nodeEnv: process.env.NODE_ENV ?? 'development',
        migrationsInventory: MIGRATION_INVENTORY,
        knownBlockers: [
          ...(deps.aiConfigured
            ? []
            : [
                {
                  id: 'AI-CFG',
                  summary: 'AI_PROVIDER and AI_API_KEY are not configured; AI Mentor returns honest 503 AI_NOT_CONFIGURED.',
                },
              ]),
          {
            id: 'DATA-PYQ',
            summary: 'Official UPSC PYQ papers are not bundled (zero fabricated PYQs). MongoDB 9.0.4 rs0 is the active database; historical SQL migrations 001–008 are preserved read-only.',
          },
        ],
        timestamp: new Date().toISOString(),
      };
      res.status(200).json({ status });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
