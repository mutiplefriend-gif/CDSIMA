import { describe, expect, it } from 'vitest';
import {
  MATH_BRANCHES,
  MATH_CHAPTER_INVENTORY,
  computeCentralTendency,
  gcd,
  getMathInventoryStats,
  isPrime,
  lcm,
  solveQuadratic,
} from './mathSyllabus.js';

describe('CDS Elementary Mathematics Syllabus & Utilities', () => {
  it('contains all 6 official branches and 42 unique chapter IDs/slugs', () => {
    expect(MATH_BRANCHES).toHaveLength(6);
    expect(MATH_CHAPTER_INVENTORY).toHaveLength(42);

    const codes = new Set(MATH_CHAPTER_INVENTORY.map((c) => c.syllabusCode));
    const slugs = new Set(MATH_CHAPTER_INVENTORY.map((c) => c.slug));
    expect(codes.size).toBe(42);
    expect(slugs.size).toBe(42);

    const stats = getMathInventoryStats();
    expect(stats.authoredChapters).toBe(42);
    expect(stats.plannedChapters).toBe(0);
    expect(stats.byBranch.every((b) => b.authoredChapters === b.totalChapters)).toBe(true);
  });

  it('computes gcd, lcm, and prime checks accurately', () => {
    expect(gcd(48, 18)).toBe(6);
    expect(lcm(12, 18)).toBe(36);
    expect(lcm(0, 5)).toBe(0);
    expect(isPrime(2)).toBe(true);
    expect(isPrime(97)).toBe(true);
    expect(isPrime(1)).toBe(false);
    expect(isPrime(91)).toBe(false); // 7 * 13
  });

  it('solves quadratic equations across distinct, equal, and complex cases', () => {
    expect(solveQuadratic(1, -5, 6)).toEqual({
      discriminant: 1,
      nature: 'distinct_real',
      roots: [2, 3],
    });
    expect(solveQuadratic(1, -6, 9)).toEqual({
      discriminant: 0,
      nature: 'equal_real',
      roots: [3],
    });
    expect(solveQuadratic(1, 2, 5)).toEqual({
      discriminant: -16,
      nature: 'complex',
      roots: [],
    });
    expect(() => solveQuadratic(0, 2, 1)).toThrow(/non-zero/);
  });

  it('computes mean, median, and mode accurately for odd/even arrays', () => {
    expect(computeCentralTendency([2, 4, 4, 4, 5, 5, 7, 9])).toEqual({
      mean: 5,
      median: 4.5,
      modes: [4],
    });
    expect(computeCentralTendency([10, 20, 30])).toEqual({
      mean: 20,
      median: 20,
      modes: [10, 20, 30],
    });
    expect(() => computeCentralTendency([])).toThrow(/empty/);
  });
});
