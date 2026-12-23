import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  computeRemainingSeconds,
  deriveQuestionPaletteStatus,
  evaluateTestAttempt,
  type AttemptAnswerStateDTO,
  type AttemptHistoryItemDTO,
  type MockTestResultDTO,
  type OptionLabel,
  type QuestionPaletteStatus,
} from '@cdsima/shared';
import { CheckCircle2, Clock, Flag, RotateCcw, Send, XCircle } from 'lucide-react';
import { Alert, Badge, Button, Card, CardHeader, EmptyState } from '../components/ui/index.js';
import { DEMO_MINI_MOCK_TEST, DEMO_MOCK_QUESTIONS } from '../features/mockTests/demoMockTests.js';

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

export function MockTestsPage() {
  const [view, setView] = useState<ViewMode>('catalogue');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [expiresAtIso, setExpiresAtIso] = useState<string | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState(DEMO_MINI_MOCK_TEST.durationSeconds);
  const [answers, setAnswers] = useState<Record<string, AttemptAnswerStateDTO>>({});
  const [showSubmitDialog, setShowSubmitDialog] = useState(false);
  const [result, setResult] = useState<MockTestResultDTO | null>(null);
  const [history, setHistory] = useState<AttemptHistoryItemDTO[]>([]);
  const submittedRef = useRef(false);

  const currentQ = DEMO_MOCK_QUESTIONS[currentIndex]!;

  const finalizeSubmit = useCallback(
    (reason: 'manual' | 'timeout') => {
      if (submittedRef.current) return;
      submittedRef.current = true;
      setShowSubmitDialog(false);

      const scored = evaluateTestAttempt(
        DEMO_MOCK_QUESTIONS.map((q) => ({
          questionId: q.id,
          marks: q.marks,
          negativeMarkingFactor: DEMO_MINI_MOCK_TEST.negativeMarkingFactor,
          correctOption: q.correctOption,
          selectedOption: answers[q.id]?.selectedOption ?? null,
          timeSpentSeconds: answers[q.id]?.timeSpentSeconds ?? 0,
        })),
      );

      const outcomeMap = new Map(scored.perQuestion.map((p) => [p.questionId, p]));
      const bySubject = new Map<
        string,
        {
          key: string;
          label: string;
          totalQuestions: number;
          attemptedCount: number;
          correctCount: number;
          incorrectCount: number;
          unattemptedCount: number;
          rawScore: number;
          maxScore: number;
          accuracyPct: number;
        }
      >();
      for (const q of DEMO_MOCK_QUESTIONS) {
        const sc = outcomeMap.get(q.id)!;
        const cur = bySubject.get(q.subjectSlug) ?? {
          key: q.subjectSlug,
          label: q.subjectName,
          totalQuestions: 0,
          attemptedCount: 0,
          correctCount: 0,
          incorrectCount: 0,
          unattemptedCount: 0,
          rawScore: 0,
          maxScore: 0,
          accuracyPct: 0,
        };
        cur.totalQuestions += 1;
        cur.maxScore += q.marks;
        cur.rawScore += sc.marksAwarded;
        if (sc.outcome === 'correct') {
          cur.attemptedCount += 1;
          cur.correctCount += 1;
        } else if (sc.outcome === 'incorrect') {
          cur.attemptedCount += 1;
          cur.incorrectCount += 1;
        } else {
          cur.unattemptedCount += 1;
        }
        cur.accuracyPct =
          cur.attemptedCount > 0 ? Math.round((cur.correctCount / cur.attemptedCount) * 10000) / 100 : 0;
        bySubject.set(q.subjectSlug, cur);
      }

      const finalResult: MockTestResultDTO = {
        attemptId: `local-${Date.now()}`,
        testId: DEMO_MINI_MOCK_TEST.id,
        testTitle: DEMO_MINI_MOCK_TEST.title,
        status: reason === 'timeout' ? 'expired' : 'submitted',
        submittedAt: new Date().toISOString(),
        totalQuestions: scored.totalQuestions,
        attemptedCount: scored.attemptedCount,
        correctCount: scored.correctCount,
        incorrectCount: scored.incorrectCount,
        unattemptedCount: scored.unattemptedCount,
        rawScore: scored.rawScore,
        maxScore: scored.maxScore,
        accuracyPct: scored.accuracyPct,
        attemptPct:
          scored.totalQuestions > 0
            ? Math.round((scored.attemptedCount / scored.totalQuestions) * 10000) / 100
            : 0,
        totalTimeSeconds: scored.totalTimeSeconds,
        avgSecondsPerQuestion: scored.avgSecondsPerQuestion,
        subjectBreakdown: Array.from(bySubject.values()),
        sectionBreakdown: Array.from(bySubject.values()),
      };
      setResult(finalResult);
      setHistory((prev) => [
        {
          attemptId: finalResult.attemptId,
          testId: finalResult.testId,
          testTitle: finalResult.testTitle,
          status: finalResult.status,
          startedAt: finalResult.submittedAt,
          submittedAt: finalResult.submittedAt,
          rawScore: finalResult.rawScore,
          maxScore: finalResult.maxScore,
          accuracyPct: finalResult.accuracyPct,
        },
        ...prev,
      ]);
      setView('result');
    },
    [answers],
  );

  // Deadline-based timer (recalculates from expiresAtIso instead of blind decrement)
  useEffect(() => {
    if (view !== 'exam' || !expiresAtIso) return;
    const tick = () => {
      const rem = computeRemainingSeconds(expiresAtIso);
      setRemainingSeconds(rem);
      if (rem === 0) {
        finalizeSubmit('timeout');
      }
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [view, expiresAtIso, finalizeSubmit]);

  function startExam() {
    submittedRef.current = false;
    const deadline = new Date(Date.now() + DEMO_MINI_MOCK_TEST.durationSeconds * 1000).toISOString();
    setExpiresAtIso(deadline);
    setRemainingSeconds(DEMO_MINI_MOCK_TEST.durationSeconds);
    setCurrentIndex(0);
    setAnswers({
      [DEMO_MOCK_QUESTIONS[0]!.id]: {
        questionId: DEMO_MOCK_QUESTIONS[0]!.id,
        selectedOption: null,
        isMarkedForReview: false,
        isVisited: true,
        timeSpentSeconds: 0,
      },
    });
    setResult(null);
    setView('exam');
  }

  function jumpToQuestion(idx: number) {
    setCurrentIndex(idx);
    const q = DEMO_MOCK_QUESTIONS[idx]!;
    setAnswers((prev) => ({
      ...prev,
      [q.id]: prev[q.id] ?? {
        questionId: q.id,
        selectedOption: null,
        isMarkedForReview: false,
        isVisited: true,
        timeSpentSeconds: 0,
      },
    }));
  }

  function selectOption(opt: OptionLabel) {
    setAnswers((prev) => ({
      ...prev,
      [currentQ.id]: {
        questionId: currentQ.id,
        selectedOption: opt,
        isMarkedForReview: prev[currentQ.id]?.isMarkedForReview ?? false,
        isVisited: true,
        timeSpentSeconds: prev[currentQ.id]?.timeSpentSeconds ?? 0,
      },
    }));
  }

  function clearResponse() {
    setAnswers((prev) => ({
      ...prev,
      [currentQ.id]: {
        questionId: currentQ.id,
        selectedOption: null,
        isMarkedForReview: prev[currentQ.id]?.isMarkedForReview ?? false,
        isVisited: true,
        timeSpentSeconds: prev[currentQ.id]?.timeSpentSeconds ?? 0,
      },
    }));
  }

  function toggleMarkForReview() {
    setAnswers((prev) => {
      const existing = prev[currentQ.id];
      return {
        ...prev,
        [currentQ.id]: {
          questionId: currentQ.id,
          selectedOption: existing?.selectedOption ?? null,
          isMarkedForReview: !(existing?.isMarkedForReview ?? false),
          isVisited: true,
          timeSpentSeconds: existing?.timeSpentSeconds ?? 0,
        },
      };
    });
  }

  const counts = useMemo(() => {
    let answered = 0;
    let marked = 0;
    for (const q of DEMO_MOCK_QUESTIONS) {
      const a = answers[q.id];
      if (a?.selectedOption) answered += 1;
      if (a?.isMarkedForReview) marked += 1;
    }
    return { answered, marked, unanswered: DEMO_MOCK_QUESTIONS.length - answered };
  }, [answers]);

  return (
    <div className="space-y-6">
      <Card padding="lg" className="border-t-4 border-t-navy-900">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <Badge tone="navy">Mock Test Engine</Badge>
          <Badge tone="saffron">Phase 12</Badge>
        </div>
        <CardHeader
          title="CDS Mock Tests"
          subtitle="Timed examination engine with section navigation, question palette, mark-for-review, and CDS negative marking."
        />
        <Alert tone="warning" title="Demo Mode — Full-Length Official Papers Pending Question Seeding">
          MongoDB is currently unavailable and only 4 original demo questions
          are currently bundled. This engine runs a transparent{' '}
          <strong>4-question demo mini-test</strong> — never a fabricated official CDS exam.
        </Alert>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            variant={view === 'catalogue' ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setView('catalogue')}
          >
            Catalogue
          </Button>
          <Button
            variant={view === 'history' ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setView('history')}
          >
            Attempt History ({history.length})
          </Button>
        </div>
      </Card>

      {view === 'catalogue' ? (
        <Card>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap gap-2">
                <Badge tone="saffron">DEMO PRACTICE</Badge>
                <Badge tone="neutral">{DEMO_MINI_MOCK_TEST.academyTarget}</Badge>
                <Badge tone="navy">{DEMO_MINI_MOCK_TEST.totalQuestions} Questions</Badge>
                <Badge tone="olive">{Math.round(DEMO_MINI_MOCK_TEST.durationSeconds / 60)} min</Badge>
              </div>
              <h2 className="text-lg font-bold text-navy-900 pt-1">{DEMO_MINI_MOCK_TEST.title}</h2>
              <p className="text-sm text-slate-600 max-w-2xl">{DEMO_MINI_MOCK_TEST.description}</p>
              <p className="text-xs text-slate-500">
                Max Marks: {DEMO_MINI_MOCK_TEST.totalMarks} · Negative Marking: 1/3 · Source:{' '}
                {DEMO_MINI_MOCK_TEST.sourceReference}
              </p>
            </div>
            <Button variant="primary" onClick={() => setView('instructions')}>
              View Instructions &amp; Start
            </Button>
          </div>
        </Card>
      ) : null}

      {view === 'instructions' ? (
        <Card padding="lg">
          <CardHeader
            title={DEMO_MINI_MOCK_TEST.title}
            subtitle="Read all instructions carefully before beginning the timed attempt."
          />
          <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 mb-5">
            {DEMO_MINI_MOCK_TEST.instructions.map((ins) => (
              <li key={ins}>{ins}</li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-3">
            <Button variant="primary" onClick={startExam}>
              Start Timed Attempt
            </Button>
            <Button variant="outline" onClick={() => setView('catalogue')}>
              Cancel
            </Button>
          </div>
        </Card>
      ) : null}

      {view === 'exam' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 space-y-4">
            <Card>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 mb-4">
                <div className="flex items-center gap-2">
                  <Badge tone="navy">{currentQ.subjectName}</Badge>
                  <span className="text-sm font-medium text-slate-600">
                    Question {currentIndex + 1} of {DEMO_MOCK_QUESTIONS.length}
                  </span>
                </div>
                <div
                  className="inline-flex items-center gap-1.5 rounded-lg border border-saffron-400 bg-saffron-50 px-3 py-1 font-mono text-sm font-semibold text-navy-900"
                  aria-label="Time remaining"
                >
                  <Clock className="h-4 w-4 text-saffron-600" aria-hidden="true" />
                  {formatClock(remainingSeconds)}
                </div>
              </div>

              <p className="text-base font-medium text-navy-900 leading-relaxed mb-4">
                {currentQ.stemMarkdown}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-5">
                {currentQ.options.map((opt) => {
                  const chosen = answers[currentQ.id]?.selectedOption === opt.label;
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => selectOption(opt.label)}
                      className={`text-left rounded-lg border px-3.5 py-2.5 text-sm transition ${
                        chosen
                          ? 'border-navy-900 bg-navy-50 font-semibold text-navy-900'
                          : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <span className="font-mono font-bold mr-2">{opt.label}.</span>
                      {opt.text}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3">
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" onClick={toggleMarkForReview}>
                    <Flag className="h-4 w-4" aria-hidden="true" />
                    {answers[currentQ.id]?.isMarkedForReview ? 'Unmark Review' : 'Mark for Review'}
                  </Button>
                  <Button variant="outline" size="sm" onClick={clearResponse}>
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    Clear Response
                  </Button>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={currentIndex === 0}
                    onClick={() => jumpToQuestion(currentIndex - 1)}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    disabled={currentIndex >= DEMO_MOCK_QUESTIONS.length - 1}
                    onClick={() => jumpToQuestion(currentIndex + 1)}
                  >
                    Next
                  </Button>
                </div>
              </div>
            </Card>
          </div>

          <div className="space-y-4">
            <Card>
              <CardHeader title="Question Palette" subtitle={`${counts.answered} answered · ${counts.marked} marked`} />
              <div className="grid grid-cols-4 gap-2 mb-4">
                {DEMO_MOCK_QUESTIONS.map((q, idx) => {
                  const st = deriveQuestionPaletteStatus({
                    isVisited: answers[q.id]?.isVisited ?? false,
                    selectedOption: answers[q.id]?.selectedOption ?? null,
                    isMarkedForReview: answers[q.id]?.isMarkedForReview ?? false,
                  });
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => jumpToQuestion(idx)}
                      aria-label={`Question ${idx + 1} (${st.replace(/_/g, ' ')})`}
                      className={`h-10 rounded-lg border text-sm font-semibold ${STATUS_CLASS[st]} ${
                        idx === currentIndex ? 'ring-2 ring-navy-900 ring-offset-1' : ''
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
              <Button variant="primary" className="w-full" onClick={() => setShowSubmitDialog(true)}>
                <Send className="h-4 w-4" aria-hidden="true" />
                Submit Test
              </Button>
            </Card>

            {showSubmitDialog ? (
              <Card className="border-2 border-saffron-500">
                <h3 className="font-semibold text-navy-900">Confirm Test Submission</h3>
                <p className="mt-1 text-sm text-slate-600">
                  Answered: <strong>{counts.answered}</strong> · Unanswered:{' '}
                  <strong>{counts.unanswered}</strong> · Marked: <strong>{counts.marked}</strong>.
                </p>
                <div className="mt-3 flex gap-2">
                  <Button variant="primary" size="sm" onClick={() => finalizeSubmit('manual')}>
                    Confirm Submit
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setShowSubmitDialog(false)}>
                    Continue Test
                  </Button>
                </div>
              </Card>
            ) : null}
          </div>
        </div>
      ) : null}

      {view === 'result' && result ? (
        <Card padding="lg" className="space-y-5">
          <CardHeader
            title="Mock Test Result & Analysis"
            subtitle={`${result.testTitle} · Status: ${result.status}`}
          />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="text-xs text-slate-500">Score</p>
              <p className="text-xl font-bold text-navy-900">
                {result.rawScore} / {result.maxScore}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="text-xs text-slate-500">Accuracy</p>
              <p className="text-xl font-bold text-olive-800">{result.accuracyPct}%</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="text-xs text-slate-500">Correct / Incorrect</p>
              <p className="text-xl font-bold text-navy-900">
                {result.correctCount} / {result.incorrectCount}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="text-xs text-slate-500">Unattempted</p>
              <p className="text-xl font-bold text-slate-700">{result.unattemptedCount}</p>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-navy-900 mb-2">Subject-wise Performance</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {result.subjectBreakdown.map((sub) => (
                <div key={sub.key} className="rounded-lg border border-slate-200 p-3 text-sm">
                  <p className="font-semibold text-navy-900">{sub.label}</p>
                  <p className="text-slate-600">
                    Score: {sub.rawScore.toFixed(2)} / {sub.maxScore.toFixed(2)}
                  </p>
                  <p className="text-xs text-slate-500">
                    Correct {sub.correctCount} · Incorrect {sub.incorrectCount} · Accuracy{' '}
                    {sub.accuracyPct}%
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button variant="primary" size="sm" onClick={() => setView('review')}>
              Review Answers &amp; Explanations
            </Button>
            <Button variant="outline" size="sm" onClick={() => setView('catalogue')}>
              Back to Catalogue
            </Button>
          </div>
        </Card>
      ) : null}

      {view === 'review' ? (
        <div className="space-y-3">
          {DEMO_MOCK_QUESTIONS.map((q, idx) => {
            const sel = answers[q.id]?.selectedOption ?? null;
            const correct = sel === q.correctOption;
            return (
              <Card key={q.id}>
                <div className="flex items-center gap-2 font-semibold text-sm mb-1">
                  {correct ? (
                    <CheckCircle2 className="h-4 w-4 text-olive-700" aria-hidden="true" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-600" aria-hidden="true" />
                  )}
                  <span>
                    Q{idx + 1} · {q.subjectName} —{' '}
                    {sel === null ? 'Unattempted' : correct ? 'Correct' : 'Incorrect'}
                  </span>
                </div>
                <p className="text-navy-900 text-sm font-medium">{q.stemMarkdown}</p>
                <p className="text-xs text-slate-600 mt-1">
                  Your Answer: <strong>{sel ?? 'None'}</strong> · Correct Answer:{' '}
                  <strong>{q.correctOption}</strong>
                </p>
                <p className="text-sm text-slate-700 mt-2">
                  <strong>Explanation:</strong> {q.explanationMarkdown}
                </p>
              </Card>
            );
          })}
          <Button variant="outline" size="sm" onClick={() => setView('result')}>
            Back to Result Summary
          </Button>
        </div>
      ) : null}

      {view === 'history' ? (
        history.length === 0 ? (
          <EmptyState
            title="No mock test attempts yet"
            description="Complete a test from the catalogue to see your attempt history and scores."
          />
        ) : (
          <div className="space-y-3">
            {history.map((h) => (
              <Card key={h.attemptId}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold text-navy-900">{h.testTitle}</p>
                    <p className="text-xs text-slate-500">
                      Status: {h.status} · Score: {h.rawScore} / {h.maxScore} · Accuracy:{' '}
                      {h.accuracyPct}%
                    </p>
                  </div>
                  <Badge tone="olive">{h.status}</Badge>
                </div>
              </Card>
            ))}
          </div>
        )
      ) : null}
    </div>
  );
}
