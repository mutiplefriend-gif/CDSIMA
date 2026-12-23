import type { DefenceServiceScope, QuestionOptionLabel } from '@cdsima/shared';

export interface DefenceQuestionItem {
  id: string;
  syllabusCode: string;
  service: DefenceServiceScope;
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'cds_level';
  origin: 'original_practice';
  stem: string;
  options: Record<QuestionOptionLabel, string>;
  correctOption: QuestionOptionLabel;
  explanation: string;
}

/**
 * Mandatory 20-part Defence Chapter Standard (Phase 10 Section 10).
 */
export interface DefenceChapterContent {
  syllabusCode: string;
  slug: string;
  service: DefenceServiceScope;
  serviceLabel: string;
  title: string;
  classification: 'official' | 'supplementary';
  sourceReferences: string[];
  lastVerifiedDate: string;

  // 20 mandatory parts
  part1Introduction: string;
  part2LearningObjectives: string[];
  part3Background: string;
  part4DetailedTheory: string[];
  part5Terminology: { term: string; definition: string }[];
  part6OrganizationStructure: string[];
  part7ImportantFacts: { fact: string; context: string }[];
  part8ComparisonTables: { title: string; headers: string[]; rows: string[][] }[];
  part9TimelineOrDiagram: { title: string; items: { marker: string; detail: string }[] };
  part10IndianContext: string;
  part11InternationalContext: string;
  part12CdsRelevance: string;
  part13BeginnerPractice: DefenceQuestionItem[];
  part14IntermediatePractice: DefenceQuestionItem[];
  part15AdvancedPractice: DefenceQuestionItem[];
  part16CdsLevelPractice: DefenceQuestionItem[]; // 2 CDS-level questions
  part17VerifiedPyqStatus: string;
  part18CommonMistakes: { mistake: string; correction: string }[];
  part19ChapterTest: DefenceQuestionItem[]; // 5 chapter-test questions
  part20RevisionAndNext: {
    notes: string[];
    nextTitle: string;
    nextSlug: string;
    reason: string;
  };
}

export function makeDefQ(
  id: string,
  syllabusCode: string,
  service: DefenceServiceScope,
  difficulty: DefenceQuestionItem['difficulty'],
  stem: string,
  options: [string, string, string, string],
  correctOption: QuestionOptionLabel,
  explanation: string,
): DefenceQuestionItem {
  return {
    id,
    syllabusCode,
    service,
    difficulty,
    origin: 'original_practice',
    stem,
    options: { A: options[0], B: options[1], C: options[2], D: options[3] },
    correctOption,
    explanation,
  };
}
