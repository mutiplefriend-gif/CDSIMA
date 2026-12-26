import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  MATH_BRANCHES,
  MATH_CHAPTER_INVENTORY,
  getMathInventoryStats,
  type MathBranchId,
} from '@cdsima/shared';
import { BookOpen, CheckCircle2, Clock } from 'lucide-react';
import { useAuth } from '../features/auth/AuthContext.js';
import {
  AUTHORED_MATH_CHAPTERS,
  findAuthoredMathChapter,
  getMixedTopicMathTest,
} from '../features/math/chapters/index.js';
import { MathChapterView } from '../features/math/MathChapterView.js';
import { MathTestRunner } from '../features/math/MathTestRunner.js';
import {
  fetchStudyProgress,
  migrateStudySubject,
  updateStudyChapter,
} from '../features/study/studyApi.js';
import { Alert, Badge, Button, Card, CardHeader } from '../components/ui/index.js';

const REVISED_STORAGE_KEY = 'cdsima_math_revised_v1';

function loadGuestRevised(): Record<string, boolean> {
  try {
    const raw = window.localStorage.getItem(REVISED_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

function saveGuestRevised(next: Record<string, boolean>) {
  try {
    window.localStorage.setItem(REVISED_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors gracefully
  }
}

function clearGuestRevised() {
  try {
    window.localStorage.removeItem(REVISED_STORAGE_KEY);
  } catch {
    // Ignore storage errors gracefully
  }
}

export function MathPage() {
  const { section } = useParams<{ section?: string }>();
  const { user } = useAuth();
  const userId = user?.id;
  const isAuthenticated = Boolean(userId);
  const [revisedMap, setRevisedMap] = useState<Record<string, boolean>>(() =>
    isAuthenticated ? {} : loadGuestRevised(),
  );
  const [activeFilter, setActiveFilter] = useState<MathBranchId | 'all'>('all');
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'error'>('idle');
  const [syncError, setSyncError] = useState<string | null>(null);

  const loadServerProgress = useCallback(async () => {
    if (!isAuthenticated || !userId) {
      setRevisedMap(loadGuestRevised());
      setSyncStatus('idle');
      setSyncError(null);
      return;
    }
    setSyncStatus('syncing');
    setSyncError(null);
    try {
      const guestData = loadGuestRevised();
      const guestChapters = Object.entries(guestData)
        .filter(([, val]) => Boolean(val))
        .map(([chapterSlug]) => ({ chapterSlug, isRevised: true }));
      if (guestChapters.length > 0) {
        await migrateStudySubject('mathematics', {
          chapters: guestChapters,
          weakBranches: [],
          vocabItems: [],
        });
        clearGuestRevised();
      }

      const data = await fetchStudyProgress('mathematics');
      const nextMap: Record<string, boolean> = {};
      for (const ch of data.chapters) {
        if (ch.isRevised) nextMap[ch.chapterSlug] = true;
      }
      setRevisedMap(nextMap);
      setSyncStatus('synced');
    } catch (err) {
      setSyncStatus('error');
      setSyncError(err instanceof Error ? err.message : 'Unable to sync Mathematics progress.');
    }
  }, [isAuthenticated, userId]);

  useEffect(() => {
    void loadServerProgress();
  }, [loadServerProgress]);

  const stats = useMemo(() => getMathInventoryStats(), []);
  const mixedQuestions = useMemo(() => getMixedTopicMathTest(), []);

  function toggleRevised(slug: string) {
    const nextVal = !revisedMap[slug];
    setRevisedMap((prev) => {
      const next = { ...prev, [slug]: nextVal };
      if (!isAuthenticated) {
        saveGuestRevised(next);
      }
      return next;
    });
    if (isAuthenticated) {
      setSyncError(null);
      void updateStudyChapter('mathematics', slug, { isRevised: nextVal }).catch((err) => {
        setSyncError(
          err instanceof Error ? err.message : 'Failed to save Mathematics progress to server.',
        );
      });
    }
  }

  // Render full 20-part chapter if section matches an authored chapter slug
  if (section) {
    const authored = findAuthoredMathChapter(section);
    if (authored) {
      return (
        <MathChapterView
          chapter={authored}
          isRevised={Boolean(revisedMap[authored.slug])}
          onToggleRevised={toggleRevised}
        />
      );
    }

    if (section === 'formulas') {
      return (
        <div className="space-y-6">
          <Card padding="lg" className="border-t-4 border-t-navy-900">
            <h1 className="text-2xl font-bold text-navy-900">Mathematics Formula Sheets</h1>
            <p className="mt-1 text-sm text-slate-600">
              Aggregated strictly from authored chapters ({AUTHORED_MATH_CHAPTERS.length} /{' '}
              {stats.totalChapters} chapters authored so far).
            </p>
            <div className="mt-4">
              <Link to="/mathematics">
                <Button variant="outline" size="sm">
                  Back to Mathematics Academy
                </Button>
              </Link>
            </div>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {AUTHORED_MATH_CHAPTERS.map((ch) => (
              <Card key={ch.syllabusCode}>
                <CardHeader title={ch.title} subtitle={`${ch.branchLabel} • ${ch.syllabusCode}`} />
                <div className="space-y-2">
                  {ch.part7Formulas.map((f) => (
                    <div key={f.label} className="rounded-lg bg-slate-50 border border-slate-200 p-2.5">
                      <p className="text-xs text-slate-500 font-medium">{f.label}</p>
                      <p className="font-mono text-sm font-semibold text-navy-900">{f.expression}</p>
                    </div>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        </div>
      );
    }

    if (section === 'mixed-test') {
      return (
        <div className="space-y-6">
          <Card padding="lg" className="border-t-4 border-t-olive-700">
            <h1 className="text-2xl font-bold text-navy-900">Mixed-Topic CDS Maths Practice Test</h1>
            <p className="mt-1 text-sm text-slate-600">
              {mixedQuestions.length} original CDS-level questions spanning Arithmetic, Algebra,
              Trigonometry, Geometry, Mensuration, and Statistics (2 per branch).
            </p>
            <div className="mt-4">
              <Link to="/mathematics">
                <Button variant="outline" size="sm">
                  Back to Mathematics Academy
                </Button>
              </Link>
            </div>
          </Card>

          <MathTestRunner
            title="Timed Mixed-Topic Practice (All 6 Branches)"
            questions={mixedQuestions}
            timedSeconds={900}
          />
        </div>
      );
    }
  }

  const branchParam =
    section && MATH_BRANCHES.some((b) => b.id === section)
      ? (section as MathBranchId)
      : activeFilter;

  const filteredChapters =
    branchParam === 'all'
      ? MATH_CHAPTER_INVENTORY
      : MATH_CHAPTER_INVENTORY.filter((c) => c.branch === branchParam);

  const revisedCount = AUTHORED_MATH_CHAPTERS.filter((c) => revisedMap[c.slug]).length;

  return (
    <div className="space-y-6">
      <Card padding="lg" className="border-t-4 border-t-navy-900">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <Badge tone="olive">6 Official Branches</Badge>
          <Badge tone="navy">
            {stats.authoredChapters} / {stats.totalChapters} Chapters Authored
          </Badge>
          <Badge tone="neutral">
            Revised: {revisedCount} / {stats.authoredChapters}
          </Badge>
          {syncStatus === 'synced' ? <Badge tone="olive">Account Synced</Badge> : null}
          {syncStatus === 'syncing' ? <Badge tone="neutral">Syncing…</Badge> : null}
        </div>
        {syncError ? (
          <Alert tone="error" title="Sync Notice" className="mb-3">
            {syncError}{' '}
            <button
              type="button"
              className="underline font-semibold"
              onClick={() => void loadServerProgress()}
            >
              Retry sync
            </button>
          </Alert>
        ) : null}
        <h1 className="text-2xl sm:text-3xl font-bold text-navy-900">
          CDS Elementary Mathematics Academy
        </h1>
        <p className="mt-2 text-sm text-slate-600 max-w-3xl leading-relaxed">
          Complete 42-chapter inventory mapped across all 6 UPSC CDS branches ({stats.officialCount}{' '}
          official, {stats.supplementaryCount} supplementary). Every authored chapter implements the
          mandatory 20-part structure with mathematically verified answers and interactive CDS 1/3
          negative-marking tests.
        </p>

        <Alert tone="info" title="Honest Syllabus Coverage Status" className="mt-4">
          All <strong>{stats.authoredChapters} / {stats.totalChapters} chapters</strong> across all
          6 branches are authored in full 20-part format with verified original practice questions
          and CDS 1/3 negative-marking chapter tests. Authentic official UPSC PYQs are{' '}
          <strong>not yet extracted/bundled</strong>; chapter progress is saved locally in your{' '}
          browser.
        </Alert>

        <div className="mt-5 flex flex-wrap gap-2.5">
          <Link to="/mathematics/formulas">
            <Button variant="outline" size="sm">
              Formula Sheets
            </Button>
          </Link>
          <Link to="/mathematics/mixed-test">
            <Button variant="primary" size="sm">
              Timed Mixed-Topic Test ({mixedQuestions.length} Qs)
            </Button>
          </Link>
        </div>
      </Card>

      {/* Branch filter tabs */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Mathematics branches">
        <button
          type="button"
          role="tab"
          aria-selected={branchParam === 'all'}
          onClick={() => setActiveFilter('all')}
          className={[
            'rounded-lg px-3 py-1.5 text-sm font-medium border transition-colors',
            branchParam === 'all'
              ? 'bg-navy-900 text-white border-navy-900'
              : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50',
          ].join(' ')}
        >
          All ({stats.totalChapters})
        </button>
        {stats.byBranch.map((b) => (
          <button
            key={b.id}
            type="button"
            role="tab"
            aria-selected={branchParam === b.id}
            onClick={() => setActiveFilter(b.id)}
            className={[
              'rounded-lg px-3 py-1.5 text-sm font-medium border transition-colors',
              branchParam === b.id
                ? 'bg-navy-900 text-white border-navy-900'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50',
            ].join(' ')}
          >
            {b.label} ({b.authoredChapters}/{b.totalChapters})
          </button>
        ))}
      </div>

      {/* Chapter grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredChapters.map((ch) => {
          const isAuthored = ch.status === 'authored';
          const isRevised = Boolean(revisedMap[ch.slug]);
          return (
            <Card key={ch.syllabusCode} className="flex flex-col justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-1.5 mb-2">
                  <Badge tone="neutral">{ch.syllabusCode}</Badge>
                  <Badge tone={ch.classification === 'official' ? 'olive' : 'saffron'}>
                    {ch.classification}
                  </Badge>
                  <Badge tone={isAuthored ? 'navy' : 'neutral'}>
                    {isAuthored ? '20-Part Authored' : 'Planned'}
                  </Badge>
                  {isRevised ? (
                    <Badge tone="olive">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      Revised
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
                {isAuthored ? (
                  <Link to={`/mathematics/${ch.slug}`}>
                    <Button variant="primary" size="sm">
                      <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      Study Chapter
                    </Button>
                  </Link>
                ) : (
                  <span className="text-xs font-medium text-slate-500">Content planned</span>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
