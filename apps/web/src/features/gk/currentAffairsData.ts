import type { CurrentAffairsEntry } from '@cdsima/shared';

export const CURRENT_AFFAIRS_LAST_VERIFIED = '2026-12-22';

/**
 * Strictly verified official institutional references already confirmed in
 * CONTENT_SOURCE_REGISTER.md (SRC-011, SRC-012, SRC-013).
 * Zero fabricated news, rankings, appointments, or dates are seeded.
 */
export const VERIFIED_SEED_CURRENT_AFFAIRS: readonly CurrentAffairsEntry[] = [
  {
    id: 'ca-seed-upsc-cds2-2026',
    title: 'UPSC CDS (II) 2026 Examination Notification (11/2026-CDS-II)',
    category: 'National Affairs',
    monthKey: '2026-05',
    eventDate: '2026-05-20',
    publicationDate: '2026-05-20',
    sourceName: 'UPSC Official Portal (SRC-012)',
    sourceUrl: 'https://upsc.gov.in/',
    verificationStatus: 'verified',
    summary:
      'Official UPSC notification cycle for Combined Defence Services (II) 2026, confirming the standard written exam schedule (2026-09-13) and 300/200 written vs 300/200 SSB structure.',
    keyFacts: [
      'Notice ID: 11/2026-CDS-II (published 2026-05-20).',
      'IMA/INA/AFA written: 300 marks (English, GK, Maths); OTA written: 200 marks (English, GK).',
      'Negative marking: 1/3rd of marks assigned to each question.',
    ],
    origin: 'official_verified_seed',
    quizQuestion: {
      stem: 'Under UPSC CDS (II) 2026 rules, what is the maximum written examination score for IMA/INA/AFA vs OTA?',
      options: {
        A: 'IMA/INA/AFA: 300 marks; OTA: 200 marks',
        B: 'IMA/INA/AFA: 200 marks; OTA: 300 marks',
        C: 'Both 300 marks',
        D: 'Both 200 marks',
      },
      correctOption: 'A',
      explanation: 'OTA candidates do not take the Elementary Mathematics paper (100 marks), so OTA written is 200 marks while IMA/INA/AFA written is 300 marks.',
    },
  },
  {
    id: 'ca-seed-upsc-cds1-2026',
    title: 'UPSC CDS (I) 2026 Examination Notice Published',
    category: 'National Affairs',
    monthKey: '2025-12',
    eventDate: '2025-12-10',
    publicationDate: '2025-12-10',
    sourceName: 'UPSC Official Portal (SRC-011)',
    sourceUrl: 'https://upsc.gov.in/',
    verificationStatus: 'verified',
    summary:
      'Official UPSC CDS (I) 2026 notice outlining eligibility categories, fee exemptions (Female/SC/ST exempt; standard ₹200), and academy-specific qualification rules.',
    keyFacts: [
      'Standard application fee ₹200; Female, SC, and ST candidates exempt.',
      'Exact DOB cutoffs must always be checked against the controlling PDF notice.',
    ],
    origin: 'official_verified_seed',
    quizQuestion: {
      stem: 'Which candidate groups are exempt from paying the standard UPSC CDS application fee?',
      options: {
        A: 'Only engineering graduates',
        B: 'Female, SC, and ST candidates',
        C: 'All first-time applicants',
        D: 'No exemptions exist',
      },
      correctOption: 'B',
      explanation: 'Official UPSC CDS notifications exempt Female, SC, and ST candidates from the ₹200 examination fee.',
    },
  },
  {
    id: 'ca-seed-upsc-urn-caf',
    title: 'UPSC Online Portal: URN & Common Application Form (CAF) Workflow',
    category: 'Government Schemes',
    monthKey: '2026-01',
    eventDate: '2026-01-15',
    sourceName: 'UPSC Online Application Portal (SRC-013)',
    sourceUrl: 'https://upsconline.nic.in/',
    verificationStatus: 'verified',
    summary:
      'Updated UPSC application portal flow requiring Account Creation, Universal Registration Number (URN), Common Application Form (CAF), and exam-specific CDS submission.',
    keyFacts: [
      'Four-stage portal flow: Account → URN → CAF → Exam Module.',
      'Always retain final confirmation receipt and review corrections restrictions.',
    ],
    origin: 'official_verified_seed',
  },
] as const;
