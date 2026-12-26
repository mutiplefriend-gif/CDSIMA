import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  DEFENCE_CHAPTER_INVENTORY,
  DEFENCE_EXERCISES,
  DEFENCE_GLOSSARY,
  DEFENCE_INSTITUTIONS,
  EXISTING_GK_DEFENCE_LINKS,
  TRI_SERVICE_RANKS,
  getDefenceInventoryStats,
  type AttemptScoreSummary,
  type DefenceServiceScope,
  type DefenceStudentProgressDTO,
} from '@cdsima/shared';
import { Bookmark, BookOpen, CheckCircle2, Clock, ExternalLink } from 'lucide-react';
import { useAuth } from '../features/auth/AuthContext.js';
import {
  AUTHORED_DEFENCE_CHAPTERS,
  findAuthoredDefenceChapter,
  getAllDefenceQuestions,
} from '../features/defence/chapters/index.js';
import { DefenceChapterView, DefenceTestRunner } from '../features/defence/DefenceChapterView.js';
import { RICH_VERIFIED_CA_SEED } from '../features/currentAffairs/richCaData.js';
import { Alert, Badge, Button, Card, CardHeader } from '../components/ui/index.js';

const DEF_REV_KEY = 'cdsima_defence_revised_v1';
const DEF_BM_KEY = 'cdsima_defence_bookmarks_v1';
const DEF_NOTES_KEY = 'cdsima_defence_notes_v1';
const DEF_SCORES_KEY = 'cdsima_defence_scores_v1';

function scopedKey(base: string, userId?: string): string {
  return userId ? `${base}_${userId}` : `${base}_guest`;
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

export function DefencePage() {
  const { section } = useParams<{ section?: string }>();
  const { user } = useAuth();
  const userId = user?.id;
  const isAuthenticated = Boolean(userId);

  const [revisedMap, setRevisedMap] = useState<Record<string, boolean>>({});
  const [bookmarkMap, setBookmarkMap] = useState<Record<string, boolean>>({});
  const [notesMap, setNotesMap] = useState<Record<string, string>>({});
  const [scoresMap, setScoresMap] = useState<Record<string, number>>({});
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'error'>('idle');
  const [syncError, setSyncError] = useState<string | null>(null);

  // Load user-scoped local cache on user switch, then overwrite with authoritative MongoDB state if authenticated
  useEffect(() => {
    setRevisedMap(loadJson(scopedKey(DEF_REV_KEY, userId), {}));
    setBookmarkMap(loadJson(scopedKey(DEF_BM_KEY, userId), {}));
    setNotesMap(loadJson(scopedKey(DEF_NOTES_KEY, userId), {}));
    setScoresMap(loadJson(scopedKey(DEF_SCORES_KEY, userId), {}));
    setSyncError(null);
  }, [userId]);

  const loadServerProgress = useCallback(async () => {
    if (!isAuthenticated || !userId) {
      setSyncStatus('idle');
      return;
    }
    setSyncStatus('syncing');
    setSyncError(null);
    try {
      // Safe non-overwriting guest-to-account migration (clears guest keys only AFTER server succeeds)
      const gRev = loadJson<Record<string, boolean>>(scopedKey(DEF_REV_KEY, undefined), {});
      const gBm = loadJson<Record<string, boolean>>(scopedKey(DEF_BM_KEY, undefined), {});
      const gNotes = loadJson<Record<string, string>>(scopedKey(DEF_NOTES_KEY, undefined), {});
      const gScores = loadJson<Record<string, number>>(scopedKey(DEF_SCORES_KEY, undefined), {});
      const gSlugs = new Set([
        ...Object.keys(gRev),
        ...Object.keys(gBm),
        ...Object.keys(gNotes),
        ...Object.keys(gScores),
      ]);
      const guestChapters = [...gSlugs]
        .filter(
          (slug) =>
            Boolean(gRev[slug]) ||
            Boolean(gBm[slug]) ||
            Boolean(gNotes[slug]?.trim()) ||
            typeof gScores[slug] === 'number',
        )
        .map((chapterSlug) => ({
          chapterSlug,
          isRevised: Boolean(gRev[chapterSlug]),
          isBookmarked: Boolean(gBm[chapterSlug]),
          noteText: gNotes[chapterSlug]?.trim() ? gNotes[chapterSlug] : null,
          lastAccuracyPct: typeof gScores[chapterSlug] === 'number' ? gScores[chapterSlug] : null,
        }));

      if (guestChapters.length > 0) {
        const migRes = await fetch('/api/defence/migrate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ chapters: guestChapters }),
        });
        if (migRes.ok) {
          try {
            window.localStorage.removeItem(scopedKey(DEF_REV_KEY, undefined));
            window.localStorage.removeItem(scopedKey(DEF_BM_KEY, undefined));
            window.localStorage.removeItem(scopedKey(DEF_NOTES_KEY, undefined));
            window.localStorage.removeItem(scopedKey(DEF_SCORES_KEY, undefined));
          } catch {
            // Ignore cleanup errors
          }
        }
      }

      const res = await fetch('/api/defence/progress', { credentials: 'include' });
      if (!res.ok) {
        setSyncStatus('error');
        setSyncError('Unable to sync Defence progress with the server.');
        return;
      }
      const data = (await res.json()) as DefenceStudentProgressDTO;
      const nextRev: Record<string, boolean> = {};
      const nextBm: Record<string, boolean> = {};
      const nextNotes: Record<string, string> = {};
      const nextScores: Record<string, number> = {};
      for (const ch of data.chapters) {
        if (ch.isRevised) nextRev[ch.chapterSlug] = true;
        if (ch.isBookmarked) nextBm[ch.chapterSlug] = true;
        if (ch.noteText) nextNotes[ch.chapterSlug] = ch.noteText;
        if (ch.lastAccuracyPct !== null) nextScores[ch.chapterSlug] = ch.lastAccuracyPct;
      }
      setRevisedMap(nextRev);
      setBookmarkMap(nextBm);
      setNotesMap(nextNotes);
      setScoresMap(nextScores);
      saveJson(scopedKey(DEF_REV_KEY, userId), nextRev);
      saveJson(scopedKey(DEF_BM_KEY, userId), nextBm);
      saveJson(scopedKey(DEF_NOTES_KEY, userId), nextNotes);
      saveJson(scopedKey(DEF_SCORES_KEY, userId), nextScores);
      setSyncStatus('synced');
    } catch {
      setSyncStatus('error');
      setSyncError('Network error while syncing Defence progress.');
    }
  }, [isAuthenticated, userId]);

  useEffect(() => {
    void loadServerProgress();
  }, [loadServerProgress]);

  const [serviceFilter, setServiceFilter] = useState<DefenceServiceScope | 'all'>('all');
  const [search, setSearch] = useState('');
  const [glossarySearch, setGlossarySearch] = useState('');
  const [rankGroupFilter, setRankGroupFilter] = useState<'all' | 'Commissioned Officer' | 'JCO / Equivalent' | 'Non-Commissioned / OR'>('all');

  const stats = useMemo(() => getDefenceInventoryStats(), []);
  const allQuestions = useMemo(() => getAllDefenceQuestions(), []);

  function toggleRevised(slug: string) {
    const nextVal = !revisedMap[slug];
    setRevisedMap((prev) => {
      const next = { ...prev, [slug]: nextVal };
      saveJson(scopedKey(DEF_REV_KEY, userId), next);
      return next;
    });
    if (isAuthenticated) {
      void fetch(`/api/defence/chapters/${encodeURIComponent(slug)}/completion`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ isRevised: nextVal }),
      }).then((res) => {
        if (!res.ok) setSyncError('Failed to save chapter completion to server.');
      }).catch(() => {
        setSyncError('Network error while saving chapter completion.');
      });
    }
  }

  function toggleBookmark(slug: string) {
    const nextVal = !bookmarkMap[slug];
    setBookmarkMap((prev) => {
      const next = { ...prev, [slug]: nextVal };
      saveJson(scopedKey(DEF_BM_KEY, userId), next);
      return next;
    });
    if (isAuthenticated) {
      void fetch(`/api/defence/chapters/${encodeURIComponent(slug)}/bookmark`, {
        method: nextVal ? 'POST' : 'DELETE',
        credentials: 'include',
      }).then((res) => {
        if (!res.ok) setSyncError('Failed to save bookmark to server.');
      }).catch(() => {
        setSyncError('Network error while saving bookmark.');
      });
    }
  }

  function saveNote(slug: string, text: string) {
    setNotesMap((prev) => {
      const next = { ...prev, [slug]: text };
      saveJson(scopedKey(DEF_NOTES_KEY, userId), next);
      return next;
    });
    if (isAuthenticated) {
      const trimmed = text.trim();
      void fetch(`/api/defence/chapters/${encodeURIComponent(slug)}/note`, {
        method: trimmed ? 'PUT' : 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: trimmed ? JSON.stringify({ noteText: trimmed }) : undefined,
      }).then((res) => {
        if (!res.ok) setSyncError('Failed to save personal note to server.');
      }).catch(() => {
        setSyncError('Network error while saving personal note.');
      });
    }
  }

  function recordScore(
    slug: string,
    summary: AttemptScoreSummary,
    selectedMap?: Record<string, 'A' | 'B' | 'C' | 'D' | null>,
  ) {
    setScoresMap((prev) => {
      const next = { ...prev, [slug]: summary.accuracyPct };
      saveJson(scopedKey(DEF_SCORES_KEY, userId), next);
      return next;
    });
    if (isAuthenticated) {
      void fetch('/api/defence/attempts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          chapterSlug: slug,
          totalQuestions: summary.totalQuestions,
          attemptedCount: summary.attemptedCount,
          correctCount: summary.correctCount,
          incorrectCount: summary.incorrectCount,
          unattemptedCount: summary.unattemptedCount,
          rawScore: summary.rawScore,
          maxScore: summary.maxScore,
          accuracyPct: summary.accuracyPct,
          answers: summary.perQuestion.map((p) => ({
            questionId: p.questionId,
            selectedOption: selectedMap?.[p.questionId] ?? null,
            isCorrect: p.outcome === 'unattempted' ? null : p.outcome === 'correct',
          })),
        }),
      }).then((res) => {
        if (!res.ok) setSyncError('Failed to save quiz attempt to server.');
      }).catch(() => {
        setSyncError('Network error while saving quiz attempt.');
      });
    }
  }

  if (section) {
    const chapter = findAuthoredDefenceChapter(section);
    if (chapter) {
      return (
        <DefenceChapterView
          chapter={chapter}
          isRevised={Boolean(revisedMap[chapter.slug])}
          isBookmarked={Boolean(bookmarkMap[chapter.slug])}
          noteText={notesMap[chapter.slug] ?? ''}
          onToggleRevised={toggleRevised}
          onToggleBookmark={toggleBookmark}
          onSaveNote={saveNote}
          onTestEvaluated={recordScore}
        />
      );
    }

    if (section === 'ranks') {
      const rows = rankGroupFilter === 'all' ? TRI_SERVICE_RANKS : TRI_SERVICE_RANKS.filter((r) => r.group === rankGroupFilter);
      return (
        <div className="space-y-4">
          <Link to="/defence"><Button variant="outline" size="sm">Back to Defence Academy</Button></Link>
          <Card padding="lg">
            <CardHeader
              title="Tri-Service Rank Comparison Tool"
              subtitle="Public official equivalence across Indian Army, Navy & Air Force (text descriptions only — no fabricated logos or insignia images)."
            />
            <div className="flex flex-wrap gap-2 mb-4">
              {(['all', 'Commissioned Officer', 'JCO / Equivalent', 'Non-Commissioned / OR'] as const).map((grp) => (
                <Button key={grp} type="button" size="sm" variant={rankGroupFilter === grp ? 'primary' : 'outline'} onClick={() => setRankGroupFilter(grp)}>
                  {grp === 'all' ? 'All Tiers' : grp}
                </Button>
              ))}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs sm:text-sm border-collapse border border-slate-200">
                <thead>
                  <tr className="bg-navy-900 text-white">
                    <th className="border border-slate-300 px-3 py-2 text-left">Tier</th>
                    <th className="border border-slate-300 px-3 py-2 text-left">Army</th>
                    <th className="border border-slate-300 px-3 py-2 text-left">Navy</th>
                    <th className="border border-slate-300 px-3 py-2 text-left">Air Force</th>
                    <th className="border border-slate-300 px-3 py-2 text-left">Public Insignia Note</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.tier} className="odd:bg-white even:bg-slate-50">
                      <td className="border border-slate-200 px-3 py-2 font-medium text-navy-900">{r.tier}</td>
                      <td className="border border-slate-200 px-3 py-2">{r.army}</td>
                      <td className="border border-slate-200 px-3 py-2">{r.navy}</td>
                      <td className="border border-slate-200 px-3 py-2">{r.airForce}</td>
                      <td className="border border-slate-200 px-3 py-2 text-xs text-slate-600">{r.insigniaNote}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      );
    }

    if (section === 'institutions') {
      return (
        <div className="space-y-4">
          <Link to="/defence"><Button variant="outline" size="sm">Back to Defence Academy</Button></Link>
          <Card padding="lg">
            <CardHeader title="Defence Training Institutions Directory" subtitle="Pre-commissioning & higher command establishments across India." />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {DEFENCE_INSTITUTIONS.map((inst) => (
                <div key={inst.id} className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm">
                  <div className="flex flex-wrap gap-1.5 mb-1">
                    <Badge tone="navy">{inst.acronym}</Badge>
                    <Badge tone="neutral">{inst.service}</Badge>
                    {inst.cdsRelevant ? <Badge tone="olive">CDS Entry</Badge> : null}
                  </div>
                  <p className="font-semibold text-navy-900">{inst.name}</p>
                  <p className="text-xs text-slate-500">{inst.location} • {inst.stage}</p>
                  <p className="text-xs text-slate-700 mt-1">{inst.purpose}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      );
    }

    if (section === 'exercises') {
      return (
        <div className="space-y-4">
          <Link to="/defence"><Button variant="outline" size="sm">Back to Defence Academy</Button></Link>
          <Card padding="lg">
            <CardHeader title="Recurring Defence Exercises Directory" subtitle="Public educational overview. Verify exact latest edition dates via official PIB releases." />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {DEFENCE_EXERCISES.map((ex) => (
                <div key={ex.id} className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm">
                  <div className="flex flex-wrap gap-1.5 mb-1">
                    <Badge tone="navy">{ex.service}</Badge>
                    <Badge tone="olive">{ex.category}</Badge>
                  </div>
                  <p className="font-semibold text-navy-900">{ex.name} — {ex.partners}</p>
                  <p className="text-xs text-slate-700 mt-0.5">{ex.purpose}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    {ex.latestEditionStatus} •{' '}
                    <a href={ex.sourceUrl} target="_blank" rel="noreferrer" className="underline text-navy-900 inline-flex items-center gap-0.5">
                      PIB <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      );
    }

    if (section === 'glossary') {
      const q = glossarySearch.trim().toLowerCase();
      const terms = DEFENCE_GLOSSARY.filter(
        (t) => !q || `${t.term} ${t.acronym ?? ''} ${t.definition}`.toLowerCase().includes(q),
      );
      return (
        <div className="space-y-4">
          <Link to="/defence"><Button variant="outline" size="sm">Back to Defence Academy</Button></Link>
          <Card padding="lg">
            <CardHeader title="Defence Terminology & Abbreviations Glossary" />
            <input
              aria-label="Search defence glossary"
              type="search"
              value={glossarySearch}
              onChange={(e) => setGlossarySearch(e.target.value)}
              placeholder="Search term or acronym (e.g., EEZ, HADR, RADAR)..."
              className="w-full md:max-w-md rounded-lg border border-slate-300 px-3 py-2 text-sm mb-4"
            />
            <div className="space-y-2">
              {terms.map((t) => (
                <div key={t.term} className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <strong className="text-navy-900">{t.term}</strong>
                    {t.acronym ? <Badge tone="navy">{t.acronym}</Badge> : null}
                    <Badge tone="neutral">{t.category}</Badge>
                  </div>
                  <p className="text-xs text-slate-700 mt-1">{t.definition}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      );
    }

    if (section === 'current-affairs') {
      const defEntries = RICH_VERIFIED_CA_SEED.filter((e) => e.category === 'Defence News');
      return (
        <div className="space-y-4">
          <Link to="/defence"><Button variant="outline" size="sm">Back to Defence Academy</Button></Link>
          <Card padding="lg">
            <CardHeader title="Defence Current Affairs Feed" subtitle="Synced with the verified Current Affairs Academy store (no live news API connected)." />
            {defEntries.length === 0 ? (
              <Alert tone="warning" title="No Seeded Defence Headlines Yet">
                To uphold zero fabricated news, no unverified Defence news items are pre-seeded. Add
                verified Ministry of Defence / PIB updates inside the{' '}
                <Link to="/current-affairs" className="underline font-semibold">Current Affairs Academy</Link>.
              </Alert>
            ) : null}
          </Card>
        </div>
      );
    }

    if (section === 'quiz') {
      return (
        <div className="space-y-4">
          <Link to="/defence"><Button variant="outline" size="sm">Back to Defence Academy</Button></Link>
          <DefenceTestRunner
            title={`Comprehensive Defence Knowledge Quiz (${allQuestions.length} Qs)`}
            questions={allQuestions}
            onEvaluated={(s, sel) => recordScore('defence-full-quiz', s, sel)}
          />
        </div>
      );
    }
  }

  const qLower = search.trim().toLowerCase();
  const filtered = DEFENCE_CHAPTER_INVENTORY.filter((ch) => {
    if (serviceFilter !== 'all' && ch.service !== serviceFilter) return false;
    if (qLower && !`${ch.title} ${ch.syllabusCode} ${ch.summary}`.toLowerCase().includes(qLower)) {
      return false;
    }
    return true;
  });

  const revisedCount = AUTHORED_DEFENCE_CHAPTERS.filter((c) => revisedMap[c.slug]).length;
  const bookmarkedCount = AUTHORED_DEFENCE_CHAPTERS.filter((c) => bookmarkMap[c.slug]).length;
  const weakCount = Object.values(scoresMap).filter((a) => a < 60).length;

  return (
    <div className="space-y-6">
      <Card padding="lg" className="border-t-4 border-t-navy-900">
        <div className="flex flex-wrap gap-2 mb-2">
          <Badge tone="navy">{stats.authoredChapters} Dedicated 20-Part Chapters</Badge>
          <Badge tone="olive">+ {stats.linkedPhase9Chapters} Linked GK Chapters</Badge>
          <Badge tone="neutral">100 Original Practice Qs</Badge>
          <Badge tone="neutral">Revised: {revisedCount}/{stats.totalChapters}</Badge>
          <Badge tone="neutral">Bookmarked: {bookmarkedCount}</Badge>
          {weakCount > 0 ? <Badge tone="saffron">Weak Tests: {weakCount}</Badge> : null}
          {syncStatus === 'synced' ? <Badge tone="olive">Account Synced</Badge> : null}
          {syncStatus === 'syncing' ? <Badge tone="neutral">Syncing…</Badge> : null}
        </div>
        {syncError ? (
          <Alert tone="error" title="Sync Notice" className="mb-3">
            {syncError}{' '}
            <button type="button" className="underline font-semibold" onClick={() => void loadServerProgress()}>
              Retry sync
            </button>
          </Alert>
        ) : null}
        <h1 className="text-2xl sm:text-3xl font-bold text-navy-900">
          CDS Defence Knowledge Academy
        </h1>
        <p className="mt-2 text-sm text-slate-600 max-w-3xl">
          Dedicated educational academy covering India’s Armed Forces, Coast Guard, civilian
          oversight, ranks, training institutions, MoD/DRDO/DPSUs, public exercises, technology
          fundamentals, policy, and international security — strictly public, non-operational
          content with zero fabricated insignia or PYQs.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <Link to="/defence/ranks"><Button variant="olive" size="sm">Rank Comparison Tool</Button></Link>
          <Link to="/defence/institutions"><Button variant="outline" size="sm">Institutions Directory</Button></Link>
          <Link to="/defence/exercises"><Button variant="outline" size="sm">Exercises Directory</Button></Link>
          <Link to="/defence/glossary"><Button variant="outline" size="sm">Glossary</Button></Link>
          <Link to="/defence/current-affairs"><Button variant="outline" size="sm">Defence CA Feed</Button></Link>
          <Link to="/defence/quiz"><Button variant="primary" size="sm">Defence Quiz ({allQuestions.length} Qs)</Button></Link>
        </div>
      </Card>

      <Alert tone="info" title="Linked GK Defence Chapters">
        <div className="flex flex-wrap gap-3 mt-1 text-xs">
          {EXISTING_GK_DEFENCE_LINKS.map((link) => (
            <Link key={link.syllabusCode} to={link.path} className="underline font-medium text-navy-900">
              {link.syllabusCode}: {link.title}
            </Link>
          ))}
        </div>
      </Alert>

      <div className="space-y-3">
        <input
          aria-label="Search defence chapters"
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search defence chapters, services, or codes..."
          className="w-full md:max-w-md rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
        />
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Defence service filter">
          {([
            ['all', 'All (10)'],
            ['tri_service', 'Tri-Service'],
            ['army', 'Army'],
            ['navy', 'Navy'],
            ['air_force', 'Air Force'],
            ['coast_guard', 'Coast Guard'],
            ['organisations', 'Orgs & Tech'],
            ['policy_international', 'Policy & Intl'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={serviceFilter === id}
              onClick={() => setServiceFilter(id)}
              className={[
                'rounded-lg px-3 py-1.5 text-xs font-medium border',
                serviceFilter === id
                  ? 'bg-navy-900 text-white border-navy-900'
                  : 'bg-white text-slate-700 border-slate-300',
              ].join(' ')}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((ch) => (
          <Card key={ch.syllabusCode} className="flex flex-col justify-between gap-3">
            <div>
              <div className="flex flex-wrap gap-1.5 mb-2">
                <Badge tone="neutral">{ch.syllabusCode}</Badge>
                <Badge tone={ch.classification === 'official' ? 'olive' : 'saffron'}>{ch.classification}</Badge>
                <Badge tone="navy">{ch.serviceLabel}</Badge>
                {revisedMap[ch.slug] ? (
                  <Badge tone="olive"><CheckCircle2 className="h-3 w-3" aria-hidden="true" />Revised</Badge>
                ) : null}
                {bookmarkMap[ch.slug] ? (
                  <Badge tone="neutral"><Bookmark className="h-3 w-3" aria-hidden="true" />Saved</Badge>
                ) : null}
              </div>
              <h2 className="font-semibold text-navy-900">{ch.title}</h2>
              <p className="text-sm text-slate-600 mt-1">{ch.summary}</p>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {ch.estimatedMinutes} min • {ch.level.replace('_', ' ')}
              </span>
              <Link to={`/defence/${ch.slug}`}>
                <Button variant="primary" size="sm">
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  Study Chapter
                </Button>
              </Link>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
