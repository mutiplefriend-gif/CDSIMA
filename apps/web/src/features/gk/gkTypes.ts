import type { GkBranchId, QuestionOptionLabel } from '@cdsima/shared';

export interface GkQuestionItem {
  id: string;
  branch: GkBranchId;
  syllabusCode: string;
  topic: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'cds_level';
  origin: 'original_practice';
  stem: string;
  options: Record<QuestionOptionLabel, string>;
  correctOption: QuestionOptionLabel;
  explanation: string;
  wrongOptionsNote?: string;
  estimatedSeconds: number;
}

export interface GkComparisonTable {
  title: string;
  headers: string[];
  rows: string[][];
}

export interface GkTimelineOrDiagram {
  kind: 'timeline' | 'table' | 'diagram' | 'map_guide';
  title: string;
  items: { marker: string; detail: string }[];
}

export interface GkSolvedExample {
  title: string;
  prompt: string;
  steps: string[];
  answer: string;
}

/**
 * Mandatory 20-part chapter schema for CDS General Knowledge Academy.
 */
export interface GkChapterContent {
  syllabusCode: string;
  slug: string;
  branch: GkBranchId;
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
  part6CoreConcepts: { heading: string; explanation: string; hindiTip?: string }[];
  part7ImportantFacts: { fact: string; context: string }[];
  part8Classifications: GkComparisonTable[];
  part9VisualGuide: GkTimelineOrDiagram;
  part10SolvedExamples: GkSolvedExample[];
  part11BeginnerPractice: GkQuestionItem[];
  part12IntermediatePractice: GkQuestionItem[];
  part13AdvancedPractice: GkQuestionItem[];
  part14CdsLevelPractice: GkQuestionItem[]; // 2 CDS-level questions per chapter
  part15VerifiedPyqStatus: string;
  part16ExamTechniques: { title: string; method: string; whenToUse: string }[];
  part17CommonMistakes: { mistake: string; correction: string }[];
  part18ChapterTest: GkQuestionItem[]; // 5 chapter-test questions per chapter
  part19RevisionNotes: string[];
  part20RecommendedNext: { title: string; targetSlug: string; reason: string };
}

/**
 * Compact authoring helper so every chapter stays strictly typed, consistent,
 * concise, and genuinely filled with meaningful non-generic educational content.
 */
export function makeGkQ(
  id: string,
  branch: GkBranchId,
  syllabusCode: string,
  topic: string,
  difficulty: GkQuestionItem['difficulty'],
  stem: string,
  options: [string, string, string, string],
  correctOption: QuestionOptionLabel,
  explanation: string,
  wrongOptionsNote?: string,
): GkQuestionItem {
  return {
    id,
    branch,
    syllabusCode,
    topic,
    difficulty,
    origin: 'original_practice',
    stem,
    options: { A: options[0], B: options[1], C: options[2], D: options[3] },
    correctOption,
    explanation,
    wrongOptionsNote,
    estimatedSeconds: difficulty === 'beginner' ? 20 : difficulty === 'intermediate' ? 25 : 35,
  };
}
