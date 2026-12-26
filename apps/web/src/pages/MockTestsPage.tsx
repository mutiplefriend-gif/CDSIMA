import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  computeRemainingSeconds,
  deriveQuestionPaletteStatus,
  type ActiveAttemptDTO,
  type AttemptAnswerStateDTO,
  type AttemptHistoryItemDTO,
  type MockTestDetailDTO,
  type MockTestResultDTO,
  type MockTestReviewItemDTO,
  type MockTestSummaryDTO,
  type OptionLabel,
  type QuestionPaletteStatus,
} from '@cdsima/shared';
import { CheckCircle2, Clock, Flag, RotateCcw, Send, XCircle } from 'lucide-react';
import { useAuth } from '../features/auth/AuthContext.js';
import { Alert, Badge, Button, Card, CardHeader, EmptyState } from '../components/ui/index.js';

type ViewMode = 'catalogue' | 'instructions' | 'exam' | 'result' | 'review' | 'history';

const STATUS_CLASS: Record<QuestionPaletteStatus, string> = {
  not_visited: 'bg-slate-100 text-slate-600 border-slate-300',
  not_answered: 'bg-red-50 text-red-700 border-red-300',
  answered: 'bg-olive-100 text-olive-800 border-olive-600',
  marked_for_review: 'bg-saffron-100 text-saffron-700 border-saffron-500',
  answered_and_marked: 'bg-navy-900 text-white border-navy-900',
};

function formatClock(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function buildAnswerMap(attempt: ActiveAttemptDTO): Record<string, AttemptAnswerStateDTO> {
  const map: Record<string, AttemptAnswerStateDTO> = {};
  for (const a of attempt.answers) {
    map[a.questionId] = a;
  }
  return map;
}

export function MockTestsPage() {
  const { user } = useAuth();
  const isAuthenticated = Boolean(user);
  const [searchParams, setSearchParams] = useSearchParams();

  const [view, setView] = useState<ViewMode>('catalogue');
  const [catalogue, setCatalogue] = useState<MockTestSummaryDTO[]>([]);
  const [catalogueLoading, setCatalogueLoading] = useState(true);
  const [catalogueError, setCatalogueError] = useState<string | null>(null);

  const [selectedTest, setSelectedTest] = useState<MockTestDetailDTO | null>(null);
  const [activeAttempt, setActiveAttempt] = useState<ActiveAttemptDTO | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, AttemptAnswerStateDTO>>({});
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [clockSkewMs, setClockSkewMs] = useState(0);

  const [busy, setBusy] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [showSubmitDialog, setShowSubmitDialog] = useState(false);
  const [result, setResult] = useState<MockTestResultDTO | null>(null);
  const [reviewItems, setReviewItems] = useState<MockTestReviewItemDTO[]>([]);
  const [history, setHistory] = useState<AttemptHistoryItemDTO[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const submittedRef = useRef(false);

  const loadCatalogue = useCallback(async () => {
    setCatalogueLoading(true);
    setCatalogueError(null);
    try {
      const res = await fetch('/api/mock-tests?limit=50', { credentials: 'include' });
      if (!res.ok) {
        setCatalogueError('Unable to load mock tests from the server.');
        return;
      }
      const data = (await res.json()) as { items?: MockTestSummaryDTO[] };
      setCatalogue(data.items ?? []);
    } catch {
      setCatalogueError('Network error while loading mock tests.');
    } finally {
      setCatalogueLoading(false);
    }
  }, []);

  const loadHistory = useCallback(async () => {
    if (!isAuthenticated) {
      setHistory([]);
      return;
    }
    setHistoryLoading(true);
    try {
      const res = await fetch('/api/mock-tests/attempts/me?limit=50', { credentials: 'include' });
      if (res.ok) {
        const data = (await res.json()) as { items?: AttemptHistoryItemDTO[] };
        setHistory(data.items ?? []);
      }
    } catch {
      // Handled gracefully
    } finally {
      setHistoryLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    void loadCatalogue();
  }, [loadCatalogue]);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  const hydrateAttempt = useCallback((attempt: ActiveAttemptDTO) => {
    submittedRef.current = attempt.status !== 'in_progress';
    const skew = Date.parse(attempt.serverNow) - Date.now();
    setClockSkewMs(Number.isFinite(skew) ? skew : 0);
    setActiveAttempt(attempt);
    setAnswers(buildAnswerMap(attempt));
    setRemainingSeconds(attempt.remainingSeconds);
    setCurrentIndex(0);
    setView('exam');
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('attemptId', attempt.id);
      return next;
    }, { replace: true });
  }, [setSearchParams]);

  const clearAttemptParam = useCallback(() => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete('attemptId');
      return next;
    }, { replace: true });
  }, [setSearchParams]);

  const fetchResult = useCallback(async (attemptId: string) => {
    setBusy(true);
    setErrorBanner(null);
    try {
      const res = await fetch(`/api/mock-tests/attempts/${encodeURIComponent(attemptId)}/result`, {
        credentials: 'include',
      });
      if (!res.ok) {
        setErrorBanner('Unable to load attempt result.');
        return;
      }
      const data = (await res.json()) as { result: MockTestResultDTO };
      setResult(data.result);
      setView('result');
      clearAttemptParam();
    } catch {
      setErrorBanner('Network error while loading result.');
    } finally {
      setBusy(false);
    }
  }, [clearAttemptParam]);

  const fetchReview = useCallback(async (attemptId: string) => {
    setBusy(true);
    setErrorBanner(null);
    try {
      const res = await fetch(`/api/mock-tests/attempts/${encodeURIComponent(attemptId)}/review`, {
        credentials: 'include',
      });
      if (!res.ok) {
        setErrorBanner('Review is not available for this attempt.');
        return;
      }
      const data = (await res.json()) as { items?: MockTestReviewItemDTO[] };
      setReviewItems(data.items ?? []);
      setView('review');
    } catch {
      setErrorBanner('Network error while loading answer review.');
    } finally {
      setBusy(false);
    }
  }, []);

  // Resume active attempt automatically on page refresh if ?attemptId= is present
  useEffect(() => {
    const resumeId = searchParams.get('attemptId');
    if (!resumeId || !isAuthenticated || activeAttempt?.id === resumeId) return;
    let cancelled = false;
    void (async () => {
      setBusy(true);
      try {
        const res = await fetch(`/api/mock-tests/attempts/${encodeURIComponent(resumeId)}`, {
          credentials: 'include',
        });
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as { attempt: ActiveAttemptDTO; autoSubmitted?: boolean };
        if (cancelled) return;
        if (data.autoSubmitted || data.attempt.status !== 'in_progress') {
          await fetchResult(data.attempt.id);
          await loadHistory();
        } else {
          hydrateAttempt(data.attempt);
        }
      } catch {
        // Ignore silent resume failures
      } finally {
        if (!cancelled) setBusy(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [searchParams, isAuthenticated, activeAttempt?.id, hydrateAttempt, fetchResult, loadHistory]);

  const finalizeSubmit = useCallback(
    async (reason: 'manual' | 'timeout') => {
      if (!activeAttempt || submittedRef.current) return;
      submittedRef.current = true;
      setShowSubmitDialog(false);
      setBusy(true);
      setErrorBanner(null);
      try {
        const res = await fetch(
          `/api/mock-tests/attempts/${encodeURIComponent(activeAttempt.id)}/submit`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ reason }),
          },
        );
        if (!res.ok) {
          submittedRef.current = false;
          setErrorBanner('Failed to submit attempt. Please retry.');
          return;
        }
        const data = (await res.json()) as { result: MockTestResultDTO };
        setResult(data.result);
        setActiveAttempt(null);
        clearAttemptParam();
        setView('result');
        await Promise.all([loadHistory(), loadCatalogue()]);
      } catch {
        submittedRef.current = false;
        setErrorBanner('Network error while submitting attempt.');
      } finally {
        setBusy(false);
      }
    },
    [activeAttempt, clearAttemptParam, loadHistory, loadCatalogue],
  );

  // Server-authoritative countdown timer
  useEffect(() => {
    if (view !== 'exam' || !activeAttempt) return;
    const tick = () => {
      const rem = computeRemainingSeconds(activeAttempt.expiresAt, Date.now() + clockSkewMs);
      setRemainingSeconds(rem);
      if (rem === 0 && !submittedRef.current) {
        void finalizeSubmit('timeout');
      }
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [view, activeAttempt, clockSkewMs, finalizeSubmit]);

  async function openInstructions(testId: string) {
    setErrorBanner(null);
    setBusy(true);
    try {
      const res = await fetch(`/api/mock-tests/${encodeURIComponent(testId)}`, {
        credentials: 'include',
      });
      if (!res.ok) {
        setErrorBanner('Unable to load mock test instructions.');
        return;
      }
      const data = (await res.json()) as { test: MockTestDetailDTO };
      setSelectedTest(data.test);
      setView('instructions');
    } catch {
      setErrorBanner('Network error while loading mock test.');
    } finally {
      setBusy(false);
    }
  }

  async function startOrResume(testId: string) {
    if (!isAuthenticated) {
      setErrorBanner('Please sign in to start a mock test attempt.');
      return;
    }
    setErrorBanner(null);
    setBusy(true);
    try {
      const res = await fetch(`/api/mock-tests/${encodeURIComponent(testId)}/attempts`, {
        method: 'POST',
        credentials: 'include',
      });
      const data = (await res.json()) as {
        attempt?: ActiveAttemptDTO;
        error?: { message?: string };
      };
      if (!res.ok || !data.attempt) {
        setErrorBanner(data.error?.message ?? 'Unable to start mock test attempt.');
        return;
      }
      setResult(null);
      setReviewItems([]);
      hydrateAttempt(data.attempt);
    } catch {
      setErrorBanner('Network error while starting attempt.');
    } finally {
      setBusy(false);
    }
  }

  async function persistAnswer(nextState: AttemptAnswerStateDTO) {
    if (!activeAttempt || submittedRef.current) return;
    setAnswers((prev) => ({ ...prev, [nextState.questionId]: nextState }));
    try {
      const res = await fetch(
        `/api/mock-tests/attempts/${encodeURIComponent(activeAttempt.id)}/answers`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(nextState),
        },
      );
      if (res.status === 409) {
        // Attempt expired or already submitted on server
        void fetchResult(activeAttempt.id);
      } else if (!res.ok) {
        setErrorBanner('Could not save answer to server.');
      }
    } catch {
      setErrorBanner('Network error while saving answer.');
    }
  }

  const currentQ = activeAttempt?.questions[currentIndex] ?? null;

  function jumpToQuestion(idx: number) {
    if (!activeAttempt) return;
    setCurrentIndex(idx);
    const q = activeAttempt.questions[idx];
    if (!q) return;
    const existing = answers[q.questionId];
    if (!existing || !existing.isVisited) {
      void persistAnswer({
        questionId: q.questionId,
        selectedOption: existing?.selectedOption ?? null,
        isMarkedForReview: existing?.isMarkedForReview ?? false,
        isVisited: true,
        timeSpentSeconds: existing?.timeSpentSeconds ?? 0,
      });
    }
  }

  function selectOption(opt: OptionLabel) {
    if (!currentQ) return;
    const existing = answers[currentQ.questionId];
    void persistAnswer({
      questionId: currentQ.questionId,
      selectedOption: opt,
      isMarkedForReview: existing?.isMarkedForReview ?? false,
      isVisited: true,
      timeSpentSeconds: existing?.timeSpentSeconds ?? 0,
    });
  }

  function clearResponse() {
    if (!currentQ) return;
    const existing = answers[currentQ.questionId];
    void persistAnswer({
      questionId: currentQ.questionId,
      selectedOption: null,
      isMarkedForReview: existing?.isMarkedForReview ?? false,
      isVisited: true,
      timeSpentSeconds: existing?.timeSpentSeconds ?? 0,
    });
  }

  function toggleMarkForReview() {
    if (!currentQ) return;
    const existing = answers[currentQ.questionId];
    void persistAnswer({
      questionId: currentQ.questionId,
      selectedOption: existing?.selectedOption ?? null,
      isMarkedForReview: !(existing?.isMarkedForReview ?? false),
      isVisited: true,
      timeSpentSeconds: existing?.timeSpentSeconds ?? 0,
    });
  }

  const counts = useMemo(() => {
    const qs = activeAttempt?.questions ?? [];
    let answered = 0;
    let marked = 0;
    for (const q of qs) {
      const a = answers[q.questionId];
      if (a?.selectedOption) answered += 1;
      if (a?.isMarkedForReview) marked += 1;
    }
    return { answered, marked, unanswered: qs.length - answered };
  }, [activeAttempt, answers]);

  return (
    <div className="space-y-6">
      <Card padding="lg" className="border-t-4 border-t-navy-900">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <Badge tone="navy">Mock Test Engine</Badge>
          <Badge tone="olive">Server-Authoritative Timer</Badge>
        </div>
        <CardHeader
          title="CDS Mock Tests"
          subtitle="Live database-backed examination simulator with question palette, mark-for-review, refresh & resume, CDS negative marking, and topic analytics."
        />
        {errorBanner ? (
          <Alert tone="error" title="Notice" className="mb-3">
            {errorBanner}
          </Alert>
        ) : null}
        {!isAuthenticated ? (
          <Alert tone="warning" title="Sign In Required for Attempts" className="mb-3">
            Browse published tests below.{' '}
            <Link to="/auth/login" className="underline font-semibold">Sign in</Link> to start,
            resume, submit, and track your attempt history.
          </Alert>
        ) : null}
        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            variant={view === 'catalogue' ? 'primary' : 'outline'}
            size="sm"
            onClick={() => {
              clearAttemptParam();
              setView('catalogue');
              void loadCatalogue();
            }}
          >
            Catalogue ({catalogue.length})
          </Button>
          <Button
            variant={view === 'history' ? 'primary' : 'outline'}
            size="sm"
            onClick={() => {
              clearAttemptParam();
              setView('history');
              void loadHistory();
            }}
          >
            Attempt History ({history.length})
          </Button>
        </div>
      </Card>

      {view === 'catalogue' ? (
        catalogueLoading ? (
          <Card>
            <p className="text-sm text-slate-600">Loading published mock tests…</p>
          </Card>
        ) : catalogueError ? (
          <Alert tone="error" title="Failed to Load Catalogue">
            {catalogueError}{' '}
            <button type="button" className="underline font-semibold" onClick={() => void loadCatalogue()}>
              Retry
            </button>
          </Alert>
        ) : catalogue.length === 0 ? (
          <Card>
            <EmptyState
              title="No published mock tests yet"
              description="Admins can create and publish mock tests from the Admin CMS panel."
            />
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {catalogue.map((test) => (
              <Card key={test.id} className="flex flex-col justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap gap-2">
                    <Badge tone="navy">{test.category}</Badge>
                    <Badge tone="neutral">{test.academyTarget}</Badge>
                    <Badge tone="olive">{test.totalQuestions} Questions</Badge>
                    <Badge tone="saffron">{Math.round(test.durationSeconds / 60)} min</Badge>
                  </div>
                  <h2 className="text-lg font-bold text-navy-900 pt-1">{test.title}</h2>
                  <p className="text-sm text-slate-600">{test.description || 'Timed CDS practice test.'}</p>
                  <p className="text-xs text-slate-500">
                    Total marks: {test.totalMarks} • Negative marking: −{test.negativeMarkingFactor}× per wrong answer
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                  <Button
                    size="sm"
                    variant="primary"
                    disabled={busy}
                    onClick={() => void openInstructions(test.id)}
                  >
                    {test.activeAttemptId ? 'Resume / View Instructions' : 'View Instructions'}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )
      ) : null}

      {view === 'instructions' && selectedTest ? (
        <Card padding="lg" className="space-y-4">
          <CardHeader
            title={selectedTest.title}
            subtitle={`${selectedTest.totalQuestions} Questions · ${Math.round(selectedTest.durationSeconds / 60)} minutes · Total Marks: ${selectedTest.totalMarks}`}
          />
          <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1">
            {selectedTest.instructions.length > 0 ? (
              selectedTest.instructions.map((line, i) => <li key={i}>{line}</li>)
            ) : (
              <>
                <li>Timer is server-authoritative and continues running if you refresh or close the page.</li>
                <li>Answers save automatically to your account as you respond.</li>
                <li>Marking a question for review highlights it in the palette; answered questions count toward your score.</li>
                <li>Negative marking of −{selectedTest.negativeMarkingFactor}× applies to incorrect answers. Unanswered questions receive 0 marks.</li>
              </>
            )}
          </ul>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => setView('catalogue')}>
              Back to Catalogue
            </Button>
            <Button
              variant="primary"
              size="sm"
              disabled={busy || !isAuthenticated}
              isLoading={busy}
              onClick={() => void startOrResume(selectedTest.id)}
            >
              {selectedTest.activeAttemptId ? 'Resume Active Attempt' : 'Start Test'}
            </Button>
          </div>
        </Card>
      ) : null}

      {view === 'exam' && activeAttempt && currentQ ? (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          <Card padding="lg" className="lg:col-span-3 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
              <div>
                <h2 className="text-base font-bold text-navy-900">{activeAttempt.testTitle}</h2>
                <p className="text-xs text-slate-500">
                  Question {currentIndex + 1} of {activeAttempt.questions.length} · {currentQ.sectionName} · {currentQ.topicName}
                </p>
              </div>
              <div
                aria-label="Remaining time"
                className={[
                  'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-sm font-bold',
                  remainingSeconds <= 60 ? 'bg-red-100 text-red-800' : 'bg-navy-900 text-white',
                ].join(' ')}
              >
                <Clock className="h-4 w-4" aria-hidden="true" />
                {formatClock(remainingSeconds)}
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-sm font-medium text-navy-900 leading-relaxed">{currentQ.stemMarkdown}</p>
              <div className="space-y-2">
                {currentQ.options.map((opt) => {
                  const picked = answers[currentQ.questionId]?.selectedOption === opt.label;
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => selectOption(opt.label)}
                      className={[
                        'w-full rounded-lg border px-4 py-2.5 text-left text-sm transition-colors',
                        picked
                          ? 'bg-navy-900 text-white border-navy-900'
                          : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-50',
                      ].join(' ')}
                    >
                      <strong className="font-mono mr-2">{opt.label}.</strong>
                      {opt.text}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200">
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="outline" onClick={toggleMarkForReview}>
                  <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                  {answers[currentQ.questionId]?.isMarkedForReview ? 'Unmark Review' : 'Mark for Review'}
                </Button>
                <Button size="sm" variant="outline" onClick={clearResponse}>
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Clear Answer
                </Button>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={currentIndex === 0}
                  onClick={() => jumpToQuestion(currentIndex - 1)}
                >
                  Previous
                </Button>
                {currentIndex < activeAttempt.questions.length - 1 ? (
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => jumpToQuestion(currentIndex + 1)}
                  >
                    Next
                  </Button>
                ) : null}
              </div>
            </div>
          </Card>

          <Card className="space-y-4">
            <CardHeader title="Question Palette" subtitle={`Answered ${counts.answered} · Marked ${counts.marked} · Left ${counts.unanswered}`} />
            <div className="grid grid-cols-5 gap-2">
              {activeAttempt.questions.map((q, idx) => {
                const a = answers[q.questionId];
                const st = deriveQuestionPaletteStatus({
                  isVisited: a?.isVisited ?? idx === currentIndex,
                  selectedOption: a?.selectedOption ?? null,
                  isMarkedForReview: a?.isMarkedForReview ?? false,
                });
                return (
                  <button
                    key={q.questionId}
                    type="button"
                    onClick={() => jumpToQuestion(idx)}
                    aria-label={`Question ${idx + 1}: ${st.replace(/_/g, ' ')}`}
                    className={[
                      'h-9 rounded border text-xs font-semibold',
                      STATUS_CLASS[st],
                      idx === currentIndex ? 'ring-2 ring-offset-1 ring-navy-900' : '',
                    ].join(' ')}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            <Button
              variant="olive"
              className="w-full"
              disabled={busy}
              onClick={() => setShowSubmitDialog(true)}
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              Submit Test
            </Button>
          </Card>
        </div>
      ) : null}

      {showSubmitDialog ? (
        <div role="dialog" aria-label="Confirm submission" className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <Card padding="lg" className="max-w-md w-full space-y-4">
            <h3 className="text-lg font-bold text-navy-900">Submit Mock Test?</h3>
            <p className="text-sm text-slate-600">
              Answered: <strong>{counts.answered}</strong> · Marked for review:{' '}
              <strong>{counts.marked}</strong> · Unanswered: <strong>{counts.unanswered}</strong>.
              Once submitted, answers cannot be modified.
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setShowSubmitDialog(false)}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" disabled={busy} onClick={() => void finalizeSubmit('manual')}>
                Confirm Submit
              </Button>
            </div>
          </Card>
        </div>
      ) : null}

      {view === 'result' && result ? (
        <Card padding="lg" className="space-y-5">
          <CardHeader
            title={`Result — ${result.testTitle}`}
            subtitle={`Status: ${result.status} · Submitted ${new Date(result.submittedAt).toLocaleString()}`}
          />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="text-xs text-slate-500">Score</p>
              <p className="text-xl font-bold text-navy-900">{result.rawScore} / {result.maxScore}</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="text-xs text-slate-500">Accuracy</p>
              <p className="text-xl font-bold text-olive-800">{result.accuracyPct}%</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="text-xs text-slate-500">Correct / Wrong</p>
              <p className="text-xl font-bold text-navy-900">{result.correctCount} / {result.incorrectCount}</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="text-xs text-slate-500">Unanswered</p>
              <p className="text-xl font-bold text-slate-700">{result.unattemptedCount}</p>
            </div>
          </div>

          {result.subjectBreakdown.length > 0 ? (
            <div>
              <h3 className="text-sm font-bold text-navy-900 mb-2">Subject-Wise Analytics</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-xs border-collapse border border-slate-200">
                  <thead>
                    <tr className="bg-navy-900 text-white">
                      <th className="px-3 py-2 text-left">Subject</th>
                      <th className="px-3 py-2 text-right">Attempted</th>
                      <th className="px-3 py-2 text-right">Correct</th>
                      <th className="px-3 py-2 text-right">Wrong</th>
                      <th className="px-3 py-2 text-right">Score</th>
                      <th className="px-3 py-2 text-right">Accuracy</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.subjectBreakdown.map((s) => (
                      <tr key={s.key} className="odd:bg-white even:bg-slate-50">
                        <td className="px-3 py-2 font-medium">{s.label}</td>
                        <td className="px-3 py-2 text-right">{s.attemptedCount}/{s.totalQuestions}</td>
                        <td className="px-3 py-2 text-right">{s.correctCount}</td>
                        <td className="px-3 py-2 text-right">{s.incorrectCount}</td>
                        <td className="px-3 py-2 text-right">{s.rawScore}/{s.maxScore}</td>
                        <td className="px-3 py-2 text-right">{s.accuracyPct}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}

          {result.topicBreakdown && result.topicBreakdown.length > 0 ? (
            <div>
              <h3 className="text-sm font-bold text-navy-900 mb-2">Topic-Wise Analytics</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-xs border-collapse border border-slate-200">
                  <thead>
                    <tr className="bg-slate-100 text-navy-900">
                      <th className="px-3 py-2 text-left">Topic</th>
                      <th className="px-3 py-2 text-right">Correct</th>
                      <th className="px-3 py-2 text-right">Wrong</th>
                      <th className="px-3 py-2 text-right">Accuracy</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.topicBreakdown.map((t) => (
                      <tr key={t.key} className="odd:bg-white even:bg-slate-50">
                        <td className="px-3 py-2 font-medium">{t.label}</td>
                        <td className="px-3 py-2 text-right">{t.correctCount}</td>
                        <td className="px-3 py-2 text-right">{t.incorrectCount}</td>
                        <td className="px-3 py-2 text-right">{t.accuracyPct}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}

          {result.weakTopics && result.weakTopics.length > 0 ? (
            <Alert tone="warning" title="Weak Topics Identified (< 60% Accuracy)">
              <ul className="list-disc pl-5 text-xs space-y-0.5 mt-1">
                {result.weakTopics.map((wt) => (
                  <li key={wt.key}>
                    <strong>{wt.label}</strong> — {wt.accuracyPct}% accuracy ({wt.correctCount}/{wt.attemptedCount})
                  </li>
                ))}
              </ul>
            </Alert>
          ) : null}

          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="primary" disabled={busy} onClick={() => void fetchReview(result.attemptId)}>
              Review Answers &amp; Explanations
            </Button>
            <Button size="sm" variant="olive" disabled={busy} onClick={() => void startOrResume(result.testId)}>
              Retake Test
            </Button>
            <Button size="sm" variant="outline" onClick={() => setView('history')}>
              View Attempt History
            </Button>
          </div>
        </Card>
      ) : null}

      {view === 'review' ? (
        <Card padding="lg" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardHeader title="Answer Review & Explanations" />
            <Button size="sm" variant="outline" onClick={() => setView('result')}>
              Back to Result
            </Button>
          </div>
          {reviewItems.length === 0 ? (
            <p className="text-sm text-slate-600">No review items available.</p>
          ) : (
            <div className="space-y-3">
              {reviewItems.map((item) => (
                <div key={item.questionId} className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-2 text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="navy">Q{item.questionOrder}</Badge>
                    <Badge tone="neutral">{item.topicName}</Badge>
                    {item.outcome === 'correct' ? (
                      <Badge tone="olive"><CheckCircle2 className="h-3 w-3" aria-hidden="true" />+{item.marksAwarded}</Badge>
                    ) : item.outcome === 'incorrect' ? (
                      <Badge tone="danger"><XCircle className="h-3 w-3" aria-hidden="true" />{item.marksAwarded}</Badge>
                    ) : (
                      <Badge tone="neutral">Unattempted (0)</Badge>
                    )}
                  </div>
                  <p className="font-medium text-navy-900">{item.stemMarkdown}</p>
                  <p className="text-xs text-slate-700">
                    Your answer: <strong>{item.selectedOption ?? 'None'}</strong> · Correct answer:{' '}
                    <strong>{item.correctOption}</strong>
                  </p>
                  <p className="text-xs text-slate-700 bg-white border border-slate-200 rounded p-2.5">
                    <strong>Explanation:</strong> {item.explanationMarkdown}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>
      ) : null}

      {view === 'history' ? (
        <Card padding="lg" className="space-y-3">
          <CardHeader title="Attempt History" subtitle="Your saved mock test attempts stored in MongoDB." />
          {historyLoading ? (
            <p className="text-sm text-slate-600">Loading attempt history…</p>
          ) : history.length === 0 ? (
            <EmptyState
              title="No attempts yet"
              description="Start a published mock test from the catalogue to see your history here."
            />
          ) : (
            <div className="space-y-2">
              {history.map((h) => (
                <div key={h.attemptId} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs">
                  <div>
                    <p className="font-semibold text-navy-900">{h.testTitle}</p>
                    <p className="text-slate-500">
                      Started: {new Date(h.startedAt).toLocaleString()} · Status: <strong>{h.status}</strong>
                      {h.rawScore !== null ? ` · Score: ${h.rawScore}/${h.maxScore} (${h.accuracyPct}%)` : ''}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {h.status === 'in_progress' ? (
                      <Button size="sm" variant="primary" onClick={() => void startOrResume(h.testId)}>
                        Resume
                      </Button>
                    ) : (
                      <>
                        <Button size="sm" variant="outline" onClick={() => void fetchResult(h.attemptId)}>
                          View Result
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => void fetchReview(h.attemptId)}>
                          Review
                        </Button>
                      </>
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
