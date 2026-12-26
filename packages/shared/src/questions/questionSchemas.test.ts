import { describe, expect, it } from 'vitest';
import {
  adminCreateQuestionSchema,
  evaluateQuestionAnswer,
  questionFilterSchema,
  submitQuestionAttemptSchema,
} from './questionSchemas.js';

describe('questionSchemas', () => {
  it('applies safe defaults and accepts valid PYQ filters', () => {
    const defaults = questionFilterSchema.parse({});
    expect(defaults.page).toBe(1);
    expect(defaults.limit).toBe(10);
    expect(defaults.sort).toBe('year_desc');

    const filtered = questionFilterSchema.parse({
      subject: 'mathematics',
      sourceType: 'official_pyq',
      examYear: '2024',
      examSession: 'I',
      academyScope: 'IMA',
      difficulty: 'cds_level',
      q: 'trigonometry',
      page: '2',
      limit: '25',
      sort: 'year_asc',
    });
    expect(filtered.examYear).toBe(2024);
    expect(filtered.page).toBe(2);
    expect(filtered.limit).toBe(25);
  });

  it('rejects out-of-range pagination, unknown sort keys, and extra fields', () => {
    expect(questionFilterSchema.safeParse({ limit: 51 }).success).toBe(false);
    expect(questionFilterSchema.safeParse({ page: 0 }).success).toBe(false);
    expect(questionFilterSchema.safeParse({ sort: 'DROP TABLE questions' }).success).toBe(false);
    expect(questionFilterSchema.safeParse({ examYear: 1980 }).success).toBe(false);
    expect(questionFilterSchema.safeParse({ unexpected: 'x' }).success).toBe(false);
  });

  it('validates attempt submission payloads strictly', () => {
    expect(submitQuestionAttemptSchema.parse({ selectedOption: 'B', timeSpentSeconds: 45 })).toEqual({
      selectedOption: 'B',
      timeSpentSeconds: 45,
    });
    expect(submitQuestionAttemptSchema.parse({ selectedOption: null }).selectedOption).toBeNull();
    expect(submitQuestionAttemptSchema.safeParse({ selectedOption: 'E' }).success).toBe(false);
    expect(submitQuestionAttemptSchema.safeParse({ selectedOption: 'A', timeSpentSeconds: -5 }).success).toBe(false);
  });

  it('evaluates correct, incorrect, and unattempted answers with negative marking', () => {
    expect(
      evaluateQuestionAnswer({
        selectedOption: 'C',
        correctOption: 'C',
        marks: 1,
        negativeMarks: 0.3333,
      }),
    ).toEqual({ isCorrect: true, marksAwarded: 1 });

    expect(
      evaluateQuestionAnswer({
        selectedOption: 'A',
        correctOption: 'C',
        marks: 1,
        negativeMarks: 0.3333,
      }),
    ).toEqual({ isCorrect: false, marksAwarded: -0.3333 });

    expect(
      evaluateQuestionAnswer({
        selectedOption: null,
        correctOption: 'C',
        marks: 1,
        negativeMarks: 0.3333,
      }),
    ).toEqual({ isCorrect: null, marksAwarded: 0 });
  });

  it('prevents publishing unverified official UPSC PYQs and validates complete PYQ metadata', () => {
    const baseOptions = [
      { label: 'A', text: 'Option A' },
      { label: 'B', text: 'Option B' },
      { label: 'C', text: 'Option C' },
      { label: 'D', text: 'Option D' },
    ];

    // Unverified official_pyq cannot be published
    expect(
      adminCreateQuestionSchema.safeParse({
        subjectSlug: 'gk',
        topicSlug: 'indian-polity',
        topicName: 'Indian Polity',
        sourceType: 'official_pyq',
        stemMarkdown: 'Sample verified question stem for testing.',
        options: baseOptions,
        correctOption: 'A',
        explanationMarkdown: 'Detailed explanation text.',
        verificationStatus: 'under_review',
        isPublished: true,
      }).success,
    ).toBe(false);

    // Verified official_pyq missing year/session/sourceReference cannot be published
    expect(
      adminCreateQuestionSchema.safeParse({
        subjectSlug: 'gk',
        topicSlug: 'indian-polity',
        topicName: 'Indian Polity',
        sourceType: 'official_pyq',
        stemMarkdown: 'Sample verified question stem for testing.',
        options: baseOptions,
        correctOption: 'A',
        explanationMarkdown: 'Detailed explanation text.',
        verificationStatus: 'verified',
        isPublished: true,
      }).success,
    ).toBe(false);

    // Fully verified official_pyq with year, session, and sourceReference passes
    expect(
      adminCreateQuestionSchema.safeParse({
        subjectSlug: 'gk',
        topicSlug: 'indian-polity',
        topicName: 'Indian Polity',
        sourceType: 'official_pyq',
        examYear: 2024,
        examSession: 'I',
        stemMarkdown: 'Sample verified question stem for testing.',
        options: baseOptions,
        correctOption: 'A',
        explanationMarkdown: 'Detailed explanation text.',
        verificationStatus: 'verified',
        sourceReference: 'https://upsc.gov.in/examinations/previous-question-papers',
        isPublished: true,
      }).success,
    ).toBe(true);
  });
});
