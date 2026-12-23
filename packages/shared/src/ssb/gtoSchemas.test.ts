import { describe, expect, it } from 'vitest';
import {
  countGtoPayloadWords,
  createObstacleLogSchema,
  GTO_MODULE_METADATA,
  GTO_MODULE_SLUGS,
  gtoAttemptStatusSchema,
  gtoFilterSchema,
  gtoModuleSlugSchema,
  gtoSelfEvalSchema,
  saveGtoDraftSchema,
  startGtoAttemptSchema,
  submitGtoAttemptSchema,
  updateGtoReflectionSchema,
} from './gtoSchemas.js';

const VALID_UUID = '00000000-0000-4000-9000-000000000001';

describe('gtoSchemas', () => {
  it('defines all 9 GTO activity modules with metadata and safety notes', () => {
    expect(GTO_MODULE_SLUGS).toHaveLength(9);
    for (const slug of GTO_MODULE_SLUGS) {
      expect(gtoModuleSlugSchema.parse(slug)).toBe(slug);
      const meta = GTO_MODULE_METADATA[slug];
      expect(meta.objectives.length).toBeGreaterThanOrEqual(2);
      expect(meta.safetyNote.length).toBeGreaterThan(10);
    }
    expect(gtoModuleSlugSchema.safeParse('invalid-mod').success).toBe(false);
    expect(gtoAttemptStatusSchema.parse('in_progress')).toBe('in_progress');
    expect(gtoAttemptStatusSchema.safeParse('passed').success).toBe(false);
  });

  it('validates start, draft, submit, filter, and reflection schemas strictly', () => {
    expect(startGtoAttemptSchema.parse({ moduleSlug: 'gd', contentId: VALID_UUID }).moduleSlug).toBe('gd');
    expect(startGtoAttemptSchema.safeParse({ moduleSlug: 'individual-obstacles' }).success).toBe(false);
    expect(startGtoAttemptSchema.safeParse({ moduleSlug: 'gpe', userId: VALID_UUID }).success).toBe(false);
    expect(startGtoAttemptSchema.safeParse({ moduleSlug: 'gpe', contentId: 'not-a-uuid' }).success).toBe(false);

    expect(gtoFilterSchema.parse({ moduleSlug: 'lecturette', difficulty: 'basic' }).moduleSlug).toBe('lecturette');
    expect(gtoFilterSchema.safeParse({ moduleSlug: 'lecturette', extra: 'no' }).success).toBe(false);

    expect(
      saveGtoDraftSchema.parse({
        payload: { openingArgument: 'Balanced view matters.' },
        selfEval: gtoSelfEvalSchema.parse({ clarity: true }),
      }).selfEval?.clarity,
    ).toBe(true);
    expect(saveGtoDraftSchema.safeParse({ payload: {}, reflectionNotes: 'x'.repeat(2501) }).success).toBe(false);

    expect(submitGtoAttemptSchema.parse({}).confirmSubmission).toBe(true);
    expect(updateGtoReflectionSchema.parse({ reflectionNotes: 'Clear pacing.' }).reflectionNotes).toBe('Clear pacing.');
  });

  it('validates obstacle log schema and counts payload words accurately', () => {
    const parsed = createObstacleLogSchema.parse({
      obstacleId: VALID_UUID,
      attemptDate: '2026-12-23',
      difficulty: 'basic',
      completionStatus: 'completed',
      performanceNotes: 'Controlled balance.',
      improvementTarget: 'Steady breathing.',
    });
    expect(parsed.completionStatus).toBe('completed');
    expect(createObstacleLogSchema.safeParse({ ...parsed, attemptDate: '23-12-2026' }).success).toBe(false);
    expect(createObstacleLogSchema.safeParse({ ...parsed, obstacleId: 'io-1' }).success).toBe(false);
    expect(createObstacleLogSchema.safeParse({ ...parsed, completionStatus: 'excellent' }).success).toBe(false);

    expect(countGtoPayloadWords({ a: 'one two', b: ['three', 'four five'], c: 42 })).toBe(5);
  });
});
