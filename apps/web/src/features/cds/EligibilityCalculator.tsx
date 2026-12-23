import { useMemo, useState } from 'react';
import {
  CONFIGURED_CDS_CYCLES,
  evaluateAllAcademies,
  type EducationQualification,
  type EligibilityOutcome,
  type FinalYearStatus,
  type GenderCategory,
  type MaritalStatusCategory,
  type NationalityCategory,
} from '@cdsima/shared';
import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import { Alert, Badge, Button, Card, CardHeader, Input } from '../../components/ui/index.js';

const OUTCOME_META: Record<
  EligibilityOutcome,
  { label: string; tone: 'olive' | 'danger' | 'saffron'; icon: typeof CheckCircle2 }
> = {
  eligible: { label: 'Eligible (Baseline Match)', tone: 'olive', icon: CheckCircle2 },
  not_eligible: { label: 'Not Eligible', tone: 'danger', icon: XCircle },
  needs_verification: { label: 'Needs Additional Verification', tone: 'saffron', icon: AlertTriangle },
};

export function EligibilityCalculator() {
  const [cycleId, setCycleId] = useState(CONFIGURED_CDS_CYCLES[1]?.cycleId ?? CONFIGURED_CDS_CYCLES[0]!.cycleId);
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [nationality, setNationality] = useState<NationalityCategory | ''>('');
  const [gender, setGender] = useState<GenderCategory | ''>('');
  const [maritalStatus, setMaritalStatus] = useState<MaritalStatusCategory | ''>('');
  const [education, setEducation] = useState<EducationQualification | ''>('');
  const [physicsMaths12, setPhysicsMaths12] = useState<'yes' | 'no' | ''>('');
  const [finalYearStatus, setFinalYearStatus] = useState<FinalYearStatus | ''>('');
  const [hasValidDgcaCpl, setHasValidDgcaCpl] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const selectedCycle = useMemo(
    () =>
      CONFIGURED_CDS_CYCLES.find((c) => c.cycleId === cycleId) ?? CONFIGURED_CDS_CYCLES[0]!,
    [cycleId],
  );

  const results = useMemo(() => {
    if (!submitted) return null;
    return evaluateAllAcademies({
      dateOfBirth: dateOfBirth || null,
      nationality: nationality || null,
      gender: gender || null,
      maritalStatus: maritalStatus || null,
      education: education || null,
      hasPhysicsAndMathsAt10Plus2:
        physicsMaths12 === 'yes' ? true : physicsMaths12 === 'no' ? false : null,
      finalYearStatus: finalYearStatus || null,
      hasValidDgcaCpl,
      cycleConfig: selectedCycle,
    });
  }, [
    submitted,
    dateOfBirth,
    nationality,
    gender,
    maritalStatus,
    education,
    physicsMaths12,
    finalYearStatus,
    hasValidDgcaCpl,
    selectedCycle,
  ]);

  function handleReset() {
    setDateOfBirth('');
    setNationality('');
    setGender('');
    setMaritalStatus('');
    setEducation('');
    setPhysicsMaths12('');
    setFinalYearStatus('');
    setHasValidDgcaCpl(false);
    setSubmitted(false);
  }

  return (
    <div className="space-y-6">
      <Card padding="lg">
        <CardHeader
          title="Interactive CDS Eligibility Calculator"
          subtitle="Evaluates IMA, INA, AFA, and OTA independently using configurable notification rules."
        />

        <Alert tone="warning" title="Important Official Rule Notice" className="mb-5">
          This calculator is a <strong>supplementary planning tool</strong>. DOB cutoffs change with
          every UPSC notification. Incomplete fields are never marked eligible — always verify final
          eligibility against the official PDF on{' '}
          <a
            href="https://upsc.gov.in/"
            target="_blank"
            rel="noreferrer"
            className="underline font-medium"
          >
            upsc.gov.in
          </a>
          .
        </Alert>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSubmitted(true);
          }}
          className="space-y-4"
          noValidate
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="elig-cycle" className="block text-sm font-medium text-navy-900">
                Examination Cycle
              </label>
              <select
                id="elig-cycle"
                value={cycleId}
                onChange={(e) => setCycleId(e.target.value)}
                className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                {CONFIGURED_CDS_CYCLES.map((c) => (
                  <option key={c.cycleId} value={c.cycleId}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <Input
              label="Date of Birth (Matriculation Certificate)"
              name="eligDob"
              id="elig-dob"
              type="date"
              value={dateOfBirth}
              onChange={(e) => setDateOfBirth(e.target.value)}
              hint="Format: YYYY-MM-DD"
            />

            <div className="space-y-1.5">
              <label htmlFor="elig-nationality" className="block text-sm font-medium text-navy-900">
                Nationality
              </label>
              <select
                id="elig-nationality"
                value={nationality}
                onChange={(e) => setNationality(e.target.value as NationalityCategory | '')}
                className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                <option value="">-- Select nationality --</option>
                <option value="citizen_india">Citizen of India</option>
                <option value="subject_nepal">Subject of Nepal</option>
                <option value="subject_bhutan">Subject of Bhutan</option>
                <option value="tibetan_refugee_pre_1962">Tibetan refugee (came before 1 Jan 1962)</option>
                <option value="pio_migrated_for_settlement">Person of Indian Origin (eligible migrant countries)</option>
                <option value="other">Other nationality</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="elig-gender" className="block text-sm font-medium text-navy-900">
                Gender
              </label>
              <select
                id="elig-gender"
                value={gender}
                onChange={(e) => setGender(e.target.value as GenderCategory | '')}
                className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                <option value="">-- Select gender --</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other / Prefer to verify</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="elig-marital" className="block text-sm font-medium text-navy-900">
                Marital Status &amp; Category
              </label>
              <select
                id="elig-marital"
                value={maritalStatus}
                onChange={(e) => setMaritalStatus(e.target.value as MaritalStatusCategory | '')}
                className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                <option value="">-- Select marital status --</option>
                <option value="unmarried">Unmarried</option>
                <option value="married">Married</option>
                <option value="widower_or_divorcee_male">Male Widower / Divorcee</option>
                <option value="issueless_widow_unremarried">Female: Issueless Widow (not remarried)</option>
                <option value="issueless_divorcee_unremarried">Female: Issueless Divorcee (not remarried)</option>
                <option value="other_widow_divorcee">Other Widow / Divorcee category</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="elig-education" className="block text-sm font-medium text-navy-900">
                Educational Qualification
              </label>
              <select
                id="elig-education"
                value={education}
                onChange={(e) => setEducation(e.target.value as EducationQualification | '')}
                className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                <option value="">-- Select qualification --</option>
                <option value="none_or_12th_only">10+2 or below (no graduation)</option>
                <option value="general_degree">Non-Engineering Graduation (BA / BSc / BCom / etc.)</option>
                <option value="engineering_degree">Engineering / Technology Degree (B.E. / B.Tech)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="elig-pm12" className="block text-sm font-medium text-navy-900">
                Physics &amp; Mathematics at 10+2 (for AFA)
              </label>
              <select
                id="elig-pm12"
                value={physicsMaths12}
                onChange={(e) => setPhysicsMaths12(e.target.value as 'yes' | 'no' | '')}
                className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                <option value="">-- Not specified --</option>
                <option value="yes">Yes, studied both Physics &amp; Mathematics</option>
                <option value="no">No</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="elig-final" className="block text-sm font-medium text-navy-900">
                Graduation Completion Status
              </label>
              <select
                id="elig-final"
                value={finalYearStatus}
                onChange={(e) => setFinalYearStatus(e.target.value as FinalYearStatus | '')}
                className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                <option value="">-- Select status --</option>
                <option value="completed">Degree Completed</option>
                <option value="final_year_appearing">Final Year / Final Semester Appearing</option>
                <option value="not_final_year">1st / 2nd Year (Not Final Year)</option>
              </select>
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={hasValidDgcaCpl}
              onChange={(e) => setHasValidDgcaCpl(e.target.checked)}
              className="rounded border-slate-300 text-navy-900 focus:ring-navy-700"
            />
            Hold a valid &amp; current DGCA (India) Commercial Pilot License (AFA upper-age relaxation check)
          </label>

          <div className="flex flex-wrap gap-3 pt-2">
            <Button type="submit" variant="primary">
              Check Academy-Wise Eligibility
            </Button>
            <Button type="button" variant="outline" onClick={handleReset}>
              Reset Form
            </Button>
          </div>
        </form>
      </Card>

      {results ? (
        <section aria-label="Eligibility check results" className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {results.map((res) => {
            const meta = OUTCOME_META[res.outcome];
            const Icon = meta.icon;
            return (
              <Card key={res.academy} className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-bold text-navy-900">{res.academy}</h3>
                    <p className="text-xs text-slate-500">Cycle: {res.cycleId}</p>
                  </div>
                  <Badge tone={meta.tone}>
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    {meta.label}
                  </Badge>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Reasons
                  </p>
                  <ul className="mt-1 list-disc pl-5 space-y-1 text-sm text-slate-700">
                    {res.reasons.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Education Requirement
                  </p>
                  <p className="mt-0.5 text-sm text-slate-700">{res.educationRequirement}</p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Notification Conditions
                  </p>
                  <ul className="mt-1 list-disc pl-5 space-y-1 text-xs text-slate-600">
                    {res.notificationConditions.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Document Reminders
                  </p>
                  <ul className="mt-1 list-disc pl-5 space-y-1 text-xs text-slate-600">
                    {res.documentReminders.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                </div>
              </Card>
            );
          })}
        </section>
      ) : null}
    </div>
  );
}
