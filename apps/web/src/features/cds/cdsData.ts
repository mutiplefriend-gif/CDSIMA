import type { AcademyTarget } from '@cdsima/shared';

export interface AcademyComparisonItem {
  code: AcademyTarget;
  name: string;
  location: string;
  service: string;
  commissionType: 'Permanent Commission (PC)' | 'Short Service Commission (SSC)';
  genderEligibility: string;
  maritalStatusRule: string;
  typicalAgeBracket: string;
  educationRequirement: string;
  writtenPapers: string;
  writtenMarks: number;
  ssbMarks: number;
  combinedTotalMarks: number;
  trainingDurationNote: string;
  careerPathway: string;
}

export const ACADEMY_COMPARISON: readonly AcademyComparisonItem[] = [
  {
    code: 'IMA',
    name: 'Indian Military Academy',
    location: 'Dehradun, Uttarakhand',
    service: 'Indian Army',
    commissionType: 'Permanent Commission (PC)',
    genderEligibility: 'Male candidates only (via CDS)',
    maritalStatusRule: 'Unmarried males only. Male divorcees/widowers are NOT eligible.',
    typicalAgeBracket: '19–24 years (exact DOB window set per UPSC notification)',
    educationRequirement: 'Degree from a recognised University or equivalent.',
    writtenPapers: 'English, General Knowledge, Elementary Mathematics',
    writtenMarks: 300,
    ssbMarks: 300,
    combinedTotalMarks: 600,
    trainingDurationNote: '18 months (3 terms) — verify current course schedule via joining instructions.',
    careerPathway: 'Commissioned as Lieutenant in the Indian Army (Permanent Commission across Arms & Services).',
  },
  {
    code: 'INA',
    name: 'Indian Naval Academy',
    location: 'Ezhimala, Kerala',
    service: 'Indian Navy',
    commissionType: 'Permanent Commission (PC)',
    genderEligibility: 'Male candidates only (via CDS)',
    maritalStatusRule: 'Unmarried males only. Male divorcees/widowers are NOT eligible.',
    typicalAgeBracket: '19–24 years (exact DOB window set per UPSC notification)',
    educationRequirement: 'Degree in Engineering / Technology from a recognised University / Institution.',
    writtenPapers: 'English, General Knowledge, Elementary Mathematics',
    writtenMarks: 300,
    ssbMarks: 300,
    combinedTotalMarks: 600,
    trainingDurationNote: 'Course duration per Naval Academy curriculum (typically ~22 weeks + afloat/sub-specialisation).',
    careerPathway: 'Commissioned as Sub-Lieutenant in the Indian Navy (Executive / Technical branches as allotted).',
  },
  {
    code: 'AFA',
    name: 'Air Force Academy',
    location: 'Dundigal, Hyderabad, Telangana',
    service: 'Indian Air Force',
    commissionType: 'Permanent Commission (PC)',
    genderEligibility: 'Male candidates only (via CDS)',
    maritalStatusRule:
      'Standard entry: unmarried males only (male divorcees/widowers ineligible). Check active notification for narrow 25+ exceptions.',
    typicalAgeBracket: '20–24 years (relaxable up to 26 yrs with valid DGCA CPL)',
    educationRequirement:
      'Degree of a recognised University (with Physics & Mathematics at 10+2) OR Bachelor of Engineering (B.E./B.Tech).',
    writtenPapers: 'English, General Knowledge, Elementary Mathematics',
    writtenMarks: 300,
    ssbMarks: 300,
    combinedTotalMarks: 600,
    trainingDurationNote: 'Flight/branch training at AFA as specified in Air Force joining instructions (additional CPSS/PABT test applies).',
    careerPathway: 'Commissioned as Flying Officer in the Indian Air Force (Flying / specified branch).',
  },
  {
    code: 'OTA',
    name: 'Officers Training Academy',
    location: 'Chennai, Tamil Nadu',
    service: 'Indian Army',
    commissionType: 'Short Service Commission (SSC)',
    genderEligibility: 'Men & Women (Non-Technical SSC via CDS)',
    maritalStatusRule:
      'Men: Unmarried only (male divorcees/widowers ineligible). Women: Unmarried, issueless unremarried widows, or issueless unremarried divorcees (with legal docs).',
    typicalAgeBracket: '19–25 years (exact DOB window set per UPSC notification)',
    educationRequirement: 'Degree from a recognised University or equivalent.',
    writtenPapers: 'English, General Knowledge (No Mathematics paper)',
    writtenMarks: 200,
    ssbMarks: 200,
    combinedTotalMarks: 400,
    trainingDurationNote: '49 weeks (2 terms) — confirm latest details from official joining instructions.',
    careerPathway:
      'Commissioned as Lieutenant on Short Service Commission (initial tenure & extension/PC conversion governed by prevailing Army rules).',
  },
] as const;

export const EXAM_PATTERN_ROWS = [
  {
    academyGroup: 'IMA, INA & AFA',
    papers: [
      { subject: 'English', duration: '2 Hours', maxMarks: 100, typicalQuestions: '120 (verify per paper)' },
      { subject: 'General Knowledge', duration: '2 Hours', maxMarks: 100, typicalQuestions: '120 (verify per paper)' },
      { subject: 'Elementary Mathematics', duration: '2 Hours', maxMarks: 100, typicalQuestions: '100 (verify per paper)' },
    ],
    writtenTotal: 300,
    ssbTotal: 300,
    combinedTotal: 600,
  },
  {
    academyGroup: 'OTA (Men & Women)',
    papers: [
      { subject: 'English', duration: '2 Hours', maxMarks: 100, typicalQuestions: '120 (verify per paper)' },
      { subject: 'General Knowledge', duration: '2 Hours', maxMarks: 100, typicalQuestions: '120 (verify per paper)' },
    ],
    writtenTotal: 200,
    ssbTotal: 200,
    combinedTotal: 400,
  },
] as const;

export const APPLICATION_STEPS = [
  {
    step: 1,
    title: 'Visit the Official UPSC Portal',
    classification: 'Official',
    detail:
      'Always read the active CDS Examination Notice on upsc.gov.in and apply exclusively through upsconline.nic.in. Avoid third-party payment links.',
  },
  {
    step: 2,
    title: 'Account Creation',
    classification: 'Official',
    detail:
      'Create an account with an active email ID and mobile number verified via OTP. Keep both accessible through the entire CDS, SSB, and joining cycle.',
  },
  {
    step: 3,
    title: 'Universal Registration Number (URN)',
    classification: 'Official',
    detail:
      'Complete Universal Registration using valid identity verification (Aadhaar is advised by UPSC for seamless verification). This generates your permanent URN reused across UPSC exams.',
  },
  {
    step: 4,
    title: 'Common Application Form (CAF)',
    classification: 'Official',
    detail:
      'Fill in centralized profile modules: personal & parents details, social category, address, educational history, employment/achievements, and upload repository.',
  },
  {
    step: 5,
    title: 'Exam-Specific CDS Application',
    classification: 'Official',
    detail:
      'When the CDS I or CDS II notification is live, open the Examination module, select the CDS application, and verify pre-populated CAF details before confirming.',
  },
  {
    step: 6,
    title: 'Academy Preferences (Order of Priority)',
    classification: 'Official',
    detail:
      'Rank eligible academies (IMA / INA / AFA / OTA) carefully in order of preference. Candidates are considered only for academies they explicitly select and qualify for.',
  },
  {
    step: 7,
    title: 'Exam Centre Selection',
    classification: 'Official',
    detail:
      'Choose your preferred exam city early. Centres are allotted on a first-apply, first-allot basis (subject to ceiling limits specified in the notification).',
  },
  {
    step: 8,
    title: 'Photograph, Signature & Photo ID Uploads',
    classification: 'Official',
    detail:
      'Follow exact pixel dimensions, file size, format, background, and live-photo/date rules printed inside the active notification PDF. Blurry or mismatched photos risk rejection.',
  },
  {
    step: 9,
    title: 'Application Fee & Exemptions',
    classification: 'Official',
    detail:
      'General / OBC male candidates pay ₹200 online (UPI / Net Banking / RuPay / Debit / Credit Card). Female, SC, and ST candidates are exempted (₹0). Always re-verify in the current notice.',
  },
  {
    step: 10,
    title: 'Final Submission & Confirmation Copy',
    classification: 'Official',
    detail:
      'Review every field before clicking Final Submit. Save and print the generated Application Number confirmation page for SSB and record keeping.',
  },
  {
    step: 11,
    title: 'Correction Window & Restrictions',
    classification: 'Official',
    detail:
      'Certain identity fields (and exam centre/academy preferences depending on UPSC rules) cannot be modified freely after final submission. Review carefully before paying or submitting.',
  },
  {
    step: 12,
    title: 'e-Admit Card & Exam Day Guidelines',
    classification: 'Official',
    detail:
      'Download the e-Admit Card from upsconline.nic.in / upsc.gov.in before the exam. Carry the printed admit card, the exact uploaded Photo ID, and a black ballpoint pen (for OMR).',
  },
] as const;

export const COMMON_APPLICATION_MISTAKES = [
  'Entering a Date of Birth that differs from the Class 10th (Matriculation) certificate.',
  'Omitting OTA as a fallback preference when eligible (if willing to serve on SSC).',
  'Selecting INA or AFA without verifying Engineering degree or 10+2 Physics & Maths requirements.',
  'Uploading outdated/low-clarity photographs or failing to follow the live-photo/signature guidelines.',
  'Assuming SC/ST/OBC fee exemption applies incorrectly or failing to verify final fee payment status.',
  'Waiting until the closing day when exam centres fill up or portal traffic spikes.',
] as const;

export const SELECTION_STAGES = [
  {
    stage: 'Stage 1',
    title: 'Official Notification & Online Application',
    detail: 'Submit via upsconline.nic.in (URN → CAF → CDS exam module) within the notification window.',
  },
  {
    stage: 'Stage 2',
    title: 'UPSC Written Examination',
    detail:
      'Offline objective OMR exam: 300 marks (IMA/INA/AFA) or 200 marks (OTA), 2 hrs/paper, 1/3 negative marking.',
  },
  {
    stage: 'Stage 3',
    title: 'Written Result & SSB Call-Up',
    detail:
      'UPSC declares roll numbers qualifying the sectional & overall cutoffs. Shortlisted candidates register on joinindianarmy.nic.in / service portals for SSB dates.',
  },
  {
    stage: 'Stage 4',
    title: '5-Day SSB Interview (Stage I & II)',
    detail:
      'Day 1 Screening (OIR + PPDT). Days 2–5: Psychology (TAT, WAT, SRT, SD), GTO tasks, Personal Interview, and Board Conference. Carries 300 marks (IMA/INA/AFA) or 200 marks (OTA).',
  },
  {
    stage: 'Stage 5',
    title: 'Medical Examination',
    detail:
      'Recommended candidates undergo a comprehensive Service Medical Board examination (SMB), with Appeal Medical Board (AMB) / Review Medical Board (RMB) provisions where applicable.',
  },
  {
    stage: 'Stage 6',
    title: 'Final All-India Merit List & Joining',
    detail:
      'Compiled from Combined Written + SSB marks (out of 600 or 400) for medically fit candidates, subject to vacancies and document verification, followed by academy joining letters.',
  },
] as const;

export const CDS_FAQS = [
  {
    q: 'Can final-year degree students apply for CDS?',
    a: 'Yes, final-year/final-semester candidates may apply provisionally, provided they submit proof of passing the qualifying degree exam by the exact cut-off date stated in the active UPSC CDS notification and carry no pending backlogs beyond permitted norms.',
  },
  {
    q: 'Is Mathematics compulsory for OTA?',
    a: 'No. OTA candidates take only English (100 marks) and General Knowledge (100 marks) for a total of 200 written marks. Elementary Mathematics is mandatory only for IMA, INA, and AFA.',
  },
  {
    q: 'Is there negative marking for unanswered questions?',
    a: 'No. One-third (1/3) of the marks assigned to a question are deducted ONLY for wrong answers (or multiple shaded ovals on the OMR sheet). Blank/unattempted questions carry zero penalty.',
  },
  {
    q: 'Can female candidates apply for IMA, INA, or AFA through CDS?',
    a: 'No. Through the CDS examination, female candidates are eligible exclusively for the Officers Training Academy (OTA), Chennai (Short Service Commission Non-Technical).',
  },
  {
    q: 'Are male divorcees or widowers eligible for CDS?',
    a: 'No. Official UPSC CDS notifications explicitly state that male divorcees/widowers cannot be treated as unmarried males and are ineligible for IMA, INA, AFA, and OTA.',
  },
  {
    q: 'How is the final CDS merit list prepared?',
    a: 'Combined merit is computed from Written Exam + SSB Interview marks (out of 600 for IMA/INA/AFA; out of 400 for OTA) strictly among medically fit candidates.',
  },
  {
    q: 'Where should I always verify changing rules, DOB windows, and vacancies?',
    a: 'Always rely on the controlling official UPSC CDS Examination Notice PDF published on https://upsc.gov.in/ and application instructions on https://upsconline.nic.in/.',
  },
] as const;

export const CDS_NOTIFICATION_ARCHIVE = [
  {
    title: 'UPSC CDS (I) 2026 Examination Notice',
    cycle: 'CDS-I-2026',
    publicationDate: '2025-12-10',
    sourceUrl: 'https://upsc.gov.in/',
    portalUrl: 'https://upsconline.nic.in/',
    relevantSection: 'Conditions of Eligibility (Age Limits, Education, Marital Status), Appendix I (Scheme & Syllabus)',
    lastVerifiedDate: '2026-12-22',
    verificationNote:
      'Summary verified via official web search; download the raw PDF directly from upsc.gov.in to confirm exact paragraph numbers and vacancy counts before applying.',
  },
  {
    title: 'UPSC CDS (II) 2026 Examination Notice (11/2026-CDS-II)',
    cycle: 'CDS-II-2026',
    publicationDate: '2026-05-20',
    sourceUrl: 'https://upsc.gov.in/',
    portalUrl: 'https://upsconline.nic.in/',
    relevantSection: 'Examination Notice 11/2026-CDS-II — Fee, DOB Bounds, Written Exam (13 Sep 2026)',
    lastVerifiedDate: '2026-12-22',
    verificationNote:
      'Notice metadata verified via upsc.gov.in search. Verify exact inclusive OTA/AFA DOB edge dates directly inside the PDF before application.',
  },
  {
    title: 'Join Indian Army — Officer Selection & IMA Entry Guide',
    cycle: 'General Reference',
    publicationDate: 'Ongoing Official Portal',
    sourceUrl: 'https://joinindianarmy.nic.in/',
    portalUrl: 'https://joinindianarmy.nic.in/',
    relevantSection: 'Officers Selection → CDS Entry → SSB Procedure & Medical Standards',
    lastVerifiedDate: '2026-12-22',
    verificationNote: 'Controlling portal for SSB call-ups, joining instructions, and Army medical standards.',
  },
] as const;
