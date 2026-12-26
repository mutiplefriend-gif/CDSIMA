import { z } from 'zod';

export const STUDY_SUBJECTS = ['mathematics', 'english', 'gk'] as const;
export type StudySubject = (typeof STUDY_SUBJECTS)[number];

export const studySubjectSchema = z.enum(STUDY_SUBJECTS);

export const studyChapterSlugSchema = z
  .string()
  .trim()
  .min(1, 'Chapter slug is required')
  .max(120, 'Chapter slug must be at most 120 characters')
  .regex(/^[a-z0-9][a-z0-9-_]*$/i, 'Invalid chapter slug format');

export const updateStudyChapterSchema = z
  .object({
    isRevised: z.boolean().optional(),
    isBookmarked: z.boolean().optional(),
    noteText: z.union([z.string().max(4000, 'Note must be at most 4000 characters'), z.null()]).optional(),
    lastAccuracyPct: z.union([z.number().min(0).max(100), z.null()]).optional(),
    weakBranch: z.string().trim().max(80).optional(),
  })
  .strict();

export type UpdateStudyChapterInput = z.infer<typeof updateStudyChapterSchema>;

export interface StudyChapterStateDTO {
  subject: StudySubject;
  chapterSlug: string;
  isRevised: boolean;
  isBookmarked: boolean;
  noteText: string | null;
  lastAccuracyPct: number | null;
  bestAccuracyPct: number | null;
  attemptCount: number;
  updatedAt: string;
}

export const VOCAB_STATUS_VALUES = ['new', 'learning', 'review_soon', 'mastered'] as const;
export type VocabStatusValue = (typeof VOCAB_STATUS_VALUES)[number];

export const upsertVocabItemSchema = z
  .object({
    entryId: z.string().trim().min(1).max(120),
    word: z.string().trim().min(1).max(120),
    partOfSpeech: z.string().trim().min(1).max(60).default('Noun'),
    meaning: z.string().trim().min(1).max(500),
    hindiMeaning: z.string().trim().max(200).optional(),
    synonyms: z.string().trim().max(300).default('—'),
    antonyms: z.string().trim().max(300).default('—'),
    exampleSentence: z.string().trim().max(600).default(''),
    difficulty: z.enum(['basic', 'intermediate', 'cds_level']).default('intermediate'),
    status: z.enum(VOCAB_STATUS_VALUES).default('new'),
    nextReviewDate: z.union([z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/), z.null()]).default(null),
    isCustom: z.boolean().default(false),
  })
  .strict();

export type UpsertVocabItemInput = z.infer<typeof upsertVocabItemSchema>;

export interface StudyVocabItemDTO {
  entryId: string;
  word: string;
  partOfSpeech: string;
  meaning: string;
  hindiMeaning?: string | null;
  synonyms: string;
  antonyms: string;
  exampleSentence: string;
  difficulty: 'basic' | 'intermediate' | 'cds_level';
  status: VocabStatusValue;
  nextReviewDate: string | null;
  isCustom: boolean;
  updatedAt: string;
}

export const migrateStudySubjectSchema = z
  .object({
    chapters: z
      .array(
        z
          .object({
            chapterSlug: studyChapterSlugSchema,
            isRevised: z.boolean().optional(),
            isBookmarked: z.boolean().optional(),
            noteText: z.union([z.string().max(4000), z.null()]).optional(),
            lastAccuracyPct: z.union([z.number().min(0).max(100), z.null()]).optional(),
          })
          .strict(),
      )
      .max(200)
      .default([]),
    weakBranches: z.array(z.string().trim().min(1).max(80)).max(30).default([]),
    vocabItems: z.array(upsertVocabItemSchema).max(500).default([]),
  })
  .strict();

export type MigrateStudySubjectInput = z.infer<typeof migrateStudySubjectSchema>;

export interface StudySubjectProgressDTO {
  subject: StudySubject;
  chapters: StudyChapterStateDTO[];
  weakBranches: string[];
  vocabItems: StudyVocabItemDTO[];
}

export interface StudyMigrationResultDTO {
  subject: StudySubject;
  migratedChapters: number;
  skippedChapters: number;
  migratedVocab: number;
  skippedVocab: number;
}
