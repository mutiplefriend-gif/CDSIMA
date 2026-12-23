import { useCallback, useEffect, useState } from 'react';
import {
  computePiqCompletionPct,
  PIQ_PRIVACY_NOTICE,
  PIQ_SECTION_DEFINITIONS,
  type PiqProfileDTO,
  type PiqRevisionDTO,
} from '@cdsima/shared';
import { ArrowLeft, CheckCircle2, History, Printer, Save, ShieldCheck } from 'lucide-react';
import { Alert, Badge, Button, Card, CardHeader } from '../../components/ui/index.js';
import {
  describeInterviewError,
  fetchPiqProfile,
  fetchPiqRevisions,
  finalizePiq,
  savePiqDraft,
} from './interviewApi.js';

interface PiqBuilderViewProps {
  onBack: () => void;
}

export function PiqBuilderView({ onBack }: PiqBuilderViewProps) {
  const [sections, setSections] = useState<Record<string, string>>({});
  const [profile, setProfile] = useState<PiqProfileDTO | null>(null);
  const [revisions, setRevisions] = useState<PiqRevisionDTO[]>([]);
  const [showRevisions, setShowRevisions] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const [{ profile: loaded }, revs] = await Promise.all([
        fetchPiqProfile(),
        fetchPiqRevisions(),
      ]);
      setProfile(loaded);
      setSections(loaded?.sections ?? {});
      setRevisions(revs);
    } catch (err) {
      setErrorMsg(describeInterviewError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const completionPct = computePiqCompletionPct(sections);

  async function handleSaveDraft(createRevision = false) {
    setSaving(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const updated = await savePiqDraft({
        sections,
        createRevision,
        revisionNote: createRevision ? 'Manual PIQ snapshot' : undefined,
      });
      setProfile(updated);
      setSections(updated.sections);
      if (createRevision) {
        const revs = await fetchPiqRevisions();
        setRevisions(revs);
      }
      setStatusMsg(
        createRevision
          ? 'PIQ draft and revision snapshot saved to the backend.'
          : 'PIQ draft saved privately to your account.',
      );
    } catch (err) {
      setErrorMsg(describeInterviewError(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleFinalize() {
    setSaving(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const updated = await finalizePiq({
        sections,
        revisionNote: 'Finalized PIQ snapshot',
      });
      setProfile(updated);
      setRevisions(await fetchPiqRevisions());
      setStatusMsg('PIQ finalized and saved as a new revision snapshot (still editable anytime).');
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
          <div className="flex flex-wrap gap-2">
            <Badge tone="navy">Completion: {completionPct}%</Badge>
            <Badge tone={profile?.status === 'finalized' ? 'olive' : 'neutral'}>
              {profile?.status ?? 'not_started'}
            </Badge>
            <Button variant="outline" size="sm" onClick={() => window.print()}>
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              Print View
            </Button>
          </div>
        </div>
        <CardHeader
          title="Personal Information Questionnaire (PIQ) Builder"
          subtitle="All 19 structured sections. Never fabricate details—keep every entry truthful and consistent."
        />
        <Alert tone="info" title="Private Account Data">
          <span className="inline-flex items-start gap-1.5">
            <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{PIQ_PRIVACY_NOTICE}</span>
          </span>
        </Alert>
        {errorMsg ? <Alert tone="error" className="mt-3">{errorMsg}</Alert> : null}
        {statusMsg ? <Alert tone="success" className="mt-3">{statusMsg}</Alert> : null}
      </Card>

      {loading ? (
        <Card>
          <p className="text-sm text-slate-600">Loading your private PIQ draft...</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {PIQ_SECTION_DEFINITIONS.map((def) => {
            const val = sections[def.key] ?? '';
            return (
              <Card key={def.key}>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <label htmlFor={`piq-${def.key}`} className="font-semibold text-navy-900 text-sm">
                    {def.title}
                  </label>
                  <Badge tone={val.trim().length > 0 ? 'olive' : 'neutral'}>
                    {val.trim().length > 0 ? 'Completed' : 'Empty'}
                  </Badge>
                </div>
                <p className="text-xs text-slate-600 mb-2">{def.prompt}</p>
                <textarea
                  id={`piq-${def.key}`}
                  rows={2}
                  maxLength={2500}
                  value={val}
                  onChange={(e) => setSections((prev) => ({ ...prev, [def.key]: e.target.value }))}
                  placeholder="Enter your real, honest details..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </Card>
            );
          })}

          <Card>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm" disabled={saving} onClick={() => void handleSaveDraft(false)}>
                  <Save className="h-4 w-4" aria-hidden="true" />
                  Save Draft
                </Button>
                <Button variant="outline" size="sm" disabled={saving} onClick={() => void handleSaveDraft(true)}>
                  <History className="h-4 w-4" aria-hidden="true" />
                  Save Revision Snapshot
                </Button>
                <Button variant="primary" size="sm" disabled={saving} onClick={() => void handleFinalize()}>
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Finalize PIQ
                </Button>
              </div>
              {revisions.length > 0 ? (
                <Button variant="outline" size="sm" onClick={() => setShowRevisions((s) => !s)}>
                  {showRevisions ? 'Hide Revisions' : `Revision History (${revisions.length})`}
                </Button>
              ) : null}
            </div>

            {showRevisions && revisions.length > 0 ? (
              <div className="mt-4 space-y-2 border-t border-slate-200 pt-3 text-xs">
                {revisions.map((rev) => (
                  <div key={rev.id} className="flex flex-wrap items-center justify-between gap-2">
                    <span>
                      <strong>Revision #{rev.revisionNumber}</strong> — {rev.note} ({rev.completionPct}%)
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSections(rev.sections);
                        setStatusMsg(`Loaded Revision #${rev.revisionNumber} into editor (click Save Draft to persist).`);
                      }}
                    >
                      Restore to Editor
                    </Button>
                  </div>
                ))}
              </div>
            ) : null}
          </Card>
        </div>
      )}
    </div>
  );
}
