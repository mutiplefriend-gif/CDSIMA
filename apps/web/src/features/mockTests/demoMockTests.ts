import type { MockTestDetailDTO } from '@cdsima/shared';
import { SAMPLE_DEMO_QUESTIONS, type SampleQuestionItem } from '../questions/sampleQuestions.js';

/**
 * HONEST DEMO MINI-PRACTICE MOCK TEST ONLY.
 * Because Phase 11 only bundles 4 original demo questions, we MUST NOT publish
 * a fake 100/120-question "official CDS mock test". This 4-question mini test
 * demonstrates the complete timed exam engine cleanly and transparently.
 */
export const DEMO_MINI_MOCK_TEST: MockTestDetailDTO = {
  id: 'demo-mini-cds-practice',
  slug: 'demo-mini-cds-practice',
  title: 'CDS Mini Practice Test (4 Original Demo Questions)',
  description:
    'Short multi-section demo test reusing Phase 11 original sample questions to demonstrate the timed examination interface, question palette, mark-for-review, and scoring engine.',
  category: 'sectional',
  academyTarget: 'IMA',
  durationSeconds: 300,
  totalMarks: Number(SAMPLE_DEMO_QUESTIONS.reduce((sum, q) => sum + q.marks, 0).toFixed(2)),
  negativeMarkingFactor: 1 / 3,
  totalQuestions: SAMPLE_DEMO_QUESTIONS.length,
  isOfficialProvenance: false,
  sourceReference: 'CDSIMA Original Demo Sample (NOT an official UPSC CDS exam)',
  sections: [
    {
      id: 'sec-math',
      name: 'Elementary Mathematics',
      subjectSlug: 'mathematics',
      questionCount: SAMPLE_DEMO_QUESTIONS.filter((q) => q.subjectSlug === 'mathematics').length,
      displayOrder: 1,
    },
    {
      id: 'sec-eng',
      name: 'English',
      subjectSlug: 'english',
      questionCount: SAMPLE_DEMO_QUESTIONS.filter((q) => q.subjectSlug === 'english').length,
      displayOrder: 2,
    },
    {
      id: 'sec-gk',
      name: 'General Knowledge',
      subjectSlug: 'gk',
      questionCount: SAMPLE_DEMO_QUESTIONS.filter((q) => q.subjectSlug === 'gk').length,
      displayOrder: 3,
    },
  ],
  instructions: [
    'This is a DEMO mini-practice test using 4 original sample questions — NOT an official UPSC CDS paper.',
    'Each correct answer earns full positive marks; each incorrect answer incurs a 1/3 negative marking penalty.',
    'The countdown timer runs against a fixed deadline and auto-submits when time reaches 00:00.',
    'Use Mark for Review to flag questions and the Question Palette to jump between sections at any time.',
  ],
};

export const DEMO_MOCK_QUESTIONS: readonly SampleQuestionItem[] = SAMPLE_DEMO_QUESTIONS;
