import { z } from 'zod';
import { OIR_DIFFICULTIES, type OirDifficulty } from './ssbSchemas.js';

export const PSYCHOLOGY_TEST_TYPES = ['tat', 'wat', 'srt', 'sdt'] as const;
export type PsychologyTestType = (typeof PSYCHOLOGY_TEST_TYPES)[number];

export const PSYCHOLOGY_ATTEMPT_STATUSES = [
  'draft',
  'in_progress',
  'submitted',
  'expired',
] as const;
export type PsychologyAttemptStatus = (typeof PSYCHOLOGY_ATTEMPT_STATUSES)[number];

export const PSYCHOLOGY_PROVENANCE_LABEL = 'ORIGINAL PRACTICE' as const;
export const PSYCHOLOGY_DISCLAIMER =
  'Educational self-practice only using original demo material (NOT official SSB pictures, words, or items). Automated systems cannot determine Officer Like Qualities (OLQs), personality, or SSB recommendation.';

export interface PsychologyTestMetaDTO {
  testType: PsychologyTestType;
  shortName: string;
  label: string;
  description: string;
  defaultDurationSeconds: number;
  defaultPerItemSeconds: number | null;
  timingNote: string;
  instructions: string[];
  reflectionPrompts: string[];
}

export const PSYCHOLOGY_TEST_METADATA: Record<PsychologyTestType, PsychologyTestMetaDTO> = {
  tat: {
    testType: 'tat',
    shortName: 'TAT',
    label: 'Thematic Apperception Test',
    description:
      'Write structured, realistic stories in response to original practice text scenarios covering characters, mood, action, and outcome.',
    defaultDurationSeconds: 1080,
    defaultPerItemSeconds: 270,
    timingNote:
      'Configurable practice default: ~4.5 min per scenario (30s observation + 4 min writing). Not an official SSB timing rule.',
    instructions: [
      'Each prompt is clearly labeled ORIGINAL PRACTICE (text-based scenario, not an official SSB picture).',
      'Identify the characters, approximate age, gender, and mood before writing.',
      'Explain briefly what led to the situation, what action is being taken, and a realistic outcome.',
      'Save drafts at any time. Once submitted, attempts are locked as historical records for self-review.',
    ],
    reflectionPrompts: [
      'Are the characters, mood, and setting clearly identified?',
      'Does the action describe a practical, realistic step without memorized clichés?',
      'Does the story conclude with a believable outcome?',
    ],
  },
  wat: {
    testType: 'wat',
    shortName: 'WAT',
    label: 'Word Association Test',
    description:
      'Respond naturally to one original practice word at a time with a brief, meaningful sentence under a configurable timer.',
    defaultDurationSeconds: 150,
    defaultPerItemSeconds: 15,
    timingNote:
      'Configurable practice default: 15 seconds per word. Adjust before starting as needed for practice.',
    instructions: [
      'Words shown here are ORIGINAL PRACTICE vocabulary, not official examination material.',
      'One word is displayed at a time with automatic progression when the per-word timer elapses.',
      'Write short, natural sentences reflecting your genuine thought process.',
      'Skipped or blank words are tracked clearly so you can review them after submission.',
    ],
    reflectionPrompts: [
      'Which words did you leave unanswered or hesitate on?',
      'Were your sentences concise, natural, and clear?',
      'Did you avoid rehearsed slogans or overly generic lines?',
    ],
  },
  srt: {
    testType: 'srt',
    shortName: 'SRT',
    label: 'Situation Reaction Test',
    description:
      'Read everyday and challenging original practice situations and write practical, calm, step-by-step reactions.',
    defaultDurationSeconds: 300,
    defaultPerItemSeconds: 30,
    timingNote:
      'Configurable practice default: 30 seconds per situation (5 min for 10 items). Not an official SSB timing rule.',
    instructions: [
      'All situations are ORIGINAL PRACTICE scenarios designed for self-reflection.',
      'Navigate sequentially through situations and save responses as you go.',
      'Keep reactions realistic, calm, and focused on immediate practical steps.',
      'Unanswered situations are tracked explicitly before submission and during review.',
    ],
    reflectionPrompts: [
      'Did you address the immediate practical priority in each situation?',
      'Are your reactions realistic for an ordinary candidate with available resources?',
      'Which situations remained unanswered or rushed?',
    ],
  },
  sdt: {
    testType: 'sdt',
    shortName: 'SDT',
    label: 'Self Description Test',
    description:
      'Reflect honestly across five structured self-description sections covering how others perceive you and what you aim to improve.',
    defaultDurationSeconds: 900,
    defaultPerItemSeconds: null,
    timingNote:
      'Configurable practice default: 15 minutes total for all 5 sections. Not an official SSB timing rule.',
    instructions: [
      'Write honestly across all 5 structured sections: parents, teachers, friends, self, and areas for improvement.',
      'You can save drafts and restore them across page refreshes before submitting.',
      'Once submitted, the attempt is locked as a historical record so you can track how your reflection evolves over time.',
      'Avoid exaggerated claims—consistency and honesty matter far more than polished buzzwords.',
    ],
    reflectionPrompts: [
      'Are your reflections consistent across parents, teachers, friends, and self sections?',
      'Did you identify specific, actionable qualities you genuinely want to improve?',
      'Is your tone honest and grounded in everyday examples?',
    ],
  },
};

export const psychologyTestTypeSchema = z.enum(PSYCHOLOGY_TEST_TYPES);
export const psychologyAttemptStatusSchema = z.enum(PSYCHOLOGY_ATTEMPT_STATUSES);

export const psychologyFilterSchema = z
  .object({
    testType: psychologyTestTypeSchema.optional(),
    difficulty: z.enum(OIR_DIFFICULTIES).optional(),
    setSlug: z.string().trim().min(1).max(64).optional(),
  })
  .strict();
export type PsychologyFilterInput = z.infer<typeof psychologyFilterSchema>;

export const tatResponseInputSchema = z
  .object({
    exerciseId: z.string().uuid(),
    charactersSummary: z.string().trim().max(400).default(''),
    mainCharacterAge: z.string().trim().max(24).default(''),
    mainCharacterGender: z.string().trim().max(24).default(''),
    mainCharacterMood: z.string().trim().max(32).default(''),
    situationSummary: z.string().trim().max(500).default(''),
    actionSummary: z.string().trim().max(600).default(''),
    outcomeSummary: z.string().trim().max(500).default(''),
    storyText: z.string().max(4000).default(''),
  })
  .strict();
export type TatResponseInput = z.infer<typeof tatResponseInputSchema>;

export const watResponseInputSchema = z
  .object({
    wordId: z.string().uuid(),
    responseText: z.string().trim().max(300).default(''),
    skipped: z.boolean().default(false),
  })
  .strict();
export type WatResponseInput = z.infer<typeof watResponseInputSchema>;

export const srtResponseInputSchema = z
  .object({
    situationId: z.string().uuid(),
    responseText: z.string().trim().max(600).default(''),
    skipped: z.boolean().default(false),
  })
  .strict();
export type SrtResponseInput = z.infer<typeof srtResponseInputSchema>;

export const SDT_SECTION_KEYS = [
  'parents',
  'teachers',
  'friends',
  'self',
  'improve',
] as const;
export type SdtSectionKey = (typeof SDT_SECTION_KEYS)[number];

export const sdtResponseInputSchema = z
  .object({
    sectionKey: z.enum(SDT_SECTION_KEYS),
    responseText: z.string().max(2500).default(''),
  })
  .strict();
export type SdtResponseInput = z.infer<typeof sdtResponseInputSchema>;

export const startPsychologyAttemptSchema = z
  .object({
    testType: psychologyTestTypeSchema,
    setSlug: z.string().trim().min(1).max(64).optional(),
    durationSeconds: z.coerce.number().int().min(30).max(7200).optional(),
    perItemSeconds: z.coerce.number().int().min(5).max(600).optional(),
    exerciseId: z.string().uuid().optional(),
  })
  .strict();
export type StartPsychologyAttemptInput = z.infer<typeof startPsychologyAttemptSchema>;

export const psychologyResponseItemSchema = z
  .object({
    itemKey: z.string().trim().min(1).max(80),
    responseText: z.string().max(4000).default(''),
    structuredPayload: z.record(z.string(), z.unknown()).optional(),
    isSkipped: z.boolean().default(false),
  })
  .strict();
export type PsychologyResponseItemInput = z.infer<typeof psychologyResponseItemSchema>;

export const savePsychologyResponseSchema = z
  .object({
    itemKey: z.string().trim().min(1).max(80),
    responseText: z.string().max(4000).default(''),
    structuredPayload: z.record(z.string(), z.unknown()).optional(),
    isSkipped: z.boolean().default(false),
  })
  .strict();
export type SavePsychologyResponseInput = z.infer<typeof savePsychologyResponseSchema>;

export const savePsychologyDraftSchema = z
  .object({
    responses: z.array(psychologyResponseItemSchema).max(60),
    reflectionNotes: z.string().max(2000).optional(),
  })
  .strict();
export type SavePsychologyDraftInput = z.infer<typeof savePsychologyDraftSchema>;

export const submitPsychologyAttemptSchema = z
  .object({
    confirmSubmission: z.boolean().default(true),
    responses: z.array(psychologyResponseItemSchema).max(60).optional(),
    reflectionNotes: z.string().max(2000).optional(),
  })
  .strict();
export type SubmitPsychologyAttemptInput = z.infer<typeof submitPsychologyAttemptSchema>;

export const reflectionChecklistSchema = z
  .object({
    clearExpression: z.boolean().default(false),
    realisticResponse: z.boolean().default(false),
    completeAttempt: z.boolean().default(false),
    originalThought: z.boolean().default(false),
  })
  .strict();
export type ReflectionChecklistDTO = z.infer<typeof reflectionChecklistSchema>;

export const updatePsychologyReflectionSchema = z
  .object({
    reflectionNotes: z.string().max(2000).default(''),
    checklist: reflectionChecklistSchema.default({
      clearExpression: false,
      realisticResponse: false,
      completeAttempt: false,
      originalThought: false,
    }),
  })
  .strict();
export type UpdatePsychologyReflectionInput = z.infer<typeof updatePsychologyReflectionSchema>;

// --- DTO Interfaces ---

export interface TatExerciseDTO {
  id: string;
  slug: string;
  title: string;
  difficulty: OirDifficulty;
  sceneDescription: string;
  observationPrompts: string[];
  isOriginalPractice: boolean;
  provenance: string;
  recommendedViewingSeconds: number;
  recommendedWritingSeconds: number;
}

export interface WatWordDTO {
  id: string;
  setSlug: string;
  word: string;
  displayOrder: number;
  difficulty: OirDifficulty;
  isOriginalPractice: boolean;
  provenance: string;
}

export interface WatWordSetDTO {
  slug: string;
  title: string;
  description: string;
  difficulty: OirDifficulty;
  wordCount: number;
  defaultSecondsPerWord: number;
  provenance: string;
  words: WatWordDTO[];
}

export interface SrtSituationDTO {
  id: string;
  slug: string;
  title: string;
  category: string;
  difficulty: OirDifficulty;
  situationText: string;
  displayOrder: number;
  isOriginalPractice: boolean;
  provenance: string;
}

export interface SdtSectionDTO {
  id: string;
  sectionKey: SdtSectionKey;
  title: string;
  prompt: string;
  guidance: string;
  displayOrder: number;
  maxChars: number;
}

export interface PsychologyAttemptConfigDTO {
  setSlug: string | null;
  exerciseId: string | null;
  durationSeconds: number;
  perItemSeconds: number | null;
  timingIsConfigurableDefault: true;
}

export interface PsychologyResponseRecordDTO {
  itemKey: string;
  itemOrder: number;
  responseText: string;
  structuredPayload: Record<string, unknown>;
  wordCount: number;
  isSkipped: boolean;
  savedAt: string;
}

export type PsychologyAttemptItemDTO =
  | { kind: 'tat'; itemKey: string; data: TatExerciseDTO }
  | { kind: 'wat'; itemKey: string; data: WatWordDTO }
  | { kind: 'srt'; itemKey: string; data: SrtSituationDTO }
  | { kind: 'sdt'; itemKey: string; data: SdtSectionDTO };

export interface PsychologyAttemptSummaryDTO {
  id: string;
  testType: PsychologyTestType;
  status: PsychologyAttemptStatus;
  title: string;
  startedAt: string;
  expiresAt: string;
  submittedAt: string | null;
  updatedAt: string;
  totalItems: number;
  answeredItems: number;
  unansweredItems: number;
  totalWordCount: number;
}

export interface PsychologyAttemptDTO extends PsychologyAttemptSummaryDTO {
  serverNow: string;
  remainingSeconds: number;
  isExpired: boolean;
  config: PsychologyAttemptConfigDTO;
  reflectionNotes: string;
  reflectionChecklist: ReflectionChecklistDTO;
  items: PsychologyAttemptItemDTO[];
  responses: PsychologyResponseRecordDTO[];
}

export type PsychologyCardStatus =
  | 'not_started'
  | 'in_progress'
  | 'draft_available'
  | 'submitted'
  | 'completed';

export interface PsychologyTestOverviewDTO {
  testType: PsychologyTestType;
  shortName: string;
  label: string;
  description: string;
  status: PsychologyCardStatus;
  completedCount: number;
  submittedCount: number;
  expiredCount: number;
  draftCount: number;
  inProgressCount: number;
  activeAttemptId: string | null;
  draftAttemptId: string | null;
  latestAttempt: PsychologyAttemptSummaryDTO | null;
  defaultDurationSeconds: number;
  defaultPerItemSeconds: number | null;
  timingNote: string;
  instructions: string[];
  availableContentCount: number;
}

export interface PsychologyOverviewDTO {
  disclaimer: string;
  provenanceLabel: string;
  serverNow: string;
  tests: PsychologyTestOverviewDTO[];
}

export interface PsychologyProgressDTO {
  totalAttempts: number;
  completedAttempts: number;
  inProgressAttempts: number;
  draftAttempts: number;
  byTest: Record<
    PsychologyTestType,
    {
      completed: number;
      inProgress: number;
      drafts: number;
      expired: number;
      lastAttemptAt: string | null;
    }
  >;
}

export interface PsychologyReviewDTO {
  disclaimer: string;
  attempt: PsychologyAttemptDTO;
  previousAttemptSummary: PsychologyAttemptSummaryDTO | null;
  unansweredItemKeys: string[];
  reflectionPrompts: string[];
}

// --- Shared Pure Helpers ---

export function countPsychologyWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function computePsychologyRemainingSeconds(expiresAtIso: string, serverNowMs = Date.now()): number {
  const deadline = Date.parse(expiresAtIso);
  if (!Number.isFinite(deadline)) return 0;
  const diffMs = deadline - serverNowMs;
  if (diffMs <= 0) return 0;
  return Math.ceil(diffMs / 1000);
}

export function isAttemptExpired(expiresAtIso: string, serverNowMs = Date.now()): boolean {
  const deadline = Date.parse(expiresAtIso);
  if (!Number.isFinite(deadline)) return true;
  return serverNowMs >= deadline;
}

export function getPsychologyInstructions(testType: PsychologyTestType): PsychologyTestMetaDTO {
  return PSYCHOLOGY_TEST_METADATA[testType];
}

export function formatTimerSeconds(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
