import type {
  AdminAuditEntryDTO,
  AnalyticsSummaryDTO,
  ApplyPlannerRoutineInput,
  CancelRoutineOccurrenceInput,
  CreateNotificationInput,
  CreatePlannerRoutineInput,
  CreateResourceInput,
  CreateRevisionItemInput,
  CreateRunLogInput,
  CreateStudyTaskInput,
  CreateWorkoutPlanInput,
  FitnessExerciseDTO,
  FitnessOverviewDTO,
  NotificationDTO,
  PlannerRoutineDTO,
  PlannerRoutineExceptionDTO,
  QaStatusDTO,
  RescheduleStudyTaskInput,
  ResourceItemDTO,
  RevisionItemDTO,
  RunLogDTO,
  StudyTaskDTO,
  StudyTaskFilterParams,
  UpdatePlannerRoutineInput,
  UpdateResourceStatusInput,
  UpdateRevisionItemInput,
  UpdateRoutineOccurrenceInput,
  UpdateStudyTaskInput,
  UpdateWorkoutPlanInput,
  WorkoutPlanDTO,
} from '@cdsima/shared';

export class PlatformApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'PlatformApiError';
    this.status = status;
    this.code = code;
  }
}

async function req<T>(url: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
      ...init,
    });
  } catch {
    throw new PlatformApiError(0, 'NETWORK_ERROR', 'Unable to reach the server. Please retry.');
  }
  let body: unknown = null;
  try { body = await res.json(); } catch { body = null; }
  if (!res.ok) {
    const e = typeof body === 'object' && body !== null && 'error' in body
      ? (body as { error?: { code?: string; message?: string } }).error
      : undefined;
    throw new PlatformApiError(res.status, e?.code ?? `HTTP_${res.status}`, e?.message ?? `Request failed (${res.status}).`);
  }
  return body as T;
}

export function describePlatformError(err: unknown): string {
  if (err instanceof PlatformApiError) {
    if (err.status === 503 || err.code === 'DATABASE_UNAVAILABLE') {
      return 'Database is currently unavailable (503). Your changes were NOT saved. Please retry once the database is online.';
    }
    if (err.status === 401 || err.code === 'UNAUTHENTICATED') {
      return 'Please sign in to access personal tracking and saved data.';
    }
    if (err.status === 429 || err.code === 'RATE_LIMITED') {
      return 'Too many requests right now (429). Please wait a moment and retry.';
    }
    if (err.status === 403) {
      return 'You do not have permission to perform this action.';
    }
    return err.message;
  }
  return err instanceof Error ? err.message : 'An unexpected error occurred.';
}

// Public
export const fetchExercises = (category?: string) =>
  req<{ items: FitnessExerciseDTO[] }>(`/api/platform/fitness/exercises${category ? `?category=${encodeURIComponent(category)}` : ''}`).then((d) => d.items);

export const fetchMedicalGuide = () =>
  req<{
    disclaimer: string;
    officialSources: Array<{ title: string; url: string; verifiedOn: string }>;
    sections: Array<{ title: string; summary: string }>;
    faqs: Array<{ q: string; a: string }>;
  }>('/api/platform/medical/guide');

export const fetchImaContent = () =>
  req<{
    disclaimer: string;
    academyOverview: Array<{ title: string; detail: string }>;
    armyStructure: Array<{ group: string; items: string }>;
    practiceQuestions: Array<{ id: string; question: string; answer: string }>;
  }>('/api/platform/ima/content');

export const fetchResources = (params?: { category?: string; classification?: string }) => {
  const qs = new URLSearchParams();
  if (params?.category) qs.set('category', params.category);
  if (params?.classification) qs.set('classification', params.classification);
  return req<{ items: ResourceItemDTO[] }>(`/api/platform/resources${qs.toString() ? `?${qs}` : ''}`).then((d) => d.items);
};

// Fitness
export const fetchFitnessOverview = () => req<{ overview: FitnessOverviewDTO }>('/api/platform/fitness/overview').then((d) => d.overview);
export const fetchRunLogs = () => req<{ items: RunLogDTO[] }>('/api/platform/fitness/runs').then((d) => d.items);
export const createRunLog = (input: CreateRunLogInput) => req<{ run: RunLogDTO }>('/api/platform/fitness/runs', { method: 'POST', body: JSON.stringify(input) }).then((d) => d.run);
export const fetchWorkoutPlans = () => req<{ items: WorkoutPlanDTO[] }>('/api/platform/fitness/workouts').then((d) => d.items);
export const createWorkoutPlan = (input: CreateWorkoutPlanInput) => req<{ workout: WorkoutPlanDTO }>('/api/platform/fitness/workouts', { method: 'POST', body: JSON.stringify(input) }).then((d) => d.workout);
export const updateWorkoutPlan = (id: string, input: UpdateWorkoutPlanInput) => req<{ workout: WorkoutPlanDTO }>(`/api/platform/fitness/workouts/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(input) }).then((d) => d.workout);

// Planner
export const fetchStudyTasks = (filters?: StudyTaskFilterParams) => {
  const qs = new URLSearchParams();
  if (filters?.subject) qs.set('subject', filters.subject);
  if (filters?.status) qs.set('status', filters.status);
  if (filters?.priority) qs.set('priority', filters.priority);
  if (filters?.date) qs.set('date', filters.date);
  if (filters?.fromDate) qs.set('fromDate', filters.fromDate);
  if (filters?.toDate) qs.set('toDate', filters.toDate);
  if (filters?.search) qs.set('search', filters.search);
  if (filters?.sortBy) qs.set('sortBy', filters.sortBy);
  if (filters?.sortOrder) qs.set('sortOrder', filters.sortOrder);
  const query = qs.toString();
  return req<{ items: StudyTaskDTO[] }>(`/api/platform/planner/tasks${query ? `?${query}` : ''}`).then((d) => d.items);
};
export const createStudyTask = (input: CreateStudyTaskInput) => req<{ task: StudyTaskDTO }>('/api/platform/planner/tasks', { method: 'POST', body: JSON.stringify(input) }).then((d) => d.task);
export const updateStudyTask = (id: string, input: UpdateStudyTaskInput) => req<{ task: StudyTaskDTO }>(`/api/platform/planner/tasks/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(input) }).then((d) => d.task);
export const deleteStudyTask = (id: string) => req<{ deleted: boolean }>(`/api/platform/planner/tasks/${encodeURIComponent(id)}`, { method: 'DELETE' });
export const rescheduleStudyTask = (id: string, input: RescheduleStudyTaskInput) =>
  req<{ task: StudyTaskDTO }>(`/api/platform/planner/tasks/${encodeURIComponent(id)}/reschedule`, {
    method: 'POST',
    body: JSON.stringify(input),
  }).then((d) => d.task);
export const updateRoutineOccurrence = (taskId: string, input: UpdateRoutineOccurrenceInput) =>
  req<{
    status: 'updated';
    scope: UpdateRoutineOccurrenceInput['scope'];
    task?: StudyTaskDTO;
    routine?: PlannerRoutineDTO;
    newRoutine?: PlannerRoutineDTO;
    exception?: PlannerRoutineExceptionDTO;
    updatedFutureTasks?: number;
  }>(`/api/platform/planner/tasks/${encodeURIComponent(taskId)}/occurrence`, {
    method: 'POST',
    body: JSON.stringify(input),
  });

export const fetchPlannerRoutines = () => req<{ items: PlannerRoutineDTO[] }>('/api/platform/planner/routines').then((d) => d.items);
export const createPlannerRoutine = (input: CreatePlannerRoutineInput) =>
  req<{ routine: PlannerRoutineDTO }>('/api/platform/planner/routines', {
    method: 'POST',
    body: JSON.stringify(input),
  }).then((d) => d.routine);
export const updatePlannerRoutine = (id: string, input: UpdatePlannerRoutineInput) =>
  req<{ routine: PlannerRoutineDTO }>(`/api/platform/planner/routines/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  }).then((d) => d.routine);
export const pausePlannerRoutine = (id: string) =>
  req<{ routine: PlannerRoutineDTO }>(`/api/platform/planner/routines/${encodeURIComponent(id)}/pause`, {
    method: 'POST',
  }).then((d) => d.routine);
export const resumePlannerRoutine = (id: string) =>
  req<{ routine: PlannerRoutineDTO }>(`/api/platform/planner/routines/${encodeURIComponent(id)}/resume`, {
    method: 'POST',
  }).then((d) => d.routine);
export const archivePlannerRoutine = (id: string) =>
  req<{ archived: boolean }>(`/api/platform/planner/routines/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
export const applyPlannerRoutine = (id: string, input: ApplyPlannerRoutineInput) =>
  req<{ created: number; skipped: number }>(`/api/platform/planner/routines/${encodeURIComponent(id)}/apply`, {
    method: 'POST',
    body: JSON.stringify(input),
  });
export const fetchRoutineExceptions = (id: string) =>
  req<{ items: PlannerRoutineExceptionDTO[] }>(`/api/platform/planner/routines/${encodeURIComponent(id)}/exceptions`).then((d) => d.items);
export const cancelRoutineOccurrence = (id: string, input: CancelRoutineOccurrenceInput) =>
  req<{ status: string; exception: PlannerRoutineExceptionDTO; deletedTask?: boolean }>(
    `/api/platform/planner/routines/${encodeURIComponent(id)}/exceptions/cancel`,
    { method: 'POST', body: JSON.stringify(input) },
  );

// Revision
export const fetchRevisionItems = () => req<{ items: RevisionItemDTO[] }>('/api/platform/revision/items').then((d) => d.items);
export const createRevisionItem = (input: CreateRevisionItemInput) => req<{ item: RevisionItemDTO }>('/api/platform/revision/items', { method: 'POST', body: JSON.stringify(input) }).then((d) => d.item);
export const updateRevisionItem = (id: string, input: UpdateRevisionItemInput) => req<{ item: RevisionItemDTO }>(`/api/platform/revision/items/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(input) }).then((d) => d.item);
export const deleteRevisionItem = (id: string) => req<{ deleted: boolean }>(`/api/platform/revision/items/${encodeURIComponent(id)}`, { method: 'DELETE' });

// Analytics & Notifications
export const fetchAnalyticsSummary = () => req<{ summary: AnalyticsSummaryDTO }>('/api/platform/analytics/summary').then((d) => d.summary);
export const fetchNotifications = () => req<{ items: NotificationDTO[] }>('/api/platform/notifications').then((d) => d.items);
export const createNotification = (input: CreateNotificationInput) => req<{ notification: NotificationDTO }>('/api/platform/notifications', { method: 'POST', body: JSON.stringify(input) }).then((d) => d.notification);
export const markNotificationRead = (id: string) => req<{ read: boolean }>(`/api/platform/notifications/${encodeURIComponent(id)}/read`, { method: 'PATCH' });
export const markAllNotificationsRead = () => req<{ markedRead: number }>('/api/platform/notifications/read-all', { method: 'POST' });
export const dismissNotification = (id: string) => req<{ dismissed: boolean }>(`/api/platform/notifications/${encodeURIComponent(id)}/dismiss`, { method: 'PATCH' });

// Admin CMS & QA
export interface AdminUserItemDTO {
  id: string;
  email: string;
  fullName: string;
  targetAcademy: 'IMA' | 'INA' | 'AFA' | 'OTA';
  role: 'aspirant' | 'editor' | 'admin';
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

export const fetchAdminResources = () => req<{ items: ResourceItemDTO[] }>('/api/platform/admin/resources').then((d) => d.items);
export const createAdminResource = (input: CreateResourceInput) => req<{ resource: ResourceItemDTO }>('/api/platform/admin/resources', { method: 'POST', body: JSON.stringify(input) }).then((d) => d.resource);
export const updateAdminResourceStatus = (id: string, input: UpdateResourceStatusInput) => req<{ resource: ResourceItemDTO }>(`/api/platform/admin/resources/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(input) }).then((d) => d.resource);
export const fetchAdminAudit = () => req<{ items: AdminAuditEntryDTO[] }>('/api/platform/admin/audit').then((d) => d.items);
export const fetchAdminUsers = () => req<{ items: AdminUserItemDTO[] }>('/api/platform/admin/users').then((d) => d.items);
export const updateAdminUserRole = (
  id: string,
  input: { role: 'aspirant' | 'editor' | 'admin'; note?: string },
) =>
  req<{
    user: { id: string; email: string; role: 'aspirant' | 'editor' | 'admin'; isActive: boolean; createdAt: string };
  }>(`/api/platform/admin/users/${encodeURIComponent(id)}/role`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  }).then((d) => d.user);
export const fetchQaStatus = () => req<{ status: QaStatusDTO }>('/api/platform/qa/status').then((d) => d.status);
