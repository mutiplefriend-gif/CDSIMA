import { NavLink, useParams } from 'react-router-dom';
import { ExternalLink, ShieldCheck } from 'lucide-react';
import {
  ACADEMY_COMPARISON,
  APPLICATION_STEPS,
  CDS_FAQS,
  CDS_NOTIFICATION_ARCHIVE,
  COMMON_APPLICATION_MISTAKES,
  EXAM_PATTERN_ROWS,
  SELECTION_STAGES,
} from '../features/cds/cdsData.js';
import { EligibilityCalculator } from '../features/cds/EligibilityCalculator.js';
import { Alert, Badge, Card, CardHeader } from '../components/ui/index.js';

const CDS_TABS = [
  { slug: 'overview', path: '/cds', label: 'Overview' },
  { slug: 'exam-pattern', path: '/cds/exam-pattern', label: 'Exam Pattern' },
  { slug: 'academies', path: '/cds/academies', label: 'Academies' },
  { slug: 'eligibility', path: '/cds/eligibility', label: 'Eligibility & Calculator' },
  { slug: 'application-process', path: '/cds/application-process', label: 'Application Process' },
  { slug: 'selection-process', path: '/cds/selection-process', label: 'Selection Process' },
  { slug: 'faqs', path: '/cds/faqs', label: 'FAQs' },
  { slug: 'notifications', path: '/cds/notifications', label: 'Notification Archive' },
] as const;

export function CdsPage() {
  const { section } = useParams<{ section?: string }>();
  const activeTab = section ?? 'overview';

  return (
    <div className="space-y-6">
      <Card padding="lg" className="border-t-4 border-t-navy-900">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <Badge tone="olive">Official UPSC Reference Guide</Badge>
          <Badge tone="navy">Last Verified: 2026-12-22</Badge>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-navy-900">
          CDS Examination &amp; Eligibility Encyclopedia
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-3xl leading-relaxed">
          Combined Defence Services (CDS) examination guide distinguishing{' '}
          <strong>official UPSC rules</strong> from <strong>supplementary preparation tips</strong>.
          Controlling source for every cycle is the official PDF published at{' '}
          <a
            href="https://upsc.gov.in/"
            target="_blank"
            rel="noreferrer"
            className="text-navy-700 font-medium underline"
          >
            upsc.gov.in
          </a>
          .
        </p>

        <nav
          aria-label="CDS Encyclopedia sections"
          className="mt-5 flex flex-wrap gap-2 border-t border-slate-200 pt-4"
        >
          {CDS_TABS.map((tab) => (
            <NavLink
              key={tab.slug}
              to={tab.path}
              end={tab.path === '/cds'}
              className={({ isActive }) =>
                [
                  'rounded-lg px-3 py-1.5 text-sm font-medium transition-colors border',
                  isActive
                    ? 'bg-navy-900 text-white border-navy-900'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100',
                ].join(' ')
              }
            >
              {tab.label}
            </NavLink>
          ))}
        </nav>
      </Card>

      {activeTab === 'overview' || activeTab === 'fundamentals' ? (
        <div className="space-y-5">
          <Card padding="lg">
            <CardHeader
              title="What is the CDS Examination?"
              subtitle="Official Fundamentals (CDS-EXAM-001 to CDS-EXAM-003)"
              action={<Badge tone="olive">Official</Badge>}
            />
            <div className="space-y-3 text-sm text-slate-700 leading-relaxed">
              <p>
                The <strong>Combined Defence Services (CDS) Examination</strong> is a national-level
                competitive examination conducted <strong>twice a year (CDS I and CDS II)</strong> by
                the <strong>Union Public Service Commission (UPSC)</strong> to recruit graduates as
                commissioned officers into the Indian Armed Forces.
              </p>
              <p>
                Entry is offered into four premier academies across two commission categories:
                <strong> Permanent Commission (PC)</strong> at IMA (Dehradun), INA (Ezhimala), and
                AFA (Hyderabad), and <strong>Short Service Commission (SSC)</strong> at OTA (Chennai)
                for both men and women.
              </p>
            </div>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <h2 className="font-semibold text-navy-900 mb-2">
                Permanent Commission (PC) — IMA, INA, AFA
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Officers serve a full-career military tenure up to retirement age of the respective
                rank, subject to service rules. Requires clearing English, GK, and Elementary
                Mathematics (300 written marks) + SSB (300 marks) = <strong>600 combined marks</strong>.
              </p>
            </Card>
            <Card>
              <h2 className="font-semibold text-navy-900 mb-2">
                Short Service Commission (SSC) — OTA Chennai
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Officers serve a fixed initial tenure (with extension/Permanent Commission options
                governed by prevailing service policy). Written exam has English &amp; GK only (200
                marks) + SSB (200 marks) = <strong>400 combined marks</strong>.
              </p>
            </Card>
          </div>
        </div>
      ) : null}

      {activeTab === 'exam-pattern' ? (
        <div className="space-y-5">
          <Alert tone="info" title="Written Marks vs Combined Merit Marks">
            Always distinguish <strong>Written Exam marks</strong> (300 for IMA/INA/AFA; 200 for OTA)
            from <strong>Combined Written + SSB merit marks</strong> (600 for IMA/INA/AFA; 400 for OTA).
            Every paper is objective-type (MCQs), lasts <strong>2 hours</strong>, and applies{' '}
            <strong>1/3rd negative marking</strong> for wrong answers. Blank answers have{' '}
            <strong>zero penalty</strong>.
          </Alert>

          {EXAM_PATTERN_ROWS.map((group) => (
            <Card key={group.academyGroup} padding="lg">
              <CardHeader
                title={group.academyGroup}
                subtitle={`Written: ${group.writtenTotal} marks • SSB: ${group.ssbTotal} marks • Final Merit Total: ${group.combinedTotal} marks`}
                action={<Badge tone="olive">Official Pattern</Badge>}
              />
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-navy-900">
                      <th className="py-2.5 px-3 font-semibold">Paper</th>
                      <th className="py-2.5 px-3 font-semibold">Duration</th>
                      <th className="py-2.5 px-3 font-semibold">Max Marks</th>
                      <th className="py-2.5 px-3 font-semibold">Typical Questions</th>
                      <th className="py-2.5 px-3 font-semibold">Penalty (Wrong)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {group.papers.map((paper) => (
                      <tr key={paper.subject} className="border-b border-slate-100">
                        <td className="py-2.5 px-3 font-medium text-slate-900">{paper.subject}</td>
                        <td className="py-2.5 px-3 text-slate-700">{paper.duration}</td>
                        <td className="py-2.5 px-3 font-mono text-slate-900">{paper.maxMarks}</td>
                        <td className="py-2.5 px-3 text-slate-700">{paper.typicalQuestions}</td>
                        <td className="py-2.5 px-3 text-slate-700">1/3 of question marks</td>
                      </tr>
                    ))}
                    <tr className="bg-slate-50 font-semibold text-navy-900">
                      <td className="py-2.5 px-3" colSpan={2}>
                        Total Written Examination
                      </td>
                      <td className="py-2.5 px-3 font-mono">{group.writtenTotal}</td>
                      <td className="py-2.5 px-3" colSpan={2}>
                        + {group.ssbTotal} SSB = {group.combinedTotal} Final Merit
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </Card>
          ))}
        </div>
      ) : null}

      {activeTab === 'academies' ? (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {ACADEMY_COMPARISON.map((acad) => (
              <Card key={acad.code} padding="lg" className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-bold text-navy-900">
                      {acad.name} ({acad.code})
                    </h2>
                    <p className="text-xs text-slate-500">
                      {acad.service} • {acad.location}
                    </p>
                  </div>
                  <Badge tone={acad.commissionType.startsWith('Permanent') ? 'navy' : 'olive'}>
                    {acad.commissionType.startsWith('Permanent') ? 'PC' : 'SSC'}
                  </Badge>
                </div>

                <dl className="space-y-2 text-sm">
                  <div>
                    <dt className="font-semibold text-navy-900">Gender &amp; Marital Status</dt>
                    <dd className="text-slate-600">
                      {acad.genderEligibility} — {acad.maritalStatusRule}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-navy-900">Typical Age Bracket</dt>
                    <dd className="text-slate-600">{acad.typicalAgeBracket}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-navy-900">Education Requirement</dt>
                    <dd className="text-slate-600">{acad.educationRequirement}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-navy-900">Written &amp; SSB Marks</dt>
                    <dd className="text-slate-600">
                      {acad.writtenPapers}: <strong>{acad.writtenMarks}</strong> written +{' '}
                      <strong>{acad.ssbMarks}</strong> SSB ={' '}
                      <strong>{acad.combinedTotalMarks} total</strong>
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-navy-900">Training &amp; Career Pathway</dt>
                    <dd className="text-slate-600">
                      {acad.trainingDurationNote} {acad.careerPathway}
                    </dd>
                  </div>
                </dl>
              </Card>
            ))}
          </div>
        </div>
      ) : null}

      {activeTab === 'eligibility' ? <EligibilityCalculator /> : null}

      {activeTab === 'application-process' ? (
        <div className="space-y-5">
          <Card padding="lg">
            <CardHeader
              title="Complete UPSC CDS Application Process"
              subtitle="Account Creation → URN → Common Application Form (CAF) → CDS Exam Module"
              action={<Badge tone="olive">Official Portal Flow</Badge>}
            />
            <ol className="space-y-3">
              {APPLICATION_STEPS.map((item) => (
                <li
                  key={item.step}
                  className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3.5"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-navy-900 text-xs font-mono text-white mt-0.5">
                    {item.step}
                  </span>
                  <div>
                    <p className="font-semibold text-navy-900 text-sm">{item.title}</p>
                    <p className="mt-0.5 text-sm text-slate-600 leading-relaxed">{item.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Card>

          <Card padding="lg">
            <CardHeader
              title="Common Application Mistakes to Avoid"
              subtitle="Supplementary advisory checklist"
              action={<Badge tone="neutral">Supplementary</Badge>}
            />
            <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700">
              {COMMON_APPLICATION_MISTAKES.map((mistake) => (
                <li key={mistake}>{mistake}</li>
              ))}
            </ul>
          </Card>
        </div>
      ) : null}

      {activeTab === 'selection-process' ? (
        <Card padding="lg">
          <CardHeader
            title="End-to-End CDS Selection Journey"
            subtitle="From official application to academy joining"
            action={<Badge tone="olive">Official Stages</Badge>}
          />
          <ol className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {SELECTION_STAGES.map((stage) => (
              <li
                key={stage.stage}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1.5"
              >
                <Badge tone="navy">{stage.stage}</Badge>
                <h2 className="font-semibold text-navy-900">{stage.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{stage.detail}</p>
              </li>
            ))}
          </ol>
        </Card>
      ) : null}

      {activeTab === 'faqs' ? (
        <div className="space-y-3">
          {CDS_FAQS.map((faq) => (
            <Card key={faq.q}>
              <h2 className="font-semibold text-navy-900">{faq.q}</h2>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{faq.a}</p>
            </Card>
          ))}
        </div>
      ) : null}

      {activeTab === 'notifications' ? (
        <div className="space-y-4">
          {CDS_NOTIFICATION_ARCHIVE.map((entry) => (
            <Card key={entry.title} padding="lg" className="space-y-2">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="font-bold text-navy-900">{entry.title}</h2>
                  <p className="text-xs text-slate-500">
                    Cycle: {entry.cycle} • Published: {entry.publicationDate} • Last Verified:{' '}
                    {entry.lastVerifiedDate}
                  </p>
                </div>
                <Badge tone="olive">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Primary Source
                </Badge>
              </div>
              <p className="text-sm text-slate-700">
                <strong>Relevant Section:</strong> {entry.relevantSection}
              </p>
              <p className="text-xs text-slate-600">{entry.verificationNote}</p>
              <a
                href={entry.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-sm font-medium text-navy-700 hover:underline"
              >
                Open Official Portal
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </Card>
          ))}
        </div>
      ) : null}
    </div>
  );
}
