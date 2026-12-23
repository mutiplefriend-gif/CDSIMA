import { describe, expect, it } from 'vitest';
import {
  STANDARD_CDS_MARKING_SCHEMES,
  evaluateTestAttempt,
} from '../scoring/cdsScoring.js';
import {
  CURRENT_AFFAIRS_CATEGORIES,
  GK_BRANCHES,
  GK_CHAPTER_INVENTORY,
  getGkInventoryStats,
  selectDailyGkQuestionIndices,
} from './gkSyllabus.js';

describe('CDS General Knowledge Syllabus Inventory & Marking Scheme', () => {
  it('defines all 11 branches, 36 unique chapter IDs/slugs, valid prerequisites, and 17 CA categories', () => {
    expect(GK_BRANCHES).toHaveLength(11);
    expect(GK_CHAPTER_INVENTORY).toHaveLength(36);
    expect(CURRENT_AFFAIRS_CATEGORIES).toHaveLength(17);

    const codes = new Set(GK_CHAPTER_INVENTORY.map((c) => c.syllabusCode));
    const slugs = new Set(GK_CHAPTER_INVENTORY.map((c) => c.slug));
    expect(codes.size).toBe(36);
    expect(slugs.size).toBe(36);

    for (const ch of GK_CHAPTER_INVENTORY) {
      for (const prereq of ch.prerequisites) {
        expect(codes.has(prereq)).toBe(true);
      }
      expect(ch.subtopics.length).toBeGreaterThanOrEqual(3);
    }

    const stats = getGkInventoryStats();
    expect(stats.authoredChapters).toBe(36);
    expect(stats.plannedChapters).toBe(0);
    expect(stats.officialCount).toBe(33);
    expect(stats.supplementaryCount).toBe(3);
    expect(stats.byBranch.every((b) => b.authoredChapters === b.totalChapters)).toBe(true);
  });

  it('scores GK accurately with unrounded accumulation under official 120-Q / 100-mark scheme', () => {
    const perQ =
      STANDARD_CDS_MARKING_SCHEMES.GK.maxMarks /
      STANDARD_CDS_MARKING_SCHEMES.GK.totalQuestions;

    const result = evaluateTestAttempt([
      { questionId: 'g1', marks: perQ, negativeMarkingFactor: 1 / 3, correctOption: 'A', selectedOption: 'A', timeSpentSeconds: 20 },
      { questionId: 'g2', marks: perQ, negativeMarkingFactor: 1 / 3, correctOption: 'B', selectedOption: 'B', timeSpentSeconds: 20 },
      { questionId: 'g3', marks: perQ, negativeMarkingFactor: 1 / 3, correctOption: 'C', selectedOption: 'C', timeSpentSeconds: 20 },
      { questionId: 'g4', marks: perQ, negativeMarkingFactor: 1 / 3, correctOption: 'D', selectedOption: 'A', timeSpentSeconds: 30 },
      { questionId: 'g5', marks: perQ, negativeMarkingFactor: 1 / 3, correctOption: 'A', selectedOption: null, timeSpentSeconds: 5 },
    ]);

    expect(result.rawScore).toBe(2.22);
    expect(result.maxScore).toBe(4.17);
    expect(result.unattemptedCount).toBe(1);
    expect(result.accuracyPct).toBe(75);
  });

  it('produces unique deterministic daily question indices', () => {
    const a = selectDailyGkQuestionIndices(360, 10, '2026-12-22');
    const b = selectDailyGkQuestionIndices(360, 10, '2026-12-22');
    const c = selectDailyGkQuestionIndices(360, 10, '2026-12-23');
    expect(a).toEqual(b);
    expect(new Set(a).size).toBe(10);
    expect(a).not.toEqual(c);
    expect(selectDailyGkQuestionIndices(0, 10, '2026-12-22')).toEqual([]);
  });
});
