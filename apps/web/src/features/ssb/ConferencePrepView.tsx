import { useCallback, useEffect, useState } from 'react';
import { CONFERENCE_CHECKLIST_ITEMS } from '@cdsima/shared';
import { ArrowLeft, CheckCircle2, Save } from 'lucide-react';
import { Alert, Badge, Button, Card, CardHeader } from '../../components/ui/index.js';
import {
  describeInterviewError,
  fetchConferenceGuidance,
  fetchConferenceProgress,
  updateConferenceProgress,
} from './interviewApi.js';

interface ConferencePrepViewProps {
  authenticated: boolean;
  onBack: () => void;
}

export function ConferencePrepView({ authenticated, onBack }: ConferencePrepViewProps) {
  const [guidance, setGuidance] = useState<{
    overview: string;
    purpose: string;
    misconceptions: string[];
    commonQuestions: string[];
    provenanceNote: string;
  } | null>(null);
  const [checklist, setChecklist] = useState<Record<string, boolean>>({});
  const [reflectionNotes, setReflectionNotes] = useState('');
  const [postConferenceNotes, setPostConferenceNotes] = useState('');
  const [completionPct, setCompletionPct] = useState(0);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const g = await fetchConferenceGuidance();
      setGuidance(g.guidance);
      if (authenticated) {
        const prog = await fetchConferenceProgress();
        setChecklist(prog.checklist);
        setReflectionNotes(prog.reflectionNotes);
        setPostConferenceNotes(prog.postConferenceNotes);
        setCompletionPct(prog.completionPct);
      }
    } catch (err) {
      setErrorMsg(describeInterviewError(err));
    }
  }, [authenticated]);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleSave() {
    if (!authenticated) {
      setErrorMsg('Please sign in to save conference preparation progress.');
      return;
    }
    setSaving(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const saved = await updateConferenceProgress({ checklist, reflectionNotes, postConferenceNotes });
      setCompletionPct(saved.completionPct);
      setStatusMsg('Conference preparation progress saved.');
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
          <Badge tone={completionPct >= 100 ? 'olive' : 'navy'}>Checklist: {completionPct}%</Badge>
        </div>
        <CardHeader
          title="Day 5 Board Conference Preparation"
          subtitle="Clear, grounded expectations and honest reflection."
        />
        {guidance ? (
          <div className="space-y-3 text-sm text-slate-700">
            <Alert tone="info" title="Honest Scope Notice">{guidance.provenanceNote}</Alert>
            <p><strong>What it is:</strong> {guidance.overview}</p>
            <p><strong>General purpose:</strong> {guidance.purpose}</p>
            <div>
              <p className="font-semibold text-navy-900 mb-1">Common Misconceptions</p>
              <ul className="list-disc pl-5 space-y-1 text-xs">
                {guidance.misconceptions.map((m) => <li key={m}>{m}</li>)}
              </ul>
            </div>
            <div>
              <p className="font-semibold text-navy-900 mb-1">Frequently Asked Conference Questions</p>
              <ul className="list-disc pl-5 space-y-1 text-xs">
                {guidance.commonQuestions.map((q) => <li key={q}>{q}</li>)}
              </ul>
            </div>
          </div>
        ) : null}
      </Card>

      <Card>
        <CardHeader title="Preparation Checklist & Reflection" subtitle="Saved to your account when signed in" />
        <div className="space-y-1.5 text-sm mb-3">
          {CONFERENCE_CHECKLIST_ITEMS.map((item) => (
            <label key={item.key} className="flex items-center gap-2 text-slate-700">
              <input
                type="checkbox"
                checked={Boolean(checklist[item.key])}
                onChange={(e) => setChecklist((prev) => ({ ...prev, [item.key]: e.target.checked }))}
              />
              {item.label}
            </label>
          ))}
        </div>
        <label htmlFor="conf-reflection" className="block text-xs font-semibold text-navy-900 mb-1">
          Pre-Conference Self-Reflection
        </label>
        <textarea
          id="conf-reflection"
          rows={3}
          value={reflectionNotes}
          onChange={(e) => setReflectionNotes(e.target.value)}
          placeholder="How are you feeling about your overall preparation and conduct?"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm mb-3"
        />
        <label htmlFor="conf-post" className="block text-xs font-semibold text-navy-900 mb-1">
          Post-Conference Reflection (Optional)
        </label>
        <textarea
          id="conf-post"
          rows={3}
          value={postConferenceNotes}
          onChange={(e) => setPostConferenceNotes(e.target.value)}
          placeholder="Record calm takeaways and lessons learned after your experience..."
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
        <Button variant="primary" size="sm" className="mt-3" disabled={saving || !authenticated} onClick={() => void handleSave()}>
          <Save className="h-4 w-4" aria-hidden="true" />
          Save Conference Progress
        </Button>
      </Card>
    </div>
  );
}
