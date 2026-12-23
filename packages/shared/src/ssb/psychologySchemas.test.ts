import { describe, expect, it } from 'vitest';
import {
  computePsychologyRemainingSeconds,
  countPsychologyWords,
  formatTimerSeconds,
  isAttemptExpired,
  PSYCHOLOGY_TEST_METADATA,
  PSYCHOLOGY_TEST_TYPES,
  psychologyAttemptStatusSchema,
  psychologyTestTypeSchema,
  savePsychologyDraftSchema,
  savePsychologyResponseSchema,
  sdtResponseInputSchema,
  srtResponseInputSchema,
  startPsychologyAttemptSchema,
  submitPsychologyAttemptSchema,
  tatResponseInputSchema,
  updatePsychologyReflectionSchema,
  watResponseInputSchema,
} from './psychologySchemas.js';

const VALID_UUID = '00000000-0000-4000-8600-000000000001';

describe('psychologySchemas', () => {
  it('defines all four psychology test types with metadata and configurable timing notes', () => {
    expect(PSYCHOLOGY_TEST_TYPES).toEqual(['tat', 'wat', 'srt', 'sdt']);
    for (const type of PSYCHOLOGY_TEST_TYPES) {
      const meta = PSYCHOLOGY_TEST_METADATA[type];
      expect(meta.instructions.length).toBeGreaterThanOrEqual(3);
      expect(meta.timingNote.toLowerCase()).toContain('configurable');
      expect(psychologyTestTypeSchema.parse(type)).toBe(type);
    }
    expect(psychologyTestTypeSchema.safeParse('ppdt').success).toBe(false);
    expect(psychologyAttemptStatusSchema.parse('in_progress')).toBe('in_progress');
    expect(psychologyAttemptStatusSchema.safeParse('scored').success).toBe(false);
  });

  it('validates TAT, WAT, SRT, and SDT input schemas and enforces strictness & length bounds', () => {
    expect(
      tatResponseInputSchema.parse({
        exerciseId: VALID_UUID,
        charactersSummary: 'Two residents and a technician',
        storyText: 'They coordinated to stop the leak.',
      }).exerciseId,
    ).toBe(VALID_UUID);
    expect(tatResponseInputSchema.safeParse({ exerciseId: 'bad-id' }).success).toBe(false);
    expect(tatResponseInputSchema.safeParse({ exerciseId: VALID_UUID, extraField: true }).success).toBe(false);
    expect(tatResponseInputSchema.safeParse({ exerciseId: VALID_UUID, storyText: 'a'.repeat(4001) }).success).toBe(false);

    expect(watResponseInputSchema.parse({ wordId: VALID_UUID, responseText: 'Teamwork achieves shared goals.' }).skipped).toBe(false);
    expect(watResponseInputSchema.safeParse({ wordId: VALID_UUID, responseText: 'x'.repeat(301) }).success).toBe(false);

    expect(srtResponseInputSchema.parse({ situationId: VALID_UUID, responseText: 'Inform hostel warden and take a safe cab.' }).skipped).toBe(false);
    expect(srtResponseInputSchema.safeParse({ situationId: 'not-uuid' }).success).toBe(false);

    expect(sdtResponseInputSchema.parse({ sectionKey: 'parents', responseText: 'Supportive and honest.' }).sectionKey).toBe('parents');
    expect(sdtResponseInputSchema.safeParse({ sectionKey: 'unknown', responseText: 'hi' }).success).toBe(false);
    expect(sdtResponseInputSchema.safeParse({ sectionKey: 'self', responseText: 'x'.repeat(2501) }).success).toBe(false);
  });

  it('validates attempt start, draft save, response save, submit, and reflection schemas', () => {
    expect(startPsychologyAttemptSchema.parse({ testType: 'wat', setSlug: 'foundation-set' }).testType).toBe('wat');
    expect(startPsychologyAttemptSchema.safeParse({ testType: 'wat', durationSeconds: 10 }).success).toBe(false);
    expect(startPsychologyAttemptSchema.safeParse({ testType: 'tat', exerciseId: 'bad' }).success).toBe(false);
    expect(startPsychologyAttemptSchema.safeParse({ testType: 'sdt', userId: VALID_UUID }).success).toBe(false);

    expect(
      savePsychologyResponseSchema.parse({
        itemKey: VALID_UUID,
        responseText: 'Calm response.',
        isSkipped: false,
      }).itemKey,
    ).toBe(VALID_UUID);
    expect(savePsychologyResponseSchema.safeParse({ itemKey: '' }).success).toBe(false);

    expect(
      savePsychologyDraftSchema.parse({
        responses: [{ itemKey: 'parents', responseText: 'Honest reflection.' }],
      }).responses,
    ).toHaveLength(1);
    expect(
      savePsychologyDraftSchema.safeParse({
        responses: Array.from({ length: 61 }, (_, i) => ({ itemKey: `k-${i}` })),
      }).success,
    ).toBe(false);

    expect(submitPsychologyAttemptSchema.parse({}).confirmSubmission).toBe(true);
    expect(
      updatePsychologyReflectionSchema.parse({
        reflectionNotes: 'Need to answer skipped SRT items.',
        checklist: { clearExpression: true },
      }).checklist.clearExpression,
    ).toBe(true);
  });

  it('computes word counts, remaining seconds, expiry, and timer formatting accurately', () => {
    expect(countPsychologyWords('  One   two\nthree ')).toBe(3);
    expect(countPsychologyWords('')).toBe(0);
    const now = Date.parse('2026-12-23T00:00:00.000Z');
    const future = new Date(now + 65_100).toISOString();
    const past = new Date(now - 1_000).toISOString();
    expect(computePsychologyRemainingSeconds(future, now)).toBe(66);
    expect(computePsychologyRemainingSeconds(past, now)).toBe(0);
    expect(isAttemptExpired(future, now)).toBe(false);
    expect(isAttemptExpired(past, now)).toBe(true);
    expect(formatTimerSeconds(125)).toBe('02:05');
    expect(formatTimerSeconds(-5)).toBe('00:00');
  });
});
