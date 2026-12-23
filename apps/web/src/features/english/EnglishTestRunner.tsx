import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  STANDARD_CDS_MARKING_SCHEMES,
  evaluateTestAttempt,
  type AttemptScoreSummary,
  type QuestionOptionLabel,
} from '@cdsima/shared';
import { CheckCircle2, Clock, RotateCcw, XCircle } from 'lucide-react';
import type { EnglishQuestionItem } from './englishTypes.js';
import { Alert, Badge, Button, Card, CardHeader } from '../../components/ui/index.js';

const OPTIONS: readonly QuestionOptionLabel[] = ['A', 'B', 'C', 'D'];
const ENGLISH_MARKS_PER_Q =
  STANDARD_CDS_MARKING_SCHEMES.ENGLISH.maxMarks /
  STANDARD_CDS_MARKING_SCHEMES.ENGLISH.totalQuestions;

export interface EnglishTestRunnerProps {
  title: string;
  subtitle?: string;
  questions: readonly EnglishQuestionItem[];
  timedSeconds?: number;
  onEvaluated?: (summary: AttemptScoreSummary) => void;
}

export function EnglishTestRunner({
  title,
  subtitle = 'Official CDS English marking: +0.83 (100/120) correct, −0.28 (1/3 penalty) wrong, 0 unanswered.',
  questions,
  timedSeconds,
  onEvaluated,
}: EnglishTestRunnerProps) {
  const [selected, setSelected] = useState<Record<string, QuestionOptionLabel | null>>({});
  const [submitted, setSubmitted] = useState(false);
  const [startedAt] = useState(() => Date.now());
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(timedSeconds ?? null);
  const reportedRef = useRef(false);
  const onEvaluatedRef = useRef(onEvaluated);
  onEvaluatedRef.current = onEvaluated;

  const computeScore = useCallback(
    (answers: Record<string, QuestionOptionLabel | null>): AttemptScoreSummary => {
      const elapsedPerQuestion = Math.max(
        1,
        Math.round((Date.now() - startedAt) / 1000 / Math.max(1, questions.length)),
      );
      return evaluateTestAttempt(
        questions.map((q) => ({
          questionId: q.id,
          marks: ENGLISH_MARKS_PER_Q,
          negativeMarkingFactor: 1 / 3,
          correctOption: q.correctOption,
          selectedOption: answers[q.id] ?? null,
          timeSpentSeconds: elapsedPerQuestion,
        })),
      );
    },
    [questions, startedAt],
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

  const scoreSummary: AttemptScoreSummary | null = useMemo(() => {
    if (!submitted) return null;
    return computeScore(selected);
  }, [submitted, computeScore, selected]);

  useEffect(() => {
    if (submitted && scoreSummary && !reportedRef.current) {
      reportedRef.current = true;
      onEvaluatedRef.current?.(scoreSummary);
    }
  }, [submitted, scoreSummary]);

  function handleClear(questionId: string) {
    if (submitted) return;
    setSelected((prev) => ({ ...prev, [questionId]: null }));
  }

  function handleReset() {
    reportedRef.current = false;
    setSelected({});
    setSubmitted(false);
    setRemainingSeconds(timedSeconds ?? null);
  }

  function formatTimer(sec: number): string {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  }

  return (
    <Card padding="lg">
      <CardHeader
        title={title}
        subtitle={subtitle}
        action={
          remainingSeconds !== null && !submitted ? (
            <Badge tone={remainingSeconds < 60 ? 'danger' : 'navy'}>
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="font-mono">{formatTimer(remainingSeconds)}</span>
            </Badge>
          ) : (
            <Badge tone="neutral">Original Practice</Badge>
          )
        }
      />

      {scoreSummary ? (
        <Alert tone="info" title="Test Evaluated (CDS English 100/120 Marking)" className="mb-5">
          <div className="flex flex-wrap gap-x-5 gap-y-1 font-mono text-sm">
            <span>
              Score: <strong>{scoreSummary.rawScore}</strong> / {scoreSummary.maxScore}
            </span>
            <span>Correct: {scoreSummary.correctCount}</span>
            <span>Incorrect: {scoreSummary.incorrectCount}</span>
            <span>Unanswered: {scoreSummary.unattemptedCount}</span>
            <span>Accuracy: {scoreSummary.accuracyPct}%</span>
          </div>
        </Alert>
      ) : null}

      <div className="space-y-5">
        {questions.map((q, index) => {
          const picked = selected[q.id] ?? null;
          const isCorrect = submitted && picked === q.correctOption;
          const isWrong = submitted && picked !== null && picked !== q.correctOption;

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
                {submitted ? (
                  isCorrect ? (
                    <Badge tone="olive">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      +0.83
                    </Badge>
                  ) : isWrong ? (
                    <Badge tone="danger">
                      <XCircle className="h-3 w-3" aria-hidden="true" />
                      −0.28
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
