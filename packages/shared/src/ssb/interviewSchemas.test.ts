import { describe, expect, it } from 'vitest';
import {
  computeConferenceCompletionPct,
  computeInterviewRemainingSeconds,
  computePiqCompletionPct,
  CONFERENCE_CHECKLIST_ITEMS,
  countInterviewWords,
  finalizePiqSchema,
  interviewAttemptStatusSchema,
  interviewCategorySchema,
  isInterviewAttemptExpired,
  PIQ_SECTION_DEFINITIONS,
  saveInterviewResponseSchema,
  savePiqDraftSchema,
  startInterviewAttemptSchema,
  submitInterviewAttemptSchema,
  updateConferenceProgressSchema,
  updateInterviewSelfEvalSchema,
} from './interviewSchemas.js';

const VALID_UUID = '00000000-0000-4000-9100-000000000001';

describe('interviewSchemas', () => {
  it('defines all 19 PIQ sections and computes completion % accurately', () => {
    expect(PIQ_SECTION_DEFINITIONS).toHaveLength(19);
    expect(computePiqCompletionPct({})).toBe(0);
    const full: Record<string, string> = {};
    for (const d of PIQ_SECTION_DEFINITIONS) full[d.key] = 'Honest entry';
    expect(computePiqCompletionPct(full)).toBe(100);

    expect(savePiqDraftSchema.parse({ sections: { personal_details: 'Dehradun' } }).sections.personal_details).toBe('Dehradun');
    expect(savePiqDraftSchema.safeParse({ sections: { hacked_section: 'nope' } }).success).toBe(false);
    expect(savePiqDraftSchema.safeParse({ sections: {}, userId: VALID_UUID }).success).toBe(false);
    expect(finalizePiqSchema.parse({ sections: full }).revisionNote).toBe('Finalized PIQ snapshot');
  });

  it('validates interview categories, attempts, responses, and strictness', () => {
    expect(interviewCategorySchema.parse('defence_awareness')).toBe('defence_awareness');
    expect(interviewCategorySchema.safeParse('secret').success).toBe(false);
    expect(interviewAttemptStatusSchema.parse('in_progress')).toBe('in_progress');
    expect(interviewAttemptStatusSchema.safeParse('passed').success).toBe(false);

    expect(startInterviewAttemptSchema.parse({ attemptType: 'rapid_fire', setSlug: 'ciq-education-set' }).questionCount).toBe(6);
    expect(startInterviewAttemptSchema.safeParse({ attemptType: 'mock', userId: VALID_UUID }).success).toBe(false);
    expect(saveInterviewResponseSchema.parse({ questionId: VALID_UUID, responseText: 'Honest answer.' }).isSkipped).toBe(false);
    expect(saveInterviewResponseSchema.safeParse({ questionId: 'bad-id' }).success).toBe(false);
    expect(submitInterviewAttemptSchema.parse({}).confirmSubmission).toBe(true);
    expect(updateInterviewSelfEvalSchema.parse({ selfEval: { honesty: true } }).selfEval.honesty).toBe(true);
  });

  it('validates conference progress and timer helpers', () => {
    expect(CONFERENCE_CHECKLIST_ITEMS.length).toBeGreaterThanOrEqual(5);
    expect(computeConferenceCompletionPct({})).toBe(0);
    const allChecked: Record<string, boolean> = {};
    for (const i of CONFERENCE_CHECKLIST_ITEMS) allChecked[i.key] = true;
    expect(computeConferenceCompletionPct(allChecked)).toBe(100);
    expect(updateConferenceProgressSchema.parse({ checklist: allChecked }).reflectionNotes).toBe('');

    const now = Date.parse('2026-12-23T00:00:00.000Z');
    expect(computeInterviewRemainingSeconds(null, now)).toBeNull();
    expect(computeInterviewRemainingSeconds(new Date(now + 45_000).toISOString(), now)).toBe(45);
    expect(isInterviewAttemptExpired(new Date(now - 1_000).toISOString(), now)).toBe(true);
    expect(isInterviewAttemptExpired(null, now)).toBe(false);
    expect(countInterviewWords('one two  three')).toBe(3);
  });
});
