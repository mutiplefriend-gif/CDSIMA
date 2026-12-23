import { describe, expect, it } from 'vitest';
import {
  STANDARD_CDS_MARKING_SCHEMES,
  evaluateTestAttempt,
  type ScoringQuestionInput,
} from './cdsScoring.js';

describe('CDS Scoring Engine', () => {
  it('scores an IMA Mathematics attempt accurately with 1/3 negative marking', () => {
    const items: ScoringQuestionInput[] = [];
    for (let i = 0; i < 60; i++) {
      items.push({
        questionId: `c-${i}`,
        marks: 1,
        negativeMarkingFactor: 1 / 3,
        correctOption: 'A',
        selectedOption: 'A',
        timeSpentSeconds: 60,
      });
    }
    for (let i = 0; i < 15; i++) {
      items.push({
        questionId: `w-${i}`,
        marks: 1,
        negativeMarkingFactor: 1 / 3,
        correctOption: 'A',
        selectedOption: 'B',
        timeSpentSeconds: 45,
      });
    }
    for (let i = 0; i < 25; i++) {
      items.push({
        questionId: `u-${i}`,
        marks: 1,
        negativeMarkingFactor: 1 / 3,
        correctOption: 'C',
        selectedOption: null,
        timeSpentSeconds: 0,
      });
    }

    const result = evaluateTestAttempt(items);
    expect(result.totalQuestions).toBe(100);
    expect(result.attemptedCount).toBe(75);
    expect(result.correctCount).toBe(60);
    expect(result.incorrectCount).toBe(15);
    expect(result.unattemptedCount).toBe(25);
    expect(result.rawScore).toBe(55);
    expect(result.maxScore).toBe(100);
    expect(result.accuracyPct).toBe(80);
  });

  it('scores a 120-question English/GK paper (100 max marks) accurately', () => {
    const perQuestionMarks =
      STANDARD_CDS_MARKING_SCHEMES.ENGLISH.maxMarks /
      STANDARD_CDS_MARKING_SCHEMES.ENGLISH.totalQuestions;

    const items: ScoringQuestionInput[] = [];
    for (let i = 0; i < 90; i++) {
      items.push({
        questionId: `c-${i}`,
        marks: perQuestionMarks,
        negativeMarkingFactor: 1 / 3,
        correctOption: 'D',
        selectedOption: 'D',
        timeSpentSeconds: 50,
      });
    }
    for (let i = 0; i < 30; i++) {
      items.push({
        questionId: `w-${i}`,
        marks: perQuestionMarks,
        negativeMarkingFactor: 1 / 3,
        correctOption: 'D',
        selectedOption: 'A',
        timeSpentSeconds: 40,
      });
    }

    const result = evaluateTestAttempt(items);
    expect(result.maxScore).toBe(100);
    expect(result.rawScore).toBe(66.67);
    expect(result.accuracyPct).toBe(75);
  });

  it('handles empty input without NaN', () => {
    const result = evaluateTestAttempt([]);
    expect(result.totalQuestions).toBe(0);
    expect(result.rawScore).toBe(0);
    expect(result.maxScore).toBe(0);
    expect(result.accuracyPct).toBe(0);
    expect(result.avgSecondsPerQuestion).toBe(0);
    expect(result.perQuestion).toEqual([]);
  });

  it('handles all unattempted questions with zero score', () => {
    const result = evaluateTestAttempt([
      {
        questionId: 'q1',
        marks: 1,
        negativeMarkingFactor: 1 / 3,
        correctOption: 'B',
        selectedOption: null,
        timeSpentSeconds: 10,
      },
    ]);
    expect(result.rawScore).toBe(0);
    expect(result.unattemptedCount).toBe(1);
    expect(result.accuracyPct).toBe(0);
  });

  it('allows negative net score when incorrect penalties outweigh correct marks', () => {
    const result = evaluateTestAttempt([
      {
        questionId: 'q1',
        marks: 1,
        negativeMarkingFactor: 1 / 3,
        correctOption: 'A',
        selectedOption: 'B',
        timeSpentSeconds: 20,
      },
    ]);
    expect(result.rawScore).toBe(-0.33);
  });

  it('rejects invalid negative marks, out-of-range penalty factor, or negative time', () => {
    expect(() =>
      evaluateTestAttempt([
        {
          questionId: 'bad-marks',
          marks: 0,
          negativeMarkingFactor: 1 / 3,
          correctOption: 'A',
          selectedOption: 'A',
          timeSpentSeconds: 10,
        },
      ]),
    ).toThrow(/Invalid marks/);

    expect(() =>
      evaluateTestAttempt([
        {
          questionId: 'bad-factor',
          marks: 1,
          negativeMarkingFactor: 1.5,
          correctOption: 'A',
          selectedOption: 'A',
          timeSpentSeconds: 10,
        },
      ]),
    ).toThrow(/Invalid negativeMarkingFactor/);

    expect(() =>
      evaluateTestAttempt([
        {
          questionId: 'bad-time',
          marks: 1,
          negativeMarkingFactor: 1 / 3,
          correctOption: 'A',
          selectedOption: 'A',
          timeSpentSeconds: -5,
        },
      ]),
    ).toThrow(/Invalid timeSpentSeconds/);
  });
});
