import { describe, expect, it } from 'vitest';
import {
  DEFENCE_CHAPTER_INVENTORY,
  DEFENCE_EXERCISES,
  DEFENCE_GLOSSARY,
  DEFENCE_INSTITUTIONS,
  EXISTING_GK_DEFENCE_LINKS,
  TRI_SERVICE_RANKS,
  buildMonthlyMagazineSummary,
  createCurrentAffairsEntrySchema,
  createDefenceAttemptSchema,
  getDefenceInventoryStats,
  type RichCurrentAffairsEntry,
} from './defenceAndCaSchemas.js';

describe('Phase 10 Shared Defence & Current Affairs Schemas', () => {
  it('validates 10 unique non-duplicate Defence chapters + 2 cross-linked Phase 9 GK chapters', () => {
    expect(DEFENCE_CHAPTER_INVENTORY).toHaveLength(10);
    expect(EXISTING_GK_DEFENCE_LINKS).toHaveLength(2);
    const codes = new Set(DEFENCE_CHAPTER_INVENTORY.map((c) => c.syllabusCode));
    const slugs = new Set(DEFENCE_CHAPTER_INVENTORY.map((c) => c.slug));
    expect(codes.size).toBe(10);
    expect(slugs.size).toBe(10);

    for (const ch of DEFENCE_CHAPTER_INVENTORY) {
      for (const prereq of ch.prerequisites) {
        expect(codes.has(prereq)).toBe(true);
      }
      expect(ch.syllabusCode.startsWith('DEF-')).toBe(true);
    }

    const stats = getDefenceInventoryStats();
    expect(stats.officialCount).toBe(8);
    expect(stats.supplementaryCount).toBe(2);
    expect(stats.linkedPhase9Chapters).toBe(2);
  });

  it('includes populated public rank, institution, exercise, and glossary directories', () => {
    expect(TRI_SERVICE_RANKS.length).toBeGreaterThanOrEqual(12);
    expect(DEFENCE_INSTITUTIONS.length).toBeGreaterThanOrEqual(8);
    expect(DEFENCE_EXERCISES.length).toBeGreaterThanOrEqual(8);
    expect(DEFENCE_GLOSSARY.length).toBeGreaterThanOrEqual(8);
    expect(DEFENCE_EXERCISES.every((ex) => ex.sourceUrl.startsWith('https://'))).toBe(true);
  });

  it('honestly marks incomplete monthly magazines as Incomplete Coverage', () => {
    const sample: RichCurrentAffairsEntry[] = [
      {
        id: 'e1',
        title: 'Test',
        eventDate: '2026-05-01',
        publicationDate: '2026-05-01',
        accessDate: '2026-12-22',
        monthKey: '2026-05',
        category: 'National Affairs',
        locationOrInstitution: 'New Delhi',
        detailedExplanation: 'Test explanation.',
        background: 'Bg',
        whyItMatters: 'Matters',
        cdsRelevance: 'high',
        cdsImportanceReason: 'Direct relevance',
        difficulty: 'beginner',
        keyFacts: ['Fact 1'],
        relatedGkSlugs: [],
        relatedDefenceSlugs: [],
        organizationsOrPersonalities: ['UPSC'],
        sourceName: 'UPSC',
        sourceInstitution: 'UPSC',
        sourceUrl: 'https://upsc.gov.in/',
        verificationStatus: 'verified',
        origin: 'official_verified_seed',
        mcqs: [],
      },
    ];
    const mag = buildMonthlyMagazineSummary('2026-05', sample);
    expect(mag.isComplete).toBe(false);
    expect(mag.completionLabel).toBe('Incomplete Coverage');
    expect(mag.missingCoreSections.length).toBeGreaterThan(5);

    const empty = buildMonthlyMagazineSummary('2026-08', sample);
    expect(empty.isComplete).toBe(false);
    expect(empty.entryCount).toBe(0);
  });

  it('validates Current Affairs entries and prevents publishing unverified entries', () => {
    expect(
      createCurrentAffairsEntrySchema.safeParse({
        title: 'Official MoD Press Release',
        eventDate: '2026-05-10',
        publicationDate: '2026-05-10',
        category: 'Defence News',
        summary: 'Summary of official press release from PIB.',
        examRelevance: 'Relevant for CDS Defence Awareness.',
        keyFacts: ['Official source checked'],
        sourceName: 'PIB',
        sourceUrl: 'https://pib.gov.in/',
        verificationStatus: 'needs_review',
        isPublished: true,
      }).success,
    ).toBe(false);

    expect(
      createCurrentAffairsEntrySchema.safeParse({
        title: 'Official MoD Press Release',
        eventDate: '2026-05-10',
        publicationDate: '2026-05-10',
        category: 'Defence News',
        summary: 'Summary of official press release from PIB.',
        examRelevance: 'Relevant for CDS Defence Awareness.',
        keyFacts: ['Official source checked'],
        sourceName: 'PIB',
        sourceUrl: 'javascript:alert(1)',
        verificationStatus: 'verified',
        isPublished: true,
      }).success,
    ).toBe(false);

    expect(
      createCurrentAffairsEntrySchema.safeParse({
        title: 'Official MoD Press Release',
        eventDate: '2026-05-10',
        publicationDate: '2026-05-10',
        category: 'Defence News',
        summary: 'Summary of official press release from PIB.',
        examRelevance: 'Relevant for CDS Defence Awareness.',
        keyFacts: ['Official source checked'],
        sourceName: 'PIB',
        sourceUrl: 'https://pib.gov.in/',
        verificationStatus: 'verified',
        isPublished: true,
      }).success,
    ).toBe(true);
  });

  it('rejects inconsistent defence attempt counts and rawScore exceeding maxScore', () => {
    expect(
      createDefenceAttemptSchema.safeParse({
        chapterSlug: 'indian-army-deep-dive',
        totalQuestions: 5,
        attemptedCount: 4,
        correctCount: 2,
        incorrectCount: 1, // 2+1 !== 4
        unattemptedCount: 1,
        rawScore: 1,
        maxScore: 4,
        accuracyPct: 50,
      }).success,
    ).toBe(false);

    expect(
      createDefenceAttemptSchema.safeParse({
        chapterSlug: 'indian-army-deep-dive',
        totalQuestions: 5,
        attemptedCount: 3,
        correctCount: 2,
        incorrectCount: 1,
        unattemptedCount: 1, // 3+1 !== 5
        rawScore: 1,
        maxScore: 4,
        accuracyPct: 66.67,
      }).success,
    ).toBe(false);

    expect(
      createDefenceAttemptSchema.safeParse({
        chapterSlug: 'indian-army-deep-dive',
        totalQuestions: 5,
        attemptedCount: 5,
        correctCount: 5,
        incorrectCount: 0,
        unattemptedCount: 0,
        rawScore: 10, // > maxScore
        maxScore: 5,
        accuracyPct: 100,
      }).success,
    ).toBe(false);

    expect(
      createDefenceAttemptSchema.safeParse({
        chapterSlug: 'indian-army-deep-dive',
        totalQuestions: 5,
        attemptedCount: 5,
        correctCount: 4,
        incorrectCount: 1,
        unattemptedCount: 0,
        rawScore: 3.5,
        maxScore: 5,
        accuracyPct: 80,
      }).success,
    ).toBe(true);
  });
});
