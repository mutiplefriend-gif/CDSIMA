import { describe, expect, it } from 'vitest';
import {
  countStoryWords,
  evaluateOirAttempt,
  FIFTEEN_OLQS,
  oirFilterSchema,
  ppdtChecklistSchema,
  saveOirAnswerSchema,
  startOirAttemptSchema,
  submitOirAttemptSchema,
  updatePpdtAttemptSchema,
  updateSsbProgressSchema,
} from './ssbSchemas.js';

describe('ssbSchemas', () => {
  it('contains all 15 OLQs across 4 factors', () => {
    expect(FIFTEEN_OLQS).toHaveLength(15);
    const factors = new Set(FIFTEEN_OLQS.map((o) => o.factor));
    expect(factors.size).toBe(4);
  });

  it('validates OIR filters, start, save answer, and submit schemas', () => {
    const sampleUuid = '00000000-0000-4000-8200-000000000001';
    expect(oirFilterSchema.parse({})).toEqual({ page: 1, limit: 12 });
    expect(oirFilterSchema.safeParse({ limit: 99 }).success).toBe(false);
    expect(startOirAttemptSchema.parse({}).questionCount).toBe(6);
    expect(startOirAttemptSchema.safeParse({ questionCount: 0 }).success).toBe(false);
    expect(
      saveOirAnswerSchema.parse({ questionId: sampleUuid, selectedOption: 'A' }).selectedOption,
    ).toBe('A');
    expect(
      saveOirAnswerSchema.safeParse({ questionId: 'not-a-uuid', selectedOption: 'A' }).success,
    ).toBe(false);
    expect(
      submitOirAttemptSchema.parse({
        answers: [{ questionId: sampleUuid, selectedOption: 'B' }],
      }).answers,
    ).toHaveLength(1);
    expect(
      submitOirAttemptSchema.safeParse({
        answers: [{ questionId: sampleUuid, selectedOption: 'Z' }],
      }).success,
    ).toBe(false);
    expect(
      submitOirAttemptSchema.safeParse({
        answers: [{ questionId: 'oir-1', selectedOption: 'B' }],
      }).success,
    ).toBe(false);
  });

  it('validates SSB module progress update schema', () => {
    expect(updateSsbProgressSchema.parse({ moduleSlug: 'oir', completionPct: 75 })).toEqual({
      moduleSlug: 'oir',
      completionPct: 75,
    });
    expect(updateSsbProgressSchema.safeParse({ moduleSlug: 'invalid', completionPct: 50 }).success).toBe(false);
    expect(updateSsbProgressSchema.safeParse({ moduleSlug: 'ppdt', completionPct: 101 }).success).toBe(false);
    expect(updateSsbProgressSchema.safeParse({ moduleSlug: 'ppdt', completionPct: -1 }).success).toBe(false);
  });

  it('scores OIR attempts deterministically and identifies weak topics', () => {
    const result = evaluateOirAttempt([
      { questionId: '1', topicSlug: 'series', topicName: 'Series', correctOption: 'A', selectedOption: 'A', explanation: 'ok' },
      { questionId: '2', topicSlug: 'analogy', topicName: 'Analogy', correctOption: 'B', selectedOption: 'C', explanation: 'no' },
      { questionId: '3', topicSlug: 'direction', topicName: 'Direction', correctOption: 'D', selectedOption: null, explanation: 'skip' },
    ]);
    expect(result.correctCount).toBe(1);
    expect(result.incorrectCount).toBe(1);
    expect(result.unattemptedCount).toBe(1);
    expect(result.accuracyPct).toBe(50);
    expect(result.weakTopics).toContain('Analogy');
    expect(result.weakTopics).toContain('Direction');
    expect(result.weakTopics).not.toContain('Series');
  });

  it('validates PPDT draft, checklist, and word counter', () => {
    expect(countStoryWords('  One   two\nthree four  ')).toBe(4);
    expect(countStoryWords('')).toBe(0);
    const parsed = updatePpdtAttemptSchema.parse({
      charactersSummary: 'Two students near a bridge',
      mainCharacterAge: '21',
      mainCharacterGender: 'M',
      mainCharacterMood: 'Positive',
      situationSummary: 'Organising flood relief',
      storyText: 'Ravi noticed rising water near the footbridge.',
      selfEvalChecklist: ppdtChecklistSchema.parse({ clearCharacters: true, positiveOutcome: true }),
    });
    expect(parsed.selfEvalChecklist.clearCharacters).toBe(true);
    expect(updatePpdtAttemptSchema.safeParse({ storyText: 'a'.repeat(4001) }).success).toBe(false);
  });
});
