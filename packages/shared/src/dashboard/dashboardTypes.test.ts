import { describe, expect, it } from 'vitest';
import { computeExamCountdown } from './dashboardTypes.js';

describe('computeExamCountdown', () => {
  const ref = new Date('2026-12-22T17:30:00.000Z');

  it('returns not_set for null or invalid dates', () => {
    expect(computeExamCountdown(null, ref)).toEqual({
      targetExamDate: null,
      daysRemaining: null,
      status: 'not_set',
    });
    expect(computeExamCountdown('2027-02-30', ref)).toEqual({
      targetExamDate: null,
      daysRemaining: null,
      status: 'not_set',
    });
    expect(computeExamCountdown('not-a-date', ref)).toEqual({
      targetExamDate: null,
      daysRemaining: null,
      status: 'not_set',
    });
  });

  it('computes upcoming, today, and past countdowns accurately', () => {
    expect(computeExamCountdown('2026-12-30', ref)).toEqual({
      targetExamDate: '2026-12-30',
      daysRemaining: 8,
      status: 'upcoming',
    });
    expect(computeExamCountdown('2026-12-22', ref)).toEqual({
      targetExamDate: '2026-12-22',
      daysRemaining: 0,
      status: 'today',
    });
    expect(computeExamCountdown('2026-12-20', ref)).toEqual({
      targetExamDate: '2026-12-20',
      daysRemaining: -2,
      status: 'past',
    });
  });
});
