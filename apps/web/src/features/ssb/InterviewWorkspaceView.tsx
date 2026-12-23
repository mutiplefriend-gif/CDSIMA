import { useState } from 'react';
import {
  countInterviewWords,
  type InterviewAttemptDTO,
  type InterviewReviewDTO,
  type InterviewSelfEvalDTO,
} from '@cdsima/shared';
import { ArrowLeft, ArrowRight, CheckCircle2, Save, SkipForward } from 'lucide-react';
import { Alert, Badge, Button, Card, CardHeader } from '../../components/ui/index.js';
import {
  describeInterviewError,
  saveInterviewResponse,
  submitInterviewAttempt,
  updateInterviewSelfEval,
} from './interviewApi.js';
import { PsychologyTimer } from './PsychologyTimer.js';

interface ActiveInterviewWorkspaceProps {
  attempt: InterviewAttemptDTO;
  onExit: () => void;
  onSubmitted: (attempt: InterviewAttemptDTO) => void;
}

export function ActiveInterviewWorkspace({
  attempt: initialAttempt,
  onExit,
  onSubmitted,
}: ActiveInterviewWorkspaceProps) {
  const [attempt, setAttempt] = useState(initialAttempt);
  const [idx, setIdx] = useState(0);
  const [expired, setExpired] = useState(initialAttempt.isExpired || initialAttempt.status === 'expired');

  const [respMap, setRespMap] = useState<Record<string, { responseText: string; reasoningText: string; speakingNotes: string; isSkipped: boolean }>>(() => {
    const out: Record<string, { responseText: string; reasoningText: string; speakingNotes: string; isSkipped: boolean }> = {};
    for (const r of initialAttempt.responses) {
      out[r.questionId] = {
        responseText: r.responseText,
        reasoningText: r.reasoningText,
        speakingNotes: r.speakingNotes,
        isSkipped: r.isSkipped,
      };
    }
    return out;
  });

  const [saving, setSaving] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isLocked = attempt.status === 'submitted' || expired;
  const q = attempt.questions[idx];
  const currentVal = q
    ? (respMap[q.id] ?? { responseText: '', reasoningText: '', speakingNotes: '', isSkipped: false })
    : { responseText: '', reasoningText: '', speakingNotes: '', isSkipped: false };

  function updateCurrent(patch: Partial<typeof currentVal>) {
    if (!q) return;
    setRespMap((prev) => ({
      ...prev,
      [q.id]: { ...currentVal, ...patch },
    }));
  }

  async function handleSave(skip = false) {
    if (!q || isLocked) return;
    setSaving(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const next = {
        questionId: q.id,
        responseText: currentVal.responseText,
        reasoningText: currentVal.reasoningText,
        speakingNotes: currentVal.speakingNotes,
        isSkipped: skip,
      };
      await saveInterviewResponse(attempt.id, next);
      updateCurrent({ isSkipped: skip });
      setStatusMsg(skip ? 'Question marked skipped.' : 'Response saved to backend.');
    } catch (err) {
      setErrorMsg(describeInterviewError(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleSubmit() {
    if (isLocked) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      const out = await submitInterviewAttempt(attempt.id);
      setAttempt(out.attempt);
      setConfirming(false);
      onSubmitted(out.attempt);
    } catch (err) {
      setErrorMsg(describeInterviewError(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <Button variant="outline" size="sm" onClick={onExit}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Interview Hub
          </Button>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="olive">ORIGINAL PRACTICE</Badge>
            <Badge tone="navy">{attempt.attemptType.replace('_', ' ')}</Badge>
            {attempt.expiresAt ? (
              <PsychologyTimer
                serverNow={attempt.serverNow}
                expiresAt={attempt.expiresAt}
                stopped={attempt.status === 'submitted'}
                onExpire={() => {
                  setExpired(true);
                  setErrorMsg('Server-authoritative timer expired. Session is now locked for review.');
                }}
              />
            ) : null}
          </div>
        </div>
        <CardHeader
          title={attempt.title}
          subtitle={`Question ${idx + 1} of ${attempt.questions.length} · Text-based practice only (not an official IO evaluation)`}
        />
        {errorMsg ? <Alert tone="error" className="mt-2">{errorMsg}</Alert> : null}
        {statusMsg ? <Alert tone="success" className="mt-2">{statusMsg}</Alert> : null}
      </Card>

      {q ? (
        <Card>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <Badge tone="navy">Q{idx + 1}</Badge>
            <Badge tone="neutral">{q.subCategory}</Badge>
            <Badge tone="saffron">{q.difficulty}</Badge>
            {q.requiresVerification ? <Badge tone="danger">Verify Current Facts</Badge> : null}
          </div>
          <p className="font-semibold text-navy-900 mb-1">{q.questionText}</p>
          <p className="text-xs text-slate-600 mb-3">{q.guidanceNote}</p>

          <label htmlFor="int-answer" className="block text-xs font-semibold text-navy-900 mb-1">
            Your Honest Answer
          </label>
          <textarea
            id="int-answer"
            rows={4}
            maxLength={3000}
            disabled={isLocked}
            value={currentVal.responseText}
            onChange={(e) => updateCurrent({ responseText: e.target.value, isSkipped: false })}
            placeholder="Write a truthful, specific answer grounded in your real experience..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm mb-3"
          />

          <label htmlFor="int-reasoning" className="block text-xs font-semibold text-navy-900 mb-1">
            Reasoning / Supporting Points (Optional)
          </label>
          <textarea
            id="int-reasoning"
            rows={2}
            maxLength={1500}
            disabled={isLocked}
            value={currentVal.reasoningText}
            onChange={(e) => updateCurrent({ reasoningText: e.target.value })}
            placeholder="Key examples, opposing view considered, or rationale..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm mb-3"
          />

          <label htmlFor="int-speaking" className="block text-xs font-semibold text-navy-900 mb-1">
            Speaking-Practice Notes (Optional)
          </label>
          <input
            id="int-speaking"
            maxLength={1000}
            disabled={isLocked}
            value={currentVal.speakingNotes}
            onChange={(e) => updateCurrent({ speakingNotes: e.target.value })}
            placeholder="Tone, posture, pause control, or filler words to trim"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span>Words: <strong>{countInterviewWords(currentVal.responseText)}</strong></span>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" disabled={idx === 0} onClick={() => setIdx((i) => Math.max(0, i - 1))}>
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Prev
              </Button>
              <Button variant="outline" size="sm" disabled={saving || isLocked} onClick={() => void handleSave(true)}>
                <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
                Skip
              </Button>
              <Button variant="outline" size="sm" disabled={saving || isLocked} onClick={() => void handleSave(false)}>
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                Save Answer
              </Button>
              <Button variant="primary" size="sm" disabled={idx + 1 >= attempt.questions.length} onClick={() => setIdx((i) => Math.min(attempt.questions.length - 1, i + 1))}>
                Next
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </Card>
      ) : null}

      <Card>
        {confirming ? (
          <div className="space-y-2">
            <Alert tone="warning" title="Confirm Submission">
              Once submitted, answers are locked as historical records for self-review.
            </Alert>
            <div className="flex flex-wrap gap-2">
              <Button variant="primary" size="sm" disabled={saving || isLocked} onClick={() => void handleSubmit()}>
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Confirm &amp; Lock Session
              </Button>
              <Button variant="outline" size="sm" disabled={saving} onClick={() => setConfirming(false)}>
                Keep Practising
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-slate-600">Save answers as you go, then submit for self-review.</span>
            <Button variant="primary" size="sm" disabled={saving || isLocked} onClick={() => setConfirming(true)}>
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Complete &amp; Review
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}

const SELF_EVAL_LABELS: Array<{ key: keyof InterviewSelfEvalDTO; label: string }> = [
  { key: 'clarity', label: 'Clarity of expression' },
  { key: 'honesty', label: 'Honesty & authenticity' },
  { key: 'specificity', label: 'Specificity (avoided vague lines)' },
  { key: 'consistency', label: 'Consistency with my PIQ' },
  { key: 'relevance', label: 'Direct relevance to the question' },
  { key: 'communication', label: 'Calm, structured communication' },
  { key: 'supportingExamples', label: 'Grounded supporting examples' },
  { key: 'improvementIdentified', label: 'Identified areas for improvement' },
];

export function InterviewReviewView({ review, onBack }: { review: InterviewReviewDTO; onBack: () => void }) {
  const { attempt, unansweredQuestionIds, disclaimer } = review;
  const [notes, setNotes] = useState(attempt.improvementNotes);
  const [selfEval, setSelfEval] = useState<InterviewSelfEvalDTO>(attempt.selfEval);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const rMap = new Map(attempt.responses.map((r) => [r.questionId, r]));

  async function handleSaveEval() {
    setSaving(true);
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      await updateInterviewSelfEval(attempt.id, { improvementNotes: notes, selfEval });
      setStatusMsg('Self-evaluation saved to backend.');
    } catch (err) {
      setErrorMsg(describeInterviewError(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <Button variant="outline" size="sm" onClick={onBack}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Interview Hub
          </Button>
          <Badge tone={attempt.status === 'submitted' ? 'olive' : 'saffron'}>{attempt.status}</Badge>
        </div>
        <CardHeader
          title={attempt.title}
          subtitle={`Answered: ${attempt.answeredCount}/${attempt.totalQuestions} · Skipped/Unanswered: ${unansweredQuestionIds.length}`}
        />
        <Alert tone="info" title="Honest Self-Review Only (No Automated Marks)">
          {disclaimer}
        </Alert>
      </Card>

      <div className="space-y-3">
        {attempt.questions.map((q, i) => {
          const resp = rMap.get(q.id);
          return (
            <Card key={q.id}>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                <span className="font-semibold text-navy-900 text-sm">Q{i + 1}. {q.questionText}</span>
                <Badge tone={unansweredQuestionIds.includes(q.id) ? 'saffron' : 'olive'}>
                  {unansweredQuestionIds.includes(q.id) ? 'Unanswered' : `${resp?.wordCount ?? 0} words`}
                </Badge>
              </div>
              <div className="rounded bg-slate-50 border border-slate-200 p-3 text-sm text-slate-800 whitespace-pre-wrap">
                {resp?.responseText.trim() ? resp.responseText : 'No response recorded.'}
              </div>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader title="Interview Self-Evaluation Checklist" subtitle="Reflect honestly across all 8 dimensions" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-sm mb-3">
          {SELF_EVAL_LABELS.map(({ key, label }) => (
            <label key={key} className="flex items-center gap-2 text-slate-700">
              <input
                type="checkbox"
                checked={Boolean(selfEval[key])}
                onChange={(e) => setSelfEval((prev) => ({ ...prev, [key]: e.target.checked }))}
              />
              {label}
            </label>
          ))}
        </div>
        <textarea
          rows={3}
          maxLength={2000}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Personal improvement notes for your next practice interview..."
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        {errorMsg ? <Alert tone="error" className="mt-2">{errorMsg}</Alert> : null}
        {statusMsg ? <Alert tone="success" className="mt-2">{statusMsg}</Alert> : null}
        <Button variant="primary" size="sm" className="mt-3" disabled={saving} onClick={() => void handleSaveEval()}>
          <Save className="h-4 w-4" aria-hidden="true" />
          Save Self-Evaluation
        </Button>
      </Card>
    </div>
  );
}
