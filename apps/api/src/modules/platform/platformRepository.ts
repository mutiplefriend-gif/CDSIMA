import crypto from 'node:crypto';
import {
  computeAveragePaceMinPerKm,
  type AdminAuditEntryDTO,
  type AnalyticsSummaryDTO,
  type CreateNotificationInput,
  type CreateResourceInput,
  type CreateRevisionItemInput,
  type CreateRunLogInput,
  type CreateStudyTaskInput,
  type CreateWorkoutPlanInput,
  type FitnessExerciseDTO,
  type FitnessOverviewDTO,
  type NotificationDTO,
  type ResourceItemDTO,
  type RevisionItemDTO,
  type RunLogDTO,
  type StudyTaskDTO,
  type UpdateResourceStatusInput,
  type UpdateRevisionItemInput,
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
  PlatformResourceModel,
  PpdtAttemptModel,
  PsychologyAttemptModel,
  RevisionItemModel,
  RunLogModel,
  StudyTaskModel,
  WorkoutPlanModel,
} from '../../db/models.js';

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

  listStudyTasks(userId: string): Promise<StudyTaskDTO[]>;
  createStudyTask(userId: string, input: CreateStudyTaskInput): Promise<StudyTaskDTO>;
  updateStudyTask(userId: string, id: string, input: UpdateStudyTaskInput): Promise<StudyTaskDTO | null>;
  deleteStudyTask(userId: string, id: string): Promise<boolean>;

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

function addDaysIso(isoDate: string, days: number): string {
  const dt = new Date(`${isoDate}T00:00:00.000Z`);
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().slice(0, 10);
}

export class MongoPlatformRepository implements PlatformRepository {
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

  async listStudyTasks(userId: string): Promise<StudyTaskDTO[]> {
    const docs = await StudyTaskModel.find({ userId })
      .sort({ scheduledDate: 1, createdAt: -1 })
      .limit(200)
      .lean()
      .exec();
    return docs.map((r) => ({
      id: r._id,
      title: r.title,
      subject: r.subject as StudyTaskDTO['subject'],
      topic: r.topic,
      scheduledDate: r.scheduledDate,
      deadline: r.deadline ?? null,
      priority: r.priority as StudyTaskDTO['priority'],
      status: r.status as StudyTaskDTO['status'],
      notes: r.notes,
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
    }));
  }

  async createStudyTask(userId: string, input: CreateStudyTaskInput): Promise<StudyTaskDTO> {
    const created = await StudyTaskModel.create({
      _id: crypto.randomUUID(),
      userId,
      title: input.title,
      subject: input.subject,
      topic: input.topic,
      scheduledDate: input.scheduledDate,
      deadline: input.deadline ?? null,
      priority: input.priority,
      status: 'pending',
      notes: input.notes,
    });
    return {
      id: created._id,
      title: created.title,
      subject: created.subject as StudyTaskDTO['subject'],
      topic: created.topic,
      scheduledDate: created.scheduledDate,
      deadline: created.deadline ?? null,
      priority: created.priority as StudyTaskDTO['priority'],
      status: created.status as StudyTaskDTO['status'],
      notes: created.notes,
      createdAt: created.createdAt.toISOString(),
      updatedAt: created.updatedAt.toISOString(),
    };
  }

  async updateStudyTask(
    userId: string,
    id: string,
    input: UpdateStudyTaskInput,
  ): Promise<StudyTaskDTO | null> {
    const cur = await StudyTaskModel.findOne({ _id: id, userId }).lean().exec();
    if (!cur) return null;

    const r = await StudyTaskModel.findOneAndUpdate(
      { _id: id, userId },
      {
        $set: {
          title: input.title ?? cur.title,
          subject: input.subject ?? cur.subject,
          topic: input.topic ?? cur.topic,
          scheduledDate: input.scheduledDate ?? cur.scheduledDate,
          deadline: input.deadline !== undefined ? input.deadline : cur.deadline,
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
    return {
      id: r._id,
      title: r.title,
      subject: r.subject as StudyTaskDTO['subject'],
      topic: r.topic,
      scheduledDate: r.scheduledDate,
      deadline: r.deadline ?? null,
      priority: r.priority as StudyTaskDTO['priority'],
      status: r.status as StudyTaskDTO['status'],
      notes: r.notes,
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
    };
  }

  async deleteStudyTask(userId: string, id: string): Promise<boolean> {
    const res = await StudyTaskModel.deleteOne({ _id: id, userId }).exec();
    return res.deletedCount > 0;
  }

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
    ]);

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
      writtenMockAttempts: null,
      writtenMockAccuracyPct: null,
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
