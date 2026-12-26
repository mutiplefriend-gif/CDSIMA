import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  CURRENT_AFFAIRS_CATEGORIES,
  type CurrentAffairsCategory,
  type CurrentAffairsEntry,
} from '@cdsima/shared';
import { Bookmark, ExternalLink, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../auth/AuthContext.js';
import {
  createCaPersonalEntry,
  deleteCaPersonalEntry,
  fetchCaPersonalOverview,
  migrateCaPersonalData,
  upsertCaUserState,
} from '../currentAffairs/caPersonalApi.js';
import {
  CURRENT_AFFAIRS_LAST_VERIFIED,
  VERIFIED_SEED_CURRENT_AFFAIRS,
} from './currentAffairsData.js';
import { Alert, Badge, Button, Card, CardHeader } from '../../components/ui/index.js';

const CA_CUSTOM_KEY = 'cdsima_gk_ca_custom_v1';
const CA_BOOKMARKS_KEY = 'cdsima_gk_ca_bookmarks_v1';
const CA_STATUS_KEY = 'cdsima_gk_ca_status_v1';

type RevisionState = 'new' | 'revised' | 'mastered';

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

function getLast12Months(referenceIso: string): string[] {
  const parts = referenceIso.slice(0, 7).split('-').map(Number);
  const yr = parts[0] && Number.isFinite(parts[0]) ? parts[0] : 2026;
  const mo = parts[1] && Number.isFinite(parts[1]) ? parts[1] : 12;
  const months: string[] = [];
  for (let i = 0; i < 12; i += 1) {
    const d = new Date(Date.UTC(yr, mo - 1 - i, 1));
    months.push(`${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`);
  }
  return months;
}

export function CurrentAffairsHub() {
  const { user } = useAuth();
  const userId = user?.id;
  const isAuthenticated = Boolean(userId);
  const [customEntries, setCustomEntries] = useState<CurrentAffairsEntry[]>(() =>
    isAuthenticated ? [] : loadJson(CA_CUSTOM_KEY, []),
  );
  const [bookmarks, setBookmarks] = useState<Record<string, boolean>>(() =>
    isAuthenticated ? {} : loadJson(CA_BOOKMARKS_KEY, {}),
  );
  const [statuses, setStatuses] = useState<Record<string, RevisionState>>(() =>
    isAuthenticated ? {} : loadJson(CA_STATUS_KEY, {}),
  );
  const [syncError, setSyncError] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'error'>('idle');

  const loadHubData = useCallback(async () => {
    if (!isAuthenticated || !userId) {
      setCustomEntries(loadJson(CA_CUSTOM_KEY, []));
      setBookmarks(loadJson(CA_BOOKMARKS_KEY, {}));
      setStatuses(loadJson(CA_STATUS_KEY, {}));
      setSyncStatus('idle');
      setSyncError(null);
      return;
    }
    setSyncStatus('syncing');
    setSyncError(null);
    try {
      const gEntries = loadJson<CurrentAffairsEntry[]>(CA_CUSTOM_KEY, []);
      const gBm = loadJson<Record<string, boolean>>(CA_BOOKMARKS_KEY, {});
      const gSt = loadJson<Record<string, RevisionState>>(CA_STATUS_KEY, {});
      const keys = new Set([...Object.keys(gBm), ...Object.keys(gSt)]);
      const statesPayload = [...keys]
        .filter((k) => Boolean(gBm[k]) || (gSt[k] && gSt[k] !== 'new'))
        .map((entryKey) => ({
          entryKey,
          isBookmarked: Boolean(gBm[entryKey]),
          revisionStatus: gSt[entryKey] ?? 'new',
          scope: 'gk_hub' as const,
        }));
      const entriesPayload = gEntries
        .filter((e) => e.title && e.eventDate && /^https:\/\/.+/i.test(e.sourceUrl))
        .map((e) => ({
          clientId: e.id,
          title: e.title,
          category: e.category,
          eventDate: e.eventDate,
          locationOrInstitution: e.sourceName,
          sourceName: e.sourceName,
          sourceInstitution: e.sourceName,
          sourceUrl: e.sourceUrl,
          verificationStatus: e.verificationStatus === 'developing' ? ('developing' as const) : ('verified' as const),
          detailedExplanation: e.summary,
          background: '',
          cdsImportanceReason: '',
          scope: 'gk_hub' as const,
        }));

      if (statesPayload.length > 0 || entriesPayload.length > 0) {
        await migrateCaPersonalData({
          states: statesPayload,
          personalEntries: entriesPayload,
        });
        try {
          window.localStorage.removeItem(CA_CUSTOM_KEY);
          window.localStorage.removeItem(CA_BOOKMARKS_KEY);
          window.localStorage.removeItem(CA_STATUS_KEY);
        } catch {
          // Ignore cleanup errors
        }
      }

      const overview = await fetchCaPersonalOverview();
      const nextBm: Record<string, boolean> = {};
      const nextSt: Record<string, RevisionState> = {};
      for (const s of overview.states) {
        if (s.isBookmarked) nextBm[s.entryKey] = true;
        if (s.revisionStatus) nextSt[s.entryKey] = s.revisionStatus;
      }
      const mapped: CurrentAffairsEntry[] = overview.personalEntries
        .filter((e) => e.scope === 'gk_hub')
        .map((e) => ({
          id: e.id,
          title: e.title,
          category: e.category,
          monthKey: e.monthKey,
          eventDate: e.eventDate,
          publicationDate: e.eventDate,
          sourceName: e.sourceName,
          sourceUrl: e.sourceUrl,
          verificationStatus: e.verificationStatus === 'developing' ? 'developing' : 'verified',
          summary: e.detailedExplanation,
          keyFacts: [e.detailedExplanation],
          origin: 'user_verified_manual',
        }));
      setBookmarks(nextBm);
      setStatuses(nextSt);
      setCustomEntries(mapped);
      setSyncStatus('synced');
    } catch (err) {
      setSyncStatus('error');
      setSyncError(err instanceof Error ? err.message : 'Unable to sync GK Current Affairs Hub.');
    }
  }, [isAuthenticated, userId]);

  useEffect(() => {
    void loadHubData();
  }, [loadHubData]);

  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [monthFilter, setMonthFilter] = useState<string>('all');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, 'A' | 'B' | 'C' | 'D'>>({});
  const [quizChecked, setQuizChecked] = useState(false);

  // Manual verified entry form
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<CurrentAffairsCategory>('National Affairs');
  const [eventDate, setEventDate] = useState('');
  const [sourceName, setSourceName] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [summary, setSummary] = useState('');
  const [verificationStatus, setVerificationStatus] = useState<'verified' | 'developing'>('verified');
  const [formError, setFormError] = useState<string | null>(null);

  const allEntries = useMemo(
    () =>
      [...customEntries, ...VERIFIED_SEED_CURRENT_AFFAIRS].sort((a, b) =>
        b.eventDate.localeCompare(a.eventDate),
      ),
    [customEntries],
  );

  const rollingMonths = useMemo(
    () => getLast12Months(CURRENT_AFFAIRS_LAST_VERIFIED),
    [],
  );

  const archiveMonths = useMemo(() => {
    const set = new Set([...rollingMonths, ...allEntries.map((e) => e.monthKey)]);
    return [...set].sort((a, b) => b.localeCompare(a));
  }, [rollingMonths, allEntries]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allEntries.filter((e) => {
      if (categoryFilter !== 'all' && e.category !== categoryFilter) return false;
      if (monthFilter === 'rolling_12' && !rollingMonths.includes(e.monthKey)) return false;
      if (monthFilter !== 'all' && monthFilter !== 'rolling_12' && e.monthKey !== monthFilter) {
        return false;
      }
      if (onlyBookmarked && !bookmarks[e.id]) return false;
      if (
        q &&
        !`${e.title} ${e.summary} ${e.category} ${e.sourceName}`.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [allEntries, categoryFilter, monthFilter, onlyBookmarked, bookmarks, query, rollingMonths]);

  const quizEntries = useMemo(
    () => filtered.filter((e) => Boolean(e.quizQuestion)),
    [filtered],
  );

  function toggleBookmark(id: string) {
    const nextVal = !bookmarks[id];
    setBookmarks((prev) => {
      const next = { ...prev, [id]: nextVal };
      if (!isAuthenticated) saveJson(CA_BOOKMARKS_KEY, next);
      return next;
    });
    if (isAuthenticated) {
      setSyncError(null);
      void upsertCaUserState(id, { isBookmarked: nextVal, scope: 'gk_hub' }).catch((err) => {
        setSyncError(err instanceof Error ? err.message : 'Failed to save bookmark.');
      });
    }
  }

  function setStatus(id: string, status: RevisionState) {
    setStatuses((prev) => {
      const next = { ...prev, [id]: status };
      if (!isAuthenticated) saveJson(CA_STATUS_KEY, next);
      return next;
    });
    if (isAuthenticated) {
      setSyncError(null);
      void upsertCaUserState(id, { revisionStatus: status, scope: 'gk_hub' }).catch((err) => {
        setSyncError(err instanceof Error ? err.message : 'Failed to save revision status.');
      });
    }
  }

  function handleAddEntry(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    const trimmedTitle = title.trim();
    const trimmedSource = sourceName.trim();
    const trimmedUrl = sourceUrl.trim();
    const trimmedSummary = summary.trim();

    if (!trimmedTitle || !eventDate || !trimmedSource || !trimmedSummary) {
      setFormError('Title, event date, source name, and summary are all required.');
      return;
    }
    if (!/^https:\/\/.+/i.test(trimmedUrl)) {
      setFormError('Source URL must start with https:// (use official PIB, UPSC, RBI, ISRO, DRDO, or UN links).');
      return;
    }

    const entry: CurrentAffairsEntry = {
      id: `ca-manual-${Date.now()}`,
      title: trimmedTitle,
      category,
      monthKey: eventDate.slice(0, 7),
      eventDate,
      publicationDate: eventDate,
      sourceName: trimmedSource,
      sourceUrl: trimmedUrl,
      verificationStatus,
      summary: trimmedSummary,
      keyFacts: [trimmedSummary],
      origin: 'user_verified_manual',
    };

    const next = [entry, ...customEntries];
    setCustomEntries(next);
    if (isAuthenticated) {
      setSyncError(null);
      void createCaPersonalEntry({
        clientId: entry.id,
        title: entry.title,
        category: entry.category,
        eventDate: entry.eventDate,
        locationOrInstitution: entry.sourceName,
        sourceName: entry.sourceName,
        sourceInstitution: entry.sourceName,
        sourceUrl: entry.sourceUrl,
        verificationStatus: entry.verificationStatus,
        detailedExplanation: entry.summary,
        background: '',
        cdsImportanceReason: '',
        scope: 'gk_hub',
      })
        .then((res) => {
          setCustomEntries((prev) =>
            prev.map((item) => (item.id === entry.id ? { ...item, id: res.entry.id } : item)),
          );
        })
        .catch((err) => {
          setSyncError(err instanceof Error ? err.message : 'Failed to save manual entry to server.');
        });
    } else {
      saveJson(CA_CUSTOM_KEY, next);
    }
    setTitle('');
    setEventDate('');
    setSourceName('');
    setSourceUrl('');
    setSummary('');
  }

  function deleteManual(id: string) {
    const next = customEntries.filter((e) => e.id !== id);
    setCustomEntries(next);
    if (isAuthenticated) {
      setSyncError(null);
      void deleteCaPersonalEntry(id).catch((err) => {
        setSyncError(err instanceof Error ? err.message : 'Failed to delete entry from server.');
      });
    } else {
      saveJson(CA_CUSTOM_KEY, next);
    }
  }

  return (
    <div className="space-y-6">
      <Card padding="lg" className="border-t-4 border-t-olive-700">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <Badge tone="navy">Rolling 12-Month + Archive</Badge>
          <Badge tone="olive">17 Categories</Badge>
          <Badge tone="saffron">Last Verified: {CURRENT_AFFAIRS_LAST_VERIFIED}</Badge>
        </div>
        <h1 className="text-2xl font-bold text-navy-900">CDS Current Affairs Hub</h1>
        <p className="mt-1 text-sm text-slate-600">
          Organised by month and category with mandatory event dates, source links, and verification
          status. Prefer primary sources: PIB, UPSC, RBI, ISRO, DRDO, Ministries, and UN.
        </p>

        <Alert tone="warning" title="Local Static Database — Not a Live News Feed" className="mt-4">
          No external news API is connected. This hub seeds only previously verified UPSC portal
          references ({VERIFIED_SEED_CURRENT_AFFAIRS.length} entries) and never fabricates news,
          appointments, rankings, or statistics.{' '}
          {isAuthenticated
            ? 'Your manual entries, bookmarks, and revision status are synced to your account in MongoDB.'
            : 'Sign in to sync manual entries, bookmarks, and revision status across devices (guests save locally).'}
        </Alert>
        {syncStatus === 'synced' ? (
          <div className="mt-2">
            <Badge tone="olive">Account Synced</Badge>
          </div>
        ) : null}
        {syncError ? (
          <Alert tone="error" title="Sync Notice" className="mt-3">
            {syncError}{' '}
            <button type="button" className="underline font-semibold" onClick={() => void loadHubData()}>
              Retry sync
            </button>
          </Alert>
        ) : null}
      </Card>

      <Card>
        <CardHeader
          title="Filter & Search Current Affairs"
          action={
            <Button
              type="button"
              variant="olive"
              size="sm"
              onClick={() => {
                setShowQuiz((v) => !v);
                setQuizChecked(false);
              }}
            >
              {showQuiz ? 'Hide Revision Quiz' : `Quiz from Filtered (${quizEntries.length})`}
            </Button>
          }
        />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <input
            aria-label="Search current affairs"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search title, source, summary..."
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
          >
            <option value="all">All 17 Categories</option>
            {CURRENT_AFFAIRS_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter by month"
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
          >
            <option value="all">All Months (Archive)</option>
            <option value="rolling_12">Rolling Last 12 Months</option>
            {archiveMonths.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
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

      {showQuiz ? (
        <Card>
          <CardHeader title="Verified Current Affairs Mini-Quiz" />
          {quizEntries.length === 0 ? (
            <p className="text-sm text-slate-600">
              No entries in the current filter include a verified MCQ yet. Clear filters or review
              entries directly below.
            </p>
          ) : (
            <div className="space-y-4">
              {quizEntries.map((entry, idx) => {
                const q = entry.quizQuestion!;
                const picked = quizAnswers[entry.id];
                return (
                  <div key={entry.id} className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-2 text-sm">
                    <p className="font-semibold text-navy-900">
                      Q{idx + 1}. {q.stem}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {(['A', 'B', 'C', 'D'] as const).map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setQuizAnswers((p) => ({ ...p, [entry.id]: opt }))}
                          className={[
                            'rounded border px-2.5 py-1.5 text-left text-xs',
                            picked === opt
                              ? 'bg-navy-900 text-white border-navy-900'
                              : 'bg-white border-slate-300 text-slate-800',
                          ].join(' ')}
                        >
                          <strong>{opt}.</strong> {q.options[opt]}
                        </button>
                      ))}
                    </div>
                    {quizChecked ? (
                      <p className="text-xs text-olive-800">
                        <strong>Answer: {q.correctOption}.</strong> {q.explanation}
                      </p>
                    ) : null}
                  </div>
                );
              })}
              <Button type="button" variant="primary" size="sm" onClick={() => setQuizChecked(true)}>
                Check Answers
              </Button>
            </div>
          )}
        </Card>
      ) : null}

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <Card>
            <p className="text-sm text-slate-600">No verified current affairs entries match your filter.</p>
          </Card>
        ) : (
          filtered.map((entry) => {
            const st = statuses[entry.id] ?? 'new';
            const isBm = Boolean(bookmarks[entry.id]);
            return (
              <Card key={entry.id}>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge tone="navy">{entry.monthKey}</Badge>
                    <Badge tone="olive">{entry.category}</Badge>
                    <Badge tone={entry.verificationStatus === 'verified' ? 'olive' : 'saffron'}>
                      {entry.verificationStatus}
                    </Badge>
                    <Badge tone="neutral">
                      {entry.origin === 'official_verified_seed' ? 'Official Seed' : 'Manual Verified'}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label={`Bookmark ${entry.title}`}
                      onClick={() => toggleBookmark(entry.id)}
                      className={[
                        'inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs',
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
                        className="rounded-md border border-red-200 px-2 py-1 text-xs text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    ) : null}
                  </div>
                </div>
                <h2 className="text-base font-semibold text-navy-900">{entry.title}</h2>
                <p className="mt-1 text-sm text-slate-700">{entry.summary}</p>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <span>
                    Event: {entry.eventDate} | Source:{' '}
                    <a
                      href={entry.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-navy-900 underline"
                    >
                      {entry.sourceName}
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </span>
                  <select
                    aria-label={`Revision status for ${entry.title}`}
                    value={st}
                    onChange={(e) => setStatus(entry.id, e.target.value as RevisionState)}
                    className="rounded border border-slate-300 bg-white px-2 py-0.5 text-xs text-slate-700"
                  >
                    <option value="new">New</option>
                    <option value="revised">Revised</option>
                    <option value="mastered">Mastered</option>
                  </select>
                </div>
              </Card>
            );
          })
        )}
      </div>

      <Card>
        <CardHeader
          title="Add Manually Verified Current Affairs Entry"
          subtitle="Always cite a real primary HTTPS source (PIB, UPSC, RBI, ISRO, DRDO, Ministries, UN)."
        />
        <form onSubmit={handleAddEntry} className="space-y-3">
          {formError ? <Alert tone="error" title="Validation Error">{formError}</Alert> : null}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <label className="text-xs font-medium text-slate-700 space-y-1">
              <span>Title</span>
              <input
                aria-label="Entry Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                placeholder="e.g., Official ISRO mission update"
              />
            </label>
            <label className="text-xs font-medium text-slate-700 space-y-1">
              <span>Category</span>
              <select
                aria-label="Entry Category"
                value={category}
                onChange={(e) => setCategory(e.target.value as CurrentAffairsCategory)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                {CURRENT_AFFAIRS_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-xs font-medium text-slate-700 space-y-1">
              <span>Event Date</span>
              <input
                aria-label="Event Date"
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </label>
            <label className="text-xs font-medium text-slate-700 space-y-1">
              <span>Verification Status</span>
              <select
                aria-label="Verification Status"
                value={verificationStatus}
                onChange={(e) =>
                  setVerificationStatus(e.target.value as 'verified' | 'developing')
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="verified">Confirmed / Verified</option>
                <option value="developing">Developing News</option>
              </select>
            </label>
            <label className="text-xs font-medium text-slate-700 space-y-1">
              <span>Source Name</span>
              <input
                aria-label="Source Name"
                value={sourceName}
                onChange={(e) => setSourceName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                placeholder="e.g., Press Information Bureau (PIB)"
              />
            </label>
            <label className="text-xs font-medium text-slate-700 space-y-1">
              <span>Source URL (HTTPS)</span>
              <input
                aria-label="Source URL"
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                placeholder="https://pib.gov.in/..."
              />
            </label>
          </div>
          <label className="block text-xs font-medium text-slate-700 space-y-1">
            <span>Verified Summary &amp; Key Facts</span>
            <textarea
              aria-label="Verified Summary"
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              placeholder="Write verified facts only..."
            />
          </label>
          <Button type="submit" variant="primary" size="sm">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Verified Entry
          </Button>
        </form>
      </Card>
    </div>
  );
}
