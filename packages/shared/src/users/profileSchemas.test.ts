import { describe, expect, it } from 'vitest';
import { updateProfileSchema } from './profileSchemas.js';

describe('Profile Validation Schemas', () => {
  it('accepts valid partial profile updates and normalizes strings', () => {
    const parsed = updateProfileSchema.parse({
      fullName: '  Major Arjun  ',
      targetAcademy: 'IMA',
      targetExamDate: '2027-04-11',
      educationLevel: 'B.Tech Final Year',
      dailyStudyGoalMinutes: 240,
    });
    expect(parsed.fullName).toBe('Major Arjun');
    expect(parsed.targetExamDate).toBe('2027-04-11');
    expect(parsed.dailyStudyGoalMinutes).toBe(240);
  });

  it('rejects role, email, userId, or isActive mass-assignment attempts', () => {
    expect(updateProfileSchema.safeParse({ role: 'admin' }).success).toBe(false);
    expect(updateProfileSchema.safeParse({ email: 'other@example.com' }).success).toBe(false);
    expect(updateProfileSchema.safeParse({ userId: 'other-user-id' }).success).toBe(false);
    expect(updateProfileSchema.safeParse({ isActive: false }).success).toBe(false);
  });

  it('rejects invalid calendar dates and out-of-range study goals', () => {
    expect(updateProfileSchema.safeParse({ targetExamDate: '2027-02-30' }).success).toBe(false);
    expect(updateProfileSchema.safeParse({ targetExamDate: '11-04-2027' }).success).toBe(false);
    expect(updateProfileSchema.safeParse({ dailyStudyGoalMinutes: 10 }).success).toBe(false);
    expect(updateProfileSchema.safeParse({ dailyStudyGoalMinutes: 1000 }).success).toBe(false);
    expect(updateProfileSchema.safeParse({ dailyStudyGoalMinutes: 120.5 }).success).toBe(false);
  });

  it('allows clearing nullable optional fields', () => {
    const parsed = updateProfileSchema.parse({
      targetExamDate: null,
      educationLevel: null,
    });
    expect(parsed.targetExamDate).toBeNull();
    expect(parsed.educationLevel).toBeNull();
  });
});
