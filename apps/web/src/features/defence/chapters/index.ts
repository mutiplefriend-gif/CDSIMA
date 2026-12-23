import type { DefenceChapterContent, DefenceQuestionItem } from '../defenceTypes.js';
import {
  ARMED_FORCES_OVERVIEW_CHAPTER,
  COAST_GUARD_CHAPTER,
  IAF_DEEP_DIVE_CHAPTER,
  INDIAN_ARMY_DEEP_DIVE_CHAPTER,
  INDIAN_NAVY_DEEP_DIVE_CHAPTER,
} from './defenceBatch1.js';
import {
  DEFENCE_ORGS_DPSUS_CHAPTER,
  DEFENCE_POLICY_INTL_CHAPTER,
  EXERCISES_TECH_CHAPTER,
  RANKS_INSIGNIA_CHAPTER,
  TRAINING_INSTITUTIONS_CHAPTER,
} from './defenceBatch2.js';

export const AUTHORED_DEFENCE_CHAPTERS: readonly DefenceChapterContent[] = [
  ARMED_FORCES_OVERVIEW_CHAPTER,
  INDIAN_ARMY_DEEP_DIVE_CHAPTER,
  INDIAN_NAVY_DEEP_DIVE_CHAPTER,
  IAF_DEEP_DIVE_CHAPTER,
  COAST_GUARD_CHAPTER,
  RANKS_INSIGNIA_CHAPTER,
  TRAINING_INSTITUTIONS_CHAPTER,
  DEFENCE_ORGS_DPSUS_CHAPTER,
  EXERCISES_TECH_CHAPTER,
  DEFENCE_POLICY_INTL_CHAPTER,
] as const;

export function findAuthoredDefenceChapter(slug: string): DefenceChapterContent | undefined {
  return AUTHORED_DEFENCE_CHAPTERS.find((c) => c.slug === slug);
}

export function getDefenceChapterQuestions(chapter: DefenceChapterContent): DefenceQuestionItem[] {
  return [
    ...chapter.part13BeginnerPractice,
    ...chapter.part14IntermediatePractice,
    ...chapter.part15AdvancedPractice,
    ...chapter.part16CdsLevelPractice,
    ...chapter.part19ChapterTest,
  ];
}

export function getAllDefenceQuestions(): DefenceQuestionItem[] {
  return AUTHORED_DEFENCE_CHAPTERS.flatMap(getDefenceChapterQuestions);
}
