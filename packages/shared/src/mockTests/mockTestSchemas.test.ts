import { describe, expect, it } from 'vitest';
import {
  computeRemainingSeconds,
  deriveQuestionPaletteStatus,
  mockTestFilterSchema,
  saveAttemptAnswerSchema,
  submitAttemptSchema,
} from './mockTestSchemas.js';

describe('mockTestSchemas', () => {
  it('validates catalogue filters and rejects unsafe inputs', () => {
    expect(mockTestFilterSchema.parse({})).toEqual({
      sort: 'newest',
      page: 1,
      limit: 10,
    });
    expect(
      mockTestFilterSchema.parse({
        category: 'sectional',
        academyTarget: 'IMA',
        sort: 'duration_asc',
        page: '2',
        limit: '20',
      }).page,
    ).toBe(2);
    expect(mockTestFilterSchema.safeParse({ limit: 100 }).success).toBe(false);
    expect(mockTestFilterSchema.safeParse({ sort: 'invalid' }).success).toBe(false);
    expect(mockTestFilterSchema.safeParse({ extra: true }).success).toBe(false);
  });

  it('validates save answer and submit schemas strictly', () => {
    expect(
      saveAttemptAnswerSchema.parse({
        questionId: 'q1',
        selectedOption: 'C',
        isMarkedForReview: true,
        isVisited: true,
        timeSpentSeconds: 30,
      }).isMarkedForReview,
    ).toBe(true);
    expect(
      saveAttemptAnswerSchema.safeParse({ questionId: 'q1', selectedOption: 'Z' }).success,
    ).toBe(false);
    expect(submitAttemptSchema.parse({}).reason).toBe('manual');
    expect(submitAttemptSchema.parse({ reason: 'timeout' }).reason).toBe('timeout');
    expect(submitAttemptSchema.safeParse({ reason: 'hack' }).success).toBe(false);
  });

  it('derives all five question palette statuses accurately', () => {
    expect(
      deriveQuestionPaletteStatus({
        isVisited: false,
        selectedOption: null,
        isMarkedForReview: false,
      }),
    ).toBe('not_visited');
    expect(
      deriveQuestionPaletteStatus({
        isVisited: true,
        selectedOption: null,
        isMarkedForReview: false,
      }),
    ).toBe('not_answered');
    expect(
      deriveQuestionPaletteStatus({
        isVisited: true,
        selectedOption: 'A',
        isMarkedForReview: false,
      }),
    ).toBe('answered');
    expect(
      deriveQuestionPaletteStatus({
        isVisited: true,
        selectedOption: null,
        isMarkedForReview: true,
      }),
    ).toBe('marked_for_review');
    expect(
      deriveQuestionPaletteStatus({
        isVisited: true,
        selectedOption: 'B',
        isMarkedForReview: true,
      }),
    ).toBe('answered_and_marked');
  });

  it('computes deadline-based remaining seconds without going negative', () => {
    const now = Date.parse('2026-12-23T10:00:00.000Z');
    expect(computeRemainingSeconds('2026-12-23T10:05:00.000Z', now)).toBe(300);
    expect(computeRemainingSeconds('2026-12-23T09:59:50.000Z', now)).toBe(0);
    expect(computeRemainingSeconds('invalid-date', now)).toBe(0);
  });
});
