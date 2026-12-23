import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  GK_BRANCHES,
  STANDARD_CDS_MARKING_SCHEMES,
  evaluateTestAttempt,
  type AttemptScoreSummary,
  type GkBranchId,
  type QuestionOptionLabel,
} from '@cdsima/shared';
import { CheckCircle2, Clock, RotateCcw, XCircle } from 'lucide-react';
import type { GkQuestionItem } from './gkTypes.js';
import { Alert, Badge, Button, Card, CardHeader } from '../../components/ui/index.js';

const OPTIONS: readonly QuestionOptionLabel[] = ['A', 'B', 'C', 'D'];
const OFFICIAL_GK_MARKS_PER_Q =
  STANDARD_CDS_MARKING_SCHEMES.GK.maxMarks / STANDARD_CDS_MARKING_SCHEMES.GK.totalQuestions;

export type GkMarkingMode = 'official_120_100' | 'practice_1_mark';

export interface GkTestRunnerProps {
  title: string;
  questions: readonly GkQuestionItem[];
  markingMode?: GkMarkingMode;
  timedSeconds?: number;
  onEvaluated?: (summary: AttemptScoreSummary, weakBranches: GkBranchId[]) => void;
}

export function GkTestRunner({
  title,
  questions,
  markingMode = 'official_120_100',
  timedSeconds,
  onEvaluated,
}: GkTestRunnerProps) {
  const [selected, setSelected] = useState<Record<string, QuestionOptionLabel | null>>({});
  const [submitted, setSubmitted] = useState(false);
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(timedSeconds ?? null);
  const reportedRef = useRef(false);
  const onEvaluatedRef = useRef(onEvaluated);
  onEvaluatedRef.current = onEvaluated;

  const marksPerQ = markingMode === 'official_120_100' ? OFFICIAL_GK_MARKS_PER_Q : 1;
  const schemeSubtitle =
    markingMode === 'official_120_100'
      ? 'Official CDS GK marking: 120 Qs scaled to 100 marks (+100/120 ≈ +0.83 correct, −1/3 penalty ≈ −0.28 wrong, 0 unanswered). Exact accumulation before rounding.'
      : 'Practice marking: +1.00 correct, −0.33 (1/3 penalty) wrong, 0 unanswered. Exact accumulation before rounding.';

  const computeScore = useCallback(
    (answers: Record<string, QuestionOptionLabel | null>): AttemptScoreSummary => {
      const elapsedPerQ = Math.max(
        1,
        Math.round((Date.now() - startedAt) / 1000 / Math.max(1, questions.length)),
      );
      return evaluateTestAttempt(
        questions.map((q) => ({
          questionId: q.id,
          marks: marksPerQ,
          negativeMarkingFactor: 1 / 3,
          correctOption: q.correctOption,
          selectedOption: answers[q.id] ?? null,
          timeSpentSeconds: elapsedPerQ,
        })),
      );
    },
    [questions, marksPerQ, startedAt],
  );

  useEffect(() => {
    if (timedSeconds === undefined || submitted) return;
    setRemainingSeconds(timedSeconds);
    const id = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          window.clearInterval(id);
          setSubmitted(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timedSeconds, submitted]);

  const analysis = useMemo(() => {
    if (!submitted) return null;
    const summary = computeScore(selected);

    const byBranchMap = new Map<GkBranchId, { correct: number; attempted: number; total: number }>();
    const byDiffMap = new Map<GkQuestionItem['difficulty'], { correct: number; attempted: number; total: number }>();

    for (const q of questions) {
      const picked = selected[q.id] ?? null;
      const b = byBranchMap.get(q.branch) ?? { correct: 0, attempted: 0, total: 0 };
      b.total += 1;
      const d = byDiffMap.get(q.difficulty) ?? { correct: 0, attempted: 0, total: 0 };
      d.total += 1;

      if (picked !== null) {
        b.attempted += 1;
        d.attempted += 1;
        if (picked === q.correctOption) {
          b.correct += 1;
          d.correct += 1;
        }
      }
      byBranchMap.set(q.branch, b);
      byDiffMap.set(q.difficulty, d);
    }

    const byBranch = [...byBranchMap.entries()].map(([branch, stats]) => ({
      branch,
      label: GK_BRANCHES.find((b) => b.id === branch)?.shortLabel ?? branch,
      ...stats,
      accuracyPct: stats.attempted > 0 ? Math.round((stats.correct / stats.attempted) * 100) : 0,
    }));

    const byDifficulty = [...byDiffMap.entries()].map(([difficulty, stats]) => ({
      difficulty,
      ...stats,
      accuracyPct: stats.attempted > 0 ? Math.round((stats.correct / stats.attempted) * 100) : 0,
    }));

    const weakBranches = byBranch
      .filter((b) => b.attempted > 0 && b.accuracyPct < 60)
      .map((b) => b.branch);

    return { summary, byBranch, byDifficulty, weakBranches };
  }, [submitted, computeScore, questions, selected]);

  useEffect(() => {
    if (submitted && analysis && !reportedRef.current) {
      reportedRef.current = true;
      onEvaluatedRef.current?.(analysis.summary, analysis.weakBranches);
    }
  }, [submitted, analysis]);

  function handleClear(questionId: string) {
    if (submitted) return;
    setSelected((prev) => ({ ...prev, [questionId]: null }));
  }

  function handleReset() {
    reportedRef.current = false;
    setSelected({});
    setSubmitted(false);
    setStartedAt(Date.now());
    setRemainingSeconds(timedSeconds ?? null);
  }

  function formatTimer(sec: number): string {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  }

  const answeredCount = questions.reduce((sum, q) => sum + (selected[q.id] ? 1 : 0), 0);

  return (
    <Card padding="lg">
      <CardHeader
        title={title}
        subtitle={schemeSubtitle}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="neutral">
              Answered: {answeredCount}/{questions.length}
            </Badge>
            {remainingSeconds !== null && !submitted ? (
              <Badge tone={remainingSeconds < 60 ? 'danger' : 'navy'}>
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="font-mono">{formatTimer(remainingSeconds)}</span>
              </Badge>
            ) : (
              <Badge tone="neutral">Original Practice</Badge>
            )}
          </div>
        }
      />

      {analysis ? (
        <div className="space-y-4 mb-5">
          <Alert
            tone="info"
            title={
              markingMode === 'official_120_100'
                ? 'Test Evaluated (Official CDS GK 100/120 Marking)'
                : 'Test Evaluated (1 Mark / −1/3 Negative Marking)'
            }
          >
            <div className="flex flex-wrap gap-x-5 gap-y-1 font-mono text-sm">
              <span>
                Score: <strong>{analysis.summary.rawScore}</strong> / {analysis.summary.maxScore}
              </span>
              <span>Correct: {analysis.summary.correctCount}</span>
              <span>Incorrect: {analysis.summary.incorrectCount}</span>
              <span>Unanswered: {analysis.summary.unattemptedCount}</span>
              <span>Accuracy: {analysis.summary.accuracyPct}%</span>
            </div>
          </Alert>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-1.5">
              <p className="font-semibold text-navy-900">Subject-wise Accuracy</p>
              {analysis.byBranch.map((b) => (
                <div key={b.branch} className="flex items-center justify-between gap-2">
                  <span>{b.label}</span>
                  <span className="font-mono">
                    {b.correct}/{b.attempted} attempted ({b.attempted > 0 ? `${b.accuracyPct}%` : '—'})
                  </span>
                </div>
              ))}
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-1.5">
              <p className="font-semibold text-navy-900">Difficulty-wise Accuracy</p>
              {analysis.byDifficulty.map((d) => (
                <div key={d.difficulty} className="flex items-center justify-between gap-2">
                  <span className="capitalize">{d.difficulty.replace('_', ' ')}</span>
                  <span className="font-mono">
                    {d.correct}/{d.attempted} attempted ({d.attempted > 0 ? `${d.accuracyPct}%` : '—'})
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      <div className="space-y-5">
        {questions.map((q, index) => {
          const picked = selected[q.id] ?? null;
          const isCorrect = submitted && picked === q.correctOption;
          const isWrong = submitted && picked !== null && picked !== q.correctOption;
          const plusLabel = markingMode === 'official_120_100' ? '+0.83' : '+1.00';
          const minusLabel = markingMode === 'official_120_100' ? '−0.28' : '−0.33';

          return (
            <fieldset
              key={q.id}
              className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-3"
            >
              <legend className="px-1 text-sm font-semibold text-navy-900">
                Q{index + 1}. {q.stem}
              </legend>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="neutral">{q.difficulty.replace('_', ' ')}</Badge>
                <Badge tone="neutral">{q.topic}</Badge>
                {submitted ? (
                  isCorrect ? (
                    <Badge tone="olive">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      {plusLabel}
                    </Badge>
                  ) : isWrong ? (
                    <Badge tone="danger">
                      <XCircle className="h-3 w-3" aria-hidden="true" />
                      {minusLabel}
                    </Badge>
                  ) : (
                    <Badge tone="neutral">0 (Unanswered)</Badge>
                  )
                ) : null}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {OPTIONS.map((opt) => {
                  const isPicked = picked === opt;
                  const showCorrect = submitted && q.correctOption === opt;
                  const showWrong = submitted && isPicked && q.correctOption !== opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={submitted}
                      aria-pressed={isPicked}
                      onClick={() => {
                        if (!submitted) {
                          setSelected((prev) => ({ ...prev, [q.id]: opt }));
                        }
                      }}
                      className={[
                        'flex items-start gap-2 rounded-lg border px-3 py-2 text-left text-sm transition-colors',
                        showCorrect
                          ? 'border-olive-700 bg-olive-100 text-olive-800 font-medium'
                          : showWrong
                            ? 'border-red-500 bg-red-50 text-red-900'
                            : isPicked
                              ? 'border-navy-900 bg-navy-900 text-white'
                              : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100',
                      ].join(' ')}
                    >
                      <span className="font-mono font-semibold shrink-0">{opt}.</span>
                      <span>{q.options[opt]}</span>
                    </button>
                  );
                })}
              </div>

              {!submitted && picked !== null ? (
                <button
                  type="button"
                  onClick={() => handleClear(q.id)}
                  className="text-xs font-medium text-slate-600 hover:text-navy-900 underline"
                >
                  Clear response (leave unanswered)
                </button>
              ) : null}

              {submitted ? (
                <div className="rounded-md border border-slate-200 bg-white p-3 text-xs text-slate-700 leading-relaxed space-y-1">
                  <p>
                    <strong>Answer: {q.correctOption}.</strong> {q.explanation}
                  </p>
                  {q.wrongOptionsNote ? (
                    <p className="text-slate-500">Distractor note: {q.wrongOptionsNote}</p>
                  ) : null}
                </div>
              ) : null}
            </fieldset>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        {!submitted ? (
          <Button type="button" variant="primary" onClick={() => setSubmitted(true)}>
            Submit &amp; Evaluate Test
          </Button>
        ) : (
          <Button type="button" variant="outline" onClick={handleReset}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reattempt Test
          </Button>
        )}
      </div>
    </Card>
  );
}
