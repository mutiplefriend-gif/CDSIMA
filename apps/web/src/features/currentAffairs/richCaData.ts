import type { RichCurrentAffairsEntry } from '@cdsima/shared';

export const CA_ACADEMY_LAST_VERIFIED = '2026-12-22';
export const CA_ACTUAL_COVERAGE_PERIOD = '2025-12 to 2026-05 (3 official UPSC seed records only)';

/**
 * Full 18-field verified institutional records reusing the exact 3 verified
 * Phase 9 sources (SRC-011, SRC-012, SRC-013). Zero fabricated news,
 * rankings, appointments, or exercise dates are seeded.
 */
export const RICH_VERIFIED_CA_SEED: readonly RichCurrentAffairsEntry[] = [
  {
    id: 'ca-seed-upsc-cds2-2026',
    title: 'UPSC CDS (II) 2026 Examination Notification (11/2026-CDS-II)',
    eventDate: '2026-05-20',
    publicationDate: '2026-05-20',
    accessDate: '2026-12-22',
    monthKey: '2026-05',
    category: 'National Affairs',
    locationOrInstitution: 'New Delhi / Union Public Service Commission (UPSC)',
    detailedExplanation:
      'UPSC issued Examination Notice No. 11/2026-CDS-II on 20 May 2026 scheduling the written examination for 13 September 2026. The notification preserves the standard academy-wise written structure: IMA/INA/AFA candidates sit English, General Knowledge, and Elementary Mathematics (300 marks total), while OTA candidates sit English and General Knowledge (200 marks total).',
    background:
      'CDS is conducted twice annually (CDS I and CDS II) under the constitutional mandate of Article 315/320 to select officer trainees for India’s four pre-commissioning academies.',
    whyItMatters:
      'Determines exact controlling eligibility age ranges, application deadlines, exam centres, and official negative-marking rules for the CDS (II) 2026 cycle.',
    cdsRelevance: 'high',
    cdsImportanceReason: 'Directly governs candidate eligibility, exam structure, and interview/SSB pathway.',
    difficulty: 'beginner',
    keyFacts: [
      'Notice ID: 11/2026-CDS-II; published 2026-05-20; written exam 2026-09-13.',
      'IMA/INA/AFA written: 300 marks (100 English + 100 GK + 100 Maths).',
      'OTA written: 200 marks (100 English + 100 GK); SSB carries 300 (IMA/INA/AFA) or 200 (OTA).',
      'Negative marking: 1/3rd of marks assigned to a question; zero penalty for unanswered.',
    ],
    relatedGkSlugs: ['emergency-amendments-bodies-schedules', 'indian-armed-forces-ranks-commands'],
    relatedDefenceSlugs: ['armed-forces-constitutional-overview', 'defence-training-institutions'],
    organizationsOrPersonalities: ['Union Public Service Commission (UPSC)', 'IMA / INA / AFA / OTA'],
    sourceName: 'UPSC CDS (II) 2026 Official Notice (SRC-012)',
    sourceInstitution: 'Union Public Service Commission',
    sourceUrl: 'https://upsc.gov.in/',
    verificationStatus: 'verified',
    origin: 'official_verified_seed',
    mcqs: [
      {
        id: 'ca-q-cds2-01',
        entryId: 'ca-seed-upsc-cds2-2026',
        category: 'National Affairs',
        monthKey: '2026-05',
        difficulty: 'beginner',
        origin: 'original_practice',
        stem: 'Under the CDS (II) 2026 written examination pattern, IMA/INA/AFA candidates compete out of how many written marks compared to OTA candidates?',
        options: {
          A: 'IMA/INA/AFA: 300 marks; OTA: 200 marks',
          B: 'IMA/INA/AFA: 200 marks; OTA: 300 marks',
          C: 'Both 300 marks',
          D: 'Both 200 marks',
        },
        correctOption: 'A',
        explanation: 'OTA candidates do not appear for Elementary Mathematics (100 marks), keeping OTA written at 200 marks vs 300 marks for IMA/INA/AFA.',
        sourceReference: 'SRC-012 (upsc.gov.in)',
      },
      {
        id: 'ca-q-cds2-02',
        entryId: 'ca-seed-upsc-cds2-2026',
        category: 'National Affairs',
        monthKey: '2026-05',
        difficulty: 'intermediate',
        origin: 'original_practice',
        stem: 'Which Constitutional Article establishes the Union Public Service Commission (UPSC)?',
        options: { A: 'Article 148', B: 'Article 280', C: 'Article 315', D: 'Article 324' },
        correctOption: 'C',
        explanation: 'Article 315 provides for Public Service Commissions for the Union and the States.',
        sourceReference: 'Constitution of India / SRC-012',
      },
    ],
  },
  {
    id: 'ca-seed-upsc-cds1-2026',
    title: 'UPSC CDS (I) 2026 Examination Notice Published',
    eventDate: '2025-12-10',
    publicationDate: '2025-12-10',
    accessDate: '2026-12-22',
    monthKey: '2025-12',
    category: 'National Affairs',
    locationOrInstitution: 'New Delhi / Union Public Service Commission (UPSC)',
    detailedExplanation:
      'UPSC published the CDS (I) 2026 notification on 10 December 2025 detailing academy-specific education rules, nationality requirements, marital-status clauses, and application fee exemptions (standard ₹200; Female, SC, and ST candidates exempt).',
    background:
      'Eligibility thresholds vary strictly by academy — e.g., graduation in any discipline for IMA/OTA, engineering degree for INA, and Physics + Mathematics at 10+2 alongside graduation/engineering for AFA.',
    whyItMatters:
      'Prevents disqualification errors caused by relying on outdated blog posts or assuming IMA eligibility implies INA/AFA eligibility.',
    cdsRelevance: 'high',
    cdsImportanceReason: 'Direct controlling authority for CDS (I) 2026 applicants; verify exact DOB edges inside raw PDF.',
    difficulty: 'beginner',
    keyFacts: [
      'Published 2025-12-10 on upsc.gov.in (SRC-011).',
      'Application fee: ₹200 standard; Female, SC, and ST candidates exempt.',
      'Exact inclusive DOB edges must be cross-checked directly against the controlling PDF.',
    ],
    relatedGkSlugs: ['indian-armed-forces-ranks-commands'],
    relatedDefenceSlugs: ['defence-training-institutions', 'ranks-insignia-officer-or'],
    organizationsOrPersonalities: ['UPSC', 'Ministry of Defence'],
    sourceName: 'UPSC CDS (I) 2026 Notice (SRC-011)',
    sourceInstitution: 'Union Public Service Commission',
    sourceUrl: 'https://upsc.gov.in/',
    verificationStatus: 'verified',
    origin: 'official_verified_seed',
    mcqs: [
      {
        id: 'ca-q-cds1-01',
        entryId: 'ca-seed-upsc-cds1-2026',
        category: 'National Affairs',
        monthKey: '2025-12',
        difficulty: 'beginner',
        origin: 'original_practice',
        stem: 'Which candidate groups are exempt from the standard ₹200 UPSC CDS application fee?',
        options: {
          A: 'Only engineering graduates',
          B: 'Female, SC, and ST candidates',
          C: 'All first-time applicants',
          D: 'No exemptions exist',
        },
        correctOption: 'B',
        explanation: 'Official UPSC CDS notifications exempt Female, SC, and ST candidates from the examination fee.',
        sourceReference: 'SRC-011 (upsc.gov.in)',
      },
    ],
  },
  {
    id: 'ca-seed-upsc-urn-caf',
    title: 'UPSC Online Portal: URN & Common Application Form (CAF) Workflow',
    eventDate: '2026-01-15',
    publicationDate: '2026-01-15',
    accessDate: '2026-12-22',
    monthKey: '2026-01',
    category: 'Government Schemes',
    locationOrInstitution: 'New Delhi / UPSC Online Portal (NIC)',
    detailedExplanation:
      'UPSC’s updated online application portal guides candidates through a four-stage submission architecture: Account Creation → Universal Registration Number (URN) → Common Application Form (CAF) → Examination-Specific CDS Module.',
    background:
      'Designed to streamline recurring UPSC filings by keeping verified core identity records linked to a single applicant registration.',
    whyItMatters:
      'Applicants who skip CAF updates or misread academy preferences face permanent lock-in because post-submission edits are strictly limited.',
    cdsRelevance: 'high',
    cdsImportanceReason: 'Essential operational literacy for every CDS candidate filing online.',
    difficulty: 'beginner',
    keyFacts: [
      '4-stage portal flow: Account → URN → CAF → CDS Module.',
      'Hosted officially at https://upsconline.nic.in/.',
      'Retain final submission receipt and verify academy preference order carefully.',
    ],
    relatedGkSlugs: ['constitution-history-preamble'],
    relatedDefenceSlugs: ['defence-training-institutions'],
    organizationsOrPersonalities: ['UPSC', 'National Informatics Centre (NIC)'],
    sourceName: 'UPSC Online Application Portal (SRC-013)',
    sourceInstitution: 'UPSC / NIC',
    sourceUrl: 'https://upsconline.nic.in/',
    verificationStatus: 'verified',
    origin: 'official_verified_seed',
    mcqs: [
      {
        id: 'ca-q-urn-01',
        entryId: 'ca-seed-upsc-urn-caf',
        category: 'Government Schemes',
        monthKey: '2026-01',
        difficulty: 'intermediate',
        origin: 'original_practice',
        stem: 'In UPSC’s updated online portal workflow, what does the acronym "URN" stand for?',
        options: {
          A: 'Union Recruitment Number',
          B: 'Universal Registration Number',
          C: 'Unified Result Notice',
          D: 'Unique Roll Notification',
        },
        correctOption: 'B',
        explanation: 'Applicants generate a Universal Registration Number (URN) before completing the Common Application Form (CAF).',
        sourceReference: 'SRC-013 (upsconline.nic.in)',
      },
    ],
  },
] as const;

export const CA_NAV_SECTIONS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'daily', label: 'Daily' },
  { id: 'weekly', label: 'Weekly' },
  { id: 'monthly', label: 'Monthly' },
  { id: 'national', label: 'National' },
  { id: 'international', label: 'International' },
  { id: 'defence', label: 'Defence' },
  { id: 'science-tech', label: 'Science & Tech' },
  { id: 'economy', label: 'Economy' },
  { id: 'environment', label: 'Environment' },
  { id: 'reports', label: 'Reports & Indices' },
  { id: 'awards-appointments', label: 'Awards & Appts' },
  { id: 'sports', label: 'Sports' },
  { id: 'important-days', label: 'Important Days' },
  { id: 'magazine', label: 'Monthly Revision' },
  { id: 'quiz', label: 'CA Quiz' },
  { id: 'archive', label: 'Archive' },
] as const;

export type CaNavSectionId = (typeof CA_NAV_SECTIONS)[number]['id'];
