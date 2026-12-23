export type QuestionOptionLabel = 'A' | 'B' | 'C' | 'D';

export type AcademyTarget = 'IMA' | 'INA' | 'AFA' | 'OTA';

export type PaperCode = 'ENGLISH' | 'GK' | 'MATHEMATICS';

export interface PaperMarkingScheme {
  paper: PaperCode;
  maxMarks: number;
  totalQuestions: number;
  durationSeconds: number;
  negativeMarkingFactor: number;
}

/**
 * Standard CDS Written Examination marking scheme structure.
 * Always verify active exam cycle details against the official UPSC notification.
 */
export const STANDARD_CDS_MARKING_SCHEMES: Readonly<Record<PaperCode, PaperMarkingScheme>> = {
  ENGLISH: {
    paper: 'ENGLISH',
    maxMarks: 100,
    totalQuestions: 120,
    durationSeconds: 7200,
    negativeMarkingFactor: 1 / 3,
  },
  GK: {
    paper: 'GK',
    maxMarks: 100,
    totalQuestions: 120,
    durationSeconds: 7200,
    negativeMarkingFactor: 1 / 3,
  },
  MATHEMATICS: {
    paper: 'MATHEMATICS',
    maxMarks: 100,
    totalQuestions: 100,
    durationSeconds: 7200,
    negativeMarkingFactor: 1 / 3,
  },
};

export interface ScoringQuestionInput {
  questionId: string;
  marks: number;
  negativeMarkingFactor: number;
  correctOption: QuestionOptionLabel;
  selectedOption: QuestionOptionLabel | null;
  timeSpentSeconds: number;
}

export interface ScoredQuestionOutput {
  questionId: string;
  outcome: 'correct' | 'incorrect' | 'unattempted';
  marksAwarded: number;
}

export interface AttemptScoreSummary {
  totalQuestions: number;
  attemptedCount: number;
  correctCount: number;
  incorrectCount: number;
  unattemptedCount: number;
  rawScore: number;
  maxScore: number;
  accuracyPct: number;
  totalTimeSeconds: number;
  avgSecondsPerQuestion: number;
  perQuestion: ScoredQuestionOutput[];
}

function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function evaluateTestAttempt(items: ScoringQuestionInput[]): AttemptScoreSummary {
  let correctCount = 0;
  let incorrectCount = 0;
  let unattemptedCount = 0;
  let rawScoreExact = 0;
  let maxScoreExact = 0;
  let totalTimeSeconds = 0;
  const perQuestion: ScoredQuestionOutput[] = [];

  for (const item of items) {
    if (!Number.isFinite(item.marks) || item.marks <= 0) {
      throw new Error(`Invalid marks for question "${item.questionId}": must be > 0`);
    }
    if (
      !Number.isFinite(item.negativeMarkingFactor) ||
      item.negativeMarkingFactor < 0 ||
      item.negativeMarkingFactor > 1
    ) {
      throw new Error(
        `Invalid negativeMarkingFactor for question "${item.questionId}": must be between 0 and 1`,
      );
    }
    if (!Number.isFinite(item.timeSpentSeconds) || item.timeSpentSeconds < 0) {
      throw new Error(
        `Invalid timeSpentSeconds for question "${item.questionId}": must be >= 0`,
      );
    }

    maxScoreExact += item.marks;
    totalTimeSeconds += item.timeSpentSeconds;

    if (item.selectedOption === null) {
      unattemptedCount += 1;
      perQuestion.push({
        questionId: item.questionId,
        outcome: 'unattempted',
        marksAwarded: 0,
      });
    } else if (item.selectedOption === item.correctOption) {
      correctCount += 1;
      rawScoreExact += item.marks;
      perQuestion.push({
        questionId: item.questionId,
        outcome: 'correct',
        marksAwarded: round2(item.marks),
      });
    } else {
      incorrectCount += 1;
      const penalty = item.marks * item.negativeMarkingFactor;
      rawScoreExact -= penalty;
      perQuestion.push({
        questionId: item.questionId,
        outcome: 'incorrect',
        marksAwarded: round2(-penalty),
      });
    }
  }

  const totalQuestions = items.length;
  const attemptedCount = correctCount + incorrectCount;
  const accuracyPct = attemptedCount > 0 ? round2((correctCount / attemptedCount) * 100) : 0;
  const avgSecondsPerQuestion =
    totalQuestions > 0 ? round2(totalTimeSeconds / totalQuestions) : 0;

  return {
    totalQuestions,
    attemptedCount,
    correctCount,
    incorrectCount,
    unattemptedCount,
    rawScore: round2(rawScoreExact),
    maxScore: round2(maxScoreExact),
    accuracyPct,
    totalTimeSeconds: round2(totalTimeSeconds),
    avgSecondsPerQuestion,
    perQuestion,
  };
}
