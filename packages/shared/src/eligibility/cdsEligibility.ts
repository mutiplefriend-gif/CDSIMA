import type { AcademyTarget } from '../scoring/cdsScoring.js';

export type NationalityCategory =
  | 'citizen_india'
  | 'subject_nepal'
  | 'subject_bhutan'
  | 'tibetan_refugee_pre_1962'
  | 'pio_migrated_for_settlement'
  | 'other';

export type GenderCategory = 'male' | 'female' | 'other';

export type MaritalStatusCategory =
  | 'unmarried'
  | 'married'
  | 'widower_or_divorcee_male'
  | 'issueless_widow_unremarried'
  | 'issueless_divorcee_unremarried'
  | 'other_widow_divorcee';

export type EducationQualification =
  | 'none_or_12th_only'
  | 'general_degree'
  | 'engineering_degree';

export type FinalYearStatus = 'completed' | 'final_year_appearing' | 'not_final_year';

export type EligibilityOutcome = 'eligible' | 'not_eligible' | 'needs_verification';

export interface AcademyDobWindow {
  /** Inclusive earliest DOB (YYYY-MM-DD). */
  notEarlierThan: string;
  /** Inclusive latest DOB (YYYY-MM-DD). */
  notLaterThan: string;
  /** Optional CPL-holder earliest DOB for AFA (up to 26 yrs with valid DGCA CPL). */
  cplNotEarlierThan?: string;
}

export interface CdsNotificationRuleConfig {
  cycleId: string;
  label: string;
  notificationDate: string;
  sourceUrl: string;
  verificationStatus: 'secondary_cross_checked' | 'verify_against_official_pdf';
  verificationNote: string;
  dobWindows: Record<AcademyTarget, AcademyDobWindow>;
}

/**
 * Cycle-specific notification configurations.
 * IMPORTANT: Always verify exact DOB bounds against the controlling official
 * UPSC notification PDF on https://upsc.gov.in/ before applying.
 * Never hardcode permanent DOB bounds inside UI or eligibility logic.
 */
export const CONFIGURED_CDS_CYCLES: readonly CdsNotificationRuleConfig[] = [
  {
    cycleId: 'CDS-I-2026',
    label: 'CDS (I) 2026 (Notice 4/2026 CDS-I)',
    notificationDate: '2025-12-10',
    sourceUrl: 'https://www.upsc.gov.in/uploads/2026/05/Combined-Defence-Services-Examination-I-2026-Notice-E.pdf',
    verificationStatus: 'secondary_cross_checked',
    verificationNote:
      'Verified directly against official UPSC Examination Notice No. 4/2026 CDS-I dated 10.12.2025 (Page 7, Para 3(b)(i)–(v)) on 2026-12-23.',
    dobWindows: {
      IMA: { notEarlierThan: '2003-01-02', notLaterThan: '2008-01-01' },
      INA: { notEarlierThan: '2003-01-02', notLaterThan: '2008-01-01' },
      AFA: {
        notEarlierThan: '2003-01-02',
        notLaterThan: '2007-01-01',
        cplNotEarlierThan: '2001-01-02',
      },
      OTA: { notEarlierThan: '2002-01-02', notLaterThan: '2008-01-01' },
    },
  },
  {
    cycleId: 'CDS-II-2026',
    label: 'CDS (II) 2026 (Notice 11/2026-CDS-II)',
    notificationDate: '2026-05-20',
    sourceUrl: 'https://www.upsc.gov.in/uploads/2026/06/Notif-CDS-II-2026-Engl-200526-1.pdf',
    verificationStatus: 'secondary_cross_checked',
    verificationNote:
      'Verified directly against official UPSC Examination Notice No. 11/2026-CDS-II dated 20.05.2026 (Page 8, Para 3(b)(i)–(v)) on 2026-12-23. Note: Official PDF specifies 1st July (inclusive) as earliest DOB.',
    dobWindows: {
      IMA: { notEarlierThan: '2003-07-01', notLaterThan: '2008-07-01' },
      INA: { notEarlierThan: '2003-07-01', notLaterThan: '2008-07-01' },
      AFA: {
        notEarlierThan: '2003-07-01',
        notLaterThan: '2007-07-01',
        cplNotEarlierThan: '2001-07-01',
      },
      OTA: { notEarlierThan: '2002-07-01', notLaterThan: '2008-07-01' },
    },
  },
] as const;

export interface EligibilityCheckInput {
  dateOfBirth?: string | null;
  nationality?: NationalityCategory | null;
  gender?: GenderCategory | null;
  maritalStatus?: MaritalStatusCategory | null;
  education?: EducationQualification | null;
  hasPhysicsAndMathsAt10Plus2?: boolean | null;
  finalYearStatus?: FinalYearStatus | null;
  hasValidDgcaCpl?: boolean;
  targetAcademy: AcademyTarget;
  cycleConfig: CdsNotificationRuleConfig;
}

export interface EligibilityCheckResult {
  academy: AcademyTarget;
  cycleId: string;
  outcome: EligibilityOutcome;
  reasons: string[];
  notificationConditions: string[];
  educationRequirement: string;
  documentReminders: string[];
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isValidIsoDate(dateStr: string): boolean {
  if (!ISO_DATE_RE.test(dateStr)) return false;
  const parsed = Date.parse(`${dateStr}T00:00:00.000Z`);
  if (Number.isNaN(parsed)) return false;
  return new Date(parsed).toISOString().slice(0, 10) === dateStr;
}

const EDUCATION_REQUIREMENTS: Record<AcademyTarget, string> = {
  IMA: 'Degree of a recognised University or equivalent.',
  INA: 'Degree in Engineering / Technology from a recognised University / Institution.',
  AFA: 'Degree of a recognised University (with Physics and Mathematics at 10+2 level) OR Bachelor of Engineering (B.E./B.Tech).',
  OTA: 'Degree of a recognised University or equivalent.',
};

function compareIsoDate(a: string, b: string): number {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

export function evaluateAcademyEligibility(
  input: EligibilityCheckInput,
): EligibilityCheckResult {
  const { targetAcademy, cycleConfig } = input;
  const reasons: string[] = [];
  const notificationConditions: string[] = [];
  const documentReminders: string[] = [
    'Class 10th certificate/marksheet for Date of Birth proof (only Matriculation DOB accepted by UPSC).',
  ];

  let disqualified = false;
  let needsVerification = false;

  notificationConditions.push(cycleConfig.verificationNote);

  // 1. Validate completeness — never treat incomplete profiles as eligible
  if (!input.dateOfBirth) {
    needsVerification = true;
    reasons.push('Date of birth is missing — cannot verify cycle age boundaries.');
  } else if (!isValidIsoDate(input.dateOfBirth)) {
    needsVerification = true;
    reasons.push(`Date of birth "${input.dateOfBirth}" is not a valid calendar date (YYYY-MM-DD).`);
  }

  if (!input.nationality) {
    needsVerification = true;
    reasons.push('Nationality is not provided.');
  }
  if (!input.gender) {
    needsVerification = true;
    reasons.push('Gender is not provided.');
  }
  if (!input.maritalStatus) {
    needsVerification = true;
    reasons.push('Marital status is not provided.');
  }
  if (!input.education) {
    needsVerification = true;
    reasons.push('Educational qualification is not provided.');
  }
  if (!input.finalYearStatus) {
    needsVerification = true;
    reasons.push('Final-year / graduation completion status is not provided.');
  }

  // 2. Nationality rules
  if (input.nationality === 'other') {
    disqualified = true;
    reasons.push(
      'Only citizens of India, subjects of Nepal/Bhutan, specified Tibetan refugees (pre-1962), or eligible PIO migrants are permitted.',
    );
  } else if (
    input.nationality &&
    input.nationality !== 'citizen_india'
  ) {
    needsVerification = true;
    reasons.push(
      'Non-Indian citizen categories require a certificate of eligibility issued by the Government of India (subject to applicable notification conditions).',
    );
    documentReminders.push('Government of India Certificate of Eligibility.');
  }

  // 3. Gender & Marital Status rules (per official UPSC CDS notification)
  if (input.gender === 'female') {
    if (targetAcademy !== 'OTA') {
      disqualified = true;
      reasons.push(
        `Female candidates are not eligible for ${targetAcademy} through CDS; female entry is exclusively for OTA (Short Service Commission).`,
      );
    } else if (input.maritalStatus === 'married') {
      disqualified = true;
      reasons.push('Married female candidates are not eligible for OTA via CDS.');
    } else if (input.maritalStatus === 'other_widow_divorcee') {
      disqualified = true;
      reasons.push(
        'For OTA Women, only unmarried women, issueless widows (not remarried), or issueless divorcees (not remarried with legal documents) are eligible.',
      );
    } else if (input.maritalStatus === 'widower_or_divorcee_male') {
      disqualified = true;
      reasons.push('Invalid gender and marital status combination selected.');
    } else if (
      input.maritalStatus === 'issueless_widow_unremarried' ||
      input.maritalStatus === 'issueless_divorcee_unremarried'
    ) {
      documentReminders.push(
        'Valid legal divorce decree / death certificate and supporting documents confirming issueless, unremarried status.',
      );
    }
  } else if (input.gender === 'male') {
    if (input.maritalStatus === 'married') {
      if (targetAcademy === 'AFA') {
        needsVerification = true;
        reasons.push(
          'Standard CDS AFA entry is for unmarried males. Check the active UPSC notification for narrow exceptions applicable to candidates aged 25+ years.',
        );
      } else {
        disqualified = true;
        reasons.push(`Married male candidates are not eligible for ${targetAcademy} via CDS.`);
      }
    } else if (input.maritalStatus === 'widower_or_divorcee_male') {
      disqualified = true;
      reasons.push(
        'Per official UPSC CDS rules, male divorcees/widowers are not treated as unmarried males and are ineligible for IMA, INA, AFA, and OTA.',
      );
    } else if (
      input.maritalStatus === 'issueless_widow_unremarried' ||
      input.maritalStatus === 'issueless_divorcee_unremarried' ||
      input.maritalStatus === 'other_widow_divorcee'
    ) {
      disqualified = true;
      reasons.push('Invalid gender and marital status combination selected.');
    }
  } else if (input.gender === 'other') {
    needsVerification = true;
    reasons.push(
      'Verify academy-specific gender provisions directly against the latest official UPSC CDS notification.',
    );
  }

  // 4. Date of Birth check (strictly configurable per notification cycle)
  const dobWindow = cycleConfig.dobWindows[targetAcademy];
  if (input.dateOfBirth && isValidIsoDate(input.dateOfBirth)) {
    const earliest =
      targetAcademy === 'AFA' && input.hasValidDgcaCpl && dobWindow.cplNotEarlierThan
        ? dobWindow.cplNotEarlierThan
        : dobWindow.notEarlierThan;
    const latest = dobWindow.notLaterThan;

    if (!isValidIsoDate(earliest) || !isValidIsoDate(latest)) {
      needsVerification = true;
      reasons.push(
        `Configured ${cycleConfig.cycleId} ${targetAcademy} DOB window contains an invalid calendar date ("${earliest}" to "${latest}"). Verify directly against the official UPSC notification PDF.`,
      );
    } else if (compareIsoDate(earliest, latest) > 0) {
      needsVerification = true;
      reasons.push(
        `Configured ${cycleConfig.cycleId} ${targetAcademy} DOB window is inverted (${earliest} is after ${latest}). Verify directly against the official UPSC notification PDF.`,
      );
    } else if (
      compareIsoDate(input.dateOfBirth, earliest) < 0 ||
      compareIsoDate(input.dateOfBirth, latest) > 0
    ) {
      disqualified = true;
      reasons.push(
        `Date of birth (${input.dateOfBirth}) falls outside the configured ${cycleConfig.cycleId} ${targetAcademy} window (${earliest} to ${latest}, inclusive).`,
      );
    } else {
      notificationConditions.push(
        `Configured ${cycleConfig.cycleId} DOB range for ${targetAcademy}: ${earliest} to ${latest} (inclusive).`,
      );
      if (
        cycleConfig.verificationStatus === 'verify_against_official_pdf' &&
        (input.dateOfBirth === earliest || input.dateOfBirth === latest)
      ) {
        notificationConditions.push(
          `Your DOB (${input.dateOfBirth}) lies on an exact configured cutoff boundary for ${cycleConfig.cycleId} ${targetAcademy}. Confirm this inclusive date directly in the official UPSC notification PDF before applying.`,
        );
      }
      if (targetAcademy === 'AFA' && input.hasValidDgcaCpl && dobWindow.cplNotEarlierThan) {
        documentReminders.push('Valid and current Commercial Pilot License (CPL) issued by DGCA (India).');
      }
    }
  }

  // 5. Educational qualification check
  if (input.education === 'none_or_12th_only') {
    disqualified = true;
    reasons.push(`A recognised graduation degree is mandatory for ${targetAcademy}.`);
  } else if (input.education === 'general_degree') {
    if (targetAcademy === 'INA') {
      disqualified = true;
      reasons.push('INA requires a degree in Engineering / Technology.');
    } else if (targetAcademy === 'AFA') {
      if (input.hasPhysicsAndMathsAt10Plus2 === false) {
        disqualified = true;
        reasons.push(
          'AFA requires Physics and Mathematics at 10+2 level for non-engineering graduates.',
        );
      } else if (input.hasPhysicsAndMathsAt10Plus2 !== true) {
        needsVerification = true;
        reasons.push(
          'Confirm whether you studied Physics and Mathematics at the 10+2 level for AFA eligibility.',
        );
      } else {
        documentReminders.push('10+2 marksheet confirming Physics and Mathematics.');
      }
    }
  }

  if (input.finalYearStatus === 'not_final_year') {
    disqualified = true;
    reasons.push(
      'Candidates must either hold the qualifying degree or be studying in the final year/semester with proof submitted by the UPSC deadline.',
    );
  } else if (input.finalYearStatus === 'final_year_appearing') {
    needsVerification = true;
    reasons.push(
      'Final-year/semester candidates may apply provisionally, provided they submit passing proof by the date prescribed in the official UPSC notification and have no backlog as required.',
    );
    documentReminders.push('Bonafide / provisional degree certificate from university/college principal.');
  } else if (input.finalYearStatus === 'completed') {
    documentReminders.push('Graduation degree certificate and all semester/year marksheets.');
  }

  // Determine final outcome — never ignore disqualification
  const outcome: EligibilityOutcome = disqualified
    ? 'not_eligible'
    : needsVerification
      ? 'needs_verification'
      : 'eligible';

  if (outcome === 'eligible') {
    reasons.push(
      `Matches all configured baseline criteria for ${targetAcademy} under ${cycleConfig.cycleId}. Final eligibility is determined solely by UPSC and the respective Service HQ.`,
    );
  }

  return {
    academy: targetAcademy,
    cycleId: cycleConfig.cycleId,
    outcome,
    reasons,
    notificationConditions,
    educationRequirement: EDUCATION_REQUIREMENTS[targetAcademy],
    documentReminders,
  };
}

export function evaluateAllAcademies(
  input: Omit<EligibilityCheckInput, 'targetAcademy'>,
): EligibilityCheckResult[] {
  const academies: readonly AcademyTarget[] = ['IMA', 'INA', 'AFA', 'OTA'];
  return academies.map((targetAcademy) =>
    evaluateAcademyEligibility({ ...input, targetAcademy }),
  );
}
