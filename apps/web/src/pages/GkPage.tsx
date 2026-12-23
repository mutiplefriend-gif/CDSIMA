import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  GK_BRANCHES,
  GK_CHAPTER_INVENTORY,
  getGkInventoryStats,
  type AttemptScoreSummary,
  type GkBranchId,
} from '@cdsima/shared';
import { AlertTriangle, Bookmark, BookOpen, CheckCircle2, Clock } from 'lucide-react';
import {
  AUTHORED_GK_CHAPTERS,
  findAuthoredGkChapter,
  getBalancedGkMockQuestions,
  getDailyGkQuestions,
  getGkQuestionsByBranch,
} from '../features/gk/chapters/index.js';
import { GkChapterView } from '../features/gk/GkChapterView.js';
import { GkTestRunner, type GkMarkingMode } from '../features/gk/GkTestRunner.js';
import { CurrentAffairsHub } from '../features/gk/CurrentAffairsHub.js';
import { Alert, Badge, Button, Card, CardHeader } from '../components/ui/index.js';

const GK_REVISED_KEY = 'cdsima_gk_revised_v1';
const GK_BOOKMARKS_KEY = 'cdsima_gk_bookmarks_v1';
const GK_NOTES_KEY = 'cdsima_gk_notes_v1';
const GK_SCORES_KEY = 'cdsima_gk_scores_v1';
const GK_WEAK_KEY = 'cdsima_gk_weak_branches_v1';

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
    // Ignore storage quota/availability errors
  }
}

export function GkPage() {
  const { section } = useParams<{ section?: string }>();
  const [revisedMap, setRevisedMap] = useState<Record<string, boolean>>(() =>
    loadJson(GK_REVISED_KEY, {}),
  );
  const [bookmarkMap, setBookmarkMap] = useState<Record<string, boolean>>(() =>
    loadJson(GK_BOOKMARKS_KEY, {}),
  );
  const [notesMap, setNotesMap] = useState<Record<string, string>>(() =>
    loadJson(GK_NOTES_KEY, {}),
  );
  const [scoresMap, setScoresMap] = useState<Record<string, number>>(() =>
    loadJson(GK_SCORES_KEY, {}),
  );
  const [weakBranches, setWeakBranches] = useState<GkBranchId[]>(() =>
    loadJson(GK_WEAK_KEY, []),
  );

  const [activeFilter, setActiveFilter] = useState<GkBranchId | 'all' | 'bookmarked'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [mockMode, setMockMode] = useState<'120_official' | '100_practice'>('120_official');
  const [subjectTestBranch, setSubjectTestBranch] = useState<GkBranchId>('indian_history');

  const stats = useMemo(() => getGkInventoryStats(), []);
  const mock120 = useMemo(() => getBalancedGkMockQuestions(120), []);
  const mock100 = useMemo(() => getBalancedGkMockQuestions(100), []);
  const todayIso = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const dailyQs = useMemo(() => getDailyGkQuestions(todayIso, 10), [todayIso]);

  function toggleRevised(slug: string) {
    setRevisedMap((prev) => {
      const next = { ...prev, [slug]: !prev[slug] };
      saveJson(GK_REVISED_KEY, next);
      return next;
    });
  }

  function toggleBookmark(slug: string) {
    setBookmarkMap((prev) => {
      const next = { ...prev, [slug]: !prev[slug] };
      saveJson(GK_BOOKMARKS_KEY, next);
      return next;
    });
  }

  function saveNote(slug: string, text: string) {
    setNotesMap((prev) => {
      const next = { ...prev, [slug]: text };
      saveJson(GK_NOTES_KEY, next);
      return next;
    });
  }

  function recordTestScore(key: string, summary: AttemptScoreSummary, weak: GkBranchId[]) {
    setScoresMap((prev) => {
      const next = { ...prev, [key]: summary.accuracyPct };
      saveJson(GK_SCORES_KEY, next);
      return next;
    });
    if (weak.length > 0) {
      setWeakBranches((prev) => {
        const merged = [...new Set([...prev, ...weak])];
        saveJson(GK_WEAK_KEY, merged);
        return merged;
      });
    }
  }

  if (section) {
    const authored = findAuthoredGkChapter(section);
    if (authored) {
      return (
        <GkChapterView
          chapter={authored}
          isRevised={Boolean(revisedMap[authored.slug])}
          isBookmarked={Boolean(bookmarkMap[authored.slug])}
          noteText={notesMap[authored.slug] ?? ''}
          onToggleRevised={toggleRevised}
          onToggleBookmark={toggleBookmark}
          onSaveNote={saveNote}
          onTestEvaluated={recordTestScore}
        />
      );
    }

    if (section === 'current-affairs') {
      return (
        <div className="space-y-4">
          <Link to="/gk">
            <Button variant="outline" size="sm">
              Back to GK Academy
            </Button>
          </Link>
          <CurrentAffairsHub />
        </div>
      );
    }

    if (section === 'mock-test') {
      const activeQuestions = mockMode === '120_official' ? mock120 : mock100;
      const markingMode: GkMarkingMode =
        mockMode === '120_official' ? 'official_120_100' : 'practice_1_mark';
      return (
        <div className="space-y-6">
          <Card padding="lg" className="border-t-4 border-t-olive-700">
            <h1 className="text-2xl font-bold text-navy-900">Full-Length CDS GK Mock Test</h1>
            <p className="mt-1 text-sm text-slate-600">
              Choose between the <strong>official UPSC pattern (120 Qs, 100 marks, 2 hrs)</strong>{' '}
              and the <strong>100-question 1-mark practice mode</strong>. Both accumulate scores
              exactly without pre-rounding individual questions.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button
                type="button"
                variant={mockMode === '120_official' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setMockMode('120_official')}
              >
                Official 120 Qs / 100 Marks
              </Button>
              <Button
                type="button"
                variant={mockMode === '100_practice' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setMockMode('100_practice')}
              >
                100 Qs / 1 Mark Each
              </Button>
              <Link to="/gk">
                <Button variant="ghost" size="sm">
                  Back to GK Academy
                </Button>
              </Link>
            </div>
          </Card>
          <GkTestRunner
            key={mockMode}
            title={
              mockMode === '120_official'
                ? 'Official-Format Full CDS GK Mock (120 Questions • 120 Min)'
                : '100-Question CDS GK Practice Mock (100 Marks • 120 Min)'
            }
            questions={activeQuestions}
            markingMode={markingMode}
            timedSeconds={7200}
            onEvaluated={(s, w) => recordTestScore(`mock-${mockMode}`, s, w)}
          />
        </div>
      );
    }

    if (section === 'subject-test') {
      const qs = getGkQuestionsByBranch(subjectTestBranch);
      const label = GK_BRANCHES.find((b) => b.id === subjectTestBranch)?.label ?? subjectTestBranch;
      return (
        <div className="space-y-6">
          <Card padding="lg" className="border-t-4 border-t-navy-900">
            <h1 className="text-2xl font-bold text-navy-900">Subject-Wise GK Test</h1>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <select
                aria-label="Select GK subject branch"
                value={subjectTestBranch}
                onChange={(e) => setSubjectTestBranch(e.target.value as GkBranchId)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                {GK_BRANCHES.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.label}
                  </option>
                ))}
              </select>
              <Link to="/gk">
                <Button variant="outline" size="sm">
                  Back to GK Academy
                </Button>
              </Link>
            </div>
          </Card>
          <GkTestRunner
            key={subjectTestBranch}
            title={`${label} — Timed Subject Test (${qs.length} Qs)`}
            questions={qs}
            markingMode="official_120_100"
            timedSeconds={Math.max(300, qs.length * 45)}
            onEvaluated={(s, w) => recordTestScore(`subject-${subjectTestBranch}`, s, w)}
          />
        </div>
      );
    }

    if (section === 'daily') {
      return (
        <div className="space-y-6">
          <Card padding="lg" className="border-t-4 border-t-olive-700">
            <h1 className="text-2xl font-bold text-navy-900">Daily GK Practice ({todayIso})</h1>
            <p className="mt-1 text-sm text-slate-600">
              10 deterministic rotating questions spanning History, Geography, Polity, Economy,
              Science, Environment &amp; Defence.
            </p>
            <div className="mt-4">
              <Link to="/gk">
                <Button variant="outline" size="sm">
                  Back to GK Academy
                </Button>
              </Link>
            </div>
          </Card>
          <GkTestRunner
            title={`Daily 10-Question GK Drill (${todayIso})`}
            questions={dailyQs}
            markingMode="official_120_100"
            timedSeconds={600}
            onEvaluated={(s, w) => recordTestScore(`daily-${todayIso}`, s, w)}
          />
        </div>
      );
    }

    if (section === 'quick-notes') {
      return (
        <div className="space-y-6">
          <Card padding="lg" className="border-t-4 border-t-navy-900">
            <h1 className="text-2xl font-bold text-navy-900">GK Quick Revision Sheets</h1>
            <p className="mt-1 text-sm text-slate-600">
              Aggregated key facts &amp; revision notes from all {AUTHORED_GK_CHAPTERS.length}{' '}
              authored chapters.
            </p>
            <div className="mt-4">
              <Link to="/gk">
                <Button variant="outline" size="sm">
                  Back to GK Academy
                </Button>
              </Link>
            </div>
          </Card>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {AUTHORED_GK_CHAPTERS.map((ch) => (
              <Card key={ch.syllabusCode}>
                <CardHeader title={ch.title} subtitle={`${ch.branchLabel} • ${ch.syllabusCode}`} />
                <ul className="list-disc pl-5 space-y-1 text-xs text-slate-700">
                  {ch.part19RevisionNotes.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        </div>
      );
    }
  }

  const branchParam =
    section && GK_BRANCHES.some((b) => b.id === section)
      ? (section as GkBranchId)
      : activeFilter;

  const qLower = searchQuery.trim().toLowerCase();
  const filteredChapters = GK_CHAPTER_INVENTORY.filter((ch) => {
    if (branchParam === 'bookmarked' && !bookmarkMap[ch.slug]) return false;
    if (branchParam !== 'all' && branchParam !== 'bookmarked' && ch.branch !== branchParam) {
      return false;
    }
    if (
      qLower &&
      !`${ch.title} ${ch.syllabusCode} ${ch.summary} ${ch.subtopics.join(' ')}`
        .toLowerCase()
        .includes(qLower)
    ) {
      return false;
    }
    return true;
  });

  const revisedCount = AUTHORED_GK_CHAPTERS.filter((c) => revisedMap[c.slug]).length;
  const bookmarkedCount = AUTHORED_GK_CHAPTERS.filter((c) => bookmarkMap[c.slug]).length;
  const lowScoringEntries = Object.entries(scoresMap).filter(([, acc]) => acc < 60);

  return (
    <div className="space-y-6">
      <Card padding="lg" className="border-t-4 border-t-navy-900">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <Badge tone="olive">11 Branches • {stats.totalSubtopics} Subtopics</Badge>
          <Badge tone="navy">
            {stats.authoredChapters} / {stats.totalChapters} Chapters Authored
          </Badge>
          <Badge tone="neutral">Revised: {revisedCount} / {stats.authoredChapters} (local)</Badge>
          <Badge tone="neutral">Bookmarked: {bookmarkedCount}</Badge>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-navy-900">
          CDS General Knowledge Academy
        </h1>
        <p className="mt-2 text-sm text-slate-600 max-w-3xl leading-relaxed">
          Covers History, World History &amp; Culture, Indian &amp; World Geography, Polity,
          Economy, Physics, Chemistry, Biology, Environment, Defence Awareness, and a dedicated
          Current Affairs Hub — {stats.officialCount} official-format chapters and{' '}
          {stats.supplementaryCount} supplementary foundation chapters.
        </p>

        <Alert tone="info" title="Official UPSC Exam Pattern Verification & Honest Status" className="mt-4">
          Verified against UPSC CDS guidelines (<code>upsc.gov.in</code>): the official CDS GK
          written paper contains <strong>120 MCQs for 100 marks in 2 hours</strong> with{' '}
          <strong>1/3 negative marking</strong> (not 100 questions). Our Mock Test supports{' '}
          <strong>both</strong> Official 120-Q/100-mark mode and 100-Q/1-mark practice mode. All{' '}
          <strong>360 chapter questions</strong> are labeled <code>original_practice</code> (
          <strong>0 verified official PYQs</strong> bundled yet). Progress, bookmarks, and notes
          persist locally in your browser.
        </Alert>

        <div className="mt-5 flex flex-wrap gap-2.5">
          <Link to="/gk/current-affairs">
            <Button variant="olive" size="sm">
              Current Affairs Hub
            </Button>
          </Link>
          <Link to="/gk/mock-test">
            <Button variant="primary" size="sm">
              Full Mock Test (120 / 100 Qs)
            </Button>
          </Link>
          <Link to="/gk/subject-test">
            <Button variant="outline" size="sm">
              Subject-Wise Test
            </Button>
          </Link>
          <Link to="/gk/daily">
            <Button variant="outline" size="sm">
              Daily GK Practice (10 Qs)
            </Button>
          </Link>
          <Link to="/gk/quick-notes">
            <Button variant="outline" size="sm">
              Quick Revision Sheets
            </Button>
          </Link>
        </div>
      </Card>

      {weakBranches.length > 0 || lowScoringEntries.length > 0 ? (
        <Alert tone="warning" title="Weak Areas Detected (Local Test Attempts < 60% Accuracy)">
          <div className="flex flex-wrap gap-2 mt-1 text-xs font-mono">
            {weakBranches.map((wb) => (
              <span key={wb} className="inline-flex items-center gap-1">
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                {GK_BRANCHES.find((b) => b.id === wb)?.shortLabel ?? wb}
              </span>
            ))}
            {lowScoringEntries.map(([slug, acc]) => (
              <span key={slug}>
                {slug}: {acc}%
              </span>
            ))}
          </div>
        </Alert>
      ) : null}

      <div className="space-y-3">
        <input
          aria-label="Search GK chapters"
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search chapters, syllabus codes, or subtopics..."
          className="w-full md:max-w-md rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
        />
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="GK subject branches">
          <button
            type="button"
            role="tab"
            aria-selected={branchParam === 'all'}
            onClick={() => setActiveFilter('all')}
            className={[
              'rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium border transition-colors',
              branchParam === 'all'
                ? 'bg-navy-900 text-white border-navy-900'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50',
            ].join(' ')}
          >
            All ({stats.totalChapters})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={branchParam === 'bookmarked'}
            onClick={() => setActiveFilter('bookmarked')}
            className={[
              'rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium border transition-colors',
              branchParam === 'bookmarked'
                ? 'bg-navy-900 text-white border-navy-900'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50',
            ].join(' ')}
          >
            Bookmarked ({bookmarkedCount})
          </button>
          {stats.byBranch.map((b) => (
            <button
              key={b.id}
              type="button"
              role="tab"
              aria-selected={branchParam === b.id}
              onClick={() => setActiveFilter(b.id)}
              className={[
                'rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium border transition-colors',
                branchParam === b.id
                  ? 'bg-navy-900 text-white border-navy-900'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50',
              ].join(' ')}
            >
              {b.shortLabel} ({b.authoredChapters}/{b.totalChapters})
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredChapters.length === 0 ? (
          <Card>
            <p className="text-sm text-slate-600">No GK chapters match your current filter.</p>
          </Card>
        ) : (
          filteredChapters.map((ch) => {
            const isRevised = Boolean(revisedMap[ch.slug]);
            const isBm = Boolean(bookmarkMap[ch.slug]);
            return (
              <Card key={ch.syllabusCode} className="flex flex-col justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-1.5 mb-2">
                    <Badge tone="neutral">{ch.syllabusCode}</Badge>
                    <Badge tone={ch.classification === 'official' ? 'olive' : 'saffron'}>
                      {ch.classification}
                    </Badge>
                    <Badge tone="navy">20-Part Authored</Badge>
                    {isRevised ? (
                      <Badge tone="olive">
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        Revised
                      </Badge>
                    ) : null}
                    {isBm ? (
                      <Badge tone="neutral">
                        <Bookmark className="h-3 w-3" aria-hidden="true" />
                        Saved
                      </Badge>
                    ) : null}
                  </div>
                  <h2 className="font-semibold text-navy-900">{ch.title}</h2>
                  <p className="mt-1 text-sm text-slate-600">{ch.summary}</p>
                </div>
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                  <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {ch.estimatedMinutes} min • {ch.level.replace('_', ' ')}
                  </span>
                  <Link to={`/gk/${ch.slug}`}>
                    <Button variant="primary" size="sm">
                      <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      Study Chapter
                    </Button>
                  </Link>
                </div>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
