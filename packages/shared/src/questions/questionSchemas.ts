import { z } from 'zod';

export const QUESTION_SUBJECT_SLUGS = ['english', 'gk', 'mathematics'] as const;
export type QuestionSubjectSlug = (typeof QUESTION_SUBJECT_SLUGS)[number];

export const QUESTION_SOURCE_TYPES = ['official_pyq', 'adapted_pyq', 'practice'] as const;
export type QuestionSourceType = (typeof QUESTION_SOURCE_TYPES)[number];

export const QUESTION_DIFFICULTIES = ['basic', 'intermediate', 'advanced', 'cds_level'] as const;
export type QuestionDifficulty = (typeof QUESTION_DIFFICULTIES)[number];

export const EXAM_SESSIONS = ['I', 'II'] as const;
export type ExamSession = (typeof EXAM_SESSIONS)[number];

export const ACADEMY_SCOPES = ['ALL', 'IMA', 'INA', 'AFA', 'OTA'] as const;
export type AcademyScope = (typeof ACADEMY_SCOPES)[number];

export const OPTION_LABELS = ['A', 'B', 'C', 'D'] as const;
export type OptionLabel = (typeof OPTION_LABELS)[number];

export const VERIFICATION_STATUSES = [
  'not_started',
  'in_progress',
  'content_completed',
  'under_review',
  'verified',
  'published',
] as const;
export type VerificationStatus = (typeof VERIFICATION_STATUSES)[number];

export const QUESTION_SORT_OPTIONS = ['newest', 'year_desc', 'year_asc', 'difficulty_asc'] as const;
export type QuestionSortOption = (typeof QUESTION_SORT_OPTIONS)[number];

export const questionFilterSchema = z
  .object({
    subject: z.enum(QUESTION_SUBJECT_SLUGS).optional(),
    topic: z.string().trim().min(1).max(120).optional(),
    sourceType: z.enum(QUESTION_SOURCE_TYPES).optional(),
    examYear: z.coerce.number().int().min(1990).max(2100).optional(),
    examSession: z.enum(EXAM_SESSIONS).optional(),
    academyScope: z.enum(ACADEMY_SCOPES).optional(),
    difficulty: z.enum(QUESTION_DIFFICULTIES).optional(),
    q: z.string().trim().max(120).optional(),
    page: z.coerce.number().int().min(1).max(1000).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(10),
    sort: z.enum(QUESTION_SORT_OPTIONS).default('year_desc'),
  })
  .strict();

export type QuestionFilterInput = z.infer<typeof questionFilterSchema>;

export const submitQuestionAttemptSchema = z
  .object({
    selectedOption: z.enum(OPTION_LABELS).nullable(),
    timeSpentSeconds: z.coerce.number().int().min(0).max(3600).default(0),
  })
  .strict();

export type SubmitQuestionAttemptInput = z.infer<typeof submitQuestionAttemptSchema>;

export interface QuestionOptionDTO {
  label: OptionLabel;
  text: string;
}

export interface QuestionSummaryDTO {
  id: string;
  subjectSlug: QuestionSubjectSlug;
  subjectName: string;
  topicSlug: string;
  topicName: string;
  sourceType: QuestionSourceType;
  examYear: number | null;
  examSession: ExamSession | null;
  academyScope: AcademyScope;
  difficulty: QuestionDifficulty;
  stemMarkdown: string;
  marks: number;
  negativeMarks: number;
  estimatedSeconds: number;
  verificationStatus: VerificationStatus;
  sourceReference: string | null;
  isDemoSample?: boolean;
  isBookmarked?: boolean;
}

export interface QuestionDetailDTO extends QuestionSummaryDTO {
  options: QuestionOptionDTO[];
}

export interface QuestionAnswerReviewDTO {
  questionId: string;
  selectedOption: OptionLabel | null;
  correctOption: OptionLabel;
  isCorrect: boolean | null;
  marksAwarded: number;
  explanationMarkdown: string;
  shortcutMarkdown: string | null;
  commonMistakeNote: string | null;
  attemptId?: string;
  attemptedAt?: string;
}

export interface QuestionAttemptDTO {
  id: string;
  questionId: string;
  subjectSlug: QuestionSubjectSlug;
  topicName: string;
  sourceType: QuestionSourceType;
  examYear: number | null;
  examSession: ExamSession | null;
  stemPreview: string;
  selectedOption: OptionLabel | null;
  correctOption: OptionLabel;
  isCorrect: boolean | null;
  marksAwarded: number;
  timeSpentSeconds: number;
  attemptedAt: string;
}

export interface PaginatedQuestionsDTO {
  items: QuestionSummaryDTO[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export function evaluateQuestionAnswer(params: {
  selectedOption: OptionLabel | null;
  correctOption: OptionLabel;
  marks: number;
  negativeMarks: number;
}): { isCorrect: boolean | null; marksAwarded: number } {
  if (params.selectedOption === null) {
    return { isCorrect: null, marksAwarded: 0 };
  }
  if (params.selectedOption === params.correctOption) {
    return { isCorrect: true, marksAwarded: Number(params.marks.toFixed(4)) };
  }
  return { isCorrect: false, marksAwarded: Number((-Math.abs(params.negativeMarks)).toFixed(4)) };
}
