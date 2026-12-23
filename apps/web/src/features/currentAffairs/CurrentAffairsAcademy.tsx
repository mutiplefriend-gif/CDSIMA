import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  CURRENT_AFFAIRS_CATEGORIES,
  STANDARD_CDS_MARKING_SCHEMES,
  buildMonthlyMagazineSummary,
  evaluateTestAttempt,
  type AttemptScoreSummary,
  type CaVerificationStatus,
  type CurrentAffairsCategory,
  type RichCurrentAffairsEntry,
} from '@cdsima/shared';
import { Bookmark, ExternalLink, Plus, Trash2 } from 'lucide-react';
import {
  CA_ACADEMY_LAST_VERIFIED,
  CA_ACTUAL_COVERAGE_PERIOD,
  CA_NAV_SECTIONS,
  RICH_VERIFIED_CA_SEED,
  type CaNavSectionId,
} from './richCaData.js';
import { Alert, Badge, Button, Card, CardHeader } from '../../components/ui/index.js';

const CA_MANUAL_KEY = 'cdsima_ca_academy_manual_v1';
const CA_BM_KEY = 'cdsima_ca_academy_bookmarks_v1';
const CA_REV_KEY = 'cdsima_ca_academy_revision_v1';
const CA_NOTES_KEY = 'cdsima_ca_academy_notes_v1';
const CA_QUIZ_STATS_KEY = 'cdsima_ca_academy_quiz_stats_v1';

type RevStatus = 'new' | 'revised' | 'mastered';

interface CaQuizStats {
  attempts: number;
  lastAccuracyPct: number;
  weakCategories: string[];
}

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage errors cleanly
  }
}

function sectionCategories(section: CaNavSectionId): CurrentAffairsCategory[] | null {
  switch (section) {
    case 'national':
      return ['National Affairs', 'Government Schemes'];
    case 'international':
      return ['International Affairs', 'Summits & Conferences', 'Organisations'];
    case 'defence':
      return ['Defence News'];
    case 'science-tech':
      return ['Science & Technology', 'Space Developments'];
    case 'economy':
      return ['Economy & Banking'];
    case 'environment':
      return ['Environment'];
    case 'reports':
      return ['Reports & Indices'];
    case 'awards-appointments':
      return ['Awards & Honours', 'Important Appointments', 'Important Personalities'];
    case 'sports':
      return ['Sports'];
    case 'important-days':
      return ['Important Days', 'Books & Authors'];
    default:
      return null;
  }
}

function getRolling12Months(refIso: string): string[] {
  const parts = refIso.slice(0, 7).split('-').map(Number);
  const yr = parts[0] && Number.isFinite(parts[0]) ? parts[0] : 2026;
  const mo = parts[1] && Number.isFinite(parts[1]) ? parts[1] : 12;
  const list: string[] = [];
  for (let i = 0; i < 12; i += 1) {
    const d = new Date(Date.UTC(yr, mo - 1 - i, 1));
    list.push(`${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`);
  }
  return list;
}

export interface CurrentAffairsAcademyProps {
  initialSection?: string;
}

export function CurrentAffairsAcademy({ initialSection }: CurrentAffairsAcademyProps) {
  const validInitial = CA_NAV_SECTIONS.some((s) => s.id === initialSection)
    ? (initialSection as CaNavSectionId)
    : 'dashboard';

  const [section, setSection] = useState<CaNavSectionId>(validInitial);
  const [manualEntries, setManualEntries] = useState<RichCurrentAffairsEntry[]>(() =>
    loadJson(CA_MANUAL_KEY, []),
  );
  const [bookmarks, setBookmarks] = useState<Record<string, boolean>>(() =>
    loadJson(CA_BM_KEY, {}),
  );
  const [revisions, setRevisions] = useState<Record<string, RevStatus>>(() =>
    loadJson(CA_REV_KEY, {}),
  );
  const [notes, setNotes] = useState<Record<string, string>>(() =>
    loadJson(CA_NOTES_KEY, {}),
  );
  const [quizStats, setQuizStats] = useState<CaQuizStats>(() =>
    loadJson(CA_QUIZ_STATS_KEY, { attempts: 0, lastAccuracyPct: 0, weakCategories: [] }),
  );

  const [search, setSearch] = useState('');
  const [selectedMonth, setSelectedMonth] = useState<string>('2026-05');
  const [selectedDay, setSelectedDay] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);

  // Quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<string, 'A' | 'B' | 'C' | 'D' | null>>({});
  const [quizSummary, setQuizSummary] = useState<AttemptScoreSummary | null>(null);

  // Manual verified entry form
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<CurrentAffairsCategory>('National Affairs');
  const [eventDate, setEventDate] = useState('');
  const [locationOrInstitution, setLocationOrInstitution] = useState('');
  const [sourceName, setSourceName] = useState('');
  const [sourceInstitution, setSourceInstitution] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [verificationStatus, setVerificationStatus] = useState<CaVerificationStatus>('verified');
  const [detailedExplanation, setDetailedExplanation] = useState('');
  const [background, setBackground] = useState('');
  const [cdsImportanceReason, setCdsImportanceReason] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const allEntries = useMemo(
    () =>
      [...manualEntries, ...RICH_VERIFIED_CA_SEED].sort((a, b) =>
        b.eventDate.localeCompare(a.eventDate),
      ),
    [manualEntries],
  );

  const rollingMonths = useMemo(() => getRolling12Months(CA_ACADEMY_LAST_VERIFIED), []);
  const allMonths = useMemo(
    () => [...new Set([...rollingMonths, ...allEntries.map((e) => e.monthKey)])].sort((a, b) => b.localeCompare(a)),
    [rollingMonths, allEntries],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const secCats = sectionCategories(section);
    return allEntries.filter((e) => {
      if (secCats && !secCats.includes(e.category)) return false;
      if (section === 'monthly' && selectedMonth !== 'all' && e.monthKey !== selectedMonth) {
        return false;
      }
      if (section === 'daily' && selectedDay && e.eventDate !== selectedDay) {
        return false;
      }
      if (section === 'weekly') {
        const ref = new Date(`${CA_ACADEMY_LAST_VERIFIED}T00:00:00Z`).getTime();
        const ev = new Date(`${e.eventDate}T00:00:00Z`).getTime();
        const diffDays = (ref - ev) / 86400000;
        if (diffDays < 0 || diffDays > 7) return false;
      }
      if (categoryFilter !== 'all' && e.category !== categoryFilter) return false;
      if (onlyBookmarked && !bookmarks[e.id]) return false;
      if (
        q &&
        !`${e.title} ${e.detailedExplanation} ${e.category} ${e.sourceName} ${e.locationOrInstitution}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [allEntries, section, selectedMonth, selectedDay, categoryFilter, onlyBookmarked, bookmarks, search]);

  const magazine = useMemo(
    () => buildMonthlyMagazineSummary(selectedMonth === 'all' ? '2026-05' : selectedMonth, allEntries),
    [selectedMonth, allEntries],
  );

  const allMcqs = useMemo(() => allEntries.flatMap((e) => e.mcqs), [allEntries]);

  function toggleBookmark(id: string) {
    setBookmarks((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      saveJson(CA_BM_KEY, next);
      return next;
    });
  }

  function updateRevision(id: string, st: RevStatus) {
    setRevisions((prev) => {
      const next = { ...prev, [id]: st };
      saveJson(CA_REV_KEY, next);
      return next;
    });
  }

  function saveNote(id: string, text: string) {
    setNotes((prev) => {
      const next = { ...prev, [id]: text };
      saveJson(CA_NOTES_KEY, next);
      return next;
    });
  }

  function handleAddManual(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    if (!title.trim() || !eventDate || !sourceName.trim() || !detailedExplanation.trim()) {
      setFormError('Headline, event date, primary source, and detailed explanation are required.');
      return;
    }
    if (!/^https:\/\/.+/i.test(sourceUrl.trim())) {
      setFormError('Source URL must start with https:// (use primary official institutions).');
      return;
    }

    const newEntry: RichCurrentAffairsEntry = {
      id: `ca-manual-${Date.now()}`,
      title: title.trim(),
      eventDate,
      publicationDate: eventDate,
      accessDate: CA_ACADEMY_LAST_VERIFIED,
      monthKey: eventDate.slice(0, 7),
      category,
      locationOrInstitution: locationOrInstitution.trim() || sourceInstitution.trim() || 'India',
      detailedExplanation: detailedExplanation.trim(),
      background: background.trim() || 'Manually recorded verified update.',
      whyItMatters: cdsImportanceReason.trim() || 'Tracked for CDS Current Affairs revision.',
      cdsRelevance: 'medium',
      cdsImportanceReason: cdsImportanceReason.trim() || 'User-tagged for CDS relevance.',
      difficulty: 'intermediate',
      keyFacts: [detailedExplanation.trim()],
      relatedGkSlugs: [],
      relatedDefenceSlugs: category === 'Defence News' ? ['armed-forces-constitutional-overview'] : [],
      organizationsOrPersonalities: [sourceInstitution.trim() || sourceName.trim()],
      sourceName: sourceName.trim(),
      sourceInstitution: sourceInstitution.trim() || sourceName.trim(),
      sourceUrl: sourceUrl.trim(),
      verificationStatus,
      origin: 'user_verified_manual',
      mcqs: [],
    };

    const next = [newEntry, ...manualEntries];
    setManualEntries(next);
    saveJson(CA_MANUAL_KEY, next);
    setTitle('');
    setEventDate('');
    setLocationOrInstitution('');
    setSourceName('');
    setSourceInstitution('');
    setSourceUrl('');
    setDetailedExplanation('');
    setBackground('');
    setCdsImportanceReason('');
  }

  function deleteManual(id: string) {
    const next = manualEntries.filter((e) => e.id !== id);
    setManualEntries(next);
    saveJson(CA_MANUAL_KEY, next);
  }

  function evaluateQuiz() {
    const perQ =
      STANDARD_CDS_MARKING_SCHEMES.GK.maxMarks / STANDARD_CDS_MARKING_SCHEMES.GK.totalQuestions;
    const result = evaluateTestAttempt(
      allMcqs.map((q) => ({
        questionId: q.id,
        marks: perQ,
        negativeMarkingFactor: 1 / 3,
        correctOption: q.correctOption,
        selectedOption: quizAnswers[q.id] ?? null,
        timeSpentSeconds: 20,
      })),
    );
    setQuizSummary(result);

    const catStats = new Map<string, { ok: number; att: number }>();
    for (const q of allMcqs) {
      const picked = quizAnswers[q.id] ?? null;
      if (picked === null) continue;
      const cur = catStats.get(q.category) ?? { ok: 0, att: 0 };
      cur.att += 1;
      if (picked === q.correctOption) cur.ok += 1;
      catStats.set(q.category, cur);
    }
    const weakCategories = [...catStats.entries()]
      .filter(([, s]) => s.att > 0 && s.ok / s.att < 0.6)
      .map(([cat]) => cat);

    const nextStats: CaQuizStats = {
      attempts: quizStats.attempts + 1,
      lastAccuracyPct: result.accuracyPct,
      weakCategories,
    };
    setQuizStats(nextStats);
    saveJson(CA_QUIZ_STATS_KEY, nextStats);
  }

  const revisedCount = allEntries.filter((e) => revisions[e.id] === 'revised' || revisions[e.id] === 'mastered').length;
  const bookmarkedCount = allEntries.filter((e) => bookmarks[e.id]).length;

  return (
    <div className="space-y-6">
      <Card padding="lg" className="border-t-4 border-t-olive-700">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <Badge tone="navy">17 Navigation Sections</Badge>
          <Badge tone="olive">Verified Entries: {allEntries.length}</Badge>
          <Badge tone="neutral">MCQs: {allMcqs.length} (Original Practice)</Badge>
          <Badge tone="saffron">Last Verified: {CA_ACADEMY_LAST_VERIFIED}</Badge>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-navy-900">
          CDS Current Affairs Academy
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Structured 18-field verified learning records with background, CDS relevance, static GK
          cross-links, linked MCQs, monthly magazine revision, and local notes.
        </p>

        <Alert tone="warning" title="Actual Coverage & Static-Database Notice (No Live Feed)" className="mt-4">
          Coverage period: <strong>{CA_ACTUAL_COVERAGE_PERIOD}</strong>. No live news API is
          connected, and this academy does <strong>not</strong> claim to contain all news from the
          past 12 months. Every entry uses verified institutional sources (UPSC, PIB, RBI, ISRO,
          DRDO, MoD, UN) with zero fabricated headlines, rankings, or appointments. Saved entries,
          bookmarks, and notes persist in browser <code>localStorage</code> (PG sync pending{' '}
          browser storage).
        </Alert>

        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          <Badge tone="neutral">Revised: {revisedCount}/{allEntries.length}</Badge>
          <Badge tone="neutral">Bookmarked: {bookmarkedCount}</Badge>
          <Badge tone="neutral">Quiz Attempts: {quizStats.attempts}</Badge>
          {quizStats.attempts > 0 ? (
            <Badge tone="olive">Last Accuracy: {quizStats.lastAccuracyPct}%</Badge>
          ) : null}
        </div>
      </Card>

      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Current Affairs sections">
        {CA_NAV_SECTIONS.map((s) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={section === s.id}
            onClick={() => setSection(s.id)}
            className={[
              'rounded-lg px-2.5 py-1.5 text-xs font-medium border transition-colors',
              section === s.id
                ? 'bg-navy-900 text-white border-navy-900'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50',
            ].join(' ')}
          >
            {s.label}
          </button>
        ))}
      </div>

      {section === 'magazine' ? (
        <Card padding="lg">
          <CardHeader
            title={`Monthly Current Affairs Magazine — ${magazine.monthKey}`}
            subtitle={`Entries: ${magazine.entryCount} • Verified: ${magazine.verifiedCount}`}
            action={
              <Badge tone={magazine.isComplete ? 'olive' : 'saffron'}>
                {magazine.completionLabel}
              </Badge>
            }
          />
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <select
              aria-label="Select magazine month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
            >
              {allMonths.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
          {!magazine.isComplete ? (
            <Alert tone="warning" title="Incomplete Coverage — Honestly Labelled" className="mb-4">
              This month is <strong>not complete</strong>. Missing core sections:{' '}
              {magazine.missingCoreSections.join(', ')}. Add verified primary-source entries below
              to build out this monthly magazine.
            </Alert>
          ) : null}
          {magazine.entries.length === 0 ? (
            <p className="text-sm text-slate-600">
              No verified entries recorded for {magazine.monthKey}.
            </p>
          ) : (
            <div className="space-y-3">
              {magazine.entries.map((entry) => (
                <div key={entry.id} className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm">
                  <div className="flex flex-wrap gap-1.5 mb-1">
                    <Badge tone="olive">{entry.category}</Badge>
                    <Badge tone="neutral">{entry.eventDate}</Badge>
                  </div>
                  <p className="font-semibold text-navy-900">{entry.title}</p>
                  <p className="text-slate-700 mt-0.5">{entry.detailedExplanation}</p>
                  <ul className="mt-1.5 list-disc pl-5 text-xs text-slate-600">
                    {entry.keyFacts.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </Card>
      ) : section === 'quiz' ? (
        <Card padding="lg">
          <CardHeader
            title="Verified Current Affairs Quiz"
            subtitle="Scored via official CDS GK marking (+100/120 correct, −1/3 wrong, 0 unanswered). All items are original_practice."
          />
          {quizSummary ? (
            <Alert tone="info" title="Quiz Evaluated" className="mb-4">
              <div className="flex flex-wrap gap-x-5 gap-y-1 font-mono text-sm">
                <span>Score: <strong>{quizSummary.rawScore}</strong> / {quizSummary.maxScore}</span>
                <span>Correct: {quizSummary.correctCount}</span>
                <span>Incorrect: {quizSummary.incorrectCount}</span>
                <span>Unanswered: {quizSummary.unattemptedCount}</span>
                <span>Accuracy: {quizSummary.accuracyPct}%</span>
              </div>
            </Alert>
          ) : null}
          {allMcqs.length === 0 ? (
            <p className="text-sm text-slate-600">No MCQs linked yet.</p>
          ) : (
            <div className="space-y-4">
              {allMcqs.map((q, idx) => {
                const picked = quizAnswers[q.id] ?? null;
                return (
                  <fieldset key={q.id} className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-2">
                    <legend className="text-sm font-semibold text-navy-900 px-1">
                      Q{idx + 1}. {q.stem}
                    </legend>
                    <div className="flex flex-wrap gap-1.5 text-xs">
                      <Badge tone="neutral">{q.category}</Badge>
                      <Badge tone="neutral">{q.monthKey}</Badge>
                      <Badge tone="neutral">{q.difficulty}</Badge>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {(['A', 'B', 'C', 'D'] as const).map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          disabled={Boolean(quizSummary)}
                          onClick={() => setQuizAnswers((p) => ({ ...p, [q.id]: opt }))}
                          className={[
                            'rounded-lg border px-3 py-2 text-left text-xs sm:text-sm',
                            picked === opt
                              ? 'bg-navy-900 text-white border-navy-900'
                              : 'bg-white text-slate-800 border-slate-300',
                          ].join(' ')}
                        >
                          <strong className="font-mono">{opt}.</strong> {q.options[opt]}
                        </button>
                      ))}
                    </div>
                    {quizSummary ? (
                      <p className="text-xs text-olive-800 pt-1">
                        <strong>Answer: {q.correctOption}.</strong> {q.explanation} ({q.sourceReference})
                      </p>
                    ) : null}
                  </fieldset>
                );
              })}
              <div className="flex gap-2">
                {!quizSummary ? (
                  <Button type="button" variant="primary" size="sm" onClick={evaluateQuiz}>
                    Submit &amp; Score Quiz
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setQuizAnswers({});
                      setQuizSummary(null);
                    }}
                  >
                    Reattempt Quiz
                  </Button>
                )}
              </div>
            </div>
          )}
        </Card>
      ) : (
        <>
          <Card>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <input
                aria-label="Search current affairs entries"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search headline, source, institution..."
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <select
                aria-label="Filter CA category"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="all">All 17 Categories</option>
                {CURRENT_AFFAIRS_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              {section === 'monthly' ? (
                <select
                  aria-label="Filter CA month"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="all">All Months</option>
                  {allMonths.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              ) : section === 'daily' ? (
                <input
                  aria-label="Filter event day"
                  type="date"
                  value={selectedDay}
                  onChange={(e) => setSelectedDay(e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              ) : (
                <div className="text-xs text-slate-500 flex items-center px-2">
                  Showing {filtered.length} verified record(s)
                </div>
              )}
              <label className="inline-flex items-center gap-2 text-sm text-slate-700 px-2">
                <input
                  type="checkbox"
                  checked={onlyBookmarked}
                  onChange={(e) => setOnlyBookmarked(e.target.checked)}
                />
                Bookmarked only
              </label>
            </div>
          </Card>

          <div className="space-y-4">
            {filtered.length === 0 ? (
              <Card>
                <p className="text-sm text-slate-600">
                  No verified entries match this section/filter yet. Remember: we never invent news
                  to fill empty categories or weeks.
                </p>
              </Card>
            ) : (
              filtered.map((entry) => {
                const isBm = Boolean(bookmarks[entry.id]);
                const st = revisions[entry.id] ?? 'new';
                return (
                  <Card key={entry.id} padding="lg">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <div className="flex flex-wrap gap-1.5">
                        <Badge tone="navy">{entry.monthKey}</Badge>
                        <Badge tone="olive">{entry.category}</Badge>
                        <Badge tone="saffron">CDS: {entry.cdsRelevance}</Badge>
                        <Badge tone={entry.verificationStatus === 'verified' ? 'olive' : 'neutral'}>
                          {entry.verificationStatus}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleBookmark(entry.id)}
                          className={[
                            'inline-flex items-center gap-1 rounded border px-2 py-1 text-xs',
                            isBm
                              ? 'bg-navy-900 text-white border-navy-900'
                              : 'bg-white text-slate-700 border-slate-300',
                          ].join(' ')}
                        >
                          <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                          {isBm ? 'Saved' : 'Save'}
                        </button>
                        {entry.origin === 'user_verified_manual' ? (
                          <button
                            type="button"
                            aria-label={`Delete ${entry.title}`}
                            onClick={() => deleteManual(entry.id)}
                            className="rounded border border-red-200 px-2 py-1 text-xs text-red-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        ) : null}
                      </div>
                    </div>

                    <h2 className="text-lg font-bold text-navy-900">{entry.title}</h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Event: {entry.eventDate} • Published: {entry.publicationDate} • Verified:{' '}
                      {entry.accessDate} • {entry.locationOrInstitution}
                    </p>
                    <p className="mt-2 text-sm text-slate-700 leading-relaxed">
                      {entry.detailedExplanation}
                    </p>

                    <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                      <div className="rounded bg-slate-50 border border-slate-200 p-2.5">
                        <p className="font-semibold text-navy-900">Background &amp; Why It Matters</p>
                        <p className="text-slate-600 mt-0.5">{entry.background}</p>
                        <p className="text-slate-700 mt-1">{entry.whyItMatters}</p>
                      </div>
                      <div className="rounded bg-slate-50 border border-slate-200 p-2.5">
                        <p className="font-semibold text-navy-900">CDS Relevance &amp; Key Facts</p>
                        <p className="text-olive-800 mt-0.5">{entry.cdsImportanceReason}</p>
                        <ul className="list-disc pl-4 mt-1 text-slate-600 space-y-0.5">
                          {entry.keyFacts.map((f) => (
                            <li key={f}>{f}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2 text-xs">
                      {entry.relatedGkSlugs.map((slug) => (
                        <Link key={slug} to={`/gk/${slug}`} className="text-navy-900 underline">
                          GK: {slug}
                        </Link>
                      ))}
                      {entry.relatedDefenceSlugs.map((slug) => (
                        <Link key={slug} to={`/defence/${slug}`} className="text-olive-800 underline">
                          Defence: {slug}
                        </Link>
                      ))}
                    </div>

                    <div className="mt-3 pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <a
                        href={entry.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-navy-900 underline"
                      >
                        Primary Source: {entry.sourceName}
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                      <select
                        aria-label={`Revision status for ${entry.title}`}
                        value={st}
                        onChange={(e) => updateRevision(entry.id, e.target.value as RevStatus)}
                        className="rounded border border-slate-300 bg-white px-2 py-0.5"
                      >
                        <option value="new">New</option>
                        <option value="revised">Revised</option>
                        <option value="mastered">Mastered</option>
                      </select>
                    </div>

                    <div className="mt-2">
                      <input
                        aria-label={`Personal note for ${entry.title}`}
                        value={notes[entry.id] ?? ''}
                        onChange={(e) => saveNote(entry.id, e.target.value)}
                        placeholder="Add personal revision note (auto-saved locally)..."
                        className="w-full rounded border border-slate-200 px-2.5 py-1.5 text-xs bg-white"
                      />
                    </div>
                  </Card>
                );
              })
            )}
          </div>
        </>
      )}

      <Card>
        <CardHeader
          title="Add Manually Verified Current Affairs Entry"
          subtitle="Must cite an authentic primary HTTPS source (PIB, UPSC, RBI, MoD, MEA, ISRO, DRDO, UN)."
        />
        <form onSubmit={handleAddManual} className="space-y-3">
          {formError ? <Alert tone="error" title="Validation Error">{formError}</Alert> : null}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <label className="text-xs font-medium text-slate-700 space-y-1">
              <span>Headline</span>
              <input aria-label="CA Headline" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </label>
            <label className="text-xs font-medium text-slate-700 space-y-1">
              <span>Category</span>
              <select aria-label="CA Category" value={category} onChange={(e) => setCategory(e.target.value as CurrentAffairsCategory)} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                {CURRENT_AFFAIRS_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
            <label className="text-xs font-medium text-slate-700 space-y-1">
              <span>Event Date</span>
              <input aria-label="CA Event Date" type="date" value={eventDate} onChange={(e) => setEventDate(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </label>
            <label className="text-xs font-medium text-slate-700 space-y-1">
              <span>Verification Status</span>
              <select aria-label="CA Status" value={verificationStatus} onChange={(e) => setVerificationStatus(e.target.value as CaVerificationStatus)} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                <option value="verified">Verified</option>
                <option value="needs_review">Needs Review</option>
                <option value="developing">Developing</option>
                <option value="archived">Archived</option>
              </select>
            </label>
            <label className="text-xs font-medium text-slate-700 space-y-1">
              <span>Primary Source Name</span>
              <input aria-label="CA Source Name" value={sourceName} onChange={(e) => setSourceName(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" placeholder="e.g., PIB Press Release" />
            </label>
            <label className="text-xs font-medium text-slate-700 space-y-1">
              <span>Source URL (HTTPS)</span>
              <input aria-label="CA Source URL" value={sourceUrl} onChange={(e) => setSourceUrl(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" placeholder="https://pib.gov.in/..." />
            </label>
            <label className="text-xs font-medium text-slate-700 space-y-1">
              <span>Location / Institution</span>
              <input aria-label="CA Location" value={locationOrInstitution} onChange={(e) => setLocationOrInstitution(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </label>
            <label className="text-xs font-medium text-slate-700 space-y-1">
              <span>Source Institution</span>
              <input aria-label="CA Source Institution" value={sourceInstitution} onChange={(e) => setSourceInstitution(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </label>
          </div>
          <label className="block text-xs font-medium text-slate-700 space-y-1">
            <span>Detailed Explanation</span>
            <textarea aria-label="CA Explanation" rows={2} value={detailedExplanation} onChange={(e) => setDetailedExplanation(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <label className="text-xs font-medium text-slate-700 space-y-1">
              <span>Background (Optional)</span>
              <input aria-label="CA Background" value={background} onChange={(e) => setBackground(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </label>
            <label className="text-xs font-medium text-slate-700 space-y-1">
              <span>Why Relevant for CDS (Optional)</span>
              <input aria-label="CA CDS Relevance" value={cdsImportanceReason} onChange={(e) => setCdsImportanceReason(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </label>
          </div>
          <Button type="submit" variant="primary" size="sm">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Save Verified Entry
          </Button>
        </form>
      </Card>
    </div>
  );
}
