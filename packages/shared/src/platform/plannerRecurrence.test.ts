import { describe, expect, it } from 'vitest';
import {
  addDaysIso,
  computeOccurrenceKey,
  computePlannerProgress,
  differenceInDaysIso,
  getDateInTimezone,
  getMondayOfWeek,
  getMonthCalendarGrid,
  getOccurrenceDates,
  getWeekDates,
  getWeekdayIso,
  isValidIanaTimezone,
  isValidIsoDate,
  localDateTimeToUtcIso,
  routineOccursOnDate,
} from './plannerRecurrence.js';
import {
  applyPlannerRoutineSchema,
  createPlannerRoutineSchema,
  createStudyTaskSchema,
  rescheduleStudyTaskSchema,
  updateRoutineOccurrenceSchema,
} from './platformSchemas.js';

describe('plannerRecurrence — calendar, timezone & DST', () => {
  it('validates real Gregorian calendar dates and leap years', () => {
    expect(isValidIsoDate('2024-02-29')).toBe(true); // leap year
    expect(isValidIsoDate('2026-02-29')).toBe(false); // non-leap year
    expect(isValidIsoDate('2026-02-31')).toBe(false);
    expect(isValidIsoDate('2026-04-31')).toBe(false);
    expect(isValidIsoDate('2026-13-01')).toBe(false);
    expect(isValidIsoDate('2026-00-10')).toBe(false);
    expect(isValidIsoDate('2026-12-31')).toBe(true);
    expect(isValidIsoDate('23-12-2026')).toBe(false);
  });

  it('validates IANA timezone identifiers', () => {
    expect(isValidIanaTimezone('Asia/Kolkata')).toBe(true);
    expect(isValidIanaTimezone('America/New_York')).toBe(true);
    expect(isValidIanaTimezone('Europe/London')).toBe(true);
    expect(isValidIanaTimezone('UTC')).toBe(true);
    expect(isValidIanaTimezone('Mars/Olympus_Mons')).toBe(false);
    expect(isValidIanaTimezone('')).toBe(false);
  });

  it('handles midnight boundaries across different timezones', () => {
    // 2026-12-23T20:00:00Z is already 2026-12-24 in Asia/Kolkata (+05:30)
    // and still 2026-12-23 in America/New_York (-05:00).
    const instant = new Date('2026-12-23T20:00:00.000Z');
    expect(getDateInTimezone(instant, 'UTC')).toBe('2026-12-23');
    expect(getDateInTimezone(instant, 'Asia/Kolkata')).toBe('2026-12-24');
    expect(getDateInTimezone(instant, 'America/New_York')).toBe('2026-12-23');
  });

  it('handles DST spring-forward gap in America/New_York (2026-03-08)', () => {
    // 2026-03-08 02:30 does not exist in America/New_York (clocks jump 02:00 -> 03:00).
    const gap = localDateTimeToUtcIso('2026-03-08', '02:30', 'America/New_York');
    expect(gap.dstAdjusted).toBe(true);
    expect(gap.utcIso).toBe('2026-03-08T07:30:00.000Z'); // 03:30 EDT (-04:00)
    expect(gap.offsetMinutes).toBe(-240);

    // Normal post-transition time is NOT adjusted.
    const normal = localDateTimeToUtcIso('2026-03-08', '09:00', 'America/New_York');
    expect(normal.dstAdjusted).toBe(false);
    expect(normal.utcIso).toBe('2026-03-08T13:00:00.000Z');
    expect(normal.offsetMinutes).toBe(-240);
  });

  it('handles DST fall-back ambiguity in America/New_York (2026-11-01)', () => {
    // 2026-11-01 01:30 occurs twice (EDT -04:00 and EST -05:00).
    // Must resolve deterministically to the first (earlier) occurrence: EDT (-04:00).
    const fallback = localDateTimeToUtcIso('2026-11-01', '01:30', 'America/New_York');
    expect(fallback.dstAdjusted).toBe(false);
    expect(fallback.utcIso).toBe('2026-11-01T05:30:00.000Z');
    expect(fallback.offsetMinutes).toBe(-240);
  });

  it('handles calendar arithmetic across month, year, and leap-day boundaries', () => {
    expect(addDaysIso('2024-02-28', 1)).toBe('2024-02-29');
    expect(addDaysIso('2024-02-29', 1)).toBe('2024-03-01');
    expect(addDaysIso('2026-02-28', 1)).toBe('2026-03-01');
    expect(addDaysIso('2026-12-31', 1)).toBe('2027-01-01');
    expect(differenceInDaysIso('2026-12-23', '2026-12-30')).toBe(7);
    expect(getMondayOfWeek('2026-12-27')).toBe('2026-12-21'); // Sunday -> Monday
    expect(getWeekDates('2026-12-23')).toHaveLength(7);
    expect(getWeekdayIso('2026-12-21')).toBe(1); // Monday
  });

  it('builds a Monday-first monthly calendar grid', () => {
    const grid = getMonthCalendarGrid(2026, 12);
    expect(grid.length % 7).toBe(0);
    expect(getWeekdayIso(grid[0]!.date)).toBe(1); // Monday
    expect(getWeekdayIso(grid[grid.length - 1]!.date)).toBe(0); // Sunday
    expect(grid.filter((c) => c.inCurrentMonth)).toHaveLength(31);
  });

  it('evaluates never, daily, weekdays, weekends, weekly, and custom recurrence accurately', () => {
    // never
    expect(
      getOccurrenceDates(
        { startDate: '2026-12-23', repeatType: 'never', repeatInterval: 1, daysOfWeek: [] },
        '2026-12-20',
        '2026-12-30',
      ),
    ).toEqual(['2026-12-23']);

    // daily every 2 days with endDate boundary
    expect(
      getOccurrenceDates(
        { startDate: '2026-12-21', endDate: '2026-12-26', repeatType: 'daily', repeatInterval: 2, daysOfWeek: [] },
        '2026-12-21',
        '2026-12-31',
      ),
    ).toEqual(['2026-12-21', '2026-12-23', '2026-12-25']);

    // weekdays (Mon–Fri)
    expect(
      getOccurrenceDates(
        { startDate: '2026-12-21', repeatType: 'weekdays', repeatInterval: 1, daysOfWeek: [] },
        '2026-12-21',
        '2026-12-27',
      ),
    ).toEqual(['2026-12-21', '2026-12-22', '2026-12-23', '2026-12-24', '2026-12-25']);

    // weekends (Sat–Sun)
    expect(
      getOccurrenceDates(
        { startDate: '2026-12-21', repeatType: 'weekends', repeatInterval: 1, daysOfWeek: [] },
        '2026-12-21',
        '2026-12-27',
      ),
    ).toEqual(['2026-12-26', '2026-12-27']);

    // weekly every 2 weeks on Mon/Wed/Fri
    expect(
      getOccurrenceDates(
        { startDate: '2026-12-21', repeatType: 'weekly', repeatInterval: 2, daysOfWeek: [1, 3, 5] },
        '2026-12-21',
        '2027-01-10',
      ),
    ).toEqual(['2026-12-21', '2026-12-23', '2026-12-25', '2027-01-04', '2027-01-06', '2027-01-08']);

    // custom every 3 days without selected weekdays
    expect(
      routineOccursOnDate(
        { startDate: '2026-12-01', repeatType: 'custom', repeatInterval: 3, daysOfWeek: [] },
        '2026-12-07',
      ),
    ).toBe(true);
    expect(computeOccurrenceKey('r-1', '2026-12-07')).toBe('r-1:2026-12-07');
  });

  it('computes real planner progress statistics from task records', () => {
    const progress = computePlannerProgress(
      [
        { subject: 'mathematics', scheduledDate: '2026-12-22', status: 'pending', estimatedDurationMinutes: 60 },
        { subject: 'mathematics', scheduledDate: '2026-12-23', status: 'completed', routineId: 'r1', estimatedDurationMinutes: 45 },
        { subject: 'english', scheduledDate: '2026-12-23', status: 'pending', routineId: 'r2', estimatedDurationMinutes: 30 },
        { subject: 'gk', scheduledDate: '2026-12-25', status: 'completed', estimatedDurationMinutes: 50 },
      ],
      '2026-12-23',
    );
    expect(progress.daily).toEqual({ total: 2, completed: 1, pending: 1, overdue: 0, completionPct: 50 });
    expect(progress.totals.overdue).toBe(1);
    expect(progress.totals.completed).toBe(2);
    expect(progress.totals.plannedMinutes).toBe(185);
    expect(progress.totals.completedMinutes).toBe(95);
    expect(progress.routineConsistency).toEqual({ totalRoutineTasks: 2, completedRoutineTasks: 1, consistencyPct: 50 });
    expect(progress.bySubject[0]?.subject).toBe('mathematics');
  });

  it('enforces Zod validation for dates, times, timezones, and editing scopes', () => {
    expect(
      createStudyTaskSchema.safeParse({
        title: 'Bad date task',
        subject: 'gk',
        scheduledDate: '2026-02-31',
      }).success,
    ).toBe(false);

    expect(
      createStudyTaskSchema.safeParse({
        title: 'Bad time task',
        subject: 'gk',
        scheduledDate: '2026-12-23',
        startTime: '14:00',
        endTime: '13:00',
      }).success,
    ).toBe(false);

    expect(
      createPlannerRoutineSchema.safeParse({
        title: 'Invalid TZ',
        mode: 'weekly',
        subject: 'mathematics',
        timezone: 'Invalid/Zone',
        repeatType: 'weekly',
        daysOfWeek: [1, 3],
        startDate: '2026-12-23',
      }).success,
    ).toBe(false);

    expect(
      rescheduleStudyTaskSchema.safeParse({ scheduledDate: '2026-12-24', confirmed: false }).success,
    ).toBe(false);

    expect(
      applyPlannerRoutineSchema.safeParse({ fromDate: '2026-12-25', toDate: '2026-12-20' }).success,
    ).toBe(false);

    expect(
      updateRoutineOccurrenceSchema.safeParse({ title: 'Missing scope' }).success,
    ).toBe(false);

    expect(
      updateRoutineOccurrenceSchema.safeParse({ scope: 'this_occurrence', title: 'Valid override' }).success,
    ).toBe(true);
  });
});
