import type { EnglishBranchId, QuestionOptionLabel } from '@cdsima/shared';

export interface EnglishQuestionItem {
  id: string;
  difficulty: 'basic' | 'intermediate' | 'advanced' | 'cds_level';
  origin: 'original_practice';
  stem: string;
  options: Record<QuestionOptionLabel, string>;
  correctOption: QuestionOptionLabel;
  explanation: string;
  wrongOptionsNote?: string;
  estimatedSeconds: number;
}

export interface EnglishRuleItem {
  label: string;
  structure: string;
  correctExample: string;
  incorrectExample: string;
  hindiTip?: string;
}

export interface EnglishSolvedExample {
  title: string;
  prompt: string;
  steps: string[];
  answer: string;
}

/**
 * Mandatory 20-part chapter schema for CDS English Academy.
 */
export interface EnglishChapterContent {
  syllabusCode: string;
  slug: string;
  branch: EnglishBranchId;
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
  part5Definitions: { term: string; definition: string; hindiTip?: string }[];
  part6Concepts: { heading: string; explanation: string; hindiTip?: string }[];
  part7RulesAndStructures: EnglishRuleItem[];
  part8Exceptions: { title: string; detail: string; example: string }[];
  part9SolvedExamples: EnglishSolvedExample[];
  part10BasicPractice: EnglishQuestionItem[];
  part11IntermediatePractice: EnglishQuestionItem[];
  part12AdvancedPractice: EnglishQuestionItem[];
  part13CdsLevelPractice: EnglishQuestionItem[];
  part14VerifiedPyqsNote: string;
  part15Shortcuts: { title: string; method: string; whenToUse: string }[];
  part16CommonMistakes: { mistake: string; correction: string }[];
  part17DrillExercises: string[];
  part18ChapterTest: EnglishQuestionItem[];
  part19RevisionNotes: string[];
  part20RecommendedNext: { title: string; targetSlug: string; reason: string };
}
