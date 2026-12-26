import { z } from 'zod';
import { OIR_DIFFICULTIES, type OirDifficulty } from './ssbSchemas.js';

export const GTO_MODULE_SLUGS = [
  'gd',
  'gpe',
  'pgt',
  'hgt',
  'individual-obstacles',
  'command-task',
  'snake-race',
  'lecturette',
  'fgt',
] as const;
export type GtoModuleSlug = (typeof GTO_MODULE_SLUGS)[number];

export const GTO_ATTEMPT_STATUSES = ['draft', 'in_progress', 'submitted'] as const;
export type GtoAttemptStatus = (typeof GTO_ATTEMPT_STATUSES)[number];

export const GTO_CARD_STATUSES = [
  'not_started',
  'in_progress',
  'draft_available',
  'completed',
  'submitted',
] as const;
export type GtoCardStatus = (typeof GTO_CARD_STATUSES)[number];

export const OBSTACLE_COMPLETION_STATUSES = [
  'attempted',
  'completed',
  'skipped',
  'modified_safe',
] as const;
export type ObstacleCompletionStatus = (typeof OBSTACLE_COMPLETION_STATUSES)[number];

export const GTO_PROVENANCE_LABEL = 'ORIGINAL PRACTICE' as const;
export const GTO_DISCLAIMER =
  'Educational self-practice only using original CDSIMA scenarios and guidance. Automated responses or checklists cannot evaluate real group dynamics, physical capability, leadership, or official SSB GTO performance.';

export interface GtoModuleMetaDTO {
  moduleSlug: GtoModuleSlug;
  shortName: string;
  title: string;
  description: string;
  objectives: string[];
  instructions: string[];
  difficulty: OirDifficulty;
  estimatedMinutes: number;
  safetyNote: string;
}

export const GTO_MODULE_METADATA: Record<GtoModuleSlug, GtoModuleMetaDTO> = {
  gd: {
    moduleSlug: 'gd',
    shortName: 'GD',
    title: 'Group Discussion',
    description:
      'Structured topic preparation, argument framing, supporting points, counterarguments, and timed speaking practice.',
    objectives: ['Structure balanced arguments clearly', 'Listen actively and build on peer viewpoints', 'Stay calm and respectful under differing opinions'],
    instructions: [
      'Topics are original static practice prompts—distinct from verified live current-affairs notices.',
      'Draft your opening point, supporting facts, counterargument awareness, and concise conclusion.',
      'Use the optional speaking timer to practice clear 60–90 second contributions.',
    ],
    difficulty: 'basic',
    estimatedMinutes: 15,
    safetyNote: 'Solo preparation cannot simulate or grade real group interaction.',
  },
  gpe: {
    moduleSlug: 'gpe',
    shortName: 'GPE',
    title: 'Group Planning Exercise',
    description:
      'Scenario-based multi-problem planning with a schematic map, resources, time limits, priorities, and written solution.',
    objectives: ['Identify urgent vs secondary problems', 'Allocate people and resources realistically', 'Sequence travel and actions within stated time'],
    instructions: [
      'Study the fictional schematic diagram, constraints, available resources, and time limit carefully.',
      'Prioritise immediate life/safety risks first, then secondary tasks.',
      'Draft your individual written solution before recording your final plan.',
    ],
    difficulty: 'intermediate',
    estimatedMinutes: 20,
    safetyNote: 'All GPE locations and maps are fictional original practice scenarios.',
  },
  pgt: {
    moduleSlug: 'pgt',
    shortName: 'PGT',
    title: 'Progressive Group Task',
    description:
      'Conceptual group coordination rules, structure/load concepts, role planning, and team communication reflection.',
    objectives: ['Understand progressive rule constraints', 'Coordinate roles without dominating', 'Keep ideas practical, calm, and safe'],
    instructions: [
      'Review general obstacle rules and conceptual structure principles.',
      'Select a practice role and document how you coordinate load, helpers, and communication.',
    ],
    difficulty: 'intermediate',
    estimatedMinutes: 15,
    safetyNote: 'Conceptual preparation only—never attempt risky stunts or makeshift climbing.',
  },
  hgt: {
    moduleSlug: 'hgt',
    shortName: 'HGT',
    title: 'Half Group Task',
    description:
      'Small-group problem solving focusing on constructive contribution, active listening, and key differences from PGT.',
    objectives: ['Contribute clearly inside a smaller team', 'Support quieter teammates constructively', 'Adapt quickly when group size shrinks'],
    instructions: [
      'Compare PGT vs HGT dynamics carefully before starting the scenario.',
      'Record your role, coordination steps, and personal contribution reflection.',
    ],
    difficulty: 'intermediate',
    estimatedMinutes: 12,
    safetyNote: 'Conceptual preparation only—practice safe teamwork principles.',
  },
  'individual-obstacles': {
    moduleSlug: 'individual-obstacles',
    shortName: 'IO',
    title: 'Individual Obstacles',
    description:
      'Structured obstacle catalogue, difficulty overview, safety-first physical preparation guidance, and personal practice log.',
    objectives: ['Track safe progressive preparation over time', 'Review general obstacle formats responsibly', 'Log personal improvement targets honestly'],
    instructions: [
      'Use the catalogue to understand obstacle types and general safety considerations.',
      'Log supervised practice sessions with date, completion status, and reflection notes.',
    ],
    difficulty: 'intermediate',
    estimatedMinutes: 20,
    safetyNote:
      'Always train progressively with proper warm-up, supervision, and safe facilities. An app checklist does not measure actual physical fitness.',
  },
  'command-task': {
    moduleSlug: 'command-task',
    shortName: 'CT',
    title: 'Command Task',
    description:
      'Leadership planning scenarios covering objective clarity, helper selection, delegation, instruction delivery, and adaptation.',
    objectives: ['Clarify objectives and constraints upfront', 'Delegate clearly and adjust calmly', 'Maintain safety and team morale'],
    instructions: [
      'Read the command scenario and available helpers/resources.',
      'Outline delegation, verbal briefing steps, contingency adaptations, and safety checks.',
    ],
    difficulty: 'advanced',
    estimatedMinutes: 15,
    safetyNote: 'Self-practice reflections are not an official leadership assessment.',
  },
  'snake-race': {
    moduleSlug: 'snake-race',
    shortName: 'GOR',
    title: 'Snake Race / Group Obstacle Race',
    description:
      'Conceptual teamwork, pacing, communication, and safe obstacle-sequence planning for group obstacle races.',
    objectives: ['Coordinate group rhythm and communication', 'Balance speed with teammate safety', 'Prioritise collective progress over rushing'],
    instructions: [
      'Review core team rules and pacing concepts.',
      'Plan communication cues, safety priorities, and sequence strategy for the scenario.',
    ],
    difficulty: 'intermediate',
    estimatedMinutes: 12,
    safetyNote: 'Do not attempt unsafe obstacle racing or misuse training equipment.',
  },
  lecturette: {
    moduleSlug: 'lecturette',
    shortName: 'LEC',
    title: 'Lecturette',
    description:
      'Topic catalogue across defence, tech, economy, and society with random picker, preparation timer, speaking timer, and structured notes.',
    objectives: ['Organise thoughts in 3 minutes concisely', 'Deliver a structured 3-minute talk', 'Maintain clarity, calm pace, and factual honesty'],
    instructions: [
      'Choose a topic or pick one randomly. Topics needing live data are marked "Verify current facts".',
      'Use the configurable preparation timer (default 3 min) and speaking timer (default 3 min).',
      'Save your introduction, main points, conclusion, and self-evaluation.',
    ],
    difficulty: 'basic',
    estimatedMinutes: 10,
    safetyNote: 'Verify current-affairs figures from official sources before citing them aloud.',
  },
  fgt: {
    moduleSlug: 'fgt',
    shortName: 'FGT',
    title: 'Final Group Task',
    description:
      'Full-group coordination scenario comparing PGT, HGT, and FGT dynamics with time management and personal reflection.',
    objectives: ['Integrate lessons from PGT and HGT', 'Manage time cleanly across a larger group', 'Keep communication concise and supportive'],
    instructions: [
      'Review the comparison between PGT, HGT, and FGT.',
      'Document your group coordination plan, timing priorities, and self-reflection.',
    ],
    difficulty: 'advanced',
    estimatedMinutes: 15,
    safetyNote: 'Conceptual preparation only—no risky physical drills.',
  },
};

export const gtoModuleSlugSchema = z.enum(GTO_MODULE_SLUGS);
export const gtoAttemptStatusSchema = z.enum(GTO_ATTEMPT_STATUSES);
export const obstacleCompletionStatusSchema = z.enum(OBSTACLE_COMPLETION_STATUSES);

export const gtoFilterSchema = z
  .object({
    moduleSlug: gtoModuleSlugSchema.optional(),
    category: z.string().trim().min(1).max(64).optional(),
    difficulty: z.enum(OIR_DIFFICULTIES).optional(),
  })
  .strict();
export type GtoFilterInput = z.infer<typeof gtoFilterSchema>;

export const gtoSelfEvalSchema = z
  .object({
    clarity: z.boolean().default(false),
    teamwork: z.boolean().default(false),
    safetyAwareness: z.boolean().default(false),
    timeManagement: z.boolean().default(false),
    practicalApproach: z.boolean().default(false),
  })
  .strict();
export type GtoSelfEvalDTO = z.infer<typeof gtoSelfEvalSchema>;

export const startGtoAttemptSchema = z
  .object({
    moduleSlug: gtoModuleSlugSchema.exclude(['individual-obstacles']),
    contentId: z.string().uuid().optional(),
    title: z.string().trim().min(1).max(180).optional(),
  })
  .strict();
export type StartGtoAttemptInput = z.infer<typeof startGtoAttemptSchema>;

export const saveGtoDraftSchema = z
  .object({
    payload: z.record(z.string(), z.unknown()),
    reflectionNotes: z.string().max(2500).optional(),
    selfEval: gtoSelfEvalSchema.optional(),
  })
  .strict();
export type SaveGtoDraftInput = z.infer<typeof saveGtoDraftSchema>;

export const submitGtoAttemptSchema = z
  .object({
    confirmSubmission: z.boolean().default(true),
    payload: z.record(z.string(), z.unknown()).optional(),
    reflectionNotes: z.string().max(2500).optional(),
    selfEval: gtoSelfEvalSchema.optional(),
  })
  .strict();
export type SubmitGtoAttemptInput = z.infer<typeof submitGtoAttemptSchema>;

export const updateGtoReflectionSchema = z
  .object({
    reflectionNotes: z.string().max(2500).default(''),
    selfEval: gtoSelfEvalSchema.default({
      clarity: false,
      teamwork: false,
      safetyAwareness: false,
      timeManagement: false,
      practicalApproach: false,
    }),
  })
  .strict();
export type UpdateGtoReflectionInput = z.infer<typeof updateGtoReflectionSchema>;

export const createObstacleLogSchema = z
  .object({
    obstacleId: z.string().uuid(),
    attemptDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'attemptDate must be YYYY-MM-DD.'),
    difficulty: z.enum(OIR_DIFFICULTIES),
    completionStatus: obstacleCompletionStatusSchema,
    performanceNotes: z.string().trim().max(1000).default(''),
    improvementTarget: z.string().trim().max(500).default(''),
  })
  .strict();
export type CreateObstacleLogInput = z.infer<typeof createObstacleLogSchema>;

// --- DTO Interfaces ---

export interface GtoContentItemDTO {
  id: string;
  moduleSlug: GtoModuleSlug;
  slug: string;
  title: string;
  category: string;
  difficulty: OirDifficulty;
  summary: string;
  details: Record<string, unknown>;
  requiresVerification: boolean;
  isOriginalPractice: boolean;
  provenance: string;
  displayOrder: number;
}

export interface GtoResourceDTO {
  id: string;
  title: string;
  category: 'official' | 'educational' | 'original_practice';
  topic: string;
  description: string;
  url: string | null;
}

export interface GtoAttemptSummaryDTO {
  id: string;
  moduleSlug: GtoModuleSlug;
  contentId: string | null;
  status: GtoAttemptStatus;
  title: string;
  wordCount: number;
  startedAt: string;
  updatedAt: string;
  submittedAt: string | null;
}

export interface GtoAttemptDTO extends GtoAttemptSummaryDTO {
  payload: Record<string, unknown>;
  reflectionNotes: string;
  selfEval: GtoSelfEvalDTO;
  content: GtoContentItemDTO | null;
}

export interface ObstacleLogDTO {
  id: string;
  obstacleId: string;
  obstacleTitle: string;
  attemptDate: string;
  difficulty: OirDifficulty;
  completionStatus: ObstacleCompletionStatus;
  performanceNotes: string;
  improvementTarget: string;
  createdAt: string;
}

export interface GtoModuleOverviewDTO extends GtoModuleMetaDTO {
  status: GtoCardStatus;
  completedCount: number;
  draftCount: number;
  inProgressCount: number;
  activeAttemptId: string | null;
  latestAttempt: GtoAttemptSummaryDTO | null;
  contentCount: number;
}

export interface GtoOverviewDTO {
  disclaimer: string;
  provenanceLabel: string;
  modules: GtoModuleOverviewDTO[];
  totalAttempts: number;
  completedAttempts: number;
  obstacleLogCount: number;
}

export interface GtoProgressDTO {
  modulesStarted: number;
  modulesCompleted: number;
  totalAttempts: number;
  completedAttempts: number;
  draftAttempts: number;
  obstacleLogsCount: number;
  lastPracticeAt: string | null;
  byModule: Record<
    GtoModuleSlug,
    {
      completed: number;
      drafts: number;
      inProgress: number;
      lastPracticeAt: string | null;
    }
  >;
}

export interface GtoReviewDTO {
  disclaimer: string;
  attempt: GtoAttemptDTO;
  moduleMeta: GtoModuleMetaDTO;
}

export function countGtoPayloadWords(payload: Record<string, unknown>): number {
  let total = 0;
  for (const val of Object.values(payload)) {
    if (typeof val === 'string') {
      const trimmed = val.trim();
      if (trimmed) total += trimmed.split(/\s+/).length;
    } else if (Array.isArray(val)) {
      for (const item of val) {
        if (typeof item === 'string') {
          const trimmed = item.trim();
          if (trimmed) total += trimmed.split(/\s+/).length;
        }
      }
    }
  }
  return total;
}

export function getGtoModuleMeta(slug: GtoModuleSlug): GtoModuleMetaDTO {
  return GTO_MODULE_METADATA[slug];
}
