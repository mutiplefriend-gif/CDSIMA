import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  INTERVIEW_DISCLAIMER,
  type InterviewAttemptDTO,
  type InterviewAttemptSummaryDTO,
  type InterviewAttemptType,
  type InterviewCategory,
  type InterviewOverviewDTO,
  type InterviewQuestionDTO,
  type InterviewReviewDTO,
  type RapidFireSetSummaryDTO,
} from '@cdsima/shared';
import {
  CheckCircle2,
  ClipboardList,
  FileCheck,
  History,
  MessageSquare,
  Play,
  RotateCcw,
  Shield,
  Zap,
} from 'lucide-react';
import { Alert, Badge, Button, Card, CardHeader, EmptyState } from '../../components/ui/index.js';
import { useAuth } from '../auth/AuthContext.js';
import { ConferencePrepView } from './ConferencePrepView.js';
import {
  describeInterviewError,
  fetchInterviewAttempts,
  fetchInterviewOverview,
  fetchInterviewQuestions,
  fetchInterviewReview,
  fetchRapidFireSets,
  InterviewApiError,
  resumeInterviewAttempt,
  startInterviewAttempt,
} from './interviewApi.js';
import { ActiveInterviewWorkspace, InterviewReviewView } from './InterviewWorkspaceView.js';
import { PiqBuilderView } from './PiqBuilderView.js';

type HubView = 'dashboard' | 'piq' | 'conference' | 'bank';

export function InterviewHub() {
  const { user, loading: authLoading } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { attemptId: routeAttemptId } = useParams<{ attemptId?: string }>();

  const [view, setView] = useState<HubView>('dashboard');
  const [bankCategory, setBankCategory] = useState<InterviewCategory>('personal');
  const [bankQuestions, setBankQuestions] = useState<InterviewQuestionDTO[]>([]);
  const [rapidSets, setRapidSets] = useState<RapidFireSetSummaryDTO[]>([]);
  const [overview, setOverview] = useState<InterviewOverviewDTO | null>(null);
  const [history, setHistory] = useState<InterviewAttemptSummaryDTO[]>([]);

  const [activeAttempt, setActiveAttempt] = useState<InterviewAttemptDTO | null>(null);
  const [activeReview, setActiveReview] = useState<InterviewReviewDTO | null>(null);

  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadUser = useCallback(async () => {
    if (!user) {
      setOverview(null);
      setHistory([]);
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    try {
      const [ov, attList] = await Promise.all([
        fetchInterviewOverview(),
        fetchInterviewAttempts(),
      ]);
      setOverview(ov);
      setHistory(attList);
    } catch (err) {
      setErrorMsg(describeInterviewError(err));
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void loadUser();
    void fetchRapidFireSets().then(setRapidSets).catch(() => {});
  }, [loadUser]);

  useEffect(() => {
    if (pathname.startsWith('/ssb/interview/piq')) setView('piq');
    else if (pathname.includes('/conference')) setView('conference');
    else if (pathname.endsWith('/personal')) { setView('bank'); setBankCategory('personal'); }
    else if (pathname.endsWith('/defence-awareness')) { setView('bank'); setBankCategory('defence_awareness'); }
    else if (pathname.endsWith('/current-affairs')) { setView('bank'); setBankCategory('current_affairs'); }
    else if (pathname.endsWith('/situational')) { setView('bank'); setBankCategory('situational'); }
  }, [pathname]);

  useEffect(() => {
    if (view !== 'bank') return;
    void fetchInterviewQuestions(bankCategory)
      .then(setBankQuestions)
      .catch((err) => setErrorMsg(describeInterviewError(err)));
  }, [view, bankCategory]);

  useEffect(() => {
    if (!routeAttemptId || !user || !pathname.includes('/review/')) return;
    setBusy(true);
    fetchInterviewReview(routeAttemptId)
      .then(setActiveReview)
      .catch((err) => setErrorMsg(describeInterviewError(err)))
      .finally(() => setBusy(false));
  }, [routeAttemptId, user, pathname]);

  async function handleStart(
    attemptType: InterviewAttemptType,
    opts?: { category?: InterviewCategory; setSlug?: string; questionCount?: number },
  ) {
    if (!user) {
      setErrorMsg('Please sign in to start a saved interview practice session.');
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    setActiveReview(null);
    try {
      const attempt = await startInterviewAttempt({
        attemptType,
        category: opts?.category,
        setSlug: opts?.setSlug,
        questionCount: opts?.questionCount ?? 4,
      });
      setActiveAttempt(attempt);
    } catch (err) {
      if (err instanceof InterviewApiError && err.code === 'ACTIVE_ATTEMPT_EXISTS' && err.existingAttemptId) {
        try {
          setActiveAttempt(await resumeInterviewAttempt(err.existingAttemptId));
          return;
        } catch (rErr) {
          setErrorMsg(describeInterviewError(rErr));
          return;
        }
      }
      setErrorMsg(describeInterviewError(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleResume(attemptId: string) {
    setBusy(true);
    setErrorMsg(null);
    try {
      setActiveAttempt(await resumeInterviewAttempt(attemptId));
    } catch (err) {
      setErrorMsg(describeInterviewError(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleReview(attemptId: string) {
    setBusy(true);
    setErrorMsg(null);
    try {
      setActiveReview(await fetchInterviewReview(attemptId));
    } catch (err) {
      setErrorMsg(describeInterviewError(err));
    } finally {
      setBusy(false);
    }
  }

  if (activeAttempt) {
    return (
      <ActiveInterviewWorkspace
        attempt={activeAttempt}
        onExit={() => {
          setActiveAttempt(null);
          void loadUser();
        }}
        onSubmitted={(sub) => {
          setActiveAttempt(null);
          void loadUser();
          void handleReview(sub.id);
        }}
      />
    );
  }

  if (activeReview) {
    return (
      <InterviewReviewView
        review={activeReview}
        onBack={() => {
          setActiveReview(null);
          if (routeAttemptId) navigate('/ssb/interview');
          void loadUser();
        }}
      />
    );
  }

  if (view === 'piq') {
    return (
      <PiqBuilderView
        onBack={() => {
          setView('dashboard');
          void loadUser();
        }}
      />
    );
  }

  if (view === 'conference') {
    return (
      <ConferencePrepView
        authenticated={Boolean(user)}
        onBack={() => {
          setView('dashboard');
          void loadUser();
        }}
      />
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <Badge tone="olive">ORIGINAL PRACTICE</Badge>
          <Badge tone="saffron">Phase 16</Badge>
          <Badge tone="navy">Personal Interview &amp; Conference</Badge>
        </div>
        <CardHeader
          title="SSB Personal Interview & Conference Preparation"
          subtitle="Private 19-section PIQ builder, question banks, timed rapid-fire CIQ, mock interview, and Day 5 conference guidance."
        />
        <Alert tone="info" title="Honest Practice & Privacy Disclaimer">
          {INTERVIEW_DISCLAIMER}
        </Alert>

        {!authLoading && !user ? (
          <Alert tone="warning" title="Sign in required for personal saves & private PIQ" className="mt-3">
            You can browse question banks and conference guidance publicly. Please{' '}
            <Link to="/auth/login" className="font-semibold underline">
              sign in
            </Link>{' '}
            to use the private PIQ builder, timed practice, and attempt history.
          </Alert>
        ) : null}

        {errorMsg ? (
          <Alert tone="error" title="Interview Module Error" className="mt-3">
            {errorMsg}
          </Alert>
        ) : null}
      </Card>

      {view === 'bank' ? (
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex flex-wrap gap-2">
              {([
                ['personal', 'Personal Background'],
                ['defence_awareness', 'Defence Awareness'],
                ['current_affairs', 'Current Affairs'],
                ['situational', 'Situational'],
              ] as const).map(([cat, label]) => (
                <Button
                  key={cat}
                  variant={bankCategory === cat ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => setBankCategory(cat)}
                >
                  {label}
                </Button>
              ))}
            </div>
            <Button variant="outline" size="sm" onClick={() => setView('dashboard')}>
              Back to Dashboard
            </Button>
          </div>
          <div className="space-y-3 mb-4">
            {bankQuestions.map((q, i) => (
              <div key={q.id} className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <Badge tone="navy">Q{i + 1}</Badge>
                  <Badge tone="neutral">{q.subCategory}</Badge>
                  <Badge tone="saffron">{q.difficulty}</Badge>
                  {q.requiresVerification ? <Badge tone="danger">Verify Current Facts</Badge> : null}
                </div>
                <p className="font-medium text-navy-900">{q.questionText}</p>
                <p className="text-xs text-slate-600 mt-1">{q.guidanceNote}</p>
              </div>
            ))}
          </div>
          <Button
            variant="primary"
            size="sm"
            disabled={busy || !user}
            onClick={() => void handleStart('practice', { category: bankCategory, questionCount: 4 })}
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            Practice This Category
          </Button>
        </Card>
      ) : loading ? (
        <Card>
          <p className="text-sm text-slate-600">Loading your interview dashboard from server...</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Card>
            <div className="flex items-center justify-between gap-2 mb-2">
              <ClipboardList className="h-5 w-5 text-navy-900" aria-hidden="true" />
              <Badge tone={overview?.piq.status === 'completed' ? 'olive' : 'neutral'}>
                {overview ? `${overview.piq.completionPct}%` : 'Private'}
              </Badge>
            </div>
            <h2 className="font-bold text-navy-900">PIQ Builder (19 Sections)</h2>
            <p className="text-xs text-slate-600 mt-1 mb-3">
              Private editable PIQ with revision snapshots and printable summary.
            </p>
            <Button variant="primary" size="sm" disabled={!user} onClick={() => setView('piq')}>
              Open PIQ Builder
            </Button>
          </Card>

          <Card>
            <div className="flex items-center justify-between gap-2 mb-2">
              <MessageSquare className="h-5 w-5 text-navy-900" aria-hidden="true" />
              <Badge tone="neutral">Question Bank</Badge>
            </div>
            <h2 className="font-bold text-navy-900">Personal, Defence, CA &amp; Situational</h2>
            <p className="text-xs text-slate-600 mt-1 mb-3">
              Browse original practice prompts with verification flags for live facts.
            </p>
            <Button variant="outline" size="sm" onClick={() => { setView('bank'); setBankCategory('personal'); }}>
              Browse Question Banks
            </Button>
          </Card>

          <Card>
            <div className="flex items-center justify-between gap-2 mb-2">
              <Zap className="h-5 w-5 text-navy-900" aria-hidden="true" />
              <Badge tone="saffron">Timed CIQ</Badge>
            </div>
            <h2 className="font-bold text-navy-900">Rapid-Fire Practice</h2>
            <p className="text-xs text-slate-600 mt-1 mb-3">
              Sequential CIQ-style sets with server-authoritative timers.
            </p>
            <div className="flex flex-wrap gap-2">
              {rapidSets.map((s) => (
                <Button
                  key={s.slug}
                  variant="primary"
                  size="sm"
                  disabled={busy || !user}
                  onClick={() => void handleStart('rapid_fire', { setSlug: s.slug, questionCount: s.questionCount })}
                >
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  {s.slug === 'ciq-education-set' ? 'Education Set' : 'Family Set'}
                </Button>
              ))}
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between gap-2 mb-2">
              <Shield className="h-5 w-5 text-navy-900" aria-hidden="true" />
              <Badge tone="navy">Full Session</Badge>
            </div>
            <h2 className="font-bold text-navy-900">Mock Personal Interview</h2>
            <p className="text-xs text-slate-600 mt-1 mb-3">
              Mixed-category written interview with optional speaking notes and self-review.
            </p>
            <Button
              variant="primary"
              size="sm"
              disabled={busy || !user}
              onClick={() => void handleStart('mock', { questionCount: 6 })}
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              Start Mock Interview
            </Button>
          </Card>

          <Card>
            <div className="flex items-center justify-between gap-2 mb-2">
              <FileCheck className="h-5 w-5 text-navy-900" aria-hidden="true" />
              <Badge tone={overview?.conference.status === 'completed' ? 'olive' : 'neutral'}>
                {overview ? `${overview.conference.completionPct}%` : 'Guide'}
              </Badge>
            </div>
            <h2 className="font-bold text-navy-900">Conference Preparation</h2>
            <p className="text-xs text-slate-600 mt-1 mb-3">
              Day 5 conference overview, misconceptions, checklist, and post-conference notes.
            </p>
            <Button variant="outline" size="sm" onClick={() => setView('conference')}>
              Open Conference Guide
            </Button>
          </Card>
        </div>
      )}

      {user ? (
        <Card>
          <CardHeader title="Interview Attempt History" subtitle="Restored from backend API (no fabricated records)." />
          {history.length === 0 ? (
            <EmptyState
              title="No interview attempts yet"
              description="Start a rapid-fire set, mock interview, or category practice above."
            />
          ) : (
            <div className="space-y-2 text-sm">
              {history.map((att) => (
                <div key={att.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                  <div className="flex items-center gap-2">
                    <History className="h-4 w-4 text-slate-500" aria-hidden="true" />
                    <span className="font-medium text-navy-900">{att.title}</span>
                    <span className="text-xs text-slate-500">({att.answeredCount}/{att.totalQuestions} answered)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone={att.status === 'submitted' ? 'olive' : 'saffron'}>{att.status}</Badge>
                    {att.status === 'in_progress' ? (
                      <Button variant="primary" size="sm" onClick={() => void handleResume(att.id)}>
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        Resume
                      </Button>
                    ) : (
                      <Button variant="outline" size="sm" onClick={() => void handleReview(att.id)}>
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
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
