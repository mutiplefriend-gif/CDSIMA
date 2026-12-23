import type { MathBranchId, QuestionOptionLabel } from '@cdsima/shared';

export interface MathQuestionItem {
  id: string;
  difficulty: 'basic' | 'intermediate' | 'advanced' | 'cds_level';
  origin: 'original_practice';
  stem: string;
  options: Record<QuestionOptionLabel, string>;
  correctOption: QuestionOptionLabel;
  explanation: string;
  estimatedSeconds: number;
}

export interface MathFormulaItem {
  label: string;
  expression: string;
  condition?: string;
}

export interface MathSolvedExample {
  title: string;
  problem: string;
  steps: string[];
  answer: string;
}

/**
 * Mandatory 20-part chapter schema for CDS Elementary Mathematics.
 * Every field maps 1:1 to the 20 required chapter components.
 */
export interface MathChapterContent {
  syllabusCode: string;
  slug: string;
  branch: MathBranchId;
  branchLabel: string;
  title: string;
  classification: 'official' | 'supplementary';
  sourceReferences: string[];
  lastVerifiedDate: string;

  // 20 mandatory parts
  part1Introduction: string;
  part2Prerequisites: string[];
  part3LearningObjectives: string[];
  part4Theory: string[];
  part5Definitions: { term: string; definition: string }[];
  part6Concepts: { heading: string; explanation: string }[];
  part7Formulas: MathFormulaItem[];
  part8Derivations: { title: string; steps: string[] }[];
  part9SolvedExamples: MathSolvedExample[];
  part10BasicQuestions: MathQuestionItem[];
  part11IntermediateQuestions: MathQuestionItem[];
  part12AdvancedQuestions: MathQuestionItem[];
  part13CdsLevelQuestions: MathQuestionItem[];
  part14VerifiedPyqsNote: string;
  part15Shortcuts: { title: string; method: string; validityCondition: string }[];
  part16CommonMistakes: { mistake: string; correction: string }[];
  part17PracticeExercises: string[];
  part18ChapterTest: MathQuestionItem[];
  part19RevisionNotes: string[];
  part20RecommendedNext: { title: string; targetSlug: string; reason: string };
}
