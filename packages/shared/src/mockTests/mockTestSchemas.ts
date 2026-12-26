import { z } from 'zod';
import {
  ACADEMY_SCOPES,
  OPTION_LABELS,
  type AcademyScope,
  type OptionLabel,
  type QuestionOptionDTO,
  type QuestionSourceType,
  type QuestionSubjectSlug,
} from '../questions/questionSchemas.js';

export const MOCK_TEST_CATEGORIES = [
  'chapter',
  'subject',
  'sectional',
  'full_mock',
  'pyq_paper',
  'custom',
  'daily_quiz',
  'weekly',
  'monthly',
] as const;
export type MockTestCategory = (typeof MOCK_TEST_CATEGORIES)[number];

export const ATTEMPT_STATUSES = ['in_progress', 'submitted', 'expired'] as const;
export type AttemptStatus = (typeof ATTEMPT_STATUSES)[number];

export type QuestionPaletteStatus =
  | 'not_visited'
  | 'not_answered'
  | 'answered'
  | 'marked_for_review'
  | 'answered_and_marked';

export const MOCK_TEST_SORT_OPTIONS = ['newest', 'duration_asc', 'questions_desc'] as const;
export type MockTestSortOption = (typeof MOCK_TEST_SORT_OPTIONS)[number];

export const mockTestFilterSchema = z
  .object({
    category: z.enum(MOCK_TEST_CATEGORIES).optional(),
    academyTarget: z.enum(ACADEMY_SCOPES).optional(),
    q: z.string().trim().max(120).optional(),
    sort: z.enum(MOCK_TEST_SORT_OPTIONS).default('newest'),
    page: z.coerce.number().int().min(1).max(1000).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(10),
  })
  .strict();

export type MockTestFilterInput = z.infer<typeof mockTestFilterSchema>;

export const saveAttemptAnswerSchema = z
  .object({
    questionId: z.string().trim().min(1).max(120),
    selectedOption: z.enum(OPTION_LABELS).nullable(),
    isMarkedForReview: z.boolean().default(false),
    isVisited: z.boolean().default(true),
    timeSpentSeconds: z.coerce.number().int().min(0).max(14400).default(0),
  })
  .strict();

export type SaveAttemptAnswerInput = z.infer<typeof saveAttemptAnswerSchema>;

export const submitAttemptSchema = z
  .object({
    reason: z.enum(['manual', 'timeout']).default('manual'),
  })
  .strict();

export type SubmitAttemptInput = z.infer<typeof submitAttemptSchema>;

export interface MockTestSectionDTO {
  id: string;
  name: string;
  subjectSlug: QuestionSubjectSlug | null;
  questionCount: number;
  displayOrder: number;
}

export interface MockTestSummaryDTO {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: MockTestCategory;
  academyTarget: AcademyScope;
  durationSeconds: number;
  totalMarks: number;
  negativeMarkingFactor: number;
  totalQuestions: number;
  isOfficialProvenance: boolean;
  sourceReference: string | null;
  sections: MockTestSectionDTO[];
  activeAttemptId?: string | null;
  lastAttemptStatus?: AttemptStatus | null;
}

export interface MockTestDetailDTO extends MockTestSummaryDTO {
  instructions: string[];
}

export interface ActiveAttemptQuestionDTO {
  questionId: string;
  questionOrder: number;
  sectionId: string | null;
  sectionName: string;
  subjectSlug: QuestionSubjectSlug;
  topicName: string;
  sourceType: QuestionSourceType;
  stemMarkdown: string;
  marks: number;
  negativeMarkingFactor: number;
  options: QuestionOptionDTO[];
}

export interface AttemptAnswerStateDTO {
  questionId: string;
  selectedOption: OptionLabel | null;
  isMarkedForReview: boolean;
  isVisited: boolean;
  timeSpentSeconds: number;
}

export interface ActiveAttemptDTO {
  id: string;
  testId: string;
  testTitle: string;
  status: AttemptStatus;
  startedAt: string;
  expiresAt: string;
  serverNow: string;
  remainingSeconds: number;
  durationSeconds: number;
  totalMarks: number;
  negativeMarkingFactor: number;
  sections: MockTestSectionDTO[];
  questions: ActiveAttemptQuestionDTO[];
  answers: AttemptAnswerStateDTO[];
}

export interface SubjectPerformanceDTO {
  key: string;
  label: string;
  totalQuestions: number;
  attemptedCount: number;
  correctCount: number;
  incorrectCount: number;
  unattemptedCount: number;
  rawScore: number;
  maxScore: number;
  accuracyPct: number;
}

export interface MockTestResultDTO {
  attemptId: string;
  testId: string;
  testTitle: string;
  status: AttemptStatus;
  submittedAt: string;
  totalQuestions: number;
  attemptedCount: number;
  correctCount: number;
  incorrectCount: number;
  unattemptedCount: number;
  rawScore: number;
  maxScore: number;
  accuracyPct: number;
  attemptPct: number;
  totalTimeSeconds: number;
  avgSecondsPerQuestion: number;
  subjectBreakdown: SubjectPerformanceDTO[];
  sectionBreakdown: SubjectPerformanceDTO[];
  topicBreakdown?: SubjectPerformanceDTO[];
  weakTopics?: SubjectPerformanceDTO[];
}

export interface MockTestReviewItemDTO {
  questionId: string;
  questionOrder: number;
  sectionName: string;
  subjectSlug: QuestionSubjectSlug;
  topicName: string;
  stemMarkdown: string;
  options: QuestionOptionDTO[];
  selectedOption: OptionLabel | null;
  correctOption: OptionLabel;
  outcome: 'correct' | 'incorrect' | 'unattempted';
  marksAwarded: number;
  explanationMarkdown: string;
  shortcutMarkdown: string | null;
  commonMistakeNote: string | null;
}

export interface AttemptHistoryItemDTO {
  attemptId: string;
  testId: string;
  testTitle: string;
  status: AttemptStatus;
  startedAt: string;
  submittedAt: string | null;
  rawScore: number | null;
  maxScore: number;
  accuracyPct: number | null;
}

export interface PaginatedMockTestsDTO {
  items: MockTestSummaryDTO[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export function deriveQuestionPaletteStatus(state: {
  isVisited: boolean;
  selectedOption: OptionLabel | null;
  isMarkedForReview: boolean;
}): QuestionPaletteStatus {
  const hasAnswer = state.selectedOption !== null;
  if (hasAnswer && state.isMarkedForReview) return 'answered_and_marked';
  if (state.isMarkedForReview) return 'marked_for_review';
  if (hasAnswer) return 'answered';
  if (state.isVisited) return 'not_answered';
  return 'not_visited';
}

export function computeRemainingSeconds(expiresAtIso: string, nowMs: number = Date.now()): number {
  const expiresMs = Date.parse(expiresAtIso);
  if (!Number.isFinite(expiresMs)) return 0;
  return Math.max(0, Math.ceil((expiresMs - nowMs) / 1000));
}

export const adminCreateMockTestSchema = z
  .object({
    title: z.string().trim().min(5, 'Title must be at least 5 characters').max(200),
    description: z.string().trim().max(2000).default(''),
    instructions: z.string().trim().max(4000).default(''),
    category: z.enum(MOCK_TEST_CATEGORIES).default('custom'),
    academyTarget: z.enum(ACADEMY_SCOPES).default('ALL'),
    durationSeconds: z.coerce.number().int().min(60, 'Minimum duration is 60 seconds').max(14400),
    negativeMarkingFactor: z.coerce.number().min(0).max(1).default(0.3333),
    questionIds: z.array(z.string().trim().min(1)).max(200).default([]),
    isOfficialProvenance: z.boolean().default(false),
    sourceReference: z.string().trim().max(500).nullable().optional(),
    isPublished: z.boolean().default(false),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (data.isPublished && data.questionIds.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['questionIds'],
        message: 'Cannot publish an empty mock test. Assign at least one question.',
      });
    }
    if (data.isOfficialProvenance && data.isPublished && (!data.sourceReference || data.sourceReference.length < 5)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['sourceReference'],
        message: 'Official-provenance mock tests require a verified sourceReference before publishing.',
      });
    }
  });

export type AdminCreateMockTestInput = z.infer<typeof adminCreateMockTestSchema>;

export const adminUpdateMockTestSchema = z
  .object({
    title: z.string().trim().min(5).max(200).optional(),
    description: z.string().trim().max(2000).optional(),
    instructions: z.string().trim().max(4000).optional(),
    category: z.enum(MOCK_TEST_CATEGORIES).optional(),
    academyTarget: z.enum(ACADEMY_SCOPES).optional(),
    durationSeconds: z.coerce.number().int().min(60).max(14400).optional(),
    negativeMarkingFactor: z.coerce.number().min(0).max(1).optional(),
    questionIds: z.array(z.string().trim().min(1)).max(200).optional(),
    isOfficialProvenance: z.boolean().optional(),
    sourceReference: z.string().trim().max(500).nullable().optional(),
    isPublished: z.boolean().optional(),
  })
  .strict();

export type AdminUpdateMockTestInput = z.infer<typeof adminUpdateMockTestSchema>;

export interface AdminMockTestItemDTO extends MockTestSummaryDTO {
  instructions: string;
  questionIds: string[];
  isPublished: boolean;
}
