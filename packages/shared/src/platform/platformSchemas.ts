import { z } from 'zod';

export const EXERCISE_CATEGORIES = [
  'running',
  'endurance',
  'strength',
  'core',
  'flexibility',
  'mobility',
  'balance',
  'conditioning',
  'recovery',
] as const;
export type ExerciseCategory = (typeof EXERCISE_CATEGORIES)[number];

export const DIFFICULTY_LEVELS = ['beginner', 'intermediate', 'advanced'] as const;
export type DifficultyLevel = (typeof DIFFICULTY_LEVELS)[number];

export const WORKOUT_STATUSES = ['planned', 'completed', 'skipped'] as const;
export type WorkoutStatus = (typeof WORKOUT_STATUSES)[number];

export const PLANNER_SUBJECTS = [
  'english',
  'gk',
  'mathematics',
  'current_affairs',
  'defence_awareness',
  'ssb',
  'fitness',
  'interview',
] as const;
export type PlannerSubject = (typeof PLANNER_SUBJECTS)[number];

export const TASK_PRIORITIES = ['low', 'medium', 'high'] as const;
export type TaskPriority = (typeof TASK_PRIORITIES)[number];

export const TASK_STATUSES = ['pending', 'in_progress', 'completed'] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export const REVISION_CONFIDENCES = ['low', 'medium', 'high'] as const;
export type RevisionConfidence = (typeof REVISION_CONFIDENCES)[number];

export const REVISION_STATUSES = ['due', 'reviewed', 'archived'] as const;
export type RevisionStatus = (typeof REVISION_STATUSES)[number];

export const NOTIFICATION_TYPES = [
  'study_task',
  'overdue_task',
  'revision_due',
  'workout',
  'mock_test',
  'reminder',
  'system',
] as const;
export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export const RESOURCE_CLASSIFICATIONS = [
  'official',
  'educational',
  'original_cdsima',
] as const;
export type ResourceClassification = (typeof RESOURCE_CLASSIFICATIONS)[number];

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

// --- Fitness Schemas ---
export const createRunLogSchema = z
  .object({
    runDate: z.string().regex(ISO_DATE_REGEX, 'runDate must be YYYY-MM-DD.'),
    distanceKm: z.coerce.number().positive().max(100),
    durationSeconds: z.coerce.number().int().min(10).max(86400),
    perceivedEffort: z.coerce.number().int().min(1).max(10).default(5),
    completionStatus: z.enum(WORKOUT_STATUSES).default('completed'),
    notes: z.string().trim().max(500).default(''),
  })
  .strict();
export type CreateRunLogInput = z.infer<typeof createRunLogSchema>;

export const createWorkoutPlanSchema = z
  .object({
    title: z.string().trim().min(2).max(140),
    scheduledDate: z.string().regex(ISO_DATE_REGEX, 'scheduledDate must be YYYY-MM-DD.'),
    targetArea: z.enum(EXERCISE_CATEGORIES),
    targetDetails: z.string().trim().max(400).default(''),
    notes: z.string().trim().max(500).default(''),
  })
  .strict();
export type CreateWorkoutPlanInput = z.infer<typeof createWorkoutPlanSchema>;

export const updateWorkoutPlanSchema = z
  .object({
    status: z.enum(WORKOUT_STATUSES),
    notes: z.string().trim().max(500).optional(),
  })
  .strict();
export type UpdateWorkoutPlanInput = z.infer<typeof updateWorkoutPlanSchema>;

// --- Study Planner Schemas ---
export const createStudyTaskSchema = z
  .object({
    title: z.string().trim().min(2).max(160),
    subject: z.enum(PLANNER_SUBJECTS),
    topic: z.string().trim().max(120).default(''),
    scheduledDate: z.string().regex(ISO_DATE_REGEX, 'scheduledDate must be YYYY-MM-DD.'),
    deadline: z.string().regex(ISO_DATE_REGEX, 'deadline must be YYYY-MM-DD.').nullable().optional(),
    priority: z.enum(TASK_PRIORITIES).default('medium'),
    notes: z.string().trim().max(800).default(''),
  })
  .strict();
export type CreateStudyTaskInput = z.infer<typeof createStudyTaskSchema>;

export const updateStudyTaskSchema = z
  .object({
    title: z.string().trim().min(2).max(160).optional(),
    subject: z.enum(PLANNER_SUBJECTS).optional(),
    topic: z.string().trim().max(120).optional(),
    scheduledDate: z.string().regex(ISO_DATE_REGEX).optional(),
    deadline: z.string().regex(ISO_DATE_REGEX).nullable().optional(),
    priority: z.enum(TASK_PRIORITIES).optional(),
    status: z.enum(TASK_STATUSES).optional(),
    notes: z.string().trim().max(800).optional(),
  })
  .strict();
export type UpdateStudyTaskInput = z.infer<typeof updateStudyTaskSchema>;

// --- Revision Schemas ---
export const createRevisionItemSchema = z
  .object({
    topicTitle: z.string().trim().min(2).max(160),
    subject: z.enum(PLANNER_SUBJECTS),
    sourceModule: z.string().trim().max(80).default('general'),
    nextReviewDate: z.string().regex(ISO_DATE_REGEX, 'nextReviewDate must be YYYY-MM-DD.'),
    intervalDays: z.coerce.number().int().min(1).max(180).default(1),
    confidence: z.enum(REVISION_CONFIDENCES).default('medium'),
    isBookmarked: z.boolean().default(false),
    notes: z.string().trim().max(1000).default(''),
  })
  .strict();
export type CreateRevisionItemInput = z.infer<typeof createRevisionItemSchema>;

export const updateRevisionItemSchema = z
  .object({
    nextReviewDate: z.string().regex(ISO_DATE_REGEX).optional(),
    intervalDays: z.coerce.number().int().min(1).max(180).optional(),
    confidence: z.enum(REVISION_CONFIDENCES).optional(),
    status: z.enum(REVISION_STATUSES).optional(),
    isBookmarked: z.boolean().optional(),
    markReviewed: z.boolean().optional(),
    notes: z.string().trim().max(1000).optional(),
  })
  .strict();
export type UpdateRevisionItemInput = z.infer<typeof updateRevisionItemSchema>;

// --- Notifications Schemas ---
export const createNotificationSchema = z
  .object({
    title: z.string().trim().min(2).max(140),
    message: z.string().trim().min(2).max(500),
    notificationType: z.enum(NOTIFICATION_TYPES).default('reminder'),
    linkPath: z.string().trim().max(120).nullable().optional(),
  })
  .strict();
export type CreateNotificationInput = z.infer<typeof createNotificationSchema>;

// --- Admin CMS Resource Schemas ---
export const createResourceSchema = z
  .object({
    title: z.string().trim().min(2).max(160),
    description: z.string().trim().min(4).max(600),
    category: z.string().trim().min(2).max(64),
    resourceType: z.string().trim().min(2).max(40),
    source: z.string().trim().min(2).max(120),
    url: z
      .string()
      .trim()
      .url()
      .refine((u) => u.startsWith('https://'), 'Resource URL must use https://')
      .nullable()
      .optional(),
    classification: z.enum(RESOURCE_CLASSIFICATIONS),
    isPublished: z.boolean().default(true),
  })
  .strict();
export type CreateResourceInput = z.infer<typeof createResourceSchema>;

export const updateResourceStatusSchema = z
  .object({
    isPublished: z.boolean(),
    note: z.string().trim().max(240).default(''),
  })
  .strict();
export type UpdateResourceStatusInput = z.infer<typeof updateResourceStatusSchema>;

// --- DTO Interfaces ---
export interface FitnessExerciseDTO {
  id: string;
  slug: string;
  name: string;
  category: ExerciseCategory;
  difficulty: DifficultyLevel;
  description: string;
  instructions: string;
  safetyPrecautions: string;
  beginnerModification: string;
  progressionGuidance: string;
  commonMistakes: string;
}

export interface RunLogDTO {
  id: string;
  runDate: string;
  distanceKm: number;
  durationSeconds: number;
  avgPaceMinPerKm: number;
  perceivedEffort: number;
  completionStatus: WorkoutStatus;
  notes: string;
  createdAt: string;
}

export interface WorkoutPlanDTO {
  id: string;
  title: string;
  scheduledDate: string;
  targetArea: ExerciseCategory;
  targetDetails: string;
  status: WorkoutStatus;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface FitnessOverviewDTO {
  totalRuns: number;
  totalDistanceKm: number;
  bestPaceMinPerKm: number | null;
  plannedWorkouts: number;
  completedWorkouts: number;
}

export interface StudyTaskDTO {
  id: string;
  title: string;
  subject: PlannerSubject;
  topic: string;
  scheduledDate: string;
  deadline: string | null;
  priority: TaskPriority;
  status: TaskStatus;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface RevisionItemDTO {
  id: string;
  topicTitle: string;
  subject: PlannerSubject;
  sourceModule: string;
  nextReviewDate: string;
  intervalDays: number;
  confidence: RevisionConfidence;
  status: RevisionStatus;
  reviewCount: number;
  isBookmarked: boolean;
  notes: string;
  updatedAt: string;
}

export interface NotificationDTO {
  id: string;
  title: string;
  message: string;
  notificationType: NotificationType;
  isRead: boolean;
  isDismissed: boolean;
  linkPath: string | null;
  createdAt: string;
}

export interface ResourceItemDTO {
  id: string;
  title: string;
  description: string;
  category: string;
  resourceType: string;
  source: string;
  url: string | null;
  classification: ResourceClassification;
  verificationDate: string | null;
  isPublished: boolean;
}

export interface AdminAuditEntryDTO {
  id: string;
  actorUserId: string;
  entityType: string;
  entityId: string;
  action: string;
  note: string;
  createdAt: string;
}

export interface AnalyticsSummaryDTO {
  disclaimer: string;
  studyTasks: { total: number; completed: number; pending: number };
  revision: { total: number; due: number; reviewed: number };
  fitness: { totalRuns: number; totalDistanceKm: number; workoutsCompleted: number };
  ssb: {
    oirAttempts: number;
    ppdtAttempts: number;
    psychologyAttempts: number;
    gtoAttempts: number;
    gtoObstacleLogs: number;
    interviewAttempts: number;
  };
  writtenMockAttempts: number | null;
  writtenMockAccuracyPct: number | null;
  unreadNotifications: number;
}

export interface QaStatusDTO {
  apiStatus: 'ok';
  databaseConnected: boolean;
  aiConfigured: boolean;
  nodeEnv: string;
  migrationsInventory: Array<{ file: string; status: 'authored_not_executed' }>;
  knownBlockers: Array<{ id: string; summary: string }>;
  timestamp: string;
}

// --- Pure Helpers ---
export function computeAveragePaceMinPerKm(distanceKm: number, durationSeconds: number): number {
  if (!Number.isFinite(distanceKm) || distanceKm <= 0 || !Number.isFinite(durationSeconds) || durationSeconds <= 0) {
    return 0;
  }
  const mins = durationSeconds / 60;
  return Math.round((mins / distanceKm) * 100) / 100;
}

export function formatPace(paceMinPerKm: number): string {
  if (!Number.isFinite(paceMinPerKm) || paceMinPerKm <= 0) return '—';
  const mins = Math.floor(paceMinPerKm);
  const secs = Math.round((paceMinPerKm - mins) * 60);
  return `${mins}:${String(secs === 60 ? 59 : secs).padStart(2, '0')} /km`;
}
