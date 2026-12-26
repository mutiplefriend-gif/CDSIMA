import {
  PLANNER_SUBJECTS,
  TASK_PRIORITIES,
  TASK_STATUSES,
  applyPlannerRoutineSchema,
  cancelRoutineOccurrenceSchema,
  createNotificationSchema,
  createPlannerRoutineSchema,
  createResourceSchema,
  createRevisionItemSchema,
  createRunLogSchema,
  createStudyTaskSchema,
  createWorkoutPlanSchema,
  differenceInDaysIso,
  isValidIsoDate,
  rescheduleStudyTaskSchema,
  updatePlannerRoutineSchema,
  updateResourceStatusSchema,
  updateRevisionItemSchema,
  updateRoutineOccurrenceSchema,
  updateStudyTaskSchema,
  updateWorkoutPlanSchema,
  type QaStatusDTO,
  type StudyTaskFilterParams,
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

function formatIssues(issues: Array<{ path: readonly PropertyKey[]; message: string }>) {
  return issues.map((issue) => ({ field: issue.path.map(String).join('.'), message: issue.message }));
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
      const filters: StudyTaskFilterParams = {};
      if (typeof req.query.subject === 'string' && (PLANNER_SUBJECTS as readonly string[]).includes(req.query.subject)) {
        filters.subject = req.query.subject as StudyTaskFilterParams['subject'];
      }
      if (typeof req.query.status === 'string' && (TASK_STATUSES as readonly string[]).includes(req.query.status)) {
        filters.status = req.query.status as StudyTaskFilterParams['status'];
      }
      if (typeof req.query.priority === 'string' && (TASK_PRIORITIES as readonly string[]).includes(req.query.priority)) {
        filters.priority = req.query.priority as StudyTaskFilterParams['priority'];
      }
      if (typeof req.query.date === 'string' && isValidIsoDate(req.query.date)) {
        filters.date = req.query.date;
      }
      if (typeof req.query.fromDate === 'string' && isValidIsoDate(req.query.fromDate)) {
        filters.fromDate = req.query.fromDate;
      }
      if (typeof req.query.toDate === 'string' && isValidIsoDate(req.query.toDate)) {
        filters.toDate = req.query.toDate;
      }
      if (typeof req.query.search === 'string' && req.query.search.trim()) {
        filters.search = req.query.search.trim().slice(0, 80);
      }
      if (
        typeof req.query.sortBy === 'string' &&
        ['scheduledDate', 'priority', 'title', 'status', 'createdAt'].includes(req.query.sortBy)
      ) {
        filters.sortBy = req.query.sortBy as StudyTaskFilterParams['sortBy'];
      }
      if (req.query.sortOrder === 'asc' || req.query.sortOrder === 'desc') {
        filters.sortOrder = req.query.sortOrder;
      }

      const items = await deps.platformRepo.listStudyTasks(
        req.user!.id,
        Object.keys(filters).length > 0 ? filters : undefined,
      );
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
      if (err instanceof Error && err.message === 'End time must be after start time.') {
        next(new AppError(400, 'VALIDATION_ERROR', err.message));
        return;
      }
      next(err);
    }
  });

  router.post('/planner/tasks/:id/reschedule', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const id = extractUuidParam(req.params.id, 'id');
      const parsed = rescheduleStudyTaskSchema.safeParse(req.body);

      if (!parsed.success) {
        next(new AppError(
          400,
          'VALIDATION_ERROR',
          'A valid scheduledDate and explicit confirmation are required.',
          formatIssues(parsed.error.issues),
        ));
        return;
      }

      const result = await deps.platformRepo.rescheduleStudyTask(
        req.user!.id,
        id,
        parsed.data.scheduledDate,
      );

      if (result.status === 'not_found') {
        next(new AppError(404, 'TASK_NOT_FOUND', 'Study task not found.'));
        return;
      }

      if (result.status === 'completed') {
        next(new AppError(409, 'TASK_ALREADY_COMPLETED', 'Completed tasks cannot be rescheduled.'));
        return;
      }

      res.status(200).json({ task: result.task });
    } catch (err) {
      next(err);
    }
  });

  router.post('/planner/tasks/:id/occurrence', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const id = extractUuidParam(req.params.id, 'id');
      const parsed = updateRoutineOccurrenceSchema.safeParse(req.body);
      if (!parsed.success) {
        next(new AppError(
          400,
          'VALIDATION_ERROR',
          'An explicit editing scope and valid fields are required.',
          formatIssues(parsed.error.issues),
        ));
        return;
      }

      const result = await deps.platformRepo.updateRoutineOccurrence(req.user!.id, id, parsed.data);
      if (result.status === 'not_found') {
        next(new AppError(404, 'TASK_NOT_FOUND', 'Study task not found.'));
        return;
      }
      if (result.status === 'not_routine_task') {
        next(new AppError(400, 'NOT_ROUTINE_OCCURRENCE', 'This task is not a routine-generated occurrence.'));
        return;
      }
      if (result.status === 'routine_not_found') {
        next(new AppError(404, 'ROUTINE_NOT_FOUND', 'Source planner routine not found.'));
        return;
      }

      res.status(200).json(result);
    } catch (err) {
      if (err instanceof Error && err.message.includes('End time must be after start time')) {
        next(new AppError(400, 'VALIDATION_ERROR', err.message));
        return;
      }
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

  // --- Planner Routine Endpoints ---
  router.get('/planner/routines', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const items = await deps.platformRepo.listPlannerRoutines(req.user!.id);
      res.status(200).json({ items });
    } catch (err) {
      next(err);
    }
  });

  router.get('/planner/routines/:id', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const id = extractUuidParam(req.params.id, 'id');
      const routine = await deps.platformRepo.getPlannerRoutineById(req.user!.id, id);
      if (!routine) {
        next(new AppError(404, 'ROUTINE_NOT_FOUND', 'Planner routine not found.'));
        return;
      }
      res.status(200).json({ routine });
    } catch (err) {
      next(err);
    }
  });

  router.post('/planner/routines', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const parsed = createPlannerRoutineSchema.safeParse(req.body);
      if (!parsed.success) {
        next(new AppError(400, 'VALIDATION_ERROR', 'Invalid planner routine payload.', formatIssues(parsed.error.issues)));
        return;
      }
      const routine = await deps.platformRepo.createPlannerRoutine(req.user!.id, parsed.data);
      res.status(201).json({ routine });
    } catch (err) {
      if (err instanceof Error && err.message.includes('Invalid IANA timezone')) {
        next(new AppError(400, 'VALIDATION_ERROR', err.message));
        return;
      }
      next(err);
    }
  });

  router.patch('/planner/routines/:id', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const id = extractUuidParam(req.params.id, 'id');
      const parsed = updatePlannerRoutineSchema.safeParse(req.body);
      if (!parsed.success) {
        next(new AppError(400, 'VALIDATION_ERROR', 'Invalid planner routine update.', formatIssues(parsed.error.issues)));
        return;
      }
      const routine = await deps.platformRepo.updatePlannerRoutine(req.user!.id, id, parsed.data);
      if (!routine) {
        next(new AppError(404, 'ROUTINE_NOT_FOUND', 'Planner routine not found.'));
        return;
      }
      res.status(200).json({ routine });
    } catch (err) {
      if (
        err instanceof Error &&
        (err.message.includes('Invalid IANA timezone') ||
          err.message.includes('End time must be after start time') ||
          err.message.includes('End date cannot be before start date') ||
          err.message.includes('Select at least one weekday'))
      ) {
        next(new AppError(400, 'VALIDATION_ERROR', err.message));
        return;
      }
      next(err);
    }
  });

  router.post('/planner/routines/:id/pause', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const id = extractUuidParam(req.params.id, 'id');
      const routine = await deps.platformRepo.pausePlannerRoutine(req.user!.id, id);
      if (!routine) {
        next(new AppError(404, 'ROUTINE_NOT_FOUND', 'Planner routine not found or already archived.'));
        return;
      }
      res.status(200).json({ routine });
    } catch (err) {
      next(err);
    }
  });

  router.post('/planner/routines/:id/resume', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const id = extractUuidParam(req.params.id, 'id');
      const routine = await deps.platformRepo.resumePlannerRoutine(req.user!.id, id);
      if (!routine) {
        next(new AppError(404, 'ROUTINE_NOT_FOUND', 'Paused planner routine not found.'));
        return;
      }
      res.status(200).json({ routine });
    } catch (err) {
      next(err);
    }
  });

  router.delete('/planner/routines/:id', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const id = extractUuidParam(req.params.id, 'id');
      const archived = await deps.platformRepo.archivePlannerRoutine(req.user!.id, id);
      if (!archived) {
        next(new AppError(404, 'ROUTINE_NOT_FOUND', 'Active planner routine not found.'));
        return;
      }
      res.status(200).json({ archived: true });
    } catch (err) {
      next(err);
    }
  });

  router.post('/planner/routines/:id/apply', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const id = extractUuidParam(req.params.id, 'id');
      const parsed = applyPlannerRoutineSchema.safeParse(req.body);

      if (!parsed.success) {
        next(new AppError(400, 'VALIDATION_ERROR', 'Provide valid fromDate and toDate values.', formatIssues(parsed.error.issues)));
        return;
      }

      const dayCount = differenceInDaysIso(parsed.data.fromDate, parsed.data.toDate);
      if (!Number.isFinite(dayCount) || dayCount < 0 || dayCount > 366) {
        next(new AppError(400, 'VALIDATION_ERROR', 'Date range must be between 0 and 366 days.'));
        return;
      }

      const result = await deps.platformRepo.applyPlannerRoutine(
        req.user!.id,
        id,
        parsed.data.fromDate,
        parsed.data.toDate,
      );

      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  });

  router.get('/planner/routines/:id/exceptions', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const id = extractUuidParam(req.params.id, 'id');
      const routine = await deps.platformRepo.getPlannerRoutineById(req.user!.id, id);
      if (!routine) {
        next(new AppError(404, 'ROUTINE_NOT_FOUND', 'Planner routine not found.'));
        return;
      }
      const items = await deps.platformRepo.listRoutineExceptions(req.user!.id, id);
      res.status(200).json({ items });
    } catch (err) {
      next(err);
    }
  });

  router.post('/planner/routines/:id/exceptions/cancel', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const id = extractUuidParam(req.params.id, 'id');
      const parsed = cancelRoutineOccurrenceSchema.safeParse(req.body);
      if (!parsed.success) {
        next(new AppError(400, 'VALIDATION_ERROR', 'Provide a valid occurrenceDate.', formatIssues(parsed.error.issues)));
        return;
      }
      const result = await deps.platformRepo.cancelRoutineOccurrence(
        req.user!.id,
        id,
        parsed.data.occurrenceDate,
        parsed.data.reason,
      );
      if (result.status === 'not_found') {
        next(new AppError(404, 'ROUTINE_NOT_FOUND', 'Planner routine not found.'));
        return;
      }
      res.status(200).json(result);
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
