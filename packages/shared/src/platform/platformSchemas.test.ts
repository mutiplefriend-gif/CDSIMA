import { describe, expect, it } from 'vitest';
import {
  computeAveragePaceMinPerKm,
  createNotificationSchema,
  createResourceSchema,
  createRevisionItemSchema,
  createRunLogSchema,
  createStudyTaskSchema,
  createWorkoutPlanSchema,
  formatPace,
  updateRevisionItemSchema,
  updateStudyTaskSchema,
} from './platformSchemas.js';

describe('platformSchemas', () => {
  it('validates fitness run logs, workout plans, and pace helpers', () => {
    expect(computeAveragePaceMinPerKm(5, 1500)).toBe(5);
    expect(formatPace(5.5)).toBe('5:30 /km');
    expect(formatPace(0)).toBe('—');
    expect(computeAveragePaceMinPerKm(0, 600)).toBe(0);

    expect(
      createRunLogSchema.parse({
        runDate: '2026-12-23',
        distanceKm: 3.2,
        durationSeconds: 1200,
      }).perceivedEffort,
    ).toBe(5);
    expect(createRunLogSchema.safeParse({ runDate: '23-12-2026', distanceKm: 3, durationSeconds: 1200 }).success).toBe(false);
    expect(createRunLogSchema.safeParse({ runDate: '2026-12-23', distanceKm: -1, durationSeconds: 1200 }).success).toBe(false);
    expect(createRunLogSchema.safeParse({ runDate: '2026-12-23', distanceKm: 3, durationSeconds: 1200, extra: true }).success).toBe(false);

    expect(
      createWorkoutPlanSchema.parse({
        title: 'Easy morning core',
        scheduledDate: '2026-12-23',
        targetArea: 'core',
      }).targetArea,
    ).toBe('core');
  });

  it('validates study planner, revision, notification, and resource schemas strictly', () => {
    expect(
      createStudyTaskSchema.parse({
        title: 'Revise Polity',
        subject: 'gk',
        scheduledDate: '2026-12-23',
      }).priority,
    ).toBe('medium');
    expect(createStudyTaskSchema.safeParse({ title: 'X', subject: 'gk', scheduledDate: '2026-12-23' }).success).toBe(false);
    expect(updateStudyTaskSchema.parse({ status: 'completed' }).status).toBe('completed');

    expect(
      createRevisionItemSchema.parse({
        topicTitle: 'Trigonometric identities',
        subject: 'mathematics',
        nextReviewDate: '2026-12-24',
      }).intervalDays,
    ).toBe(1);
    expect(updateRevisionItemSchema.parse({ markReviewed: true }).markReviewed).toBe(true);

    expect(
      createNotificationSchema.parse({
        title: 'Evening Run',
        message: 'Easy 20 min jog',
      }).notificationType,
    ).toBe('reminder');

    expect(
      createResourceSchema.safeParse({
        title: 'Insecure Link',
        description: 'Must reject http URLs',
        category: 'GK',
        resourceType: 'Portal',
        source: 'Test',
        url: 'http://example.com',
        classification: 'educational',
      }).success,
    ).toBe(false);
  });
});
