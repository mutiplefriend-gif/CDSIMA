import type { AcademyTarget } from '../scoring/cdsScoring.js';

export interface ExamCountdownDTO {
  targetExamDate: string | null;
  daysRemaining: number | null;
  status: 'not_set' | 'upcoming' | 'today' | 'past';
}

export interface SubjectCompletionItemDTO {
  subjectId: string;
  slug: string;
  name: string;
  category: string;
  totalTopics: number;
  completedTopics: number;
  completionPct: number | null; // null when totalTopics === 0 (not yet seeded)
  averageAccuracyPct: number | null;
}

export interface DashboardStudyItemDTO {
  id: string;
  title: string;
  sessionType: string;
  scheduledStart: string;
  scheduledEnd: string;
  status: string;
  subjectName: string | null;
}

export interface RevisionReminderDTO {
  id: string;
  topicId: string | null;
  label: string;
  nextReviewAt: string;
  status: string;
}

export interface RecentTestResultDTO {
  attemptId: string;
  testId: string;
  testTitle: string;
  rawScore: number;
  maxScore: number;
  accuracyPct: number;
  evaluatedAt: string;
}

export interface WeakSubjectDTO {
  subjectId: string;
  subjectName: string;
  averageAccuracyPct: number;
  attemptsCount: number;
}

export interface SsbProgressDTO {
  totalPracticeEntries: number;
  completedModules: string[];
  olqsAssessedCount: number;
  totalOlqs: 15;
}

export interface OverallProgressDTO {
  totalTopics: number;
  completedTopics: number;
  completionPct: number | null; // null when totalTopics === 0 (unavailable vs 0%)
  totalStudyMinutesLogged: number;
  totalMockTestsTaken: number;
  dataAvailability: 'available' | 'no_curriculum_seeded';
}

export interface DashboardSummaryDTO {
  generatedAt: string;
  user: {
    id: string;
    fullName: string;
    targetAcademy: AcademyTarget;
    dailyStudyGoalMinutes: number;
  };
  examCountdown: ExamCountdownDTO;
  overallProgress: OverallProgressDTO;
  subjectProgress: SubjectCompletionItemDTO[];
  todaysStudyPlan: DashboardStudyItemDTO[];
  upcomingTasks: DashboardStudyItemDTO[];
  revisionReminders: RevisionReminderDTO[];
  recentResults: RecentTestResultDTO[];
  weakSubjects: WeakSubjectDTO[];
  ssbProgress: SsbProgressDTO;
}

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Pure UTC-calendar countdown calculator. Never fabricates a default exam date.
 */
export function computeExamCountdown(
  targetExamDate: string | null,
  referenceDate: Date = new Date(),
): ExamCountdownDTO {
  if (!targetExamDate || !ISO_DATE_REGEX.test(targetExamDate)) {
    return { targetExamDate: null, daysRemaining: null, status: 'not_set' };
  }

  const targetUtc = Date.parse(`${targetExamDate}T00:00:00.000Z`);
  if (Number.isNaN(targetUtc)) {
    return { targetExamDate: null, daysRemaining: null, status: 'not_set' };
  }

  const checkDate = new Date(targetUtc).toISOString().slice(0, 10);
  if (checkDate !== targetExamDate) {
    return { targetExamDate: null, daysRemaining: null, status: 'not_set' };
  }

  const todayUtc = Date.UTC(
    referenceDate.getUTCFullYear(),
    referenceDate.getUTCMonth(),
    referenceDate.getUTCDate(),
  );
  const diffDays = Math.round((targetUtc - todayUtc) / 86_400_000);

  if (diffDays > 0) {
    return { targetExamDate, daysRemaining: diffDays, status: 'upcoming' };
  }
  if (diffDays === 0) {
    return { targetExamDate, daysRemaining: 0, status: 'today' };
  }
  return { targetExamDate, daysRemaining: diffDays, status: 'past' };
}
