import { describe, expect, it } from 'vitest';
import {
  CONFIGURED_CDS_CYCLES,
  evaluateAcademyEligibility,
  evaluateAllAcademies,
  isValidIsoDate,
  type CdsNotificationRuleConfig,
} from './cdsEligibility.js';

const CDS_I_2026 = CONFIGURED_CDS_CYCLES[0]!;
const CDS_II_2026 = CONFIGURED_CDS_CYCLES[1]!;

describe('CDS Eligibility Engine', () => {
  it('validates real calendar dates including leap-year Feb 29 accurately', () => {
    expect(isValidIsoDate('2004-02-29')).toBe(true); // leap year
    expect(isValidIsoDate('2000-02-29')).toBe(true); // century leap year (divisible by 400)
    expect(isValidIsoDate('1900-02-29')).toBe(false); // century non-leap year (divisible by 100)
    expect(isValidIsoDate('2003-02-29')).toBe(false); // non-leap year
    expect(isValidIsoDate('2005-04-31')).toBe(false);
    expect(isValidIsoDate('2003-13-01')).toBe(false);
    expect(isValidIsoDate('2003-00-10')).toBe(false);
    expect(isValidIsoDate('2003-01-32')).toBe(false);
    expect(isValidIsoDate('02-01-2003')).toBe(false);
    expect(isValidIsoDate('2003/01/02')).toBe(false);
    expect(isValidIsoDate('2003-1-2')).toBe(false);
    expect(isValidIsoDate(' 2003-01-02 ')).toBe(false);
    expect(isValidIsoDate('2003-01-02T00:00:00Z')).toBe(false);
    expect(isValidIsoDate('')).toBe(false);
  });

  it('flags malformed or inverted cycle DOB windows as needs_verification instead of silently misclassifying', () => {
    const invertedCycle: CdsNotificationRuleConfig = {
      cycleId: 'CDS-INVERTED-TEST',
      label: 'Inverted Test Cycle',
      notificationDate: '2026-01-01',
      sourceUrl: 'https://upsc.gov.in/',
      verificationStatus: 'verify_against_official_pdf',
      verificationNote: 'Test inverted rule config.',
      dobWindows: {
        IMA: { notEarlierThan: '2008-01-01', notLaterThan: '2003-01-02' },
        INA: { notEarlierThan: '2003-02-29', notLaterThan: '2008-01-01' },
        AFA: { notEarlierThan: '2003-01-02', notLaterThan: '2007-01-01', cplNotEarlierThan: '2009-01-01' },
        OTA: { notEarlierThan: '2002-01-02', notLaterThan: '2008-01-01' },
      },
    };
    const base = {
      dateOfBirth: '2005-06-15',
      nationality: 'citizen_india' as const,
      gender: 'male' as const,
      maritalStatus: 'unmarried' as const,
      education: 'engineering_degree' as const,
      finalYearStatus: 'completed' as const,
      cycleConfig: invertedCycle,
    };

    const imaInverted = evaluateAcademyEligibility({ ...base, targetAcademy: 'IMA' });
    expect(imaInverted.outcome).toBe('needs_verification');
    expect(imaInverted.reasons.some((r) => /inverted/i.test(r))).toBe(true);

    const inaMalformed = evaluateAcademyEligibility({ ...base, targetAcademy: 'INA' });
    expect(inaMalformed.outcome).toBe('needs_verification');
    expect(inaMalformed.reasons.some((r) => /invalid calendar date/i.test(r))).toBe(true);

    const afaCplInverted = evaluateAcademyEligibility({ ...base, targetAcademy: 'AFA', hasValidDgcaCpl: true });
    expect(afaCplInverted.outcome).toBe('needs_verification');
    expect(afaCplInverted.reasons.some((r) => /inverted/i.test(r))).toBe(true);
  });

  it('verifies exact PDF-confirmed inclusive boundaries for CDS-II-2026 and edge-boundary warning for unverified cycles', () => {
    const base = {
      nationality: 'citizen_india' as const,
      gender: 'male' as const,
      maritalStatus: 'unmarried' as const,
      education: 'engineering_degree' as const,
      finalYearStatus: 'completed' as const,
      cycleConfig: CDS_II_2026,
    };

    // Exact PDF-verified earliest & latest boundaries for IMA/INA (1st July 2003 to 1st July 2008)
    expect(evaluateAcademyEligibility({ ...base, dateOfBirth: '2003-07-01', targetAcademy: 'IMA' }).outcome).toBe('eligible');
    expect(evaluateAcademyEligibility({ ...base, dateOfBirth: '2008-07-01', targetAcademy: 'IMA' }).outcome).toBe('eligible');
    expect(evaluateAcademyEligibility({ ...base, dateOfBirth: '2003-06-30', targetAcademy: 'IMA' }).outcome).toBe('not_eligible');
    expect(evaluateAcademyEligibility({ ...base, dateOfBirth: '2008-07-02', targetAcademy: 'IMA' }).outcome).toBe('not_eligible');

    expect(evaluateAcademyEligibility({ ...base, dateOfBirth: '2003-07-01', targetAcademy: 'INA' }).outcome).toBe('eligible');
    expect(evaluateAcademyEligibility({ ...base, dateOfBirth: '2003-06-30', targetAcademy: 'INA' }).outcome).toBe('not_eligible');

    // Exact AFA regular & CPL earliest boundaries (1st July 2003 / 1st July 2001 to 1st July 2007)
    expect(evaluateAcademyEligibility({ ...base, dateOfBirth: '2003-07-01', targetAcademy: 'AFA' }).outcome).toBe('eligible');
    expect(evaluateAcademyEligibility({ ...base, dateOfBirth: '2003-06-30', targetAcademy: 'AFA' }).outcome).toBe('not_eligible');
    expect(evaluateAcademyEligibility({ ...base, dateOfBirth: '2001-07-01', hasValidDgcaCpl: true, targetAcademy: 'AFA' }).outcome).toBe('eligible');
    expect(evaluateAcademyEligibility({ ...base, dateOfBirth: '2001-06-30', hasValidDgcaCpl: true, targetAcademy: 'AFA' }).outcome).toBe('not_eligible');

    // Exact OTA Men & Women earliest/latest boundaries (1st July 2002 to 1st July 2008)
    expect(evaluateAcademyEligibility({ ...base, dateOfBirth: '2002-07-01', targetAcademy: 'OTA' }).outcome).toBe('eligible');
    expect(evaluateAcademyEligibility({ ...base, dateOfBirth: '2002-06-30', targetAcademy: 'OTA' }).outcome).toBe('not_eligible');
    expect(
      evaluateAcademyEligibility({
        ...base,
        gender: 'female',
        dateOfBirth: '2002-07-01',
        targetAcademy: 'OTA',
      }).outcome,
    ).toBe('eligible');

    // Unverified custom cycle still emits explicit exact-boundary PDF reminder
    const unverifiedCycle: CdsNotificationRuleConfig = {
      ...CDS_II_2026,
      cycleId: 'CDS-UNVERIFIED-TEST',
      verificationStatus: 'verify_against_official_pdf',
    };
    const edgeCheck = evaluateAcademyEligibility({
      ...base,
      cycleConfig: unverifiedCycle,
      dateOfBirth: '2003-07-01',
      targetAcademy: 'IMA',
    });
    expect(edgeCheck.outcome).toBe('eligible');
    expect(edgeCheck.notificationConditions.some((c) => /exact configured cutoff boundary/i.test(c))).toBe(true);

    // Malformed DOB input never silently passes or throws
    const malformed = evaluateAcademyEligibility({ ...base, dateOfBirth: '2005-02-29', targetAcademy: 'IMA' });
    expect(malformed.outcome).toBe('needs_verification');
    expect(malformed.reasons.some((r) => /not a valid calendar date/i.test(r))).toBe(true);
  });

  it('never marks incomplete profiles as eligible', () => {
    const res = evaluateAcademyEligibility({
      targetAcademy: 'IMA',
      cycleConfig: CDS_I_2026,
    });
    expect(res.outcome).toBe('needs_verification');
    expect(res.reasons.length).toBeGreaterThan(0);
  });

  it('evaluates exact inclusive DOB boundaries for IMA/INA/AFA/OTA', () => {
    // Inclusive earliest boundary
    expect(
      evaluateAcademyEligibility({
        dateOfBirth: '2003-01-02',
        nationality: 'citizen_india',
        gender: 'male',
        maritalStatus: 'unmarried',
        education: 'general_degree',
        finalYearStatus: 'completed',
        targetAcademy: 'IMA',
        cycleConfig: CDS_I_2026,
      }).outcome,
    ).toBe('eligible');

    // One day too old -> not eligible
    expect(
      evaluateAcademyEligibility({
        dateOfBirth: '2003-01-01',
        nationality: 'citizen_india',
        gender: 'male',
        maritalStatus: 'unmarried',
        education: 'general_degree',
        finalYearStatus: 'completed',
        targetAcademy: 'IMA',
        cycleConfig: CDS_I_2026,
      }).outcome,
    ).toBe('not_eligible');

    // Inclusive latest boundary
    expect(
      evaluateAcademyEligibility({
        dateOfBirth: '2008-01-01',
        nationality: 'citizen_india',
        gender: 'male',
        maritalStatus: 'unmarried',
        education: 'general_degree',
        finalYearStatus: 'completed',
        targetAcademy: 'IMA',
        cycleConfig: CDS_I_2026,
      }).outcome,
    ).toBe('eligible');

    // One day too young -> not eligible
    expect(
      evaluateAcademyEligibility({
        dateOfBirth: '2008-01-02',
        nationality: 'citizen_india',
        gender: 'male',
        maritalStatus: 'unmarried',
        education: 'general_degree',
        finalYearStatus: 'completed',
        targetAcademy: 'IMA',
        cycleConfig: CDS_I_2026,
      }).outcome,
    ).toBe('not_eligible');
  });

  it('applies academy-specific rules so IMA eligibility never implies INA/AFA eligibility', () => {
    const results = evaluateAllAcademies({
      dateOfBirth: '2004-02-29', // leap-year DOB
      nationality: 'citizen_india',
      gender: 'male',
      maritalStatus: 'unmarried',
      education: 'general_degree',
      hasPhysicsAndMathsAt10Plus2: false,
      finalYearStatus: 'completed',
      cycleConfig: CDS_I_2026,
    });
    const byAcademy = Object.fromEntries(results.map((r) => [r.academy, r.outcome]));
    expect(byAcademy.IMA).toBe('eligible');
    expect(byAcademy.OTA).toBe('eligible');
    expect(byAcademy.INA).toBe('not_eligible'); // requires Engineering degree
    expect(byAcademy.AFA).toBe('not_eligible'); // lacks 10+2 Physics & Maths
  });

  it('requires Physics & Maths verification for non-engineering AFA applicants', () => {
    const unspecified = evaluateAcademyEligibility({
      dateOfBirth: '2005-05-10',
      nationality: 'citizen_india',
      gender: 'male',
      maritalStatus: 'unmarried',
      education: 'general_degree',
      hasPhysicsAndMathsAt10Plus2: null,
      finalYearStatus: 'completed',
      targetAcademy: 'AFA',
      cycleConfig: CDS_I_2026,
    });
    expect(unspecified.outcome).toBe('needs_verification');

    const withPM = evaluateAcademyEligibility({
      dateOfBirth: '2005-05-10',
      nationality: 'citizen_india',
      gender: 'male',
      maritalStatus: 'unmarried',
      education: 'general_degree',
      hasPhysicsAndMathsAt10Plus2: true,
      finalYearStatus: 'completed',
      targetAcademy: 'AFA',
      cycleConfig: CDS_I_2026,
    });
    expect(withPM.outcome).toBe('eligible');
  });

  it('enforces gender and marital status rules accurately across academies', () => {
    // Female eligible for OTA only
    const femaleResults = evaluateAllAcademies({
      dateOfBirth: '2004-06-15',
      nationality: 'citizen_india',
      gender: 'female',
      maritalStatus: 'unmarried',
      education: 'engineering_degree',
      finalYearStatus: 'completed',
      cycleConfig: CDS_I_2026,
    });
    const femaleMap = Object.fromEntries(femaleResults.map((r) => [r.academy, r.outcome]));
    expect(femaleMap.IMA).toBe('not_eligible');
    expect(femaleMap.INA).toBe('not_eligible');
    expect(femaleMap.AFA).toBe('not_eligible');
    expect(femaleMap.OTA).toBe('eligible');

    // Issueless unremarried widow/divorcee eligible for OTA with doc reminder
    const otaDivorcee = evaluateAcademyEligibility({
      dateOfBirth: '2004-06-15',
      nationality: 'citizen_india',
      gender: 'female',
      maritalStatus: 'issueless_divorcee_unremarried',
      education: 'general_degree',
      finalYearStatus: 'completed',
      targetAcademy: 'OTA',
      cycleConfig: CDS_I_2026,
    });
    expect(otaDivorcee.outcome).toBe('eligible');
    expect(otaDivorcee.documentReminders.some((d) => /divorce/i.test(d))).toBe(true);

    // Male widower/divorcee explicitly ineligible for ALL academies
    const maleDivorcee = evaluateAllAcademies({
      dateOfBirth: '2004-06-15',
      nationality: 'citizen_india',
      gender: 'male',
      maritalStatus: 'widower_or_divorcee_male',
      education: 'engineering_degree',
      finalYearStatus: 'completed',
      cycleConfig: CDS_I_2026,
    });
    expect(maleDivorcee.every((r) => r.outcome === 'not_eligible')).toBe(true);

    // Invalid combination: female + male widower status
    expect(
      evaluateAcademyEligibility({
        dateOfBirth: '2004-06-15',
        nationality: 'citizen_india',
        gender: 'female',
        maritalStatus: 'widower_or_divorcee_male',
        education: 'general_degree',
        finalYearStatus: 'completed',
        targetAcademy: 'OTA',
        cycleConfig: CDS_I_2026,
      }).outcome,
    ).toBe('not_eligible');
  });

  it('handles nationality categories, final-year applicants, and CPL relaxation', () => {
    const nepal = evaluateAcademyEligibility({
      dateOfBirth: '2005-01-01',
      nationality: 'subject_nepal',
      gender: 'male',
      maritalStatus: 'unmarried',
      education: 'general_degree',
      finalYearStatus: 'completed',
      targetAcademy: 'IMA',
      cycleConfig: CDS_I_2026,
    });
    expect(nepal.outcome).toBe('needs_verification');
    expect(nepal.documentReminders.some((d) => /Certificate of Eligibility/i.test(d))).toBe(true);

    const otherNat = evaluateAcademyEligibility({
      dateOfBirth: '2005-01-01',
      nationality: 'other',
      gender: 'male',
      maritalStatus: 'unmarried',
      education: 'general_degree',
      finalYearStatus: 'completed',
      targetAcademy: 'IMA',
      cycleConfig: CDS_I_2026,
    });
    expect(otherNat.outcome).toBe('not_eligible');

    const finalYear = evaluateAcademyEligibility({
      dateOfBirth: '2005-01-01',
      nationality: 'citizen_india',
      gender: 'male',
      maritalStatus: 'unmarried',
      education: 'general_degree',
      finalYearStatus: 'final_year_appearing',
      targetAcademy: 'IMA',
      cycleConfig: CDS_I_2026,
    });
    expect(finalYear.outcome).toBe('needs_verification');

    const afaCpl = evaluateAcademyEligibility({
      dateOfBirth: '2002-01-01',
      nationality: 'citizen_india',
      gender: 'male',
      maritalStatus: 'unmarried',
      education: 'engineering_degree',
      finalYearStatus: 'completed',
      hasValidDgcaCpl: true,
      targetAcademy: 'AFA',
      cycleConfig: CDS_I_2026,
    });
    expect(afaCpl.outcome).toBe('eligible');
  });

  it('adapts dynamically across different exam cycles and custom notification configs', () => {
    expect(
      evaluateAcademyEligibility({
        dateOfBirth: '2008-06-15',
        nationality: 'citizen_india',
        gender: 'male',
        maritalStatus: 'unmarried',
        education: 'general_degree',
        finalYearStatus: 'completed',
        targetAcademy: 'IMA',
        cycleConfig: CDS_I_2026,
      }).outcome,
    ).toBe('not_eligible');

    expect(
      evaluateAcademyEligibility({
        dateOfBirth: '2008-06-15',
        nationality: 'citizen_india',
        gender: 'male',
        maritalStatus: 'unmarried',
        education: 'general_degree',
        finalYearStatus: 'completed',
        targetAcademy: 'IMA',
        cycleConfig: CDS_II_2026,
      }).outcome,
    ).toBe('eligible');

    const customCycle: CdsNotificationRuleConfig = {
      cycleId: 'CDS-CUSTOM-2028',
      label: 'Custom Notification Cycle',
      notificationDate: '2028-01-01',
      sourceUrl: 'https://upsc.gov.in/',
      verificationStatus: 'verify_against_official_pdf',
      verificationNote: 'Test custom rule config.',
      dobWindows: {
        IMA: { notEarlierThan: '2005-01-02', notLaterThan: '2010-01-01' },
        INA: { notEarlierThan: '2005-01-02', notLaterThan: '2010-01-01' },
        AFA: { notEarlierThan: '2005-01-02', notLaterThan: '2009-01-01' },
        OTA: { notEarlierThan: '2004-01-02', notLaterThan: '2010-01-01' },
      },
    };
    expect(
      evaluateAcademyEligibility({
        dateOfBirth: '2009-08-15',
        nationality: 'citizen_india',
        gender: 'male',
        maritalStatus: 'unmarried',
        education: 'general_degree',
        finalYearStatus: 'completed',
        targetAcademy: 'IMA',
        cycleConfig: customCycle,
      }).outcome,
    ).toBe('eligible');
  });
});
