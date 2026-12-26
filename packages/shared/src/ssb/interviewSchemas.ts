import { z } from 'zod';
import { OIR_DIFFICULTIES, type OirDifficulty } from './ssbSchemas.js';

export const INTERVIEW_PROVENANCE_LABEL = 'ORIGINAL PRACTICE' as const;
export const INTERVIEW_DISCLAIMER =
  'Educational self-practice only using original CDSIMA prompts (NOT official SSB interview scripts). Text-based practice does not reproduce a real Interviewing Officer assessment, board discussion, or guarantee recommendation.';
export const PIQ_PRIVACY_NOTICE =
  'Your PIQ entries are private and accessible only to your authenticated account. Do NOT enter unnecessary sensitive data such as Aadhaar/PAN numbers, passwords, bank details, or private addresses.';

export const PIQ_SECTION_DEFINITIONS = [
  { key: 'personal_details', title: '1. Personal Details', prompt: 'General non-sensitive summary: preferred name, hometown state/district type (urban/rural), and languages known.' },
  { key: 'family_background', title: '2. Family Background', prompt: 'Brief overview of your family structure and values that shaped your upbringing.' },
  { key: 'parents_occupation', title: '3. Parents’ Occupations & Education', prompt: 'General education and occupation background of your parents/guardians.' },
  { key: 'siblings_responsibilities', title: '4. Siblings & Family Responsibilities', prompt: 'Brief note on siblings and everyday responsibilities you share at home.' },
  { key: 'education', title: '5. Educational Background', prompt: 'Schooling stream, board type, graduation degree, and institution type.' },
  { key: 'academics', title: '6. Academic Performance', prompt: 'Honest reflection on strong subjects, weak subjects, and academic trend.' },
  { key: 'school_college_activities', title: '7. School & College Activities', prompt: 'Clubs, debates, cultural events, seminars, or student bodies you participated in.' },
  { key: 'sports_fitness', title: '8. Sports & Physical Activities', prompt: 'Regular sports, games, running, or fitness routines you follow.' },
  { key: 'ncc_extracurricular', title: '9. NCC & Extracurricular Activities', prompt: 'NCC, scouts, NSS, camps, or other structured extracurricular involvement (write "None" if not applicable).' },
  { key: 'positions_of_responsibility', title: '10. Positions of Responsibility', prompt: 'Monitor, captain, club coordinator, event lead, or informal responsibilities held.' },
  { key: 'leadership_experiences', title: '11. Leadership Experiences', prompt: 'Specific real moments where you guided peers or organised a task.' },
  { key: 'hobbies_interests', title: '12. Hobbies & Interests', prompt: 'Genuine hobbies you actually spend time on—expect follow-up questions on these.' },
  { key: 'achievements_awards', title: '13. Achievements & Awards', prompt: 'Academic, sports, or community recognitions you are proud of.' },
  { key: 'competitions', title: '14. Competitions & Participation', prompt: 'Inter-school, inter-college, or local competitions attended and what you learned.' },
  { key: 'social_work', title: '15. Social Work & Community Involvement', prompt: 'Volunteering, tutoring, drives, or neighbourhood help you genuinely did.' },
  { key: 'work_experience', title: '16. Work Experience (If Applicable)', prompt: 'Internships, part-time roles, or family business support (write "Fresher / None" if not applicable).' },
  { key: 'defence_motivation', title: '17. Defence Interest & Motivation', prompt: 'Honest reasons for choosing the Armed Forces and your preferred service/academy.' },
  { key: 'strengths_improvements', title: '18. Strengths & Areas for Improvement', prompt: 'Real strengths backed by examples, plus genuine habits you are working to improve.' },
  { key: 'future_goals', title: '19. Future Goals', prompt: 'Short-term preparation goals and constructive long-term aspirations.' },
] as const;

export type PiqSectionKey = (typeof PIQ_SECTION_DEFINITIONS)[number]['key'];
export const PIQ_SECTION_KEYS = PIQ_SECTION_DEFINITIONS.map((s) => s.key) as [
  PiqSectionKey,
  ...PiqSectionKey[],
];

export const INTERVIEW_CATEGORIES = [
  'personal',
  'defence_awareness',
  'current_affairs',
  'situational',
  'rapid_fire',
  'mock',
] as const;
export type InterviewCategory = (typeof INTERVIEW_CATEGORIES)[number];

export const INTERVIEW_ATTEMPT_TYPES = ['practice', 'rapid_fire', 'mock'] as const;
export type InterviewAttemptType = (typeof INTERVIEW_ATTEMPT_TYPES)[number];

export const INTERVIEW_ATTEMPT_STATUSES = ['in_progress', 'submitted', 'expired'] as const;
export type InterviewAttemptStatus = (typeof INTERVIEW_ATTEMPT_STATUSES)[number];

export const CONFERENCE_CHECKLIST_ITEMS = [
  { key: 'reviewedPiq', label: 'Reviewed my PIQ entries for honesty and consistency.' },
  { key: 'reflectedPerformance', label: 'Reflected calmly on my overall preparation without overthinking.' },
  { key: 'calmCommunication', label: 'Practised polite, concise, composed greetings and responses.' },
  { key: 'awareOfMisconceptions', label: 'Understood that conference questions are brief and holistic—not trick tests.' },
  { key: 'readyToBeHonest', label: 'Committed to answering honestly about strengths and gaps.' },
] as const;
export type ConferenceChecklistKey = (typeof CONFERENCE_CHECKLIST_ITEMS)[number]['key'];

export const interviewCategorySchema = z.enum(INTERVIEW_CATEGORIES);
export const interviewAttemptTypeSchema = z.enum(INTERVIEW_ATTEMPT_TYPES);
export const interviewAttemptStatusSchema = z.enum(INTERVIEW_ATTEMPT_STATUSES);

const piqSectionsRecordSchema = z
  .record(z.string().max(64), z.string().max(2500))
  .refine(
    (obj) => Object.keys(obj).every((k) => (PIQ_SECTION_KEYS as readonly string[]).includes(k)),
    'Unknown PIQ section key.',
  );

export const savePiqDraftSchema = z
  .object({
    sections: piqSectionsRecordSchema,
    createRevision: z.boolean().optional(),
    revisionNote: z.string().trim().max(200).optional(),
  })
  .strict();
export type SavePiqDraftInput = z.infer<typeof savePiqDraftSchema>;

export const finalizePiqSchema = z
  .object({
    sections: piqSectionsRecordSchema,
    revisionNote: z.string().trim().max(200).default('Finalized PIQ snapshot'),
  })
  .strict();
export type FinalizePiqInput = z.infer<typeof finalizePiqSchema>;

export const interviewFilterSchema = z
  .object({
    category: interviewCategorySchema.optional(),
    subCategory: z.string().trim().min(1).max(64).optional(),
    difficulty: z.enum(OIR_DIFFICULTIES).optional(),
    setSlug: z.string().trim().min(1).max(64).optional(),
  })
  .strict();
export type InterviewFilterInput = z.infer<typeof interviewFilterSchema>;

export const startInterviewAttemptSchema = z
  .object({
    attemptType: interviewAttemptTypeSchema,
    category: interviewCategorySchema.optional(),
    setSlug: z.string().trim().min(1).max(64).optional(),
    questionCount: z.coerce.number().int().min(1).max(30).default(6),
    durationSeconds: z.coerce.number().int().min(60).max(3600).optional(),
  })
  .strict();
export type StartInterviewAttemptInput = z.infer<typeof startInterviewAttemptSchema>;

export const saveInterviewResponseSchema = z
  .object({
    questionId: z.string().uuid(),
    responseText: z.string().max(3000).default(''),
    reasoningText: z.string().max(1500).default(''),
    speakingNotes: z.string().max(1000).default(''),
    isSkipped: z.boolean().default(false),
  })
  .strict();
export type SaveInterviewResponseInput = z.infer<typeof saveInterviewResponseSchema>;

export const interviewSelfEvalSchema = z
  .object({
    clarity: z.boolean().default(false),
    honesty: z.boolean().default(false),
    specificity: z.boolean().default(false),
    consistency: z.boolean().default(false),
    relevance: z.boolean().default(false),
    communication: z.boolean().default(false),
    supportingExamples: z.boolean().default(false),
    improvementIdentified: z.boolean().default(false),
  })
  .strict();
export type InterviewSelfEvalDTO = z.infer<typeof interviewSelfEvalSchema>;

export const submitInterviewAttemptSchema = z
  .object({
    confirmSubmission: z.boolean().default(true),
    improvementNotes: z.string().max(2000).optional(),
    selfEval: interviewSelfEvalSchema.optional(),
  })
  .strict();
export type SubmitInterviewAttemptInput = z.infer<typeof submitInterviewAttemptSchema>;

export const updateInterviewSelfEvalSchema = z
  .object({
    improvementNotes: z.string().max(2000).default(''),
    selfEval: interviewSelfEvalSchema.default({
      clarity: false,
      honesty: false,
      specificity: false,
      consistency: false,
      relevance: false,
      communication: false,
      supportingExamples: false,
      improvementIdentified: false,
    }),
  })
  .strict();
export type UpdateInterviewSelfEvalInput = z.infer<typeof updateInterviewSelfEvalSchema>;

export const updateConferenceProgressSchema = z
  .object({
    checklist: z
      .record(z.string().max(64), z.boolean())
      .default({}),
    reflectionNotes: z.string().max(2500).default(''),
    postConferenceNotes: z.string().max(2500).default(''),
  })
  .strict();
export type UpdateConferenceProgressInput = z.infer<typeof updateConferenceProgressSchema>;

// --- DTOs ---

export interface PiqProfileDTO {
  id: string;
  status: 'draft' | 'finalized';
  sections: Record<string, string>;
  completionPct: number;
  revisionCount: number;
  updatedAt: string;
  finalizedAt: string | null;
}

export interface PiqRevisionDTO {
  id: string;
  revisionNumber: number;
  completionPct: number;
  note: string;
  sections: Record<string, string>;
  createdAt: string;
}

export interface InterviewQuestionDTO {
  id: string;
  category: InterviewCategory;
  subCategory: string;
  setSlug: string | null;
  difficulty: OirDifficulty;
  questionText: string;
  guidanceNote: string;
  requiresVerification: boolean;
  verificationNote: string | null;
  isOriginalPractice: boolean;
  provenance: string;
  displayOrder: number;
}

export interface RapidFireSetSummaryDTO {
  slug: string;
  title: string;
  questionCount: number;
  defaultDurationSeconds: number;
  difficulty: OirDifficulty;
}

export interface InterviewResponseDTO {
  questionId: string;
  responseText: string;
  reasoningText: string;
  speakingNotes: string;
  isSkipped: boolean;
  wordCount: number;
  savedAt: string;
}

export interface InterviewAttemptSummaryDTO {
  id: string;
  attemptType: InterviewAttemptType;
  category: InterviewCategory | null;
  setSlug: string | null;
  status: InterviewAttemptStatus;
  title: string;
  totalQuestions: number;
  answeredCount: number;
  skippedCount: number;
  totalWordCount: number;
  startedAt: string;
  expiresAt: string | null;
  submittedAt: string | null;
  updatedAt: string;
}

export interface InterviewAttemptDTO extends InterviewAttemptSummaryDTO {
  serverNow: string;
  remainingSeconds: number | null;
  isExpired: boolean;
  improvementNotes: string;
  selfEval: InterviewSelfEvalDTO;
  questions: InterviewQuestionDTO[];
  responses: InterviewResponseDTO[];
}

export interface InterviewReviewDTO {
  disclaimer: string;
  attempt: InterviewAttemptDTO;
  unansweredQuestionIds: string[];
}

export interface ConferenceProgressDTO {
  checklist: Record<string, boolean>;
  reflectionNotes: string;
  postConferenceNotes: string;
  completionPct: number;
  updatedAt: string | null;
}

export interface InterviewOverviewDTO {
  disclaimer: string;
  privacyNotice: string;
  provenanceLabel: string;
  piq: {
    status: 'not_started' | 'draft_available' | 'completed';
    completionPct: number;
    revisionCount: number;
    updatedAt: string | null;
  };
  conference: {
    status: 'not_started' | 'in_progress' | 'completed';
    completionPct: number;
    updatedAt: string | null;
  };
  countsByCategory: Record<InterviewCategory, number>;
  attemptsTotal: number;
  attemptsCompleted: number;
  activeAttemptId: string | null;
  activeAttemptType: InterviewAttemptType | null;
  recentAttempts: InterviewAttemptSummaryDTO[];
}

// --- Pure Helpers ---

export function countInterviewWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function computePiqCompletionPct(sections: Record<string, string>): number {
  const total = PIQ_SECTION_DEFINITIONS.length;
  let filled = 0;
  for (const def of PIQ_SECTION_DEFINITIONS) {
    if ((sections[def.key] ?? '').trim().length > 0) filled += 1;
  }
  return Math.round((filled / total) * 100);
}

export function computeConferenceCompletionPct(checklist: Record<string, boolean>): number {
  const total = CONFERENCE_CHECKLIST_ITEMS.length;
  let checked = 0;
  for (const item of CONFERENCE_CHECKLIST_ITEMS) {
    if (checklist[item.key]) checked += 1;
  }
  return Math.round((checked / total) * 100);
}

export function computeInterviewRemainingSeconds(
  expiresAtIso: string | null,
  serverNowMs = Date.now(),
): number | null {
  if (!expiresAtIso) return null;
  const deadline = Date.parse(expiresAtIso);
  if (!Number.isFinite(deadline)) return 0;
  return Math.max(0, Math.ceil((deadline - serverNowMs) / 1000));
}

export function isInterviewAttemptExpired(
  expiresAtIso: string | null,
  serverNowMs = Date.now(),
): boolean {
  if (!expiresAtIso) return false;
  const deadline = Date.parse(expiresAtIso);
  if (!Number.isFinite(deadline)) return true;
  return serverNowMs >= deadline;
}
