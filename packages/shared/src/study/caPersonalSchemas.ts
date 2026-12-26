import { z } from 'zod';
import { CURRENT_AFFAIRS_CATEGORIES } from '../gk/gkSyllabus.js';

export const CA_REVISION_STATUSES = ['new', 'revised', 'mastered'] as const;
export type CaRevisionStatus = (typeof CA_REVISION_STATUSES)[number];

export const CA_PERSONAL_SCOPES = ['academy', 'gk_hub'] as const;
export type CaPersonalScope = (typeof CA_PERSONAL_SCOPES)[number];

export const caEntryKeySchema = z
  .string()
  .trim()
  .min(1, 'Entry key is required')
  .max(160, 'Entry key must be at most 160 characters');

export const updateCaUserStateSchema = z
  .object({
    isBookmarked: z.boolean().optional(),
    revisionStatus: z.enum(CA_REVISION_STATUSES).optional(),
    noteText: z.union([z.string().max(4000, 'Note must be at most 4000 characters'), z.null()]).optional(),
    scope: z.enum(CA_PERSONAL_SCOPES).default('academy'),
  })
  .strict();

export type UpdateCaUserStateInput = z.infer<typeof updateCaUserStateSchema>;

export interface CaUserStateDTO {
  entryKey: string;
  isBookmarked: boolean;
  revisionStatus: CaRevisionStatus;
  noteText: string | null;
  scope: CaPersonalScope;
  updatedAt: string;
}

export const createCaPersonalEntrySchema = z
  .object({
    clientId: z.string().trim().min(1).max(160).optional(),
    title: z.string().trim().min(3, 'Title must be at least 3 characters').max(240),
    category: z.enum(CURRENT_AFFAIRS_CATEGORIES),
    eventDate: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD date format'),
    locationOrInstitution: z.string().trim().max(180).default('India'),
    sourceName: z.string().trim().min(2, 'Source name is required').max(180),
    sourceInstitution: z.string().trim().max(180).default(''),
    sourceUrl: z
      .string()
      .trim()
      .regex(/^https:\/\/.+/i, 'Source URL must start with https://'),
    verificationStatus: z.enum(['verified', 'needs_review', 'developing', 'archived']).default('verified'),
    detailedExplanation: z.string().trim().min(5, 'Explanation is required').max(4000),
    background: z.string().trim().max(2000).default(''),
    cdsImportanceReason: z.string().trim().max(1000).default(''),
    scope: z.enum(CA_PERSONAL_SCOPES).default('academy'),
  })
  .strict();

export type CreateCaPersonalEntryInput = z.infer<typeof createCaPersonalEntrySchema>;

export interface CaPersonalEntryDTO {
  id: string;
  clientId: string | null;
  title: string;
  category: (typeof CURRENT_AFFAIRS_CATEGORIES)[number];
  eventDate: string;
  monthKey: string;
  locationOrInstitution: string;
  sourceName: string;
  sourceInstitution: string;
  sourceUrl: string;
  verificationStatus: 'verified' | 'needs_review' | 'developing' | 'archived';
  detailedExplanation: string;
  background: string;
  cdsImportanceReason: string;
  scope: CaPersonalScope;
  createdAt: string;
  updatedAt: string;
}

export const caQuizStatsSchema = z
  .object({
    attempts: z.number().int().min(0).max(100000),
    lastAccuracyPct: z.number().min(0).max(100),
    weakCategories: z.array(z.string().trim().min(1).max(120)).max(30).default([]),
  })
  .strict();

export type CaQuizStatsInput = z.infer<typeof caQuizStatsSchema>;

export interface CaQuizStatsDTO {
  attempts: number;
  lastAccuracyPct: number;
  weakCategories: string[];
  updatedAt: string | null;
}

export const migrateCaPersonalSchema = z
  .object({
    states: z
      .array(
        z
          .object({
            entryKey: caEntryKeySchema,
            isBookmarked: z.boolean().optional(),
            revisionStatus: z.enum(CA_REVISION_STATUSES).optional(),
            noteText: z.union([z.string().max(4000), z.null()]).optional(),
            scope: z.enum(CA_PERSONAL_SCOPES).default('academy'),
          })
          .strict(),
      )
      .max(500)
      .default([]),
    personalEntries: z.array(createCaPersonalEntrySchema).max(200).default([]),
    quizStats: caQuizStatsSchema.optional(),
  })
  .strict();

export type MigrateCaPersonalInput = z.infer<typeof migrateCaPersonalSchema>;

export interface CaPersonalOverviewDTO {
  states: CaUserStateDTO[];
  personalEntries: CaPersonalEntryDTO[];
  quizStats: CaQuizStatsDTO;
}

export interface CaPersonalMigrationResultDTO {
  migratedStates: number;
  skippedStates: number;
  migratedEntries: number;
  skippedEntries: number;
  migratedQuizStats: boolean;
}
