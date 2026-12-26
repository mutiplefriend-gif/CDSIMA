import { z } from 'zod';
import type { UserRole } from '../auth/authSchemas.js';
import type { AcademyTarget } from '../scoring/cdsScoring.js';

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function isValidIsoCalendarDate(value: string): boolean {
  if (!ISO_DATE_REGEX.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export const updateProfileSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, 'Full name must be at least 2 characters')
      .max(120, 'Full name must be at most 120 characters')
      .optional(),
    targetAcademy: z.enum(['IMA', 'INA', 'AFA', 'OTA']).optional(),
    targetExamDate: z
      .union([
        z
          .string()
          .trim()
          .refine(isValidIsoCalendarDate, 'Enter a valid date in YYYY-MM-DD format'),
        z.null(),
      ])
      .optional(),
    educationLevel: z
      .union([z.string().trim().max(120, 'Education level must be at most 120 characters'), z.null()])
      .optional(),
    timezone: z
      .string()
      .trim()
      .min(1, 'Timezone is required')
      .max(64, 'Timezone must be at most 64 characters')
      .optional(),
    dailyStudyGoalMinutes: z
      .number()
      .int('Daily study goal must be a whole number of minutes')
      .min(15, 'Daily study goal must be at least 15 minutes')
      .max(960, 'Daily study goal must be at most 960 minutes (16 hours)')
      .optional(),
  })
  .strict();

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

export const CDS_DOCUMENT_CHECKLIST_IDS = [
  'photo-id',
  'tenth-cert',
  'twelfth-cert',
  'grad-docs',
  'admit-card',
  'photos',
  'ncc-cert',
] as const;

export type CdsDocumentChecklistId = (typeof CDS_DOCUMENT_CHECKLIST_IDS)[number];

export const updateDocumentChecklistSchema = z
  .object({
    checklist: z.partialRecord(z.enum(CDS_DOCUMENT_CHECKLIST_IDS), z.boolean()),
    mode: z.enum(['replace', 'merge_missing']).default('replace'),
  })
  .strict();

export type UpdateDocumentChecklistInput = z.infer<typeof updateDocumentChecklistSchema>;

export interface UserProfileDTO {
  userId: string;
  email: string;
  role: UserRole;
  fullName: string;
  targetAcademy: AcademyTarget;
  targetExamDate: string | null;
  educationLevel: string | null;
  timezone: string;
  dailyStudyGoalMinutes: number;
  documentChecklist: Record<string, boolean>;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
