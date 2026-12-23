import { describe, expect, it } from 'vitest';
import {
  STANDARD_CDS_MARKING_SCHEMES,
  evaluateTestAttempt,
} from '../scoring/cdsScoring.js';
import {
  ENGLISH_BRANCHES,
  ENGLISH_CHAPTER_INVENTORY,
  getEnglishInventoryStats,
} from './englishSyllabus.js';

describe('CDS English Syllabus Inventory & Marking Scheme', () => {
  it('defines all 4 branches and 30 unique chapter IDs/slugs with valid prerequisites', () => {
    expect(ENGLISH_BRANCHES).toHaveLength(4);
    expect(ENGLISH_CHAPTER_INVENTORY).toHaveLength(30);

    const codes = new Set(ENGLISH_CHAPTER_INVENTORY.map((c) => c.syllabusCode));
    const slugs = new Set(ENGLISH_CHAPTER_INVENTORY.map((c) => c.slug));
    expect(codes.size).toBe(30);
    expect(slugs.size).toBe(30);

    for (const ch of ENGLISH_CHAPTER_INVENTORY) {
      for (const prereq of ch.prerequisites) {
        expect(codes.has(prereq)).toBe(true);
      }
      expect(ch.subtopics.length).toBeGreaterThanOrEqual(2);
    }

    const stats = getEnglishInventoryStats();
    expect(stats.authoredChapters).toBe(30);
    expect(stats.plannedChapters).toBe(0);
    expect(stats.officialCount + stats.supplementaryCount).toBe(30);
    expect(stats.byBranch.every((b) => b.authoredChapters === b.totalChapters)).toBe(true);
  });

  it('scores CDS English questions cleanly using 100/120 marks and 1/3 negative marking', () => {
    const perQ =
      STANDARD_CDS_MARKING_SCHEMES.ENGLISH.maxMarks /
      STANDARD_CDS_MARKING_SCHEMES.ENGLISH.totalQuestions;

    const result = evaluateTestAttempt([
      { questionId: 'e1', marks: perQ, negativeMarkingFactor: 1 / 3, correctOption: 'A', selectedOption: 'A', timeSpentSeconds: 30 },
      { questionId: 'e2', marks: perQ, negativeMarkingFactor: 1 / 3, correctOption: 'B', selectedOption: 'B', timeSpentSeconds: 30 },
      { questionId: 'e3', marks: perQ, negativeMarkingFactor: 1 / 3, correctOption: 'C', selectedOption: 'C', timeSpentSeconds: 30 },
      { questionId: 'e4', marks: perQ, negativeMarkingFactor: 1 / 3, correctOption: 'D', selectedOption: 'A', timeSpentSeconds: 40 },
      { questionId: 'e5', marks: perQ, negativeMarkingFactor: 1 / 3, correctOption: 'A', selectedOption: null, timeSpentSeconds: 10 },
    ]);

    // 3 * 0.8333 - 1 * (0.8333/3) = 2.5 - 0.2778 = 2.22
    expect(result.rawScore).toBe(2.22);
    expect(result.maxScore).toBe(4.17);
    expect(result.unattemptedCount).toBe(1);
    expect(result.accuracyPct).toBe(75);
  });
});
