import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ENGLISH_BRANCHES,
  ENGLISH_CHAPTER_INVENTORY,
  getEnglishInventoryStats,
  type AttemptScoreSummary,
  type EnglishBranchId,
} from '@cdsima/shared';
import { AlertTriangle, BookOpen, CheckCircle2, Clock } from 'lucide-react';
import { useAuth } from '../features/auth/AuthContext.js';
import {
  AUTHORED_ENGLISH_CHAPTERS,
  findAuthoredEnglishChapter,
  getMixedTopicEnglishTest,
} from '../features/english/chapters/index.js';
import { EnglishChapterView } from '../features/english/EnglishChapterView.js';
import { EnglishTestRunner } from '../features/english/EnglishTestRunner.js';
import { VocabTrainer } from '../features/english/VocabTrainer.js';
import {
  fetchStudyProgress,
  migrateStudySubject,
  updateStudyChapter,
} from '../features/study/studyApi.js';
import { Alert, Badge, Button, Card, CardHeader } from '../components/ui/index.js';

const REVISED_KEY = 'cdsima_english_revised_v1';
const SCORES_KEY = 'cdsima_english_scores_v1';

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
    // Ignore storage error
  }
}

function clearGuestKeys() {
  try {
    window.localStorage.removeItem(REVISED_KEY);
    window.localStorage.removeItem(SCORES_KEY);
  } catch {
    // Ignore storage error
  }
}

export function EnglishPage() {
  const { section } = useParams<{ section?: string }>();
  const { user } = useAuth();
  const userId = user?.id;
  const isAuthenticated = Boolean(userId);
  const [revisedMap, setRevisedMap] = useState<Record<string, boolean>>(() =>
    isAuthenticated ? {} : loadJson(REVISED_KEY, {}),
  );
  const [scoresMap, setScoresMap] = useState<Record<string, number>>(() =>
    isAuthenticated ? {} : loadJson(SCORES_KEY, {}),
  );
  const [activeFilter, setActiveFilter] = useState<EnglishBranchId | 'all'>('all');
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'error'>('idle');
  const [syncError, setSyncError] = useState<string | null>(null);

  const loadServerProgress = useCallback(async () => {
    if (!isAuthenticated || !userId) {
      setRevisedMap(loadJson(REVISED_KEY, {}));
      setScoresMap(loadJson(SCORES_KEY, {}));
      setSyncStatus('idle');
      setSyncError(null);
      return;
    }
    setSyncStatus('syncing');
    setSyncError(null);
    try {
      const guestRev = loadJson<Record<string, boolean>>(REVISED_KEY, {});
      const guestScores = loadJson<Record<string, number>>(SCORES_KEY, {});
      const slugs = new Set([...Object.keys(guestRev), ...Object.keys(guestScores)]);
      const chapters = [...slugs]
        .filter((slug) => Boolean(guestRev[slug]) || typeof guestScores[slug] === 'number')
        .map((chapterSlug) => ({
          chapterSlug,
          isRevised: Boolean(guestRev[chapterSlug]),
          lastAccuracyPct: typeof guestScores[chapterSlug] === 'number' ? guestScores[chapterSlug] : null,
        }));
      if (chapters.length > 0) {
        await migrateStudySubject('english', { chapters, weakBranches: [], vocabItems: [] });
        clearGuestKeys();
      }

      const data = await fetchStudyProgress('english');
      const nextRev: Record<string, boolean> = {};
      const nextScores: Record<string, number> = {};
      for (const ch of data.chapters) {
        if (ch.isRevised) nextRev[ch.chapterSlug] = true;
        if (ch.lastAccuracyPct !== null) nextScores[ch.chapterSlug] = ch.lastAccuracyPct;
      }
      setRevisedMap(nextRev);
      setScoresMap(nextScores);
      setSyncStatus('synced');
    } catch (err) {
      setSyncStatus('error');
      setSyncError(err instanceof Error ? err.message : 'Unable to sync English progress.');
    }
  }, [isAuthenticated, userId]);

  useEffect(() => {
    void loadServerProgress();
  }, [loadServerProgress]);

  const stats = useMemo(() => getEnglishInventoryStats(), []);
  const mixedQuestions = useMemo(() => getMixedTopicEnglishTest(), []);

  function toggleRevised(slug: string) {
    const nextVal = !revisedMap[slug];
    setRevisedMap((prev) => {
      const next = { ...prev, [slug]: nextVal };
      if (!isAuthenticated) {
        saveJson(REVISED_KEY, next);
      }
      return next;
    });
    if (isAuthenticated) {
      setSyncError(null);
      void updateStudyChapter('english', slug, { isRevised: nextVal }).catch((err) => {
        setSyncError(err instanceof Error ? err.message : 'Failed to save English progress.');
      });
    }
  }

  function recordTestScore(slug: string, summary: AttemptScoreSummary) {
    setScoresMap((prev) => {
      const next = { ...prev, [slug]: summary.accuracyPct };
      if (!isAuthenticated) {
        saveJson(SCORES_KEY, next);
      }
      return next;
    });
    if (isAuthenticated) {
      setSyncError(null);
      void updateStudyChapter('english', slug, { lastAccuracyPct: summary.accuracyPct }).catch(
        (err) => {
          setSyncError(err instanceof Error ? err.message : 'Failed to save English test score.');
        },
      );
    }
  }

  if (section) {
    const authored = findAuthoredEnglishChapter(section);
    if (authored) {
      return (
        <EnglishChapterView
          chapter={authored}
          isRevised={Boolean(revisedMap[authored.slug])}
          onToggleRevised={toggleRevised}
          onTestEvaluated={recordTestScore}
        />
      );
    }

    if (section === 'vocabulary-lab') {
      return (
        <div className="space-y-4">
          <Link to="/english">
            <Button variant="outline" size="sm">
              Back to English Academy
            </Button>
          </Link>
          <VocabTrainer />
        </div>
      );
    }

    if (section === 'rules') {
      return (
        <div className="space-y-6">
          <Card padding="lg" className="border-t-4 border-t-navy-900">
            <h1 className="text-2xl font-bold text-navy-900">English Quick Rule Sheets</h1>
            <p className="mt-1 text-sm text-slate-600">
              Aggregated from the {AUTHORED_ENGLISH_CHAPTERS.length} authored 20-part chapters.
            </p>
            <div className="mt-4">
              <Link to="/english">
                <Button variant="outline" size="sm">
                  Back to English Academy
                </Button>
              </Link>
            </div>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {AUTHORED_ENGLISH_CHAPTERS.map((ch) => (
              <Card key={ch.syllabusCode}>
                <CardHeader title={ch.title} subtitle={`${ch.branchLabel} • ${ch.syllabusCode}`} />
                <div className="space-y-2 text-sm">
                  {ch.part7RulesAndStructures.map((r) => (
                    <div key={r.label} className="rounded-lg bg-slate-50 border border-slate-200 p-2.5">
                      <p className="font-semibold text-navy-900 text-xs">{r.label}</p>
                      <p className="font-mono text-xs text-slate-600">{r.structure}</p>
                      <p className="text-xs text-olive-800 mt-0.5">✓ {r.correctExample}</p>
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
            <h1 className="text-2xl font-bold text-navy-900">Timed Mixed-Topic English Test</h1>
            <p className="mt-1 text-sm text-slate-600">
              {mixedQuestions.length} original CDS-level questions spanning Grammar, Vocabulary,
              Usage, and Reading Comprehension.
            </p>
            <div className="mt-4">
              <Link to="/english">
                <Button variant="outline" size="sm">
                  Back to English Academy
                </Button>
              </Link>
            </div>
          </Card>
          <EnglishTestRunner
            title="Timed Mixed-Topic English Practice (All 4 Branches)"
            questions={mixedQuestions}
            timedSeconds={1800}
            onEvaluated={(summary) => recordTestScore('mixed-test', summary)}
          />
        </div>
      );
    }
  }

  const branchParam =
    section && ENGLISH_BRANCHES.some((b) => b.id === section)
      ? (section as EnglishBranchId)
      : activeFilter;

  const filteredChapters =
    branchParam === 'all'
      ? ENGLISH_CHAPTER_INVENTORY
      : ENGLISH_CHAPTER_INVENTORY.filter((c) => c.branch === branchParam);

  const weakChapters = Object.entries(scoresMap).filter(([, acc]) => acc < 60);
  const revisedCount = AUTHORED_ENGLISH_CHAPTERS.filter((c) => revisedMap[c.slug]).length;

  return (
    <div className="space-y-6">
      <Card padding="lg" className="border-t-4 border-t-navy-900">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <Badge tone="olive">4 Branches • {stats.totalSubtopics} Subtopics</Badge>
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
          CDS English Academy
        </h1>
        <p className="mt-2 text-sm text-slate-600 max-w-3xl leading-relaxed">
          Mapped to the official UPSC CDS English standard (<em>&ldquo;understanding of English and
          workmanlike use of words&rdquo;</em> — 100 marks, ~120 MCQs, 2 hours, 1/3 negative
          marking). Includes {stats.officialCount} official-format chapters and{' '}
          {stats.supplementaryCount} supplementary foundation chapters.
        </p>

        <Alert tone="info" title="Honest Syllabus Coverage Status" className="mt-4">
          All <strong>{stats.authoredChapters} / {stats.totalChapters} 20-part chapters</strong>{' '}
          across all 4 branches are genuinely authored with Hindi beginner tips, 270 unique{' '}
          <code>original_practice</code> questions, and exact <code>100/120</code> CDS scoring.
          Official UPSC English PYQs are not yet bundled (0 verified PYQs); chapter progress is
          saved locally in your browser.
        </Alert>

        <div className="mt-5 flex flex-wrap gap-2.5">
          <Link to="/english/vocabulary-lab">
            <Button variant="olive" size="sm">
              Vocabulary Revision Lab
            </Button>
          </Link>
          <Link to="/english/rules">
            <Button variant="outline" size="sm">
              Quick Rule Sheets
            </Button>
          </Link>
          <Link to="/english/mixed-test">
            <Button variant="primary" size="sm">
              Timed Mixed Test ({mixedQuestions.length} Qs)
            </Button>
          </Link>
        </div>
      </Card>

      {weakChapters.length > 0 ? (
        <Alert tone="warning" title="Weak Areas Detected (Local Test Attempts < 60% Accuracy)">
          <div className="flex flex-wrap gap-2 mt-1">
            {weakChapters.map(([slug, acc]) => (
              <span key={slug} className="inline-flex items-center gap-1 font-mono text-xs">
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                {slug}: {acc}%
              </span>
            ))}
          </div>
        </Alert>
      ) : null}

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="English branches">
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
                  <Link to={`/english/${ch.slug}`}>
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
