import type {
  AdminAuditEntryDTO,
  AnalyticsSummaryDTO,
  CreateNotificationInput,
  CreateResourceInput,
  CreateRevisionItemInput,
  CreateRunLogInput,
  CreateStudyTaskInput,
  CreateWorkoutPlanInput,
  FitnessExerciseDTO,
  FitnessOverviewDTO,
  NotificationDTO,
  QaStatusDTO,
  ResourceItemDTO,
  RevisionItemDTO,
  RunLogDTO,
  StudyTaskDTO,
  UpdateResourceStatusInput,
  UpdateRevisionItemInput,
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
export const fetchStudyTasks = () => req<{ items: StudyTaskDTO[] }>('/api/platform/planner/tasks').then((d) => d.items);
export const createStudyTask = (input: CreateStudyTaskInput) => req<{ task: StudyTaskDTO }>('/api/platform/planner/tasks', { method: 'POST', body: JSON.stringify(input) }).then((d) => d.task);
export const updateStudyTask = (id: string, input: UpdateStudyTaskInput) => req<{ task: StudyTaskDTO }>(`/api/platform/planner/tasks/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(input) }).then((d) => d.task);
export const deleteStudyTask = (id: string) => req<{ deleted: boolean }>(`/api/platform/planner/tasks/${encodeURIComponent(id)}`, { method: 'DELETE' });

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
