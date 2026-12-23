import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  addDaysIso,
  computeAveragePaceMinPerKm,
  computeOccurrenceKey,
  getOccurrenceDates,
  type AdminAuditEntryDTO,
  type AnalyticsSummaryDTO,
  type AuthenticatedUserDTO,
  type CreateNotificationInput,
  type CreatePlannerRoutineInput,
  type CreateResourceInput,
  type CreateRevisionItemInput,
  type CreateRunLogInput,
  type CreateStudyTaskInput,
  type CreateWorkoutPlanInput,
  type NotificationDTO,
  type PlannerRoutineDTO,
  type PlannerRoutineExceptionDTO,
  type ResourceItemDTO,
  type RevisionItemDTO,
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
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import type {
  AuthRepository,
  CreateUserParams,
  StoredUserRecord,
} from '../src/modules/auth/authRepository.js';
import { InMemorySessionStore } from '../src/modules/auth/session.js';
import { SEED_FITNESS_EXERCISES, SEED_PLATFORM_RESOURCES } from '../src/modules/platform/platformData.js';
import { type PlatformRepository } from '../src/modules/platform/platformRepository.js';

const TEST_SECRET = 'phase17_platform_test_secret_at_least_32_chars_long';
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

class SimpleAuthRepo implements AuthRepository {
  private readonly byId = new Map<string, StoredUserRecord>();
  private readonly byEmail = new Map<string, string>();
  public promoteRole(email: string, role: StoredUserRecord['role']) {
    const id = this.byEmail.get(email.toLowerCase());
    if (id && this.byId.get(id)) this.byId.get(id)!.role = role;
  }
  async findByEmail(email: string) {
    const id = this.byEmail.get(email.toLowerCase());
    return id ? this.byId.get(id) ?? null : null;
  }
  async findById(id: string) {
    return this.byId.get(id) ?? null;
  }
  async createUser(params: CreateUserParams): Promise<AuthenticatedUserDTO> {
    const id = crypto.randomUUID();
    const createdAt = new Date().toISOString();
    const email = params.email.toLowerCase();
    const rec: StoredUserRecord = {
      id, email, passwordHash: params.passwordHash, fullName: params.fullName,
      role: params.role, targetAcademy: params.targetAcademy, isActive: true, createdAt,
    };
    this.byId.set(id, rec);
    this.byEmail.set(email, id);
    return { id, email, fullName: rec.fullName, role: rec.role, targetAcademy: rec.targetAcademy, isActive: true, createdAt };
  }
  async updatePassword(id: string, hash: string) {
    const r = this.byId.get(id);
    if (r) r.passwordHash = hash;
  }
  async updatePasswordAndRevokeSessions(id: string, hash: string) {
    await this.updatePassword(id, hash);
  }
  async updateLastLogin() {}
}

class InMemoryPlatformRepo implements PlatformRepository {
  private readonly runs: Array<RunLogDTO & { userId: string }> = [];
  private readonly workouts: Array<WorkoutPlanDTO & { userId: string }> = [];
  private readonly tasks: Array<StudyTaskDTO & { userId: string }> = [];
  private readonly routines: Array<PlannerRoutineDTO> = [];
  private readonly exceptions: Array<PlannerRoutineExceptionDTO> = [];
  private readonly revisions: Array<RevisionItemDTO & { userId: string }> = [];
  private readonly notifications: Array<NotificationDTO & { userId: string }> = [];
  private readonly resources: ResourceItemDTO[] = [...SEED_PLATFORM_RESOURCES];
  private readonly audit: AdminAuditEntryDTO[] = [];
  public nextError: Error | null = null;

  private maybeThrow() {
    if (this.nextError) {
      const e = this.nextError;
      this.nextError = null;
      throw e;
    }
  }

  async listExercises(category?: string) {
    this.maybeThrow();
    return category ? SEED_FITNESS_EXERCISES.filter((e) => e.category === category) : [...SEED_FITNESS_EXERCISES];
  }
  async listResources(params: { category?: string; classification?: string; includeUnpublished?: boolean }) {
    this.maybeThrow();
    return this.resources.filter((r) => {
      if (!params.includeUnpublished && !r.isPublished) return false;
      if (params.category && r.category !== params.category) return false;
      if (params.classification && r.classification !== params.classification) return false;
      return true;
    });
  }
  async getFitnessOverview(userId: string) {
    this.maybeThrow();
    const myRuns = this.runs.filter((r) => r.userId === userId);
    const myWork = this.workouts.filter((w) => w.userId === userId);
    return {
      totalRuns: myRuns.length,
      totalDistanceKm: Number(myRuns.reduce((s, r) => s + r.distanceKm, 0).toFixed(2)),
      bestPaceMinPerKm: myRuns.length > 0 ? Math.min(...myRuns.map((r) => r.avgPaceMinPerKm)) : null,
      plannedWorkouts: myWork.filter((w) => w.status === 'planned').length,
      completedWorkouts: myWork.filter((w) => w.status === 'completed').length,
    };
  }
  async listRunLogs(userId: string) {
    this.maybeThrow();
    return this.runs.filter((r) => r.userId === userId).map(({ userId: _u, ...pub }) => pub);
  }
  async createRunLog(userId: string, input: CreateRunLogInput) {
    this.maybeThrow();
    const rec = {
      id: crypto.randomUUID(), userId, ...input,
      avgPaceMinPerKm: computeAveragePaceMinPerKm(input.distanceKm, input.durationSeconds),
      createdAt: new Date().toISOString(),
    };
    this.runs.unshift(rec);
    const { userId: _u, ...pub } = rec;
    return pub;
  }
  async listWorkoutPlans(userId: string) {
    this.maybeThrow();
    return this.workouts.filter((w) => w.userId === userId).map(({ userId: _u, ...pub }) => pub);
  }
  async createWorkoutPlan(userId: string, input: CreateWorkoutPlanInput) {
    this.maybeThrow();
    const now = new Date().toISOString();
    const rec = { id: crypto.randomUUID(), userId, ...input, status: 'planned' as const, createdAt: now, updatedAt: now };
    this.workouts.unshift(rec);
    const { userId: _u, ...pub } = rec;
    return pub;
  }
  async updateWorkoutPlan(userId: string, id: string, input: UpdateWorkoutPlanInput) {
    this.maybeThrow();
    const w = this.workouts.find((x) => x.id === id && x.userId === userId);
    if (!w) return null;
    w.status = input.status;
    if (input.notes !== undefined) w.notes = input.notes;
    w.updatedAt = new Date().toISOString();
    const { userId: _u, ...pub } = w;
    return pub;
  }
  async listStudyTasks(userId: string, filters?: StudyTaskFilterParams) {
    this.maybeThrow();
    let list = this.tasks.filter((t) => t.userId === userId);
    if (filters?.subject) list = list.filter((t) => t.subject === filters.subject);
    if (filters?.status) list = list.filter((t) => t.status === filters.status);
    if (filters?.priority) list = list.filter((t) => t.priority === filters.priority);
    if (filters?.date) list = list.filter((t) => t.scheduledDate === filters.date);
    if (filters?.search) {
      const q = filters.search.toLowerCase();
      list = list.filter(
        (t) => t.title.toLowerCase().includes(q) || t.topic.toLowerCase().includes(q),
      );
    }
    return list.map(({ userId: _u, ...pub }) => pub);
  }
  async getStudyTaskById(userId: string, id: string) {
    this.maybeThrow();
    const t = this.tasks.find((x) => x.id === id && x.userId === userId);
    if (!t) return null;
    const { userId: _u, ...pub } = t;
    return pub;
  }
  async createStudyTask(userId: string, input: CreateStudyTaskInput) {
    this.maybeThrow();
    const now = new Date().toISOString();
    const rec: StudyTaskDTO & { userId: string } = {
      id: crypto.randomUUID(),
      userId,
      ...input,
      deadline: input.deadline ?? null,
      startTime: input.startTime ?? null,
      endTime: input.endTime ?? null,
      estimatedDurationMinutes: input.estimatedDurationMinutes ?? null,
      timezone: input.timezone ?? null,
      routineId: null,
      occurrenceKey: null,
      isException: false,
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    };
    this.tasks.unshift(rec);
    const { userId: _u, ...pub } = rec;
    return pub;
  }
  async updateStudyTask(userId: string, id: string, input: UpdateStudyTaskInput) {
    this.maybeThrow();
    const t = this.tasks.find((x) => x.id === id && x.userId === userId);
    if (!t) return null;
    Object.assign(t, input, { updatedAt: new Date().toISOString() });
    const { userId: _u, ...pub } = t;
    return pub;
  }
  async rescheduleStudyTask(userId: string, id: string, scheduledDate: string) {
    this.maybeThrow();
    const task = this.tasks.find((x) => x.id === id && x.userId === userId);

    if (!task) return { status: 'not_found' as const };
    if (task.status === 'completed') return { status: 'completed' as const };

    Object.assign(task, { scheduledDate, updatedAt: new Date().toISOString() });
    const { userId: _u, ...pub } = task;

    return { status: 'updated' as const, task: pub };
  }
  async deleteStudyTask(userId: string, id: string) {
    this.maybeThrow();
    const idx = this.tasks.findIndex((x) => x.id === id && x.userId === userId);
    if (idx === -1) return false;
    const [removed] = this.tasks.splice(idx, 1);
    if (removed?.routineId && removed.occurrenceKey) {
      const now = new Date().toISOString();
      const occDate = removed.occurrenceKey.split(':').pop() ?? removed.scheduledDate;
      const existing = this.exceptions.find(
        (e) => e.userId === userId && e.routineId === removed.routineId && e.occurrenceKey === removed.occurrenceKey,
      );
      if (existing) {
        existing.exceptionType = 'cancelled';
        existing.taskId = null;
        existing.updatedAt = now;
      } else {
        this.exceptions.push({
          id: crypto.randomUUID(),
          userId,
          routineId: removed.routineId,
          occurrenceKey: removed.occurrenceKey,
          occurrenceDate: occDate,
          exceptionType: 'cancelled',
          taskId: null,
          reason: 'Deleted by user',
          overrideData: null,
          createdAt: now,
          updatedAt: now,
        });
      }
    }
    return true;
  }
  async listPlannerRoutines(userId: string) {
    this.maybeThrow();
    return this.routines.filter((r) => r.userId === userId).map((r) => ({ ...r }));
  }
  async getPlannerRoutineById(userId: string, id: string) {
    this.maybeThrow();
    const r = this.routines.find((x) => x.id === id && x.userId === userId);
    return r ? { ...r } : null;
  }
  async createPlannerRoutine(userId: string, input: CreatePlannerRoutineInput) {
    this.maybeThrow();
    const now = new Date().toISOString();
    const routine: PlannerRoutineDTO = {
      id: crypto.randomUUID(),
      userId,
      ...input,
      startTime: input.startTime ?? null,
      endTime: input.endTime ?? null,
      estimatedDurationMinutes: input.estimatedDurationMinutes ?? null,
      endDate: input.endDate ?? null,
      isActive: true,
      status: 'active',
      createdAt: now,
      updatedAt: now,
    };
    this.routines.unshift(routine);
    return { ...routine };
  }
  async updatePlannerRoutine(userId: string, id: string, input: UpdatePlannerRoutineInput) {
    this.maybeThrow();
    const r = this.routines.find((x) => x.id === id && x.userId === userId);
    if (!r) return null;
    Object.assign(r, input, { updatedAt: new Date().toISOString() });
    if (input.status) r.isActive = input.status === 'active';
    return { ...r };
  }
  async pausePlannerRoutine(userId: string, id: string) {
    this.maybeThrow();
    const r = this.routines.find((x) => x.id === id && x.userId === userId && x.status !== 'archived');
    if (!r) return null;
    r.status = 'paused';
    r.isActive = false;
    r.updatedAt = new Date().toISOString();
    return { ...r };
  }
  async resumePlannerRoutine(userId: string, id: string) {
    this.maybeThrow();
    const r = this.routines.find((x) => x.id === id && x.userId === userId && x.status === 'paused');
    if (!r) return null;
    r.status = 'active';
    r.isActive = true;
    r.updatedAt = new Date().toISOString();
    return { ...r };
  }
  async archivePlannerRoutine(userId: string, id: string) {
    this.maybeThrow();
    const r = this.routines.find((x) => x.id === id && x.userId === userId && x.status !== 'archived');
    if (!r) return false;
    r.status = 'archived';
    r.isActive = false;
    r.updatedAt = new Date().toISOString();
    return true;
  }
  async applyPlannerRoutine(userId: string, id: string, fromDate: string, toDate: string) {
    this.maybeThrow();
    const r = this.routines.find((x) => x.id === id && x.userId === userId && x.isActive && x.status !== 'archived');
    if (!r) return { created: 0, skipped: 0 };
    const dates = getOccurrenceDates(r, fromDate, toDate);
    let created = 0;
    let skipped = 0;
    const now = new Date().toISOString();
    for (const d of dates) {
      const occurrenceKey = computeOccurrenceKey(r.id, d);
      const hasException = this.exceptions.some(
        (e) => e.userId === userId && e.routineId === r.id && e.occurrenceKey === occurrenceKey,
      );
      const hasTask = this.tasks.some(
        (t) => t.userId === userId && t.routineId === r.id && t.occurrenceKey === occurrenceKey,
      );
      if (hasException || hasTask) {
        skipped += 1;
        continue;
      }
      this.tasks.push({
        id: crypto.randomUUID(),
        userId,
        title: r.title,
        subject: r.subject,
        topic: r.topic,
        scheduledDate: d,
        deadline: null,
        startTime: r.startTime,
        endTime: r.endTime,
        estimatedDurationMinutes: r.estimatedDurationMinutes,
        timezone: r.timezone,
        routineId: r.id,
        occurrenceKey,
        isException: false,
        priority: r.priority,
        status: 'pending',
        notes: r.notes,
        createdAt: now,
        updatedAt: now,
      });
      created += 1;
    }
    return { created, skipped };
  }
  async listRoutineExceptions(userId: string, routineId?: string) {
    this.maybeThrow();
    return this.exceptions.filter((e) => e.userId === userId && (!routineId || e.routineId === routineId));
  }
  async cancelRoutineOccurrence(userId: string, routineId: string, occurrenceDate: string, reason = '') {
    this.maybeThrow();
    const r = this.routines.find((x) => x.id === routineId && x.userId === userId);
    if (!r) return { status: 'not_found' as const };
    const occurrenceKey = computeOccurrenceKey(routineId, occurrenceDate);
    const task = this.tasks.find(
      (t) => t.userId === userId && t.routineId === routineId && t.occurrenceKey === occurrenceKey,
    );
    const now = new Date().toISOString();
    const ex: PlannerRoutineExceptionDTO = {
      id: crypto.randomUUID(),
      userId,
      routineId,
      occurrenceKey,
      occurrenceDate,
      exceptionType: 'cancelled',
      taskId: task?.status === 'completed' ? task.id : null,
      reason,
      overrideData: null,
      createdAt: now,
      updatedAt: now,
    };
    const idx = this.exceptions.findIndex(
      (e) => e.userId === userId && e.routineId === routineId && e.occurrenceKey === occurrenceKey,
    );
    if (idx >= 0) this.exceptions[idx] = ex;
    else this.exceptions.push(ex);

    if (task?.status === 'completed') {
      return { status: 'completed_preserved' as const, exception: ex };
    }
    let deletedTask = false;
    if (task) {
      const ti = this.tasks.indexOf(task);
      if (ti >= 0) {
        this.tasks.splice(ti, 1);
        deletedTask = true;
      }
    }
    return { status: 'cancelled' as const, exception: ex, deletedTask };
  }
  async updateRoutineOccurrence(userId: string, taskId: string, input: UpdateRoutineOccurrenceInput) {
    this.maybeThrow();
    const task = this.tasks.find((t) => t.id === taskId && t.userId === userId);
    if (!task) return { status: 'not_found' as const };
    if (!task.routineId || !task.occurrenceKey) return { status: 'not_routine_task' as const };
    const routine = this.routines.find((r) => r.id === task.routineId && r.userId === userId);
    if (!routine) return { status: 'routine_not_found' as const };

    const occDate = task.occurrenceKey.split(':').pop() ?? task.scheduledDate;
    const now = new Date().toISOString();

    if (input.scope === 'this_occurrence') {
      const { scope: _s, ...patch } = input;
      Object.assign(task, patch, { isException: true, updatedAt: now });
      const ex: PlannerRoutineExceptionDTO = {
        id: crypto.randomUUID(),
        userId,
        routineId: routine.id,
        occurrenceKey: task.occurrenceKey,
        occurrenceDate: occDate,
        exceptionType: 'overridden',
        taskId: task.id,
        reason: 'Modified single occurrence',
        overrideData: { title: task.title },
        createdAt: now,
        updatedAt: now,
      };
      this.exceptions.push(ex);
      const { userId: _u, ...pub } = task;
      return { status: 'updated' as const, scope: 'this_occurrence' as const, task: pub, exception: ex };
    }

    if (input.scope === 'this_and_future') {
      routine.endDate = addDaysIso(occDate, -1);
      routine.updatedAt = now;
      const newRoutine: PlannerRoutineDTO = {
        ...routine,
        id: crypto.randomUUID(),
        title: input.title ?? routine.title,
        startDate: occDate,
        isActive: true,
        status: 'active',
        createdAt: now,
        updatedAt: now,
      };
      this.routines.push(newRoutine);
      let updatedFutureTasks = 0;
      for (const ft of this.tasks) {
        if (
          ft.userId === userId &&
          ft.routineId === routine.id &&
          ft.scheduledDate >= occDate &&
          ft.status !== 'completed' &&
          !ft.isException
        ) {
          ft.routineId = newRoutine.id;
          ft.occurrenceKey = computeOccurrenceKey(newRoutine.id, ft.scheduledDate);
          ft.title = newRoutine.title;
          ft.updatedAt = now;
          updatedFutureTasks += 1;
        }
      }
      const { userId: _u, ...pub } = task;
      return {
        status: 'updated' as const,
        scope: 'this_and_future' as const,
        task: pub,
        routine: { ...routine },
        newRoutine: { ...newRoutine },
        updatedFutureTasks,
      };
    }

    // template scope
    if (input.title !== undefined) routine.title = input.title;
    if (input.priority !== undefined) routine.priority = input.priority;
    routine.updatedAt = now;
    let updatedFutureTasks = 0;
    for (const ft of this.tasks) {
      if (
        ft.userId === userId &&
        ft.routineId === routine.id &&
        ft.scheduledDate >= occDate &&
        ft.status !== 'completed' &&
        !ft.isException
      ) {
        ft.title = routine.title;
        ft.priority = routine.priority;
        ft.updatedAt = now;
        updatedFutureTasks += 1;
      }
    }
    const { userId: _u, ...pub } = task;
    return {
      status: 'updated' as const,
      scope: 'template' as const,
      task: pub,
      routine: { ...routine },
      updatedFutureTasks,
    };
  }
  async listRevisionItems(userId: string) {
    this.maybeThrow();
    return this.revisions.filter((r) => r.userId === userId).map(({ userId: _u, ...pub }) => pub);
  }
  async createRevisionItem(userId: string, input: CreateRevisionItemInput) {
    this.maybeThrow();
    const rec: RevisionItemDTO & { userId: string } = {
      id: crypto.randomUUID(), userId, ...input, status: 'due', reviewCount: 0, updatedAt: new Date().toISOString(),
    };
    this.revisions.unshift(rec);
    const { userId: _u, ...pub } = rec;
    return pub;
  }
  async updateRevisionItem(userId: string, id: string, input: UpdateRevisionItemInput) {
    this.maybeThrow();
    const r = this.revisions.find((x) => x.id === id && x.userId === userId);
    if (!r) return null;
    if (input.markReviewed) {
      r.reviewCount += 1;
      r.status = 'reviewed';
      r.intervalDays = Math.min(180, r.intervalDays * 2);
    }
    if (input.confidence) r.confidence = input.confidence;
    if (input.notes !== undefined) r.notes = input.notes;
    r.updatedAt = new Date().toISOString();
    const { userId: _u, ...pub } = r;
    return pub;
  }
  async deleteRevisionItem(userId: string, id: string) {
    this.maybeThrow();
    const idx = this.revisions.findIndex((x) => x.id === id && x.userId === userId);
    if (idx === -1) return false;
    this.revisions.splice(idx, 1);
    return true;
  }
  async listNotifications(userId: string) {
    this.maybeThrow();
    return this.notifications.filter((n) => n.userId === userId && !n.isDismissed).map(({ userId: _u, ...pub }) => pub);
  }
  async createNotification(userId: string, input: CreateNotificationInput) {
    this.maybeThrow();
    const rec: NotificationDTO & { userId: string } = {
      id: crypto.randomUUID(), userId, ...input, linkPath: input.linkPath ?? null,
      isRead: false, isDismissed: false, createdAt: new Date().toISOString(),
    };
    this.notifications.unshift(rec);
    const { userId: _u, ...pub } = rec;
    return pub;
  }
  async markNotificationRead(userId: string, id: string) {
    const n = this.notifications.find((x) => x.id === id && x.userId === userId);
    if (!n) return false;
    n.isRead = true;
    return true;
  }
  async markAllNotificationsRead(userId: string) {
    let c = 0;
    for (const n of this.notifications) {
      if (n.userId === userId && !n.isRead && !n.isDismissed) { n.isRead = true; c += 1; }
    }
    return c;
  }
  async dismissNotification(userId: string, id: string) {
    const n = this.notifications.find((x) => x.id === id && x.userId === userId);
    if (!n) return false;
    n.isDismissed = true;
    return true;
  }
  async getAnalyticsSummary(userId: string): Promise<AnalyticsSummaryDTO> {
    this.maybeThrow();
    const myTasks = this.tasks.filter((t) => t.userId === userId);
    const myRev = this.revisions.filter((r) => r.userId === userId);
    const myRuns = this.runs.filter((r) => r.userId === userId);
    return {
      disclaimer: 'Real data only.',
      studyTasks: { total: myTasks.length, completed: myTasks.filter((t) => t.status === 'completed').length, pending: myTasks.filter((t) => t.status !== 'completed').length },
      revision: { total: myRev.length, due: myRev.filter((r) => r.status === 'due').length, reviewed: myRev.filter((r) => r.status === 'reviewed').length },
      fitness: { totalRuns: myRuns.length, totalDistanceKm: myRuns.reduce((s, r) => s + r.distanceKm, 0), workoutsCompleted: 0 },
      ssb: { oirAttempts: 0, ppdtAttempts: 0, psychologyAttempts: 0, gtoAttempts: 0, gtoObstacleLogs: 0, interviewAttempts: 0 },
      writtenMockAttempts: null, writtenMockAccuracyPct: null,
      unreadNotifications: this.notifications.filter((n) => n.userId === userId && !n.isRead && !n.isDismissed).length,
    };
  }
  async createResource(actorUserId: string, input: CreateResourceInput) {
    this.maybeThrow();
    const rec: ResourceItemDTO = {
      id: crypto.randomUUID(), ...input, url: input.url ?? null, verificationDate: null,
    };
    this.resources.unshift(rec);
    this.audit.unshift({ id: crypto.randomUUID(), actorUserId, entityType: 'platform_resource', entityId: rec.id, action: 'create', note: input.title, createdAt: new Date().toISOString() });
    return rec;
  }
  async updateResourceStatus(actorUserId: string, id: string, input: UpdateResourceStatusInput) {
    this.maybeThrow();
    const r = this.resources.find((x) => x.id === id);
    if (!r) return null;
    r.isPublished = input.isPublished;
    this.audit.unshift({ id: crypto.randomUUID(), actorUserId, entityType: 'platform_resource', entityId: r.id, action: input.isPublished ? 'publish' : 'unpublish', note: input.note, createdAt: new Date().toISOString() });
    return r;
  }
  async listAdminAudit() {
    this.maybeThrow();
    return [...this.audit];
  }
}

function buildApp() {
  const authRepo = new SimpleAuthRepo();
  const platformRepo = new InMemoryPlatformRepo();
  const app = createApp({
    webOrigin: 'http://localhost:5173',
    checkDatabase: async () => false,
    aiConfigured: false,
    sessionSecret: TEST_SECRET,
    isProduction: false,
    authRepo,
    sessionStore: new InMemorySessionStore(),
    platformRepo,
  });
  return { app, authRepo, platformRepo };
}

describe('Phase 17 — Final Preparation Modules, Admin CMS & QA API', () => {
  it('verifies Migration 008 seed UUID consistency, preflight checks, and forward/down parity', () => {
    const fwdPath = path.resolve(process.cwd(), '../../database/migrations/008_phase17_final_preparation_modules.sql');
    const downPath = path.resolve(process.cwd(), '../../database/migrations/008_phase17_final_preparation_modules.down.sql');
    const sql = fs.readFileSync(fwdPath, 'utf8');
    const downSql = fs.readFileSync(downPath, 'utf8');

    expect(sql).toContain('Migration 008 aborted: fitness_exercises slug');
    expect(sql).toContain('Migration 008 aborted: platform_resources slug');
    expect(sql).toContain('ON CONFLICT (id) DO NOTHING');

    for (const ex of SEED_FITNESS_EXERCISES) {
      expect(ex.id).toMatch(UUID_REGEX);
      expect(sql).toContain(ex.id);
      expect(sql).toContain(`'${ex.slug}'`);
    }
    for (const res of SEED_PLATFORM_RESOURCES) {
      expect(res.id).toMatch(UUID_REGEX);
      expect(sql).toContain(res.id);
      expect(sql).toContain(`'${res.slug}'`);
    }

    const createdTables = [...sql.matchAll(/CREATE TABLE IF NOT EXISTS (\w+)/g)].map((m) => m[1]!);
    const createdIndexes = [...sql.matchAll(/CREATE (?:UNIQUE )?INDEX IF NOT EXISTS (\w+)/g)].map((m) => m[1]!);
    for (const tbl of createdTables) expect(downSql).toContain(`DROP TABLE IF EXISTS ${tbl};`);
    for (const idx of createdIndexes) expect(downSql).toContain(`DROP INDEX IF EXISTS ${idx};`);
  });

  it('serves public fitness, medical, IMA, and resources endpoints', async () => {
    const { app } = buildApp();
    expect((await request(app).get('/api/platform/fitness/exercises')).body.items).toHaveLength(8);
    expect((await request(app).get('/api/platform/medical/guide')).body.sections).toHaveLength(10);
    expect((await request(app).get('/api/platform/ima/content')).body.academyOverview).toHaveLength(4);
    expect((await request(app).get('/api/platform/resources')).body.items.length).toBeGreaterThanOrEqual(8);
  });

  it('enforces auth, strict user ownership across fitness/planner/revision/notifications/analytics & safe 503', async () => {
    const { app, platformRepo } = buildApp();
    expect((await request(app).get('/api/platform/planner/tasks')).status).toBe(401);
    expect((await request(app).get('/api/platform/analytics/summary')).status).toBe(401);

    const userA = request.agent(app);
    const userB = request.agent(app);
    expect((await userA.post('/api/auth/register').send({ fullName: 'Plat A', email: 'pa17@test.com', password: 'StrongPassword1' })).status).toBe(201);
    expect((await userB.post('/api/auth/register').send({ fullName: 'Plat B', email: 'pb17@test.com', password: 'StrongPassword1' })).status).toBe(201);

    // Fitness run log
    const run = await userA.post('/api/platform/fitness/runs').send({ runDate: '2026-12-23', distanceKm: 5, durationSeconds: 1500 });
    expect(run.status).toBe(201);
    expect(run.body.run.avgPaceMinPerKm).toBe(5);
    expect((await userB.get('/api/platform/fitness/runs')).body.items).toHaveLength(0);

    // Study task CRUD + ownership + explicit rescheduling
    const task = await userA.post('/api/platform/planner/tasks').send({
      title: 'Study Algebra',
      subject: 'mathematics',
      scheduledDate: '2026-12-23',
    });
    expect(task.status).toBe(201);

    const taskId = task.body.task.id;
    const rescheduleUrl = `/api/platform/planner/tasks/${taskId}/reschedule`;

    // Another user cannot reschedule this task.
    expect((await userB.post(rescheduleUrl).send({
      scheduledDate: '2026-12-24',
      confirmed: true,
    })).status).toBe(404);

    // Rescheduling requires explicit confirmation.
    expect((await userA.post(rescheduleUrl).send({
      scheduledDate: '2026-12-24',
    })).status).toBe(400);
    expect((await userA.get('/api/platform/planner/tasks')).body.items
      .find((item: { id: string }) => item.id === taskId).scheduledDate
    ).toBe('2026-12-23');

    // Impossible calendar dates must be rejected.
    expect((await userA.post(rescheduleUrl).send({
      scheduledDate: '2026-02-31',
      confirmed: true,
    })).status).toBe(400);
    expect((await userA.get('/api/platform/planner/tasks')).body.items
      .find((item: { id: string }) => item.id === taskId).scheduledDate
    ).toBe('2026-12-23');

    // Valid, explicitly confirmed rescheduling succeeds.
    const rescheduled = await userA.post(rescheduleUrl).send({
      scheduledDate: '2026-12-24',
      confirmed: true,
    });
    expect(rescheduled.status).toBe(200);
    expect(rescheduled.body.task.scheduledDate).toBe('2026-12-24');

    // Existing delete ownership behaviour remains unchanged.
    expect((await userB.delete(`/api/platform/planner/tasks/${taskId}`)).status).toBe(404);

    // Completed tasks cannot be rescheduled.
    expect((await userA.patch(`/api/platform/planner/tasks/${taskId}`).send({
      status: 'completed',
    })).status).toBe(200);

    expect((await userA.post(rescheduleUrl).send({
      scheduledDate: '2026-12-25',
      confirmed: true,
    })).status).toBe(409);
    expect((await userA.get('/api/platform/planner/tasks')).body.items
      .find((item: { id: string }) => item.id === taskId).scheduledDate
    ).toBe('2026-12-24');

    // Revision item
    const rev = await userA.post('/api/platform/revision/items').send({ topicTitle: 'Indus Valley', subject: 'gk', nextReviewDate: '2026-12-24' });
    expect(rev.status).toBe(201);
    expect((await userA.patch(`/api/platform/revision/items/${rev.body.item.id}`).send({ markReviewed: true })).body.item.reviewCount).toBe(1);

    // Notifications isolation
    const notif = await userA.post('/api/platform/notifications').send({ title: 'Test Reminder', message: 'Check planner' });
    expect(notif.status).toBe(201);
    expect((await userB.get('/api/platform/notifications')).body.items).toHaveLength(0);
    expect((await userA.patch(`/api/platform/notifications/${notif.body.notification.id}/read`)).status).toBe(200);

    // Analytics strictly scoped
    const anaA = await userA.get('/api/platform/analytics/summary');
    const anaB = await userB.get('/api/platform/analytics/summary');
    expect(anaA.body.summary.studyTasks.completed).toBe(1);
    expect(anaB.body.summary.studyTasks.completed).toBe(0);

    // Safe 503 DB error mapping
    const err = new Error('postgres://secret:pw@localhost:5432/cdsima') as Error & { code: string };
    err.code = 'ECONNREFUSED';
    platformRepo.nextError = err;
    const dbRes = await userA.get('/api/platform/analytics/summary');
    expect(dbRes.status).toBe(503);
    expect(dbRes.body.error.code).toBe('DATABASE_UNAVAILABLE');
  });

  it('enforces RBAC on Admin CMS and QA status routes without leaking secrets', async () => {
    const { app, authRepo } = buildApp();
    const aspirant = request.agent(app);
    const admin = request.agent(app);
    expect((await aspirant.post('/api/auth/register').send({ fullName: 'Aspirant', email: 'asp17@test.com', password: 'StrongPassword1' })).status).toBe(201);
    expect((await admin.post('/api/auth/register').send({ fullName: 'Admin', email: 'adm17@test.com', password: 'StrongPassword1' })).status).toBe(201);
    authRepo.promoteRole('adm17@test.com', 'admin');

    expect((await aspirant.get('/api/platform/admin/resources')).status).toBe(403);
    expect((await aspirant.get('/api/platform/qa/status')).status).toBe(403);

    const qaRes = await admin.get('/api/platform/qa/status');
    expect(qaRes.status).toBe(200);
    expect(qaRes.body.status.databaseConnected).toBe(false);
    expect(qaRes.body.status.migrationsInventory).toHaveLength(8);
    expect(JSON.stringify(qaRes.body)).not.toContain('SESSION_SECRET');

    const resId = SEED_PLATFORM_RESOURCES[0]!.id;
    const upd = await admin.patch(`/api/platform/admin/resources/${resId}`).send({ isPublished: false, note: 'Maintenance' });
    expect(upd.status).toBe(200);
    expect(upd.body.resource.isPublished).toBe(false);
    expect((await admin.get('/api/platform/admin/audit')).body.items).toHaveLength(1);
  });

  it('supports routines lifecycle, idempotent generation, durable exceptions, editing scopes & ownership', async () => {
    const { app } = buildApp();
    const userA = request.agent(app);
    const userB = request.agent(app);
    expect((await userA.post('/api/auth/register').send({ fullName: 'Planner A', email: 'planA@test.com', password: 'StrongPassword1' })).status).toBe(201);
    expect((await userB.post('/api/auth/register').send({ fullName: 'Planner B', email: 'planB@test.com', password: 'StrongPassword1' })).status).toBe(201);

    // Invalid timezone rejected
    expect((await userA.post('/api/platform/planner/routines').send({
      title: 'Bad TZ Routine',
      mode: 'daily',
      subject: 'english',
      timezone: 'Fake/Zone',
      repeatType: 'daily',
      startDate: '2026-12-21',
    })).status).toBe(400);

    // Create routine
    const createRes = await userA.post('/api/platform/planner/routines').send({
      title: 'Morning Maths Drill',
      mode: 'weekly',
      subject: 'mathematics',
      topic: 'Trigonometry',
      timezone: 'Asia/Kolkata',
      repeatType: 'weekly',
      repeatInterval: 1,
      daysOfWeek: [1, 3, 5],
      startDate: '2026-12-21',
      startTime: '06:30',
      endTime: '07:30',
      estimatedDurationMinutes: 60,
    });
    expect(createRes.status).toBe(201);
    const routineId = createRes.body.routine.id;

    // Ownership isolation
    expect((await userB.get(`/api/platform/planner/routines/${routineId}`)).status).toBe(404);
    expect((await userB.post(`/api/platform/planner/routines/${routineId}/pause`)).status).toBe(404);
    expect((await userB.get('/api/platform/planner/routines')).body.items).toHaveLength(0);

    // Apply routine twice -> idempotent (Mon 21, Wed 23, Fri 25)
    const apply1 = await userA.post(`/api/platform/planner/routines/${routineId}/apply`).send({
      fromDate: '2026-12-21',
      toDate: '2026-12-27',
    });
    expect(apply1.status).toBe(200);
    expect(apply1.body).toEqual({ created: 3, skipped: 0 });

    const apply2 = await userA.post(`/api/platform/planner/routines/${routineId}/apply`).send({
      fromDate: '2026-12-21',
      toDate: '2026-12-27',
    });
    expect(apply2.status).toBe(200);
    expect(apply2.body).toEqual({ created: 0, skipped: 3 });

    // Cancel Wed 23 occurrence -> durable exception prevents regeneration
    const cancelRes = await userA.post(`/api/platform/planner/routines/${routineId}/exceptions/cancel`).send({
      occurrenceDate: '2026-12-23',
      reason: 'Mock test day',
    });
    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.deletedTask).toBe(true);

    const apply3 = await userA.post(`/api/platform/planner/routines/${routineId}/apply`).send({
      fromDate: '2026-12-21',
      toDate: '2026-12-27',
    });
    expect(apply3.body).toEqual({ created: 0, skipped: 3 });

    // Exceptions endpoint is owner-scoped
    expect((await userB.get(`/api/platform/planner/routines/${routineId}/exceptions`)).status).toBe(404);
    expect((await userA.get(`/api/platform/planner/routines/${routineId}/exceptions`)).body.items).toHaveLength(1);

    // Fetch generated tasks & test explicit editing scopes
    const tasksRes = await userA.get('/api/platform/planner/tasks');
    const monTask = tasksRes.body.items.find((t: StudyTaskDTO) => t.scheduledDate === '2026-12-21');
    const friTask = tasksRes.body.items.find((t: StudyTaskDTO) => t.scheduledDate === '2026-12-25');
    expect(monTask).toBeDefined();
    expect(friTask).toBeDefined();

    // Missing scope rejected
    expect((await userA.post(`/api/platform/planner/tasks/${monTask.id}/occurrence`).send({
      title: 'No Scope Update',
    })).status).toBe(400);

    // this_occurrence only modifies monTask
    const singleEdit = await userA.post(`/api/platform/planner/tasks/${monTask.id}/occurrence`).send({
      scope: 'this_occurrence',
      title: 'Special Monday Algebra',
    });
    expect(singleEdit.status).toBe(200);
    expect(singleEdit.body.task.isException).toBe(true);
    expect((await userA.get(`/api/platform/planner/routines/${routineId}`)).body.routine.title).toBe('Morning Maths Drill');

    // this_and_future splits routine and updates friTask
    const futureEdit = await userA.post(`/api/platform/planner/tasks/${friTask.id}/occurrence`).send({
      scope: 'this_and_future',
      title: 'Updated Maths Sprint',
    });
    expect(futureEdit.status).toBe(200);
    expect(futureEdit.body.newRoutine.startDate).toBe('2026-12-25');
    expect(futureEdit.body.updatedFutureTasks).toBe(1);

    // Pause, resume, archive lifecycle preserves task history
    expect((await userA.post(`/api/platform/planner/routines/${routineId}/pause`)).body.routine.status).toBe('paused');
    expect((await userA.post(`/api/platform/planner/routines/${routineId}/resume`)).body.routine.status).toBe('active');
    expect((await userA.delete(`/api/platform/planner/routines/${routineId}`)).status).toBe(200);
    expect((await userA.get('/api/platform/planner/tasks')).body.items.length).toBeGreaterThanOrEqual(2);
  });

});
