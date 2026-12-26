import crypto from 'node:crypto';
import {
  addDaysIso,
  computeAveragePaceMinPerKm,
  computeOccurrenceKey,
  getOccurrenceDates,
  isValidIanaTimezone,
  isValidIsoDate,
  localDateTimeToUtcIso,
  type AdminAuditEntryDTO,
  type AnalyticsSummaryDTO,
  type CreateNotificationInput,
  type CreatePlannerRoutineInput,
  type CreateResourceInput,
  type CreateRevisionItemInput,
  type CreateRunLogInput,
  type CreateStudyTaskInput,
  type CreateWorkoutPlanInput,
  type FitnessExerciseDTO,
  type FitnessOverviewDTO,
  type NotificationDTO,
  type PlannerRoutineDTO,
  type PlannerRoutineExceptionDTO,
  type ResourceItemDTO,
  type RevisionItemDTO,
  type RoutineStatus,
  type RunLogDTO,
  type StudyTaskDTO,
  type StudyTaskFilterParams,
  type UpdatePlannerRoutineInput,
  type UpdateResourceStatusInput,
  type UpdateRevisionItemInput,
  type UpdateRoutineOccurrenceInput,
  type UpdateStudyTaskInput,
  type UpdateWorkoutPlanInput,
  type WorkoutPlanDTO,
} from '@cdsima/shared';
import { withMongoTransaction } from '../../config/db.js';
import {
  AdminContentAuditModel,
  FitnessExerciseModel,
  GtoAttemptModel,
  GtoObstacleLogModel,
  InterviewAttemptModel,
  NotificationModel,
  OirAttemptModel,
  PlannerRoutineExceptionModel,
  PlannerRoutineModel,
  PlatformResourceModel,
  PpdtAttemptModel,
  TestResultModel,
  PsychologyAttemptModel,
  RevisionItemModel,
  RunLogModel,
  StudyTaskModel,
  WorkoutPlanModel,
} from '../../db/models.js';

export type RescheduleTaskResult =
  | { status: 'updated'; task: StudyTaskDTO }
  | { status: 'completed' }
  | { status: 'not_found' };

export type CancelOccurrenceResult =
  | { status: 'cancelled'; exception: PlannerRoutineExceptionDTO; deletedTask: boolean }
  | { status: 'completed_preserved'; exception: PlannerRoutineExceptionDTO }
  | { status: 'not_found' };

export type UpdateOccurrenceResult =
  | {
      status: 'updated';
      scope: UpdateRoutineOccurrenceInput['scope'];
      task?: StudyTaskDTO;
      routine?: PlannerRoutineDTO;
      newRoutine?: PlannerRoutineDTO;
      exception?: PlannerRoutineExceptionDTO;
      updatedFutureTasks?: number;
    }
  | { status: 'not_found' }
  | { status: 'not_routine_task' }
  | { status: 'routine_not_found' };

export interface PlatformRepository {
  listExercises(category?: string): Promise<FitnessExerciseDTO[]>;
  listResources(params: {
    category?: string;
    classification?: string;
    includeUnpublished?: boolean;
  }): Promise<ResourceItemDTO[]>;

  getFitnessOverview(userId: string): Promise<FitnessOverviewDTO>;
  listRunLogs(userId: string): Promise<RunLogDTO[]>;
  createRunLog(userId: string, input: CreateRunLogInput): Promise<RunLogDTO>;
  listWorkoutPlans(userId: string): Promise<WorkoutPlanDTO[]>;
  createWorkoutPlan(userId: string, input: CreateWorkoutPlanInput): Promise<WorkoutPlanDTO>;
  updateWorkoutPlan(userId: string, id: string, input: UpdateWorkoutPlanInput): Promise<WorkoutPlanDTO | null>;

  listStudyTasks(userId: string, filters?: StudyTaskFilterParams): Promise<StudyTaskDTO[]>;
  getStudyTaskById(userId: string, id: string): Promise<StudyTaskDTO | null>;
  createStudyTask(userId: string, input: CreateStudyTaskInput): Promise<StudyTaskDTO>;
  updateStudyTask(userId: string, id: string, input: UpdateStudyTaskInput): Promise<StudyTaskDTO | null>;
  deleteStudyTask(userId: string, id: string): Promise<boolean>;
  rescheduleStudyTask(userId: string, id: string, scheduledDate: string): Promise<RescheduleTaskResult>;

  listPlannerRoutines(userId: string): Promise<PlannerRoutineDTO[]>;
  getPlannerRoutineById(userId: string, id: string): Promise<PlannerRoutineDTO | null>;
  createPlannerRoutine(userId: string, input: CreatePlannerRoutineInput): Promise<PlannerRoutineDTO>;
  updatePlannerRoutine(userId: string, id: string, input: UpdatePlannerRoutineInput): Promise<PlannerRoutineDTO | null>;
  pausePlannerRoutine(userId: string, id: string): Promise<PlannerRoutineDTO | null>;
  resumePlannerRoutine(userId: string, id: string): Promise<PlannerRoutineDTO | null>;
  archivePlannerRoutine(userId: string, id: string): Promise<boolean>;
  applyPlannerRoutine(userId: string, id: string, fromDate: string, toDate: string): Promise<{ created: number; skipped: number }>;

  listRoutineExceptions(userId: string, routineId?: string): Promise<PlannerRoutineExceptionDTO[]>;
  cancelRoutineOccurrence(userId: string, routineId: string, occurrenceDate: string, reason?: string): Promise<CancelOccurrenceResult>;
  updateRoutineOccurrence(userId: string, taskId: string, input: UpdateRoutineOccurrenceInput): Promise<UpdateOccurrenceResult>;

  listRevisionItems(userId: string): Promise<RevisionItemDTO[]>;
  createRevisionItem(userId: string, input: CreateRevisionItemInput): Promise<RevisionItemDTO>;
  updateRevisionItem(userId: string, id: string, input: UpdateRevisionItemInput): Promise<RevisionItemDTO | null>;
  deleteRevisionItem(userId: string, id: string): Promise<boolean>;

  listNotifications(userId: string): Promise<NotificationDTO[]>;
  createNotification(userId: string, input: CreateNotificationInput): Promise<NotificationDTO>;
  markNotificationRead(userId: string, id: string): Promise<boolean>;
  markAllNotificationsRead(userId: string): Promise<number>;
  dismissNotification(userId: string, id: string): Promise<boolean>;

  getAnalyticsSummary(userId: string): Promise<AnalyticsSummaryDTO>;

  createResource(actorUserId: string, input: CreateResourceInput): Promise<ResourceItemDTO>;
  updateResourceStatus(actorUserId: string, id: string, input: UpdateResourceStatusInput): Promise<ResourceItemDTO | null>;
  listAdminAudit(): Promise<AdminAuditEntryDTO[]>;
}

const PRIORITY_RANK: Record<string, number> = { high: 3, medium: 2, low: 1 };
const STATUS_RANK: Record<string, number> = { pending: 1, in_progress: 2, completed: 3 };

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function computeTaskBounds(
  scheduledDate: string,
  startTime: string | null | undefined,
  endTime: string | null | undefined,
  timezone: string | null | undefined,
): { startAt: Date | null; endAt: Date | null } {
  if (!timezone || !isValidIanaTimezone(timezone) || !isValidIsoDate(scheduledDate)) {
    return { startAt: null, endAt: null };
  }
  const startAt = startTime
    ? new Date(localDateTimeToUtcIso(scheduledDate, startTime, timezone).utcIso)
    : null;
  const endAt = endTime
    ? new Date(localDateTimeToUtcIso(scheduledDate, endTime, timezone).utcIso)
    : null;
  return { startAt, endAt };
}

function extractOccurrenceDate(occurrenceKey: string | null | undefined, fallbackDate: string): string {
  if (!occurrenceKey) return fallbackDate;
  const parts = occurrenceKey.split(':');
  const candidate = parts[parts.length - 1] ?? '';
  return isValidIsoDate(candidate) ? candidate : fallbackDate;
}

export class MongoPlatformRepository implements PlatformRepository {
  private mapStudyTask(r: {
    _id: string;
    title: string;
    subject: string;
    topic: string;
    scheduledDate: string;
    deadline?: string | null;
    startTime?: string | null;
    endTime?: string | null;
    estimatedDurationMinutes?: number | null;
    timezone?: string | null;
    startAt?: Date | null;
    endAt?: Date | null;
    routineId?: string | null;
    occurrenceKey?: string | null;
    isException?: boolean;
    priority: string;
    status: string;
    notes: string;
    createdAt: Date;
    updatedAt: Date;
  }): StudyTaskDTO {
    return {
      id: r._id,
      title: r.title,
      subject: r.subject as StudyTaskDTO['subject'],
      topic: r.topic,
      scheduledDate: r.scheduledDate,
      deadline: r.deadline ?? null,
      startTime: r.startTime ?? null,
      endTime: r.endTime ?? null,
      estimatedDurationMinutes: r.estimatedDurationMinutes ?? null,
      timezone: r.timezone ?? null,
      startAt: r.startAt ? r.startAt.toISOString() : null,
      endAt: r.endAt ? r.endAt.toISOString() : null,
      routineId: r.routineId ?? null,
      occurrenceKey: r.occurrenceKey ?? null,
      isException: Boolean(r.isException),
      priority: r.priority as StudyTaskDTO['priority'],
      status: r.status as StudyTaskDTO['status'],
      notes: r.notes,
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
    };
  }

  private mapPlannerRoutine(r: {
    _id: string;
    userId: string;
    title: string;
    mode: string;
    subject: string;
    topic: string;
    notes: string;
    priority: string;
    startTime: string | null;
    endTime: string | null;
    estimatedDurationMinutes: number | null;
    timezone: string;
    repeatType: string;
    repeatInterval: number;
    daysOfWeek: number[];
    startDate: string;
    endDate: string | null;
    isActive: boolean;
    status?: string;
    createdAt: Date;
    updatedAt: Date;
  }): PlannerRoutineDTO {
    const derivedStatus: RoutineStatus =
      r.status === 'active' || r.status === 'paused' || r.status === 'archived'
        ? r.status
        : r.isActive
          ? 'active'
          : 'paused';
    return {
      id: r._id,
      userId: r.userId,
      title: r.title,
      mode: r.mode as PlannerRoutineDTO['mode'],
      subject: r.subject as PlannerRoutineDTO['subject'],
      topic: r.topic,
      notes: r.notes,
      priority: r.priority as PlannerRoutineDTO['priority'],
      startTime: r.startTime ?? null,
      endTime: r.endTime ?? null,
      estimatedDurationMinutes: r.estimatedDurationMinutes ?? null,
      timezone: r.timezone,
      repeatType: r.repeatType as PlannerRoutineDTO['repeatType'],
      repeatInterval: r.repeatInterval,
      daysOfWeek: r.daysOfWeek,
      startDate: r.startDate,
      endDate: r.endDate ?? null,
      isActive: derivedStatus === 'active',
      status: derivedStatus,
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
    };
  }

  private mapRoutineException(r: {
    _id: string;
    userId: string;
    routineId: string;
    occurrenceKey: string;
    occurrenceDate: string;
    exceptionType: string;
    taskId?: string | null;
    reason?: string;
    overrideData?: Record<string, unknown> | null;
    createdAt: Date;
    updatedAt: Date;
  }): PlannerRoutineExceptionDTO {
    return {
      id: r._id,
      userId: r.userId,
      routineId: r.routineId,
      occurrenceKey: r.occurrenceKey,
      occurrenceDate: r.occurrenceDate,
      exceptionType: r.exceptionType as PlannerRoutineExceptionDTO['exceptionType'],
      taskId: r.taskId ?? null,
      reason: r.reason ?? '',
      overrideData: (r.overrideData ?? null) as Record<string, unknown> | null,
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
    };
  }

  async listExercises(category?: string): Promise<FitnessExerciseDTO[]> {
    const query = category ? { category } : {};
    const docs = await FitnessExerciseModel.find(query)
      .sort({ displayOrder: 1, _id: 1 })
      .lean()
      .exec();
    return docs.map((r) => ({
      id: r._id,
      slug: r.slug,
      name: r.name,
      category: r.category as FitnessExerciseDTO['category'],
      difficulty: r.difficulty as FitnessExerciseDTO['difficulty'],
      description: r.description,
      instructions: r.instructions,
      safetyPrecautions: r.safetyPrecautions,
      beginnerModification: r.beginnerModification,
      progressionGuidance: r.progressionGuidance,
      commonMistakes: r.commonMistakes,
    }));
  }

  async listResources(params: {
    category?: string;
    classification?: string;
    includeUnpublished?: boolean;
  }): Promise<ResourceItemDTO[]> {
    const query: Record<string, unknown> = {};
    if (!params.includeUnpublished) query.isPublished = true;
    if (params.category) query.category = params.category;
    if (params.classification) query.classification = params.classification;

    const docs = await PlatformResourceModel.find(query)
      .sort({ category: 1, title: 1 })
      .lean()
      .exec();
    return docs.map((r) => ({
      id: r._id,
      title: r.title,
      description: r.description,
      category: r.category,
      resourceType: r.resourceType,
      source: r.source,
      url: r.url,
      classification: r.classification as ResourceItemDTO['classification'],
      verificationDate: r.verificationDate ?? null,
      isPublished: r.isPublished,
    }));
  }

  async getFitnessOverview(userId: string): Promise<FitnessOverviewDTO> {
    const [completedRuns, plannedCount, completedWorkouts] = await Promise.all([
      RunLogModel.find({ userId, completionStatus: 'completed' }).lean().exec(),
      WorkoutPlanModel.countDocuments({ userId, status: 'planned' }).exec(),
      WorkoutPlanModel.countDocuments({ userId, status: 'completed' }).exec(),
    ]);

    const totalDistanceKm = Number(
      completedRuns.reduce((sum, r) => sum + r.distanceKm, 0).toFixed(2),
    );
    const bestPaceMinPerKm =
      completedRuns.length > 0
        ? Math.min(...completedRuns.map((r) => r.avgPaceMinPerKm))
        : null;

    return {
      totalRuns: completedRuns.length,
      totalDistanceKm,
      bestPaceMinPerKm,
      plannedWorkouts: plannedCount,
      completedWorkouts,
    };
  }

  async listRunLogs(userId: string): Promise<RunLogDTO[]> {
    const docs = await RunLogModel.find({ userId })
      .sort({ runDate: -1, createdAt: -1 })
      .limit(100)
      .lean()
      .exec();
    return docs.map((r) => ({
      id: r._id,
      runDate: r.runDate,
      distanceKm: r.distanceKm,
      durationSeconds: r.durationSeconds,
      avgPaceMinPerKm: r.avgPaceMinPerKm,
      perceivedEffort: r.perceivedEffort,
      completionStatus: r.completionStatus as RunLogDTO['completionStatus'],
      notes: r.notes,
      createdAt: r.createdAt.toISOString(),
    }));
  }

  async createRunLog(userId: string, input: CreateRunLogInput): Promise<RunLogDTO> {
    const pace = computeAveragePaceMinPerKm(input.distanceKm, input.durationSeconds);
    const created = await RunLogModel.create({
      _id: crypto.randomUUID(),
      userId,
      runDate: input.runDate,
      distanceKm: input.distanceKm,
      durationSeconds: input.durationSeconds,
      avgPaceMinPerKm: pace,
      perceivedEffort: input.perceivedEffort,
      completionStatus: input.completionStatus,
      notes: input.notes,
      createdAt: new Date(),
    });
    return {
      id: created._id,
      runDate: created.runDate,
      distanceKm: created.distanceKm,
      durationSeconds: created.durationSeconds,
      avgPaceMinPerKm: created.avgPaceMinPerKm,
      perceivedEffort: created.perceivedEffort,
      completionStatus: created.completionStatus as RunLogDTO['completionStatus'],
      notes: created.notes,
      createdAt: created.createdAt.toISOString(),
    };
  }

  async listWorkoutPlans(userId: string): Promise<WorkoutPlanDTO[]> {
    const docs = await WorkoutPlanModel.find({ userId })
      .sort({ scheduledDate: -1, createdAt: -1 })
      .limit(100)
      .lean()
      .exec();
    return docs.map((r) => ({
      id: r._id,
      title: r.title,
      scheduledDate: r.scheduledDate,
      targetArea: r.targetArea as WorkoutPlanDTO['targetArea'],
      targetDetails: r.targetDetails,
      status: r.status as WorkoutPlanDTO['status'],
      notes: r.notes,
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
    }));
  }

  async createWorkoutPlan(userId: string, input: CreateWorkoutPlanInput): Promise<WorkoutPlanDTO> {
    const created = await WorkoutPlanModel.create({
      _id: crypto.randomUUID(),
      userId,
      title: input.title,
      scheduledDate: input.scheduledDate,
      targetArea: input.targetArea,
      targetDetails: input.targetDetails,
      status: 'planned',
      notes: input.notes,
    });
    return {
      id: created._id,
      title: created.title,
      scheduledDate: created.scheduledDate,
      targetArea: created.targetArea as WorkoutPlanDTO['targetArea'],
      targetDetails: created.targetDetails,
      status: created.status as WorkoutPlanDTO['status'],
      notes: created.notes,
      createdAt: created.createdAt.toISOString(),
      updatedAt: created.updatedAt.toISOString(),
    };
  }

  async updateWorkoutPlan(
    userId: string,
    id: string,
    input: UpdateWorkoutPlanInput,
  ): Promise<WorkoutPlanDTO | null> {
    const setFields: Record<string, unknown> = { status: input.status, updatedAt: new Date() };
    if (input.notes !== undefined) setFields.notes = input.notes;
    const r = await WorkoutPlanModel.findOneAndUpdate(
      { _id: id, userId },
      { $set: setFields },
      { new: true, runValidators: true },
    )
      .lean()
      .exec();
    if (!r) return null;
    return {
      id: r._id,
      title: r.title,
      scheduledDate: r.scheduledDate,
      targetArea: r.targetArea as WorkoutPlanDTO['targetArea'],
      targetDetails: r.targetDetails,
      status: r.status as WorkoutPlanDTO['status'],
      notes: r.notes,
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
    };
  }

  // --- Study Tasks ---
  async listStudyTasks(userId: string, filters?: StudyTaskFilterParams): Promise<StudyTaskDTO[]> {
    const query: Record<string, unknown> = { userId };
    if (filters?.subject) query.subject = filters.subject;
    if (filters?.status) query.status = filters.status;
    if (filters?.priority) query.priority = filters.priority;
    if (filters?.date) {
      query.scheduledDate = filters.date;
    } else if (filters?.fromDate || filters?.toDate) {
      const range: Record<string, string> = {};
      if (filters.fromDate) range.$gte = filters.fromDate;
      if (filters.toDate) range.$lte = filters.toDate;
      query.scheduledDate = range;
    }
    if (filters?.search && filters.search.trim().length > 0) {
      const safe = escapeRegex(filters.search.trim().slice(0, 80));
      query.$or = [
        { title: { $regex: safe, $options: 'i' } },
        { topic: { $regex: safe, $options: 'i' } },
        { notes: { $regex: safe, $options: 'i' } },
      ];
    }

    const docs = await StudyTaskModel.find(query)
      .sort({ scheduledDate: 1, startTime: 1, createdAt: -1 })
      .limit(500)
      .lean()
      .exec();

    const mapped = docs.map((r) => this.mapStudyTask(r));

    if (filters?.sortBy) {
      const dir = filters.sortOrder === 'desc' ? -1 : 1;
      mapped.sort((a, b) => {
        switch (filters.sortBy) {
          case 'priority':
            return ((PRIORITY_RANK[a.priority] ?? 0) - (PRIORITY_RANK[b.priority] ?? 0)) * dir;
          case 'status':
            return ((STATUS_RANK[a.status] ?? 0) - (STATUS_RANK[b.status] ?? 0)) * dir;
          case 'title':
            return a.title.localeCompare(b.title) * dir;
          case 'createdAt':
            return a.createdAt.localeCompare(b.createdAt) * dir;
          case 'scheduledDate':
          default:
            return (
              a.scheduledDate.localeCompare(b.scheduledDate) ||
              (a.startTime ?? '99:99').localeCompare(b.startTime ?? '99:99')
            ) * dir;
        }
      });
    }

    return mapped;
  }

  async getStudyTaskById(userId: string, id: string): Promise<StudyTaskDTO | null> {
    const doc = await StudyTaskModel.findOne({ _id: id, userId }).lean().exec();
    return doc ? this.mapStudyTask(doc) : null;
  }

  async createStudyTask(userId: string, input: CreateStudyTaskInput): Promise<StudyTaskDTO> {
    const timezone = input.timezone ?? null;
    const { startAt, endAt } = computeTaskBounds(
      input.scheduledDate,
      input.startTime,
      input.endTime,
      timezone,
    );
    const created = await StudyTaskModel.create({
      _id: crypto.randomUUID(),
      userId,
      title: input.title,
      subject: input.subject,
      topic: input.topic,
      scheduledDate: input.scheduledDate,
      deadline: input.deadline ?? null,
      startTime: input.startTime ?? null,
      endTime: input.endTime ?? null,
      estimatedDurationMinutes: input.estimatedDurationMinutes ?? null,
      timezone,
      startAt,
      endAt,
      routineId: null,
      occurrenceKey: null,
      isException: false,
      priority: input.priority,
      status: 'pending',
      notes: input.notes,
    });
    return this.mapStudyTask(created);
  }

  async updateStudyTask(
    userId: string,
    id: string,
    input: UpdateStudyTaskInput,
  ): Promise<StudyTaskDTO | null> {
    const cur = await StudyTaskModel.findOne({ _id: id, userId }).lean().exec();
    if (!cur) return null;

    const nextDate = input.scheduledDate ?? cur.scheduledDate;
    const nextStartTime = input.startTime !== undefined ? input.startTime : cur.startTime;
    const nextEndTime = input.endTime !== undefined ? input.endTime : cur.endTime;
    const nextTimezone = input.timezone !== undefined ? input.timezone : cur.timezone;

    if (nextStartTime && nextEndTime && nextEndTime <= nextStartTime) {
      throw new Error('End time must be after start time.');
    }

    const { startAt, endAt } = computeTaskBounds(nextDate, nextStartTime, nextEndTime, nextTimezone);

    const r = await StudyTaskModel.findOneAndUpdate(
      { _id: id, userId },
      {
        $set: {
          title: input.title ?? cur.title,
          subject: input.subject ?? cur.subject,
          topic: input.topic ?? cur.topic,
          scheduledDate: nextDate,
          deadline: input.deadline !== undefined ? input.deadline : cur.deadline,
          startTime: nextStartTime ?? null,
          endTime: nextEndTime ?? null,
          estimatedDurationMinutes:
            input.estimatedDurationMinutes !== undefined
              ? input.estimatedDurationMinutes
              : cur.estimatedDurationMinutes,
          timezone: nextTimezone ?? null,
          startAt,
          endAt,
          priority: input.priority ?? cur.priority,
          status: input.status ?? cur.status,
          notes: input.notes ?? cur.notes,
          updatedAt: new Date(),
        },
      },
      { new: true, runValidators: true },
    )
      .lean()
      .exec();
    if (!r) return null;
    return this.mapStudyTask(r);
  }

  async rescheduleStudyTask(
    userId: string,
    id: string,
    scheduledDate: string,
  ): Promise<RescheduleTaskResult> {
    const cur = await StudyTaskModel.findOne({ _id: id, userId }).lean().exec();
    if (!cur) return { status: 'not_found' };
    if (cur.status === 'completed') return { status: 'completed' };

    const { startAt, endAt } = computeTaskBounds(
      scheduledDate,
      cur.startTime,
      cur.endTime,
      cur.timezone,
    );

    const r = await StudyTaskModel.findOneAndUpdate(
      {
        _id: id,
        userId,
        status: { $ne: 'completed' },
      },
      {
        $set: {
          scheduledDate,
          startAt,
          endAt,
          isException: cur.routineId ? true : cur.isException,
          updatedAt: new Date(),
        },
      },
      { new: true, runValidators: true },
    )
      .lean()
      .exec();

    if (r) {
      if (cur.routineId && cur.occurrenceKey) {
        const occurrenceDate = extractOccurrenceDate(cur.occurrenceKey, cur.scheduledDate);
        await PlannerRoutineExceptionModel.findOneAndUpdate(
          { userId, routineId: cur.routineId, occurrenceKey: cur.occurrenceKey },
          {
            $set: {
              occurrenceDate,
              exceptionType: 'overridden',
              taskId: r._id,
              reason: `Rescheduled to ${scheduledDate}`,
              overrideData: { scheduledDate },
              updatedAt: new Date(),
            },
            $setOnInsert: { _id: crypto.randomUUID() },
          },
          { upsert: true, new: true },
        ).exec();
      }
      return { status: 'updated', task: this.mapStudyTask(r) };
    }

    const existing = await StudyTaskModel.findOne({ _id: id, userId })
      .select({ status: 1 })
      .lean()
      .exec();
    if (!existing) return { status: 'not_found' };
    if (existing.status === 'completed') return { status: 'completed' };
    return { status: 'not_found' };
  }

  async deleteStudyTask(userId: string, id: string): Promise<boolean> {
    const existing = await StudyTaskModel.findOne({ _id: id, userId }).lean().exec();
    if (!existing) return false;

    const res = await StudyTaskModel.deleteOne({ _id: id, userId }).exec();
    if (res.deletedCount === 0) return false;

    // Record durable cancelled exception so regenerating the routine will not resurrect this occurrence.
    if (existing.routineId && existing.occurrenceKey) {
      const occurrenceDate = extractOccurrenceDate(existing.occurrenceKey, existing.scheduledDate);
      await PlannerRoutineExceptionModel.findOneAndUpdate(
        { userId, routineId: existing.routineId, occurrenceKey: existing.occurrenceKey },
        {
          $set: {
            occurrenceDate,
            exceptionType: 'cancelled',
            taskId: null,
            reason: 'Deleted by user',
            overrideData: null,
            updatedAt: new Date(),
          },
          $setOnInsert: { _id: crypto.randomUUID() },
        },
        { upsert: true, new: true },
      ).exec();
    }

    return true;
  }

  // --- Planner Routines ---
  async listPlannerRoutines(userId: string): Promise<PlannerRoutineDTO[]> {
    const docs = await PlannerRoutineModel.find({ userId })
      .sort({ isActive: -1, startDate: 1, createdAt: -1 })
      .lean()
      .exec();

    return docs.map((r) => this.mapPlannerRoutine(r));
  }

  async getPlannerRoutineById(userId: string, id: string): Promise<PlannerRoutineDTO | null> {
    const doc = await PlannerRoutineModel.findOne({ _id: id, userId }).lean().exec();
    return doc ? this.mapPlannerRoutine(doc) : null;
  }

  async createPlannerRoutine(
    userId: string,
    input: CreatePlannerRoutineInput,
  ): Promise<PlannerRoutineDTO> {
    if (!isValidIanaTimezone(input.timezone)) {
      throw new Error('Invalid IANA timezone.');
    }

    const created = await PlannerRoutineModel.create({
      _id: crypto.randomUUID(),
      userId,
      ...input,
      startTime: input.startTime ?? null,
      endTime: input.endTime ?? null,
      estimatedDurationMinutes: input.estimatedDurationMinutes ?? null,
      endDate: input.endDate ?? null,
      isActive: true,
      status: 'active',
    });

    return this.mapPlannerRoutine(created);
  }

  async updatePlannerRoutine(
    userId: string,
    id: string,
    input: UpdatePlannerRoutineInput,
  ): Promise<PlannerRoutineDTO | null> {
    if (input.timezone !== undefined && !isValidIanaTimezone(input.timezone)) {
      throw new Error('Invalid IANA timezone.');
    }

    const current = await PlannerRoutineModel.findOne({ _id: id, userId }).lean().exec();
    if (!current) return null;

    const merged = { ...current, ...input };
    if (merged.startTime && merged.endTime && merged.endTime <= merged.startTime) {
      throw new Error('End time must be after start time.');
    }
    if (merged.endDate && merged.endDate < merged.startDate) {
      throw new Error('End date cannot be before start date.');
    }
    if (merged.repeatType === 'weekly' && merged.daysOfWeek.length === 0) {
      throw new Error('Select at least one weekday for a weekly routine.');
    }

    const nextStatus: RoutineStatus =
      input.status ??
      (input.isActive !== undefined
        ? input.isActive
          ? 'active'
          : current.status === 'archived'
            ? 'archived'
            : 'paused'
        : (current.status ?? (current.isActive ? 'active' : 'paused')));

    const updated = await PlannerRoutineModel.findOneAndUpdate(
      { _id: id, userId },
      {
        $set: {
          ...input,
          status: nextStatus,
          isActive: nextStatus === 'active',
          updatedAt: new Date(),
        },
      },
      { new: true, runValidators: true },
    )
      .lean()
      .exec();

    return updated ? this.mapPlannerRoutine(updated) : null;
  }

  async pausePlannerRoutine(userId: string, id: string): Promise<PlannerRoutineDTO | null> {
    const updated = await PlannerRoutineModel.findOneAndUpdate(
      { _id: id, userId, status: { $ne: 'archived' } },
      { $set: { status: 'paused', isActive: false, updatedAt: new Date() } },
      { new: true, runValidators: true },
    )
      .lean()
      .exec();
    return updated ? this.mapPlannerRoutine(updated) : null;
  }

  async resumePlannerRoutine(userId: string, id: string): Promise<PlannerRoutineDTO | null> {
    const updated = await PlannerRoutineModel.findOneAndUpdate(
      { _id: id, userId, status: 'paused' },
      { $set: { status: 'active', isActive: true, updatedAt: new Date() } },
      { new: true, runValidators: true },
    )
      .lean()
      .exec();
    return updated ? this.mapPlannerRoutine(updated) : null;
  }

  async archivePlannerRoutine(userId: string, id: string): Promise<boolean> {
    const result = await PlannerRoutineModel.updateOne(
      { _id: id, userId, status: { $ne: 'archived' } },
      { $set: { isActive: false, status: 'archived', updatedAt: new Date() } },
    ).exec();

    return result.matchedCount > 0;
  }

  async applyPlannerRoutine(
    userId: string,
    id: string,
    fromDate: string,
    toDate: string,
  ): Promise<{ created: number; skipped: number }> {
    if (!isValidIsoDate(fromDate) || !isValidIsoDate(toDate) || fromDate > toDate) {
      throw new Error('Invalid routine application date range.');
    }

    const routine = await PlannerRoutineModel.findOne({
      _id: id,
      userId,
      isActive: true,
      status: { $ne: 'archived' },
    })
      .lean()
      .exec();

    if (!routine) return { created: 0, skipped: 0 };

    if (
      !isValidIsoDate(routine.startDate) ||
      (routine.endDate !== null && !isValidIsoDate(routine.endDate)) ||
      routine.repeatInterval < 1
    ) {
      throw new Error('Routine contains invalid recurrence settings.');
    }

    const dates = getOccurrenceDates(
      {
        startDate: routine.startDate,
        endDate: routine.endDate,
        repeatType: routine.repeatType as PlannerRoutineDTO['repeatType'],
        repeatInterval: routine.repeatInterval,
        daysOfWeek: routine.daysOfWeek,
        timezone: routine.timezone,
      },
      fromDate,
      toDate,
    );

    if (dates.length === 0) return { created: 0, skipped: 0 };

    // Consult durable occurrence exceptions before creating any tasks.
    const existingExceptions = await PlannerRoutineExceptionModel.find({
      userId,
      routineId: routine._id,
      occurrenceDate: { $gte: dates[0], $lte: dates[dates.length - 1] },
    })
      .select({ occurrenceKey: 1 })
      .lean()
      .exec();

    const exceptionKeys = new Set(existingExceptions.map((e) => e.occurrenceKey));

    let created = 0;
    let skipped = 0;

    for (const cursor of dates) {
      const occurrenceKey = computeOccurrenceKey(routine._id, cursor);
      if (exceptionKeys.has(occurrenceKey)) {
        skipped += 1;
        continue;
      }

      const { startAt, endAt } = computeTaskBounds(
        cursor,
        routine.startTime,
        routine.endTime,
        routine.timezone,
      );

      try {
        await StudyTaskModel.create({
          _id: crypto.randomUUID(),
          userId,
          title: routine.title,
          subject: routine.subject,
          topic: routine.topic,
          scheduledDate: cursor,
          deadline: null,
          startTime: routine.startTime,
          endTime: routine.endTime,
          estimatedDurationMinutes: routine.estimatedDurationMinutes,
          timezone: routine.timezone,
          startAt,
          endAt,
          routineId: routine._id,
          occurrenceKey,
          isException: false,
          priority: routine.priority,
          status: 'pending',
          notes: routine.notes,
        });
        created += 1;
      } catch (error) {
        if ((error as { code?: number }).code === 11000) {
          skipped += 1;
          continue;
        }
        throw error;
      }
    }

    return { created, skipped };
  }

  // --- Routine Occurrence Exceptions & Editing Scopes ---
  async listRoutineExceptions(
    userId: string,
    routineId?: string,
  ): Promise<PlannerRoutineExceptionDTO[]> {
    const query: Record<string, unknown> = { userId };
    if (routineId) query.routineId = routineId;
    const docs = await PlannerRoutineExceptionModel.find(query)
      .sort({ occurrenceDate: -1 })
      .limit(200)
      .lean()
      .exec();
    return docs.map((e) => this.mapRoutineException(e));
  }

  async cancelRoutineOccurrence(
    userId: string,
    routineId: string,
    occurrenceDate: string,
    reason = '',
  ): Promise<CancelOccurrenceResult> {
    const routine = await PlannerRoutineModel.findOne({ _id: routineId, userId }).lean().exec();
    if (!routine) return { status: 'not_found' };

    const occurrenceKey = computeOccurrenceKey(routineId, occurrenceDate);
    const existingTask = await StudyTaskModel.findOne({
      userId,
      routineId,
      occurrenceKey,
    })
      .lean()
      .exec();

    const exceptionDoc = await PlannerRoutineExceptionModel.findOneAndUpdate(
      { userId, routineId, occurrenceKey },
      {
        $set: {
          occurrenceDate,
          exceptionType: 'cancelled',
          taskId: existingTask?.status === 'completed' ? existingTask._id : null,
          reason,
          overrideData: null,
          updatedAt: new Date(),
        },
        $setOnInsert: { _id: crypto.randomUUID() },
      },
      { upsert: true, new: true },
    )
      .lean()
      .exec();

    const exception = this.mapRoutineException(exceptionDoc!);

    if (existingTask && existingTask.status === 'completed') {
      return { status: 'completed_preserved', exception };
    }

    let deletedTask = false;
    if (existingTask) {
      const del = await StudyTaskModel.deleteOne({
        _id: existingTask._id,
        userId,
        status: { $ne: 'completed' },
      }).exec();
      deletedTask = del.deletedCount > 0;
    }

    return { status: 'cancelled', exception, deletedTask };
  }

  async updateRoutineOccurrence(
    userId: string,
    taskId: string,
    input: UpdateRoutineOccurrenceInput,
  ): Promise<UpdateOccurrenceResult> {
    const task = await StudyTaskModel.findOne({ _id: taskId, userId }).lean().exec();
    if (!task) return { status: 'not_found' };
    if (!task.routineId || !task.occurrenceKey) return { status: 'not_routine_task' };

    const routine = await PlannerRoutineModel.findOne({ _id: task.routineId, userId })
      .lean()
      .exec();
    if (!routine) return { status: 'routine_not_found' };

    const targetOccurrenceDate = extractOccurrenceDate(task.occurrenceKey, task.scheduledDate);

    // 1. THIS OCCURRENCE ONLY
    if (input.scope === 'this_occurrence') {
      const nextDate = input.scheduledDate ?? task.scheduledDate;
      const nextStartTime = input.startTime !== undefined ? input.startTime : task.startTime;
      const nextEndTime = input.endTime !== undefined ? input.endTime : task.endTime;
      const nextTimezone = input.timezone ?? task.timezone ?? routine.timezone;
      const { startAt, endAt } = computeTaskBounds(nextDate, nextStartTime, nextEndTime, nextTimezone);

      const updatedTaskDoc = await StudyTaskModel.findOneAndUpdate(
        { _id: task._id, userId },
        {
          $set: {
            title: input.title ?? task.title,
            subject: input.subject ?? task.subject,
            topic: input.topic ?? task.topic,
            notes: input.notes ?? task.notes,
            priority: input.priority ?? task.priority,
            status: input.status ?? task.status,
            scheduledDate: nextDate,
            deadline: input.deadline !== undefined ? input.deadline : task.deadline,
            startTime: nextStartTime ?? null,
            endTime: nextEndTime ?? null,
            estimatedDurationMinutes:
              input.estimatedDurationMinutes !== undefined
                ? input.estimatedDurationMinutes
                : task.estimatedDurationMinutes,
            timezone: nextTimezone,
            startAt,
            endAt,
            isException: true,
            updatedAt: new Date(),
          },
        },
        { new: true, runValidators: true },
      )
        .lean()
        .exec();

      const exceptionDoc = await PlannerRoutineExceptionModel.findOneAndUpdate(
        { userId, routineId: routine._id, occurrenceKey: task.occurrenceKey },
        {
          $set: {
            occurrenceDate: targetOccurrenceDate,
            exceptionType: 'overridden',
            taskId: task._id,
            reason: 'Modified single occurrence',
            overrideData: {
              title: updatedTaskDoc!.title,
              subject: updatedTaskDoc!.subject,
              scheduledDate: updatedTaskDoc!.scheduledDate,
              startTime: updatedTaskDoc!.startTime,
              endTime: updatedTaskDoc!.endTime,
              priority: updatedTaskDoc!.priority,
            },
            updatedAt: new Date(),
          },
          $setOnInsert: { _id: crypto.randomUUID() },
        },
        { upsert: true, new: true },
      )
        .lean()
        .exec();

      return {
        status: 'updated',
        scope: 'this_occurrence',
        task: this.mapStudyTask(updatedTaskDoc!),
        exception: this.mapRoutineException(exceptionDoc!),
      };
    }

    // 2. THIS AND FUTURE OCCURRENCES
    if (input.scope === 'this_and_future') {
      const splitStart = input.startDate ?? targetOccurrenceDate;
      const mergedTitle = input.title ?? routine.title;
      const mergedSubject = input.subject ?? routine.subject;
      const mergedTopic = input.topic ?? routine.topic;
      const mergedNotes = input.notes ?? routine.notes;
      const mergedPriority = input.priority ?? routine.priority;
      const mergedMode = input.mode ?? routine.mode;
      const mergedStartTime = input.startTime !== undefined ? input.startTime : routine.startTime;
      const mergedEndTime = input.endTime !== undefined ? input.endTime : routine.endTime;
      const mergedDuration =
        input.estimatedDurationMinutes !== undefined
          ? input.estimatedDurationMinutes
          : routine.estimatedDurationMinutes;
      const mergedTimezone = input.timezone ?? routine.timezone;
      const mergedRepeatType = input.repeatType ?? routine.repeatType;
      const mergedRepeatInterval = input.repeatInterval ?? routine.repeatInterval;
      const mergedDaysOfWeek = input.daysOfWeek ?? routine.daysOfWeek;
      const mergedEndDate = input.endDate !== undefined ? input.endDate : routine.endDate;

      if (mergedStartTime && mergedEndTime && mergedEndTime <= mergedStartTime) {
        throw new Error('End time must be after start time.');
      }

      // Preserve history by capping or archiving the original routine before splitStart.
      const dayBefore = addDaysIso(splitStart, -1);
      const originalUpdate =
        dayBefore < routine.startDate
          ? { endDate: routine.startDate, isActive: false, status: 'archived' as const, updatedAt: new Date() }
          : { endDate: dayBefore, updatedAt: new Date() };

      const updatedOriginal = await PlannerRoutineModel.findOneAndUpdate(
        { _id: routine._id, userId },
        { $set: originalUpdate },
        { new: true },
      )
        .lean()
        .exec();

      const newRoutineDoc = await PlannerRoutineModel.create({
        _id: crypto.randomUUID(),
        userId,
        title: mergedTitle,
        mode: mergedMode,
        subject: mergedSubject,
        topic: mergedTopic,
        notes: mergedNotes,
        priority: mergedPriority,
        startTime: mergedStartTime ?? null,
        endTime: mergedEndTime ?? null,
        estimatedDurationMinutes: mergedDuration ?? null,
        timezone: mergedTimezone,
        repeatType: mergedRepeatType,
        repeatInterval: mergedRepeatInterval,
        daysOfWeek: mergedDaysOfWeek,
        startDate: splitStart,
        endDate: mergedEndDate ?? null,
        isActive: true,
        status: 'active',
      });

      // Update uncompleted future non-exception tasks (and the target task) to point to the new routine without duplicates.
      const futureTasks = await StudyTaskModel.find({
        userId,
        routineId: routine._id,
        scheduledDate: { $gte: targetOccurrenceDate },
        status: { $ne: 'completed' },
        isException: { $ne: true },
      })
        .lean()
        .exec();

      let updatedFutureTasks = 0;
      for (const ft of futureTasks) {
        const nextOccKey = computeOccurrenceKey(newRoutineDoc._id, ft.scheduledDate);
        const { startAt, endAt } = computeTaskBounds(
          ft.scheduledDate,
          mergedStartTime,
          mergedEndTime,
          mergedTimezone,
        );
        await StudyTaskModel.updateOne(
          { _id: ft._id, userId, status: { $ne: 'completed' } },
          {
            $set: {
              routineId: newRoutineDoc._id,
              occurrenceKey: nextOccKey,
              title: mergedTitle,
              subject: mergedSubject,
              topic: mergedTopic,
              notes: mergedNotes,
              priority: mergedPriority,
              startTime: mergedStartTime ?? null,
              endTime: mergedEndTime ?? null,
              estimatedDurationMinutes: mergedDuration ?? null,
              timezone: mergedTimezone,
              startAt,
              endAt,
              updatedAt: new Date(),
            },
          },
        ).exec();
        updatedFutureTasks += 1;
      }

      const refreshedTask = await StudyTaskModel.findOne({ _id: task._id, userId }).lean().exec();

      return {
        status: 'updated',
        scope: 'this_and_future',
        task: refreshedTask ? this.mapStudyTask(refreshedTask) : undefined,
        routine: updatedOriginal ? this.mapPlannerRoutine(updatedOriginal) : undefined,
        newRoutine: this.mapPlannerRoutine(newRoutineDoc),
        updatedFutureTasks,
      };
    }

    // 3. SAVED ROUTINE TEMPLATE (never rewrites completed, historical, or exception tasks)
    const templatePatch: Record<string, unknown> = { updatedAt: new Date() };
    if (input.title !== undefined) templatePatch.title = input.title;
    if (input.subject !== undefined) templatePatch.subject = input.subject;
    if (input.topic !== undefined) templatePatch.topic = input.topic;
    if (input.notes !== undefined) templatePatch.notes = input.notes;
    if (input.priority !== undefined) templatePatch.priority = input.priority;
    if (input.mode !== undefined) templatePatch.mode = input.mode;
    if (input.startTime !== undefined) templatePatch.startTime = input.startTime;
    if (input.endTime !== undefined) templatePatch.endTime = input.endTime;
    if (input.estimatedDurationMinutes !== undefined)
      templatePatch.estimatedDurationMinutes = input.estimatedDurationMinutes;
    if (input.timezone !== undefined) templatePatch.timezone = input.timezone;
    if (input.repeatType !== undefined) templatePatch.repeatType = input.repeatType;
    if (input.repeatInterval !== undefined) templatePatch.repeatInterval = input.repeatInterval;
    if (input.daysOfWeek !== undefined) templatePatch.daysOfWeek = input.daysOfWeek;
    if (input.startDate !== undefined) templatePatch.startDate = input.startDate;
    if (input.endDate !== undefined) templatePatch.endDate = input.endDate;

    const updatedRoutineDoc = await PlannerRoutineModel.findOneAndUpdate(
      { _id: routine._id, userId },
      { $set: templatePatch },
      { new: true, runValidators: true },
    )
      .lean()
      .exec();

    // Reconcile uncompleted future non-exception tasks from targetOccurrenceDate onward.
    const reconcilable = await StudyTaskModel.find({
      userId,
      routineId: routine._id,
      scheduledDate: { $gte: targetOccurrenceDate },
      status: { $ne: 'completed' },
      isException: { $ne: true },
    })
      .lean()
      .exec();

    let updatedFutureTasks = 0;
    for (const ft of reconcilable) {
      const nextStartTime = updatedRoutineDoc!.startTime;
      const nextEndTime = updatedRoutineDoc!.endTime;
      const nextTimezone = updatedRoutineDoc!.timezone;
      const { startAt, endAt } = computeTaskBounds(
        ft.scheduledDate,
        nextStartTime,
        nextEndTime,
        nextTimezone,
      );
      await StudyTaskModel.updateOne(
        { _id: ft._id, userId, status: { $ne: 'completed' } },
        {
          $set: {
            title: updatedRoutineDoc!.title,
            subject: updatedRoutineDoc!.subject,
            topic: updatedRoutineDoc!.topic,
            notes: updatedRoutineDoc!.notes,
            priority: updatedRoutineDoc!.priority,
            startTime: nextStartTime,
            endTime: nextEndTime,
            estimatedDurationMinutes: updatedRoutineDoc!.estimatedDurationMinutes,
            timezone: nextTimezone,
            startAt,
            endAt,
            updatedAt: new Date(),
          },
        },
      ).exec();
      updatedFutureTasks += 1;
    }

    const refreshedTask = await StudyTaskModel.findOne({ _id: task._id, userId }).lean().exec();

    return {
      status: 'updated',
      scope: 'template',
      task: refreshedTask ? this.mapStudyTask(refreshedTask) : undefined,
      routine: this.mapPlannerRoutine(updatedRoutineDoc!),
      updatedFutureTasks,
    };
  }

  // --- Revision Items ---
  async listRevisionItems(userId: string): Promise<RevisionItemDTO[]> {
    const docs = await RevisionItemModel.find({ userId })
      .sort({ nextReviewDate: 1, updatedAt: -1 })
      .limit(200)
      .lean()
      .exec();
    return docs.map((r) => ({
      id: r._id,
      topicTitle: r.topicTitle,
      subject: r.subject as RevisionItemDTO['subject'],
      sourceModule: r.sourceModule,
      nextReviewDate: r.nextReviewDate,
      intervalDays: r.intervalDays,
      confidence: r.confidence as RevisionItemDTO['confidence'],
      status: r.status as RevisionItemDTO['status'],
      reviewCount: r.reviewCount,
      isBookmarked: r.isBookmarked,
      notes: r.notes,
      updatedAt: r.updatedAt.toISOString(),
    }));
  }

  async createRevisionItem(userId: string, input: CreateRevisionItemInput): Promise<RevisionItemDTO> {
    const created = await RevisionItemModel.create({
      _id: crypto.randomUUID(),
      userId,
      topicTitle: input.topicTitle,
      subject: input.subject,
      sourceModule: input.sourceModule,
      nextReviewDate: input.nextReviewDate,
      intervalDays: input.intervalDays,
      confidence: input.confidence,
      status: 'due',
      reviewCount: 0,
      isBookmarked: input.isBookmarked,
      notes: input.notes,
    });
    return {
      id: created._id,
      topicTitle: created.topicTitle,
      subject: created.subject as RevisionItemDTO['subject'],
      sourceModule: created.sourceModule,
      nextReviewDate: created.nextReviewDate,
      intervalDays: created.intervalDays,
      confidence: created.confidence as RevisionItemDTO['confidence'],
      status: created.status as RevisionItemDTO['status'],
      reviewCount: created.reviewCount,
      isBookmarked: created.isBookmarked,
      notes: created.notes,
      updatedAt: created.updatedAt.toISOString(),
    };
  }

  async updateRevisionItem(
    userId: string,
    id: string,
    input: UpdateRevisionItemInput,
  ): Promise<RevisionItemDTO | null> {
    const cur = await RevisionItemModel.findOne({ _id: id, userId }).lean().exec();
    if (!cur) return null;

    const nextInterval = input.markReviewed
      ? Math.min(180, (input.intervalDays ?? cur.intervalDays) * 2)
      : (input.intervalDays ?? cur.intervalDays);
    const nextDate = input.markReviewed
      ? addDaysIso(new Date().toISOString().slice(0, 10), nextInterval)
      : (input.nextReviewDate ?? cur.nextReviewDate);
    const nextStatus = input.markReviewed ? 'reviewed' : (input.status ?? cur.status);
    const nextCount = input.markReviewed ? cur.reviewCount + 1 : cur.reviewCount;

    const r = await RevisionItemModel.findOneAndUpdate(
      { _id: id, userId },
      {
        $set: {
          nextReviewDate: nextDate,
          intervalDays: nextInterval,
          confidence: input.confidence ?? cur.confidence,
          status: nextStatus,
          reviewCount: nextCount,
          isBookmarked: input.isBookmarked ?? cur.isBookmarked,
          notes: input.notes ?? cur.notes,
          updatedAt: new Date(),
        },
      },
      { new: true, runValidators: true },
    )
      .lean()
      .exec();
    if (!r) return null;
    return {
      id: r._id,
      topicTitle: r.topicTitle,
      subject: r.subject as RevisionItemDTO['subject'],
      sourceModule: r.sourceModule,
      nextReviewDate: r.nextReviewDate,
      intervalDays: r.intervalDays,
      confidence: r.confidence as RevisionItemDTO['confidence'],
      status: r.status as RevisionItemDTO['status'],
      reviewCount: r.reviewCount,
      isBookmarked: r.isBookmarked,
      notes: r.notes,
      updatedAt: r.updatedAt.toISOString(),
    };
  }

  async deleteRevisionItem(userId: string, id: string): Promise<boolean> {
    const res = await RevisionItemModel.deleteOne({ _id: id, userId }).exec();
    return res.deletedCount > 0;
  }

  async listNotifications(userId: string): Promise<NotificationDTO[]> {
    const docs = await NotificationModel.find({ userId, isDismissed: false })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean()
      .exec();
    return docs.map((r) => ({
      id: r._id,
      title: r.title,
      message: r.message,
      notificationType: r.notificationType as NotificationDTO['notificationType'],
      isRead: r.isRead,
      isDismissed: r.isDismissed,
      linkPath: r.linkPath,
      createdAt: r.createdAt.toISOString(),
    }));
  }

  async createNotification(userId: string, input: CreateNotificationInput): Promise<NotificationDTO> {
    const created = await NotificationModel.create({
      _id: crypto.randomUUID(),
      userId,
      title: input.title,
      message: input.message,
      notificationType: input.notificationType,
      isRead: false,
      isDismissed: false,
      linkPath: input.linkPath ?? null,
      createdAt: new Date(),
    });
    return {
      id: created._id,
      title: created.title,
      message: created.message,
      notificationType: created.notificationType as NotificationDTO['notificationType'],
      isRead: created.isRead,
      isDismissed: created.isDismissed,
      linkPath: created.linkPath,
      createdAt: created.createdAt.toISOString(),
    };
  }

  async markNotificationRead(userId: string, id: string): Promise<boolean> {
    const res = await NotificationModel.updateOne(
      { _id: id, userId },
      { $set: { isRead: true } },
    ).exec();
    return res.matchedCount > 0;
  }

  async markAllNotificationsRead(userId: string): Promise<number> {
    const res = await NotificationModel.updateMany(
      { userId, isRead: false, isDismissed: false },
      { $set: { isRead: true } },
    ).exec();
    return res.modifiedCount;
  }

  async dismissNotification(userId: string, id: string): Promise<boolean> {
    const res = await NotificationModel.updateOne(
      { _id: id, userId },
      { $set: { isDismissed: true } },
    ).exec();
    return res.matchedCount > 0;
  }

  async getAnalyticsSummary(userId: string): Promise<AnalyticsSummaryDTO> {
    const [
      tasksTotal,
      tasksDone,
      revTotal,
      revDue,
      revReviewed,
      completedRuns,
      workoutsCompleted,
      oirAttempts,
      ppdtAttempts,
      psychologyAttempts,
      gtoAttempts,
      gtoObstacleLogs,
      interviewAttempts,
      unreadNotifications,
      mockResults,
    ] = await Promise.all([
      StudyTaskModel.countDocuments({ userId }).exec(),
      StudyTaskModel.countDocuments({ userId, status: 'completed' }).exec(),
      RevisionItemModel.countDocuments({ userId }).exec(),
      RevisionItemModel.countDocuments({ userId, status: 'due' }).exec(),
      RevisionItemModel.countDocuments({ userId, status: 'reviewed' }).exec(),
      RunLogModel.find({ userId, completionStatus: 'completed' }).select('distanceKm').lean().exec(),
      WorkoutPlanModel.countDocuments({ userId, status: 'completed' }).exec(),
      OirAttemptModel.countDocuments({ userId }).exec(),
      PpdtAttemptModel.countDocuments({ userId }).exec(),
      PsychologyAttemptModel.countDocuments({ userId }).exec(),
      GtoAttemptModel.countDocuments({ userId }).exec(),
      GtoObstacleLogModel.countDocuments({ userId }).exec(),
      InterviewAttemptModel.countDocuments({ userId }).exec(),
      NotificationModel.countDocuments({ userId, isRead: false, isDismissed: false }).exec(),
      TestResultModel.find({ userId }).select('correctCount attemptedCount').lean().exec(),
    ]);

    const totalMockAttempted = mockResults.reduce((sum, r) => sum + r.attemptedCount, 0);
    const totalMockCorrect = mockResults.reduce((sum, r) => sum + r.correctCount, 0);
    const writtenMockAccuracyPct =
      totalMockAttempted > 0
        ? Math.round(((totalMockCorrect / totalMockAttempted) * 100 + Number.EPSILON) * 100) / 100
        : null;

    return {
      disclaimer:
        'Real stored activity counts only. CDSIMA does not generate artificial CDS selection probabilities or official SSB recommendation scores.',
      studyTasks: {
        total: tasksTotal,
        completed: tasksDone,
        pending: Math.max(0, tasksTotal - tasksDone),
      },
      revision: {
        total: revTotal,
        due: revDue,
        reviewed: revReviewed,
      },
      fitness: {
        totalRuns: completedRuns.length,
        totalDistanceKm: Number(
          completedRuns.reduce((sum, r) => sum + r.distanceKm, 0).toFixed(2),
        ),
        workoutsCompleted,
      },
      ssb: {
        oirAttempts,
        ppdtAttempts,
        psychologyAttempts,
        gtoAttempts,
        gtoObstacleLogs,
        interviewAttempts,
      },
      writtenMockAttempts: mockResults.length,
      writtenMockAccuracyPct,
      unreadNotifications,
    };
  }

  async createResource(actorUserId: string, input: CreateResourceInput): Promise<ResourceItemDTO> {
    return withMongoTransaction(async (session) => {
      const id = crypto.randomUUID();
      const slug = `res-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
      const [created] = await PlatformResourceModel.create(
        [
          {
            _id: id,
            slug,
            title: input.title,
            description: input.description,
            category: input.category,
            resourceType: input.resourceType,
            source: input.source,
            url: input.url ?? null,
            classification: input.classification,
            verificationDate: null,
            isPublished: input.isPublished,
          },
        ],
        { session },
      );

      await AdminContentAuditModel.create(
        [
          {
            _id: crypto.randomUUID(),
            actorUserId,
            entityType: 'platform_resource',
            entityId: id,
            action: 'create',
            note: input.title.slice(0, 200),
            createdAt: new Date(),
          },
        ],
        { session },
      );

      return {
        id: created!._id,
        title: created!.title,
        description: created!.description,
        category: created!.category,
        resourceType: created!.resourceType,
        source: created!.source,
        url: created!.url,
        classification: created!.classification as ResourceItemDTO['classification'],
        verificationDate: created!.verificationDate ?? null,
        isPublished: created!.isPublished,
      };
    });
  }

  async updateResourceStatus(
    actorUserId: string,
    id: string,
    input: UpdateResourceStatusInput,
  ): Promise<ResourceItemDTO | null> {
    return withMongoTransaction(async (session) => {
      const updated = await PlatformResourceModel.findByIdAndUpdate(
        id,
        { $set: { isPublished: input.isPublished, updatedAt: new Date() } },
        { new: true, session },
      )
        .lean()
        .exec();
      if (!updated) return null;

      await AdminContentAuditModel.create(
        [
          {
            _id: crypto.randomUUID(),
            actorUserId,
            entityType: 'platform_resource',
            entityId: updated._id,
            action: input.isPublished ? 'publish' : 'unpublish',
            note: input.note,
            createdAt: new Date(),
          },
        ],
        { session },
      );

      return {
        id: updated._id,
        title: updated.title,
        description: updated.description,
        category: updated.category,
        resourceType: updated.resourceType,
        source: updated.source,
        url: updated.url,
        classification: updated.classification as ResourceItemDTO['classification'],
        verificationDate: updated.verificationDate ?? null,
        isPublished: updated.isPublished,
      };
    });
  }

  async listAdminAudit(): Promise<AdminAuditEntryDTO[]> {
    const docs = await AdminContentAuditModel.find({})
      .sort({ createdAt: -1 })
      .limit(50)
      .lean()
      .exec();
    return docs.map((r) => ({
      id: r._id,
      actorUserId: r.actorUserId,
      entityType: r.entityType,
      entityId: r.entityId,
      action: r.action,
      note: r.note,
      createdAt: r.createdAt.toISOString(),
    }));
  }
}
