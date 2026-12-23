import { useState } from 'react';
import type {
  PsychologyReviewDTO,
  ReflectionChecklistDTO,
} from '@cdsima/shared';
import { ArrowLeft, CheckCircle2, Save } from 'lucide-react';
import { Alert, Badge, Button, Card, CardHeader } from '../../components/ui/index.js';
import {
  describePsychologyError,
  updatePsychologyReflection,
} from './psychologyApi.js';

interface PsychologyReviewViewProps {
  review: PsychologyReviewDTO;
  onBack: () => void;
  onUpdated?: (updatedNotes: string, checklist: ReflectionChecklistDTO) => void;
}

const CHECKLIST_LABELS: Array<{ key: keyof ReflectionChecklistDTO; label: string }> = [
  { key: 'clearExpression', label: 'My responses were clear, concise, and easy to understand.' },
  { key: 'realisticResponse', label: 'My actions and ideas were practical and realistic.' },
  { key: 'completeAttempt', label: 'I completed most prompts without rushing or skipping unnecessarily.' },
  { key: 'originalThought', label: 'I wrote in my own natural words instead of memorized clichés.' },
];

export function PsychologyReviewView({ review, onBack, onUpdated }: PsychologyReviewViewProps) {
  const { attempt, previousAttemptSummary, unansweredItemKeys, reflectionPrompts, disclaimer } = review;
  const [notes, setNotes] = useState(attempt.reflectionNotes);
  const [checklist, setChecklist] = useState<ReflectionChecklistDTO>(attempt.reflectionChecklist);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const responseByKey = new Map(attempt.responses.map((r) => [r.itemKey, r]));

  async function handleSaveReflection() {
    setSaving(true);
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      const updated = await updatePsychologyReflection(attempt.id, {
        reflectionNotes: notes,
        checklist,
      });
      setStatusMsg('Personal reflection saved to the backend.');
      onUpdated?.(updated.reflectionNotes, updated.reflectionChecklist);
    } catch (err) {
      setErrorMsg(describePsychologyError(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <Button variant="outline" size="sm" onClick={onBack}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Psychology Hub
          </Button>
          <div className="flex flex-wrap gap-2">
            <Badge tone="navy">{attempt.testType.toUpperCase()}</Badge>
            <Badge tone={attempt.status === 'submitted' ? 'olive' : 'saffron'}>
              {attempt.status}
            </Badge>
            <Badge tone="neutral">Self-Review Only</Badge>
          </div>
        </div>
        <CardHeader
          title={attempt.title}
          subtitle={`Answered ${attempt.answeredItems}/${attempt.totalItems} items · Unanswered: ${unansweredItemKeys.length} · Total words: ${attempt.totalWordCount}`}
        />
        <Alert tone="info" title="Personal Reflection Only (No Automated OLQ Scoring)">
          {disclaimer}
        </Alert>

        {previousAttemptSummary ? (
          <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
            <p className="font-semibold text-navy-900 mb-1">
              Comparison With Your Previous Attempt ({previousAttemptSummary.title})
            </p>
            <p>
              Previous: <strong>{previousAttemptSummary.answeredItems}/{previousAttemptSummary.totalItems}</strong> answered,{' '}
              <strong>{previousAttemptSummary.totalWordCount}</strong> words · Current:{' '}
              <strong>{attempt.answeredItems}/{attempt.totalItems}</strong> answered,{' '}
              <strong>{attempt.totalWordCount}</strong> words.
            </p>
          </div>
        ) : null}
      </Card>

      <div className="space-y-3">
        {attempt.items.map((item, idx) => {
          const resp = responseByKey.get(item.itemKey);
          const isUnanswered = unansweredItemKeys.includes(item.itemKey);
          const promptTitle =
            item.kind === 'tat'
              ? item.data.title
              : item.kind === 'wat'
                ? item.data.word
                : item.kind === 'srt'
                  ? item.data.title
                  : item.data.title;
          const promptBody =
            item.kind === 'tat'
              ? item.data.sceneDescription
              : item.kind === 'srt'
                ? item.data.situationText
                : item.kind === 'sdt'
                  ? item.data.prompt
                  : null;

          return (
            <Card key={item.itemKey}>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                <div className="flex items-center gap-2">
                  <Badge tone="navy">#{idx + 1}</Badge>
                  <h3 className="font-semibold text-navy-900">{promptTitle}</h3>
                </div>
                <Badge tone={isUnanswered ? 'saffron' : 'olive'}>
                  {isUnanswered ? 'Unanswered' : `${resp?.wordCount ?? 0} words`}
                </Badge>
              </div>
              {promptBody ? <p className="text-xs text-slate-600 mb-2">{promptBody}</p> : null}
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-800 whitespace-pre-wrap">
                {resp && resp.responseText.trim().length > 0
                  ? resp.responseText
                  : 'No response recorded for this item.'}
              </div>
              {item.kind === 'tat' && resp?.structuredPayload && Object.keys(resp.structuredPayload).length > 0 ? (
                <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-1 text-xs text-slate-600">
                  {String(resp.structuredPayload.charactersSummary ?? '').trim() ? (
                    <p><strong>Characters:</strong> {String(resp.structuredPayload.charactersSummary)}</p>
                  ) : null}
                  {String(resp.structuredPayload.mainCharacterMood ?? '').trim() ? (
                    <p><strong>Mood:</strong> {String(resp.structuredPayload.mainCharacterMood)}</p>
                  ) : null}
                  {String(resp.structuredPayload.actionSummary ?? '').trim() ? (
                    <p><strong>Action:</strong> {String(resp.structuredPayload.actionSummary)}</p>
                  ) : null}
                  {String(resp.structuredPayload.outcomeSummary ?? '').trim() ? (
                    <p><strong>Outcome:</strong> {String(resp.structuredPayload.outcomeSummary)}</p>
                  ) : null}
                </div>
              ) : null}
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader
          title="Self-Reflection & Improvement Notes"
          subtitle="Use these prompts to evaluate clarity and completeness honestly."
        />
        <ul className="list-disc pl-5 text-xs text-slate-600 space-y-1 mb-3">
          {reflectionPrompts.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>

        <div className="space-y-1.5 text-sm mb-3">
          {CHECKLIST_LABELS.map(({ key, label }) => (
            <label key={key} className="flex items-center gap-2 text-slate-700">
              <input
                type="checkbox"
                checked={Boolean(checklist[key])}
                onChange={(e) => setChecklist((prev) => ({ ...prev, [key]: e.target.checked }))}
              />
              {label}
            </label>
          ))}
        </div>

        <label htmlFor="psych-reflection-notes" className="block text-sm font-medium text-navy-900 mb-1">
          Personal Improvement Notes
        </label>
        <textarea
          id="psych-reflection-notes"
          rows={4}
          value={notes}
          maxLength={2000}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Record what felt clear, which items were skipped, and what you want to refine in your next practice session..."
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />

        {errorMsg ? <Alert tone="error" className="mt-3">{errorMsg}</Alert> : null}
        {statusMsg ? (
          <Alert tone="success" className="mt-3">
            <span className="inline-flex items-center gap-1">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              {statusMsg}
            </span>
          </Alert>
        ) : null}

        <div className="mt-3">
          <Button variant="primary" size="sm" disabled={saving} onClick={() => void handleSaveReflection()}>
            <Save className="h-4 w-4" aria-hidden="true" />
            Save Reflection Notes
          </Button>
        </div>
      </Card>
    </div>
  );
}
