import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  formatTimerSeconds,
  PSYCHOLOGY_DISCLAIMER,
  type PsychologyAttemptDTO,
  type PsychologyAttemptSummaryDTO,
  type PsychologyCardStatus,
  type PsychologyOverviewDTO,
  type PsychologyReviewDTO,
  type PsychologyTestMetaDTO,
  type PsychologyTestType,
  type WatWordSetDTO,
} from '@cdsima/shared';
import {
  BookOpen,
  Brain,
  CheckCircle2,
  ClipboardList,
  History,
  PenLine,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { Alert, Badge, Button, Card, CardHeader, EmptyState } from '../../components/ui/index.js';
import { useAuth } from '../auth/AuthContext.js';
import {
  describePsychologyError,
  fetchPsychologyAttempts,
  fetchPsychologyInstructions,
  fetchPsychologyOverview,
  fetchPsychologyReview,
  fetchWatSets,
  PsychologyApiError,
  resumePsychologyAttempt,
  startPsychologyAttempt,
} from './psychologyApi.js';
import { PsychologyReviewView } from './PsychologyReviewView.js';
import { ActivePsychologyWorkspace } from './PsychologyTestRunners.js';

const STATUS_BADGE: Record<PsychologyCardStatus, { label: string; tone: 'neutral' | 'saffron' | 'olive' | 'navy' }> = {
  not_started: { label: 'Not Started', tone: 'neutral' },
  in_progress: { label: 'In Progress', tone: 'saffron' },
  draft_available: { label: 'Draft Available', tone: 'navy' },
  submitted: { label: 'Submitted', tone: 'olive' },
  completed: { label: 'Completed', tone: 'olive' },
};

const TEST_ICON: Record<PsychologyTestType, typeof Brain> = {
  tat: Sparkles,
  wat: Brain,
  srt: ClipboardList,
  sdt: PenLine,
};

export function PsychologyHub() {
  const { user, loading: authLoading } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { attemptId: routeAttemptId } = useParams<{ attemptId?: string }>();

  const [instructions, setInstructions] = useState<PsychologyTestMetaDTO[]>([]);
  const [watSets, setWatSets] = useState<WatWordSetDTO[]>([]);
  const [selectedWatSet, setSelectedWatSet] = useState('foundation-set');

  const [overview, setOverview] = useState<PsychologyOverviewDTO | null>(null);
  const [history, setHistory] = useState<PsychologyAttemptSummaryDTO[]>([]);
  const [activeAttempt, setActiveAttempt] = useState<PsychologyAttemptDTO | null>(null);
  const [activeReview, setActiveReview] = useState<PsychologyReviewDTO | null>(null);
  const [showInstructionsFor, setShowInstructionsFor] = useState<PsychologyTestType | null>(null);

  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadPublic = useCallback(async () => {
    try {
      const [inst, sets] = await Promise.all([
        fetchPsychologyInstructions(),
        fetchWatSets(),
      ]);
      setInstructions(inst.items);
      setWatSets(sets);
      if (sets.length > 0 && !sets.some((s) => s.slug === selectedWatSet)) {
        setSelectedWatSet(sets[0]!.slug);
      }
    } catch (err) {
      setErrorMsg(describePsychologyError(err));
    }
  }, [selectedWatSet]);

  const loadUserData = useCallback(async () => {
    if (!user) {
      setOverview(null);
      setHistory([]);
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    try {
      const [ov, attList] = await Promise.all([
        fetchPsychologyOverview(),
        fetchPsychologyAttempts(),
      ]);
      setOverview(ov);
      setHistory(attList);
    } catch (err) {
      setErrorMsg(describePsychologyError(err));
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void loadPublic();
  }, [loadPublic]);

  useEffect(() => {
    void loadUserData();
  }, [loadUserData]);

  // If navigated directly to /ssb/psychology/review/:attemptId
  useEffect(() => {
    if (!routeAttemptId || !user || !pathname.includes('/review/')) return;
    setBusy(true);
    fetchPsychologyReview(routeAttemptId)
      .then((rev) => setActiveReview(rev))
      .catch((err) => setErrorMsg(describePsychologyError(err)))
      .finally(() => setBusy(false));
  }, [routeAttemptId, user, pathname]);

  async function handleStart(testType: PsychologyTestType) {
    if (!user) {
      setErrorMsg('Please sign in to start and save a psychology practice attempt.');
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    setActiveReview(null);
    try {
      const attempt = await startPsychologyAttempt({
        testType,
        setSlug: testType === 'wat' ? selectedWatSet : undefined,
      });
      setActiveAttempt(attempt);
    } catch (err) {
      if (err instanceof PsychologyApiError && err.code === 'ACTIVE_ATTEMPT_EXISTS' && err.existingAttemptId) {
        try {
          const resumed = await resumePsychologyAttempt(err.existingAttemptId);
          setActiveAttempt(resumed);
          return;
        } catch (resumeErr) {
          setErrorMsg(describePsychologyError(resumeErr));
          return;
        }
      }
      setErrorMsg(describePsychologyError(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleResume(attemptId: string) {
    setBusy(true);
    setErrorMsg(null);
    setActiveReview(null);
    try {
      const attempt = await resumePsychologyAttempt(attemptId);
      setActiveAttempt(attempt);
    } catch (err) {
      setErrorMsg(describePsychologyError(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleOpenReview(attemptId: string) {
    setBusy(true);
    setErrorMsg(null);
    setActiveAttempt(null);
    try {
      const rev = await fetchPsychologyReview(attemptId);
      setActiveReview(rev);
    } catch (err) {
      setErrorMsg(describePsychologyError(err));
    } finally {
      setBusy(false);
    }
  }

  if (activeAttempt) {
    return (
      <ActivePsychologyWorkspace
        attempt={activeAttempt}
        onExit={() => {
          setActiveAttempt(null);
          void loadUserData();
        }}
        onSubmitted={(submitted) => {
          setActiveAttempt(null);
          void loadUserData();
          void handleOpenReview(submitted.id);
        }}
        onExpired={() => {
          void loadUserData();
        }}
      />
    );
  }

  if (activeReview) {
    return (
      <PsychologyReviewView
        review={activeReview}
        onBack={() => {
          setActiveReview(null);
          if (routeAttemptId) navigate('/ssb/psychology');
          void loadUserData();
        }}
      />
    );
  }

  const cards = overview?.tests ?? instructions.map((meta) => ({
    testType: meta.testType,
    shortName: meta.shortName,
    label: meta.label,
    description: meta.description,
    status: 'not_started' as PsychologyCardStatus,
    completedCount: 0,
    submittedCount: 0,
    expiredCount: 0,
    draftCount: 0,
    inProgressCount: 0,
    activeAttemptId: null,
    draftAttemptId: null,
    latestAttempt: null,
    defaultDurationSeconds: meta.defaultDurationSeconds,
    defaultPerItemSeconds: meta.defaultPerItemSeconds,
    timingNote: meta.timingNote,
    instructions: meta.instructions,
    availableContentCount: 0,
  }));

  const focusedInstruction = showInstructionsFor
    ? instructions.find((i) => i.testType === showInstructionsFor) ?? null
    : null;

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <Badge tone="olive">ORIGINAL PRACTICE</Badge>
          <Badge tone="saffron">Phase 14</Badge>
          <Badge tone="navy">Stage II Psychology Practice</Badge>
        </div>
        <CardHeader
          title="SSB Psychology Tests (TAT, WAT, SRT & SDT)"
          subtitle="Structured timed practice with server-authoritative timers, draft saving, and personal self-review."
        />
        <Alert tone="info" title="Honest Practice & Provenance Notice">
          {PSYCHOLOGY_DISCLAIMER}
        </Alert>

        {!authLoading && !user ? (
          <Alert tone="warning" title="Sign in required for personal saves" className="mt-3">
            You can read instructions for all four tests below. Please{' '}
            <Link to="/auth/login" className="font-semibold underline">
              sign in
            </Link>{' '}
            to start timed attempts, save drafts, and review your history.
          </Alert>
        ) : null}

        {errorMsg ? (
          <Alert tone="error" title="Psychology Module Error" className="mt-3">
            {errorMsg}
          </Alert>
        ) : null}
      </Card>

      {focusedInstruction ? (
        <Card className="border-l-4 border-l-navy-900">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <h3 className="font-semibold text-navy-900">
              {focusedInstruction.shortName} — {focusedInstruction.label} Instructions
            </h3>
            <Button variant="outline" size="sm" onClick={() => setShowInstructionsFor(null)}>
              Close
            </Button>
          </div>
          <p className="text-xs text-amber-800 mb-2">{focusedInstruction.timingNote}</p>
          <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1">
            {focusedInstruction.instructions.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </Card>
      ) : null}

      {loading ? (
        <Card>
          <p className="text-sm text-slate-600">Loading your psychology dashboard from server...</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {cards.map((card) => {
            const Icon = TEST_ICON[card.testType];
            const badgeInfo = STATUS_BADGE[card.status];
            return (
              <Card key={card.testType} className="flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <Icon className="h-5 w-5 text-navy-900" aria-hidden="true" />
                      <h2 className="font-bold text-navy-900">
                        {card.shortName} — {card.label}
                      </h2>
                    </div>
                    <Badge tone={badgeInfo.tone}>{badgeInfo.label}</Badge>
                  </div>
                  <p className="text-sm text-slate-700 mb-2">{card.description}</p>
                  <p className="text-xs text-slate-500 mb-3">
                    Configurable practice default: {formatTimerSeconds(card.defaultDurationSeconds)}
                    {card.defaultPerItemSeconds ? ` (${card.defaultPerItemSeconds}s/item)` : ''}
                    {user ? ` · Completed: ${card.completedCount}` : ''}
                  </p>

                  {card.testType === 'wat' && watSets.length > 0 ? (
                    <div className="mb-3">
                      <label htmlFor="wat-set-select" className="block text-xs font-medium text-slate-700 mb-1">
                        Practice Word Set
                      </label>
                      <select
                        id="wat-set-select"
                        value={selectedWatSet}
                        onChange={(e) => setSelectedWatSet(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                      >
                        {watSets.map((s) => (
                          <option key={s.slug} value={s.slug}>
                            {s.title} ({s.wordCount} words)
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : null}

                  {card.latestAttempt ? (
                    <p className="text-xs text-slate-600 rounded bg-slate-50 p-2 border border-slate-200 mb-3">
                      Latest: <strong>{card.latestAttempt.status}</strong> ·{' '}
                      {card.latestAttempt.answeredItems}/{card.latestAttempt.totalItems} answered
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-wrap gap-2 mt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowInstructionsFor(card.testType)}
                  >
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    Instructions
                  </Button>
                  {card.activeAttemptId ? (
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={busy}
                      onClick={() => void handleResume(card.activeAttemptId!)}
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      Resume Active
                    </Button>
                  ) : (
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={busy || !user}
                      onClick={() => void handleStart(card.testType)}
                    >
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      Start {card.shortName}
                    </Button>
                  )}
                  {card.latestAttempt && card.latestAttempt.status !== 'in_progress' ? (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={busy}
                      onClick={() => void handleOpenReview(card.latestAttempt!.id)}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Review Latest
                    </Button>
                  ) : null}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {user ? (
        <Card>
          <CardHeader
            title="Psychology Attempt History"
            subtitle="All attempts restored from the MongoDB-backed API (no fabricated records)."
          />
          {history.length === 0 ? (
            <EmptyState
              title="No psychology attempts yet"
              description="Start a TAT, WAT, SRT, or SDT practice session above to track your real progress."
            />
          ) : (
            <div className="space-y-2 text-sm">
              {history.map((att) => (
                <div
                  key={att.id}
                  className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2"
                >
                  <div className="flex items-center gap-2">
                    <History className="h-4 w-4 text-slate-500" aria-hidden="true" />
                    <span className="font-medium text-navy-900">{att.title}</span>
                    <span className="text-xs text-slate-500">
                      ({att.answeredItems}/{att.totalItems} answered · {att.totalWordCount} words)
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone={att.status === 'submitted' ? 'olive' : att.status === 'in_progress' ? 'saffron' : 'neutral'}>
                      {att.status}
                    </Badge>
                    {att.status === 'in_progress' ? (
                      <Button variant="primary" size="sm" onClick={() => void handleResume(att.id)}>
                        Resume
                      </Button>
                    ) : (
                      <Button variant="outline" size="sm" onClick={() => void handleOpenReview(att.id)}>
                        Review
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      ) : null}
    </div>
  );
}
