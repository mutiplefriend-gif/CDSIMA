import { z } from 'zod';
import { OPTION_LABELS, type OptionLabel } from '../questions/questionSchemas.js';

export const OLQ_FACTORS = [
  'Planning and Organising',
  'Social Adjustment',
  'Social Effectiveness',
  'Dynamic',
] as const;
export type OlqFactor = (typeof OLQ_FACTORS)[number];

export interface OlqItemDTO {
  number: number;
  name: string;
  factor: OlqFactor;
  meaning: string;
  practicalExplanation: string;
  everydayExample: string;
  behaviouralIndicators: string[];
  howToDevelop: string;
  commonMisconception: string;
  reflectionExercise: string;
}

export const SSB_MODULE_SLUGS = ['overview', 'olq', 'oir', 'ppdt', 'resources'] as const;
export type SsbModuleSlug = (typeof SSB_MODULE_SLUGS)[number];

export const updateSsbProgressSchema = z
  .object({
    moduleSlug: z.enum(SSB_MODULE_SLUGS),
    completionPct: z.coerce.number().int().min(0).max(100),
  })
  .strict();
export type UpdateSsbProgressInput = z.infer<typeof updateSsbProgressSchema>;

export interface SsbModuleProgressDTO {
  moduleSlug: SsbModuleSlug;
  completionPct: number;
  lastAccessedAt: string;
  updatedAt: string;
}

export const OIR_DIFFICULTIES = ['basic', 'intermediate', 'advanced'] as const;
export type OirDifficulty = (typeof OIR_DIFFICULTIES)[number];

export const OIR_CATEGORIES = ['verbal', 'non_verbal'] as const;
export type OirCategory = (typeof OIR_CATEGORIES)[number];

export const oirFilterSchema = z
  .object({
    topic: z.string().trim().min(1).max(64).optional(),
    category: z.enum(OIR_CATEGORIES).optional(),
    difficulty: z.enum(OIR_DIFFICULTIES).optional(),
    page: z.coerce.number().int().min(1).max(1000).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(12),
  })
  .strict();
export type OirFilterInput = z.infer<typeof oirFilterSchema>;

export const startOirAttemptSchema = z
  .object({
    topic: z.string().trim().min(1).max(64).optional(),
    difficulty: z.enum(OIR_DIFFICULTIES).optional(),
    questionCount: z.coerce.number().int().min(1).max(30).default(6),
    durationSeconds: z.coerce.number().int().min(60).max(3600).default(300),
  })
  .strict();
export type StartOirAttemptInput = z.infer<typeof startOirAttemptSchema>;

export const saveOirAnswerSchema = z
  .object({
    questionId: z.string().uuid(),
    selectedOption: z.enum(OPTION_LABELS).nullable(),
  })
  .strict();
export type SaveOirAnswerInput = z.infer<typeof saveOirAnswerSchema>;

export const submitOirAttemptSchema = z
  .object({
    answers: z
      .array(
        z
          .object({
            questionId: z.string().uuid(),
            selectedOption: z.enum(OPTION_LABELS).nullable(),
          })
          .strict(),
      )
      .max(50),
  })
  .strict();
export type SubmitOirAttemptInput = z.infer<typeof submitOirAttemptSchema>;

export const ppdtChecklistSchema = z
  .object({
    clearCharacters: z.boolean().default(false),
    realisticAction: z.boolean().default(false),
    positiveOutcome: z.boolean().default(false),
    noMemorizedCliché: z.boolean().default(false),
    fitsTimeLimit: z.boolean().default(false),
  })
  .strict();
export type PpdtChecklistDTO = z.infer<typeof ppdtChecklistSchema>;

export const createPpdtAttemptSchema = z
  .object({
    exerciseId: z.string().uuid(),
  })
  .strict();

export const updatePpdtAttemptSchema = z
  .object({
    charactersSummary: z.string().trim().max(500).default(''),
    mainCharacterAge: z.string().trim().max(24).default(''),
    mainCharacterGender: z.string().trim().max(24).default(''),
    mainCharacterMood: z.string().trim().max(32).default(''),
    situationSummary: z.string().trim().max(500).default(''),
    storyText: z.string().max(4000).default(''),
    selfEvalChecklist: ppdtChecklistSchema.default({
      clearCharacters: false,
      realisticAction: false,
      positiveOutcome: false,
      noMemorizedCliché: false,
      fitsTimeLimit: false,
    }),
  })
  .strict();
export type UpdatePpdtAttemptInput = z.infer<typeof updatePpdtAttemptSchema>;

export interface OirTopicDTO {
  slug: string;
  name: string;
  category: OirCategory;
  description: string;
}

export interface OirQuestionDTO {
  id: string;
  topicSlug: string;
  topicName: string;
  category: OirCategory;
  difficulty: OirDifficulty;
  stem: string;
  options: Array<{ label: OptionLabel; text: string }>;
  isOriginalPractice: boolean;
  sourceReference: string;
}

export interface OirAttemptDTO {
  id: string;
  status: 'in_progress' | 'submitted' | 'expired';
  topicSlug: string | null;
  difficulty: OirDifficulty | null;
  totalQuestions: number;
  startedAt: string;
  expiresAt: string;
  submittedAt: string | null;
  correctCount: number;
  incorrectCount: number;
  unattemptedCount: number;
  accuracyPct: number;
  questions: OirQuestionDTO[];
  savedAnswers?: Record<string, OptionLabel | null>;
}

export interface OirResultItemDTO {
  questionId: string;
  topicSlug: string;
  topicName: string;
  selectedOption: OptionLabel | null;
  correctOption: OptionLabel;
  isCorrect: boolean | null;
  explanation: string;
}

export interface OirResultDTO {
  attemptId: string;
  status: 'submitted' | 'expired';
  totalQuestions: number;
  correctCount: number;
  incorrectCount: number;
  unattemptedCount: number;
  accuracyPct: number;
  weakTopics: string[];
  items: OirResultItemDTO[];
}

export interface PpdtExerciseDTO {
  id: string;
  slug: string;
  title: string;
  difficulty: OirDifficulty;
  sceneDescription: string;
  observationPrompts: string[];
  isOriginalExercise: boolean;
  recommendedViewingSeconds: number;
  recommendedWritingMinutes: number;
}

export interface PpdtAttemptDTO {
  id: string;
  exerciseId: string;
  exerciseTitle: string;
  status: 'draft' | 'submitted';
  charactersSummary: string;
  mainCharacterAge: string;
  mainCharacterGender: string;
  mainCharacterMood: string;
  situationSummary: string;
  storyText: string;
  selfEvalChecklist: PpdtChecklistDTO;
  wordCount: number;
  updatedAt: string;
  submittedAt: string | null;
}

export interface SsbResourceDTO {
  id: string;
  title: string;
  category: 'official' | 'guidance';
  description: string;
  url: string | null;
}

export function countStoryWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function evaluateOirAttempt(
  items: Array<{
    questionId: string;
    topicSlug: string;
    topicName: string;
    correctOption: OptionLabel;
    selectedOption: OptionLabel | null;
    explanation: string;
  }>,
): Omit<OirResultDTO, 'attemptId' | 'status'> {
  let correctCount = 0;
  let incorrectCount = 0;
  let unattemptedCount = 0;
  const topicStats = new Map<string, { name: string; total: number; correct: number }>();

  const resultItems: OirResultItemDTO[] = items.map((item) => {
    const stat = topicStats.get(item.topicSlug) ?? { name: item.topicName, total: 0, correct: 0 };
    stat.total += 1;

    let isCorrect: boolean | null = null;
    if (item.selectedOption === null) {
      unattemptedCount += 1;
    } else if (item.selectedOption === item.correctOption) {
      correctCount += 1;
      stat.correct += 1;
      isCorrect = true;
    } else {
      incorrectCount += 1;
      isCorrect = false;
    }
    topicStats.set(item.topicSlug, stat);

    return {
      questionId: item.questionId,
      topicSlug: item.topicSlug,
      topicName: item.topicName,
      selectedOption: item.selectedOption,
      correctOption: item.correctOption,
      isCorrect,
      explanation: item.explanation,
    };
  });

  const attempted = correctCount + incorrectCount;
  const accuracyPct =
    attempted > 0 ? Math.round((correctCount / attempted) * 10000) / 100 : 0;

  const weakTopics = Array.from(topicStats.values())
    .filter((t) => t.correct / t.total < 0.7)
    .map((t) => t.name);

  return {
    totalQuestions: items.length,
    correctCount,
    incorrectCount,
    unattemptedCount,
    accuracyPct,
    weakTopics,
    items: resultItems,
  };
}

export const FIFTEEN_OLQS: readonly OlqItemDTO[] = [
  {
    number: 1,
    name: 'Effective Intelligence',
    factor: 'Planning and Organising',
    meaning: 'Practical intelligence used to handle unfamiliar situations logically.',
    practicalExplanation: 'Ability to solve day-to-day problems calmly using available facts.',
    everydayExample: 'Re-routing a college event quickly when an outdoor venue floods.',
    behaviouralIndicators: ['Asks clarifying questions', 'Spots workable alternatives', 'Avoids panic'],
    howToDevelop: 'Solve timed reasoning problems and practice structured decision-making.',
    commonMisconception: 'It is not the same as scoring highest in academic exams.',
    reflectionExercise: 'Recall one unexpected problem this month and list 2 practical ways you handled it.',
  },
  {
    number: 2,
    name: 'Reasoning Ability',
    factor: 'Planning and Organising',
    meaning: 'Capacity to grasp essentials quickly and arrive at sound conclusions.',
    practicalExplanation: 'Separating relevant facts from noise before acting.',
    everydayExample: 'Comparing bus/train timings, cost, and safety before planning a group trip.',
    behaviouralIndicators: ['Logical sequence of thought', 'Checks cause and effect'],
    howToDevelop: 'Practice analytical puzzles and explain your reasoning aloud in 3 points.',
    commonMisconception: 'Fast talking is not reasoning ability.',
    reflectionExercise: 'Write down a recent decision with 3 facts supporting it and 1 risk you considered.',
  },
  {
    number: 3,
    name: 'Organising Ability',
    factor: 'Planning and Organising',
    meaning: 'Arranging resources, people, and time systematically to achieve an objective.',
    practicalExplanation: 'Breaking big goals into clear, prioritized steps.',
    everydayExample: 'Creating a balanced study timetable covering revision, mocks, and fitness.',
    behaviouralIndicators: ['Prioritizes tasks', 'Uses available resources efficiently'],
    howToDevelop: 'Plan a weekly schedule and review completion honestly every Sunday.',
    commonMisconception: 'Strict perfectionism is not effective organisation.',
    reflectionExercise: 'Organise tomorrow into 3 focused blocks with realistic buffers.',
  },
  {
    number: 4,
    name: 'Power of Expression',
    factor: 'Planning and Organising',
    meaning: 'Ability to express ideas clearly, concisely, and convincingly.',
    practicalExplanation: 'Making others understand your point without confusion or jargon.',
    everydayExample: 'Summarising a complex news issue in 60 seconds during a group discussion.',
    behaviouralIndicators: ['Clear structure', 'Simple vocabulary', 'Listens before speaking'],
    howToDevelop: 'Practice 2-minute lecturettes and record yourself to trim filler words.',
    commonMisconception: 'Using heavy vocabulary does not improve expression.',
    reflectionExercise: 'Summarise your favourite subject chapter in 5 crisp bullet points.',
  },
  {
    number: 5,
    name: 'Social Adaptability',
    factor: 'Social Adjustment',
    meaning: 'Adjusting harmoniously with people of diverse backgrounds and situations.',
    practicalExplanation: 'Working respectfully with teammates without friction or superiority.',
    everydayExample: 'Collaborating smoothly with new classmates from different states.',
    behaviouralIndicators: ['Respectful tone', 'Adapts without losing principles'],
    howToDevelop: 'Participate in diverse group projects and listen actively to differing views.',
    commonMisconception: 'It does not mean blindly agreeing with everything.',
    reflectionExercise: 'Note one time you adapted smoothly to an unfamiliar team environment.',
  },
  {
    number: 6,
    name: 'Co-operation',
    factor: 'Social Adjustment',
    meaning: 'Working willingly as part of a team towards a shared aim.',
    practicalExplanation: 'Placing team success ahead of personal credit.',
    everydayExample: 'Helping a teammate finish their section after completing your own.',
    behaviouralIndicators: ['Shares credit', 'Supports quieter members', 'Follows agreed plan'],
    howToDevelop: 'Play team sports and deliberately assist others without seeking attention.',
    commonMisconception: 'Dominating a group is not cooperation.',
    reflectionExercise: 'Identify one way you actively helped a group succeed recently.',
  },
  {
    number: 7,
    name: 'Sense of Responsibility',
    factor: 'Social Adjustment',
    meaning: 'Understanding one’s duty and completing it reliably without supervision.',
    practicalExplanation: 'Owning outcomes—both successes and mistakes.',
    everydayExample: 'Submitting a missed assignment honestly and fixing the root cause.',
    behaviouralIndicators: ['Meets commitments', 'Admits errors', 'Needs minimal reminders'],
    howToDevelop: 'Keep small daily promises to yourself and your family consistently.',
    commonMisconception: 'Blaming circumstances hides responsibility.',
    reflectionExercise: 'List 2 responsibilities you own at home or college and how you fulfill them.',
  },
  {
    number: 8,
    name: 'Initiative',
    factor: 'Social Effectiveness',
    meaning: 'Taking the first constructive step in a new or difficult situation.',
    practicalExplanation: 'Starting useful action instead of waiting to be told.',
    everydayExample: 'Forming a peer study group when several students struggled with maths.',
    behaviouralIndicators: ['Proactive suggestions', 'Starts constructively', 'Follows through'],
    howToDevelop: 'Spot small everyday issues and volunteer to solve one each week.',
    commonMisconception: 'Rushing in recklessly without a plan is not initiative.',
    reflectionExercise: 'Identify one small problem around you that you can constructively fix this week.',
  },
  {
    number: 9,
    name: 'Self-Confidence',
    factor: 'Social Effectiveness',
    meaning: 'Faith in one’s ability to meet challenges through preparation and honesty.',
    practicalExplanation: 'Staying composed when facing tough questions or setbacks.',
    everydayExample: 'Answering an interview question calmly even when admitting you do not know.',
    behaviouralIndicators: ['Steady posture', 'Honest answers', 'Recovers from mistakes'],
    howToDevelop: 'Build competence through consistent daily preparation and honest self-review.',
    commonMisconception: 'Arrogance or boasting is the opposite of real confidence.',
    reflectionExercise: 'Write down 3 real strengths backed by concrete experiences.',
  },
  {
    number: 10,
    name: 'Speed of Decision',
    factor: 'Social Effectiveness',
    meaning: 'Reaching practical decisions promptly when time is limited.',
    practicalExplanation: 'Balancing speed with adequate judgement.',
    everydayExample: 'Choosing whether to skip a time-consuming exam question and return later.',
    behaviouralIndicators: ['Decisive under time pressure', 'Avoids endless hesitation'],
    howToDevelop: 'Practice timed drills and set strict decision windows for small choices.',
    commonMisconception: 'Impulsive guessing is not speed of decision.',
    reflectionExercise: 'Recall a time-pressured decision and evaluate whether your trade-off was sound.',
  },
  {
    number: 11,
    name: 'Ability to Influence the Group',
    factor: 'Social Effectiveness',
    meaning: 'Earning voluntary support from teammates through logic and conduct.',
    practicalExplanation: 'People listen because your ideas are helpful, fair, and calm.',
    everydayExample: 'Guiding a stuck group discussion back to consensus politely.',
    behaviouralIndicators: ['Constructive tone', 'Builds consensus', 'Leads by example'],
    howToDevelop: 'Focus on contributing the most useful, fair idea rather than speaking loudest.',
    commonMisconception: 'Shouting or interrupting reduces genuine influence.',
    reflectionExercise: 'Describe a moment when others willingly adopted your suggestion and why.',
  },
  {
    number: 12,
    name: 'Liveliness',
    factor: 'Social Effectiveness',
    meaning: 'Maintaining cheerfulness and positive energy even under stress.',
    practicalExplanation: 'Keeping morale steady when plans get tough.',
    everydayExample: 'Encouraging teammates during a tiring trek or tough match.',
    behaviouralIndicators: ['Calm optimism', 'Composed under fatigue', 'Encouraging presence'],
    howToDevelop: 'Maintain proper sleep, regular physical activity, and constructive self-talk.',
    commonMisconception: 'Loud humour or joking constantly is not liveliness.',
    reflectionExercise: 'How do you keep your mood steady on a difficult or low-energy day?',
  },
  {
    number: 13,
    name: 'Determination',
    factor: 'Dynamic',
    meaning: 'Sustained effort towards a goal despite obstacles and setbacks.',
    practicalExplanation: 'Continuing steadily when motivation fades.',
    everydayExample: 'Preparing consistently for months after a disappointing mock score.',
    behaviouralIndicators: ['Consistent habits', 'Learns from failure', 'Does not quit early'],
    howToDevelop: 'Track a small non-negotiable daily habit for 30 days.',
    commonMisconception: 'Stubbornly repeating a broken method is not determination.',
    reflectionExercise: 'Describe one setback where you adjusted your approach and kept going.',
  },
  {
    number: 14,
    name: 'Courage',
    factor: 'Dynamic',
    meaning: 'Willingness to face risk, hardship, or unpopular truths calmly.',
    practicalExplanation: 'Includes both physical composure and moral honesty.',
    everydayExample: 'Politely standing up for fair rules even when friends disagree.',
    behaviouralIndicators: ['Admits mistakes', 'Faces discomfort calmly', 'Stands by values'],
    howToDevelop: 'Practice honesty in small moments and step slightly outside your comfort zone.',
    commonMisconception: 'Recklessness without assessment is not courage.',
    reflectionExercise: 'Recall one honest but uncomfortable moment where you did the right thing.',
  },
  {
    number: 15,
    name: 'Stamina',
    factor: 'Dynamic',
    meaning: 'Physical and mental endurance to perform effectively over long durations.',
    practicalExplanation: 'Sustaining focus and effort across demanding multi-day tasks.',
    everydayExample: 'Staying alert and courteous on day five of an intense event.',
    behaviouralIndicators: ['Sustained concentration', 'Steady physical energy'],
    howToDevelop: 'Follow a safe, progressive fitness routine with adequate sleep and hydration.',
    commonMisconception: 'Overtraining to exhaustion harms stamina.',
    reflectionExercise: 'Review your sleep, hydration, and exercise consistency over the past 7 days.',
  },
];
