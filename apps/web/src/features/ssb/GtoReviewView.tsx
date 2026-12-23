import { useState } from 'react';
import type { GtoReviewDTO, GtoSelfEvalDTO } from '@cdsima/shared';
import { ArrowLeft, CheckCircle2, Save } from 'lucide-react';
import { Alert, Badge, Button, Card, CardHeader } from '../../components/ui/index.js';
import { describeGtoError, updateGtoReflection } from './gtoApi.js';

interface GtoReviewViewProps {
  review: GtoReviewDTO;
  onBack: () => void;
}

const EVAL_ITEMS: Array<{ key: keyof GtoSelfEvalDTO; label: string }> = [
  { key: 'clarity', label: 'My points/instructions were clear, calm, and structured.' },
  { key: 'teamwork', label: 'I considered teammate coordination and shared responsibility.' },
  { key: 'safetyAwareness', label: 'I prioritised safety before speed or risk.' },
  { key: 'timeManagement', label: 'I respected realistic time constraints.' },
  { key: 'practicalApproach', label: 'My plan used available resources practically.' },
];

export function GtoReviewView({ review, onBack }: GtoReviewViewProps) {
  const { attempt, moduleMeta, disclaimer } = review;
  const [notes, setNotes] = useState(attempt.reflectionNotes);
  const [selfEval, setSelfEval] = useState<GtoSelfEvalDTO>(attempt.selfEval);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const payloadEntries = Object.entries(attempt.payload).filter(([, v]) => {
    if (typeof v === 'string') return v.trim().length > 0;
    if (Array.isArray(v)) return v.length > 0;
    return v !== null && v !== undefined;
  });

  async function handleSave() {
    setSaving(true);
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      await updateGtoReflection(attempt.id, { reflectionNotes: notes, selfEval });
      setStatusMsg('Personal reflection saved to the backend.');
    } catch (err) {
      setErrorMsg(describeGtoError(err));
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
            Back to GTO Hub
          </Button>
          <div className="flex flex-wrap gap-2">
            <Badge tone="navy">{moduleMeta.shortName}</Badge>
            <Badge tone={attempt.status === 'submitted' ? 'olive' : 'saffron'}>{attempt.status}</Badge>
            <Badge tone="neutral">Self-Review Only</Badge>
          </div>
        </div>
        <CardHeader
          title={attempt.title}
          subtitle={`${moduleMeta.title} · ${attempt.wordCount} words recorded`}
        />
        <Alert tone="info" title="Personal Reflection Only (Not an Official GTO Assessment)">
          {disclaimer}
        </Alert>
      </Card>

      <Card>
        <CardHeader title="Saved Responses & Plan" subtitle="Submitted attempts are preserved read-only." />
        {payloadEntries.length === 0 ? (
          <p className="text-sm text-slate-600">No text responses were recorded in this attempt.</p>
        ) : (
          <div className="space-y-3">
            {payloadEntries.map(([key, value]) => (
              <div key={key} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-navy-900 mb-1">
                  {key.replace(/([A-Z])/g, ' $1')}
                </p>
                <p className="text-sm text-slate-800 whitespace-pre-wrap">
                  {Array.isArray(value) ? value.join(', ') : String(value)}
                </p>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card>
        <CardHeader title="Self-Evaluation & Improvement Notes" subtitle="Honest reflection for your next session" />
        <div className="space-y-1.5 text-sm mb-3">
          {EVAL_ITEMS.map(({ key, label }) => (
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
        <label htmlFor="gto-reflection-notes" className="block text-sm font-medium text-navy-900 mb-1">
          Personal Notes
        </label>
        <textarea
          id="gto-reflection-notes"
          rows={4}
          maxLength={2500}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Record what went well and one practical habit to sharpen next time..."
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
          <Button variant="primary" size="sm" disabled={saving} onClick={() => void handleSave()}>
            <Save className="h-4 w-4" aria-hidden="true" />
            Save Reflection
          </Button>
        </div>
      </Card>
    </div>
  );
}
