import { useEffect, useState } from 'react';
import {
  formatTimerSeconds,
  getGtoModuleMeta,
  type GtoAttemptDTO,
  type GtoContentItemDTO,
  type GtoModuleSlug,
  type ObstacleCompletionStatus,
  type ObstacleLogDTO,
  type OirDifficulty,
} from '@cdsima/shared';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Save,
  Shuffle,
  ShieldAlert,
} from 'lucide-react';
import { Alert, Badge, Button, Card, CardHeader, EmptyState } from '../../components/ui/index.js';
import {
  createObstacleLog,
  describeGtoError,
  saveGtoDraft,
  submitGtoAttempt,
} from './gtoApi.js';

interface SimpleTimerProps {
  label: string;
  initialSeconds: number;
}

function SimplePracticeTimer({ label, initialSeconds }: SimpleTimerProps) {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    setSecondsLeft(initialSeconds);
    setRunning(false);
  }, [initialSeconds]);

  useEffect(() => {
    if (!running || secondsLeft <= 0) return;
    const id = window.setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(id);
  }, [running, secondsLeft]);

  return (
    <div className="inline-flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs">
      <Clock className="h-3.5 w-3.5 text-navy-900" aria-hidden="true" />
      <span className="font-mono font-semibold text-navy-900">
        {label}: {formatTimerSeconds(secondsLeft)}
      </span>
      <Button variant="outline" size="sm" onClick={() => setRunning((r) => !r)}>
        {running ? 'Pause' : secondsLeft === 0 ? 'Done' : 'Start'}
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={() => {
          setRunning(false);
          setSecondsLeft(initialSeconds);
        }}
      >
        Reset
      </Button>
    </div>
  );
}

function GpeSchematicMap() {
  return (
    <div className="rounded-lg border border-slate-300 bg-white p-3 my-3">
      <p className="text-xs font-semibold text-navy-900 mb-2">
        Fictional Practice Schematic (Not an Official SSB Map)
      </p>
      <svg
        viewBox="0 0 420 180"
        className="w-full max-w-xl h-auto rounded bg-[var(--bg-surface-muted)] border border-[var(--border-subtle)]"
        role="img"
        aria-label="Fictional GPE schematic showing Camp Junction connected to North Trail, West Crossing, and East Clinic"
      >
        <line x1="210" y1="90" x2="210" y2="30" stroke="var(--text-muted)" strokeWidth="3" strokeDasharray="6 4" />
        <line x1="210" y1="90" x2="65" y2="90" stroke="var(--text-secondary)" strokeWidth="3" />
        <line x1="210" y1="90" x2="355" y2="90" stroke="var(--text-secondary)" strokeWidth="3" />
        <line x1="210" y1="90" x2="210" y2="150" stroke="var(--border-strong)" strokeWidth="2" />

        <circle cx="210" cy="90" r="10" fill="var(--accent-primary)" />
        <text x="210" y="114" textAnchor="middle" fontSize="11" fill="var(--text-primary)" fontWeight="bold">Junction (Start)</text>

        <circle cx="210" cy="30" r="8" fill="var(--accent-secondary)" />
        <text x="210" y="16" textAnchor="middle" fontSize="10" fill="var(--accent-secondary)">North Trail (3 km)</text>

        <circle cx="65" cy="90" r="8" fill="var(--status-danger-icon)" />
        <text x="65" y="74" textAnchor="middle" fontSize="10" fill="var(--status-danger-text)">West Crossing (2 km)</text>

        <circle cx="355" cy="90" r="8" fill="var(--status-success-icon)" />
        <text x="355" y="74" textAnchor="middle" fontSize="10" fill="var(--status-success-text)">East Clinic (5 km)</text>

        <rect x="175" y="142" width="70" height="22" rx="4" fill="var(--bg-surface-elevated)" stroke="var(--border-strong)" />
        <text x="210" y="157" textAnchor="middle" fontSize="10" fill="var(--text-primary)">Camp Office</text>
      </svg>
    </div>
  );
}

interface ModuleAttemptWorkspaceProps {
  attempt: GtoAttemptDTO;
  contentItems: GtoContentItemDTO[];
  onBack: () => void;
  onSubmitted: (attempt: GtoAttemptDTO) => void;
}

export function GtoAttemptWorkspace({
  attempt: initialAttempt,
  contentItems,
  onBack,
  onSubmitted,
}: ModuleAttemptWorkspaceProps) {
  const [attempt, setAttempt] = useState(initialAttempt);
  const meta = getGtoModuleMeta(attempt.moduleSlug);
  const isLocked = attempt.status === 'submitted';

  const [fields, setFields] = useState<Record<string, string>>(() => {
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(initialAttempt.payload ?? {})) {
      if (typeof v === 'string') out[k] = v;
    }
    return out;
  });
  const [selectedContentId, setSelectedContentId] = useState<string>(
    initialAttempt.contentId ?? contentItems[0]?.id ?? '',
  );
  const [reflectionNotes, setReflectionNotes] = useState(initialAttempt.reflectionNotes);
  const [saving, setSaving] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const selectedContent =
    contentItems.find((c) => c.id === selectedContentId) ?? attempt.content ?? null;

  function setField(key: string, val: string) {
    setFields((prev) => ({ ...prev, [key]: val }));
  }

  function handleRandomLecturetteTopic() {
    if (contentItems.length === 0) return;
    const idx = Math.floor(Math.random() * contentItems.length);
    const chosen = contentItems[idx]!;
    setSelectedContentId(chosen.id);
    setField('selectedTopicTitle', chosen.title);
    setStatusMsg(`Selected random practice topic: "${chosen.title}"`);
  }

  async function handleSaveDraft() {
    if (isLocked) return;
    setSaving(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const payload = { ...fields, selectedTopicTitle: selectedContent?.title ?? fields.selectedTopicTitle ?? '' };
      const updated = await saveGtoDraft(attempt.id, payload, reflectionNotes);
      setAttempt(updated);
      setStatusMsg('Draft saved to the backend database.');
    } catch (err) {
      setErrorMsg(describeGtoError(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleSubmit() {
    if (isLocked) return;
    setSaving(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const payload = { ...fields, selectedTopicTitle: selectedContent?.title ?? fields.selectedTopicTitle ?? '' };
      const out = await submitGtoAttempt(attempt.id, payload, reflectionNotes);
      setAttempt(out.attempt);
      setConfirming(false);
      onSubmitted(out.attempt);
    } catch (err) {
      setErrorMsg(describeGtoError(err));
    } finally {
      setSaving(false);
    }
  }

  const FIELD_DEFS: Record<Exclude<GtoModuleSlug, 'individual-obstacles'>, Array<{ key: string; label: string; placeholder: string; rows?: number }>> = {
    gd: [
      { key: 'openingArgument', label: 'Opening Argument', placeholder: 'State your balanced opening point clearly...', rows: 3 },
      { key: 'supportingPoints', label: 'Supporting Points', placeholder: 'List 2–3 logical supporting arguments...', rows: 3 },
      { key: 'counterarguments', label: 'Counterarguments Considered', placeholder: 'Acknowledge alternative viewpoints calmly...', rows: 2 },
      { key: 'conclusion', label: 'Concise Conclusion', placeholder: 'Summarise a practical consensus takeaway...', rows: 2 },
      { key: 'speakingPerformanceNotes', label: 'Speaking Self-Review', placeholder: 'Clarity, pace, tone, and listening reflection...', rows: 2 },
    ],
    gpe: [
      { key: 'prioritySelection', label: 'Priority Ranking (Urgent → Secondary)', placeholder: '1. Urgent safety risk  2. Time-bound errand  3. Preventive task...', rows: 3 },
      { key: 'resourceAllocation', label: 'Group & Resource Allocation', placeholder: 'Assign volunteers, vehicles, and kit realistically...', rows: 3 },
      { key: 'routeSequence', label: 'Route & Time Sequence Plan', placeholder: 'Estimate distances, timings, and regroup plan...', rows: 3 },
      { key: 'writtenSolution', label: 'Individual Written Solution', placeholder: 'Combine your complete GPE plan clearly...', rows: 4 },
    ],
    pgt: [
      { key: 'roleSelected', label: 'Practice Role Selected', placeholder: 'e.g., Coordinator / Support Checker / Material Carrier', rows: 1 },
      { key: 'structurePlan', label: 'Conceptual Structure & Load Plan', placeholder: 'Outline safe, simple rule-compliant steps...', rows: 3 },
      { key: 'communicationPlan', label: 'Team Coordination & Communication', placeholder: 'How will you invite ideas and keep everyone included?', rows: 3 },
      { key: 'decisionNotes', label: 'Decision & Adaptation Notes', placeholder: 'How will you adjust if an idea violates a constraint?', rows: 2 },
    ],
    hgt: [
      { key: 'roleSelected', label: 'Small-Group Role Selected', placeholder: 'e.g., Idea Proposer / Listener / Safety Checker', rows: 1 },
      { key: 'pgtHgtDifference', label: 'Key PGT vs HGT Takeaways', placeholder: 'How do your actions adapt in a smaller half-group?', rows: 2 },
      { key: 'contributionPlan', label: 'Constructive Contribution Plan', placeholder: 'Describe how you help the team finish calmly...', rows: 3 },
    ],
    'command-task': [
      { key: 'objectiveSummary', label: 'Objective & Constraints Understanding', placeholder: 'Restate the task objective and safety constraints...', rows: 2 },
      { key: 'helperSelection', label: 'Helper Selection & Delegation', placeholder: 'Who will you pick conceptually and what role does each helper own?', rows: 3 },
      { key: 'briefingScript', label: 'Clear Verbal Instructions / Briefing', placeholder: 'Write concise instructions you would give your helpers...', rows: 3 },
      { key: 'adaptationPlan', label: 'Contingency & Safety Adaptation', placeholder: 'How will you adapt if a route or resource becomes unavailable?', rows: 2 },
    ],
    'snake-race': [
      { key: 'communicationCues', label: 'Group Communication Cues', placeholder: 'Short, calm encouraging cues for pacing...', rows: 2 },
      { key: 'sequencePlan', label: 'Safe Obstacle-Sequence Strategy', placeholder: 'How will the group keep everyone together safely?', rows: 3 },
      { key: 'teamworkReflection', label: 'Teamwork & Safety Reflection', placeholder: 'How will you support slower or tired teammates?', rows: 2 },
    ],
    lecturette: [
      { key: 'introduction', label: 'Introduction (~30 sec)', placeholder: 'Clear opening definition and relevance...', rows: 2 },
      { key: 'mainPoints', label: 'Main Points (~2 min)', placeholder: 'Organise 3 logical points with grounded examples...', rows: 4 },
      { key: 'conclusion', label: 'Conclusion (~30 sec)', placeholder: 'Crisp closing summary...', rows: 2 },
      { key: 'selfEvaluation', label: 'Speaking Self-Evaluation', placeholder: 'Pace, clarity, factual honesty, and filler words to trim...', rows: 2 },
    ],
    fgt: [
      { key: 'synthesisComparison', label: 'PGT vs HGT vs FGT Insights', placeholder: 'What habits stay consistent across all three tasks?', rows: 2 },
      { key: 'coordinationPlan', label: 'Full-Group Coordination Plan', placeholder: 'Plan participation, listening, and safety...', rows: 3 },
      { key: 'timeManagement', label: 'Time Management Plan', placeholder: 'How will the group stay decisive without rushing safety?', rows: 2 },
    ],
  };

  const moduleFields =
    attempt.moduleSlug !== 'individual-obstacles' ? FIELD_DEFS[attempt.moduleSlug] : [];

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <Button variant="outline" size="sm" onClick={onBack}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to GTO Hub
          </Button>
          <div className="flex flex-wrap gap-2">
            <Badge tone="olive">ORIGINAL PRACTICE</Badge>
            <Badge tone="navy">{meta.shortName}</Badge>
            <Badge tone={isLocked ? 'olive' : 'saffron'}>{attempt.status}</Badge>
          </div>
        </div>
        <CardHeader title={attempt.title} subtitle={meta.description} />
        <Alert tone="warning" title="Safety & Honesty Notice">
          {meta.safetyNote}
        </Alert>

        {attempt.moduleSlug === 'gd' ? (
          <div className="mt-3 flex flex-wrap gap-2">
            <SimplePracticeTimer label="Speaking Timer (90s default)" initialSeconds={90} />
          </div>
        ) : null}

        {attempt.moduleSlug === 'lecturette' ? (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <SimplePracticeTimer label="Prep Timer (3 min)" initialSeconds={180} />
            <SimplePracticeTimer label="Speak Timer (3 min)" initialSeconds={180} />
            <Button variant="outline" size="sm" disabled={isLocked} onClick={handleRandomLecturetteTopic}>
              <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
              Pick Random Topic
            </Button>
          </div>
        ) : null}

        {contentItems.length > 0 ? (
          <div className="mt-3">
            <label htmlFor="gto-content-select" className="block text-xs font-medium text-slate-700 mb-1">
              Practice Topic / Scenario
            </label>
            <select
              id="gto-content-select"
              value={selectedContentId}
              disabled={isLocked}
              onChange={(e) => setSelectedContentId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              {contentItems.map((item) => (
                <option key={item.id} value={item.id}>
                  [{item.category}] {item.title}
                </option>
              ))}
            </select>
          </div>
        ) : null}

        {selectedContent ? (
          <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-800 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="neutral">{selectedContent.category}</Badge>
              <Badge tone="saffron">{selectedContent.difficulty}</Badge>
              {selectedContent.requiresVerification ? (
                <Badge tone="danger">Verify Current Facts</Badge>
              ) : null}
            </div>
            <p className="font-semibold text-navy-900">{selectedContent.title}</p>
            <p>{selectedContent.summary}</p>
            {Array.isArray(selectedContent.details.problems) ? (
              <div>
                <p className="text-xs font-semibold text-navy-900">Problems to Address:</p>
                <ul className="list-disc pl-5 text-xs text-slate-700 space-y-0.5">
                  {(selectedContent.details.problems as string[]).map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>
            ) : null}
            {Array.isArray(selectedContent.details.resources) ? (
              <p className="text-xs text-slate-700">
                <strong>Resources:</strong> {(selectedContent.details.resources as string[]).join(' · ')}
              </p>
            ) : null}
            {Array.isArray(selectedContent.details.rules) ? (
              <div>
                <p className="text-xs font-semibold text-navy-900">General Rules &amp; Concepts:</p>
                <ul className="list-disc pl-5 text-xs text-slate-700 space-y-0.5">
                  {(selectedContent.details.rules as string[]).map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              </div>
            ) : null}
            {typeof selectedContent.details.comparison === 'string' ? (
              <p className="text-xs text-navy-900 bg-white rounded p-2 border border-slate-200">
                <strong>Comparison:</strong> {selectedContent.details.comparison}
              </p>
            ) : null}
          </div>
        ) : null}

        {attempt.moduleSlug === 'gpe' ? <GpeSchematicMap /> : null}
      </Card>

      <Card>
        <CardHeader title="Your Structured Practice Workspace" subtitle="Save drafts anytime; submitted attempts are locked for review." />
        <div className="space-y-3">
          {moduleFields.map((f) => (
            <div key={f.key}>
              <label htmlFor={`gto-field-${f.key}`} className="block text-xs font-semibold text-navy-900 mb-1">
                {f.label}
              </label>
              {f.rows && f.rows > 1 ? (
                <textarea
                  id={`gto-field-${f.key}`}
                  rows={f.rows}
                  disabled={isLocked}
                  value={fields[f.key] ?? ''}
                  onChange={(e) => setField(f.key, e.target.value)}
                  placeholder={f.placeholder}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              ) : (
                <input
                  id={`gto-field-${f.key}`}
                  disabled={isLocked}
                  value={fields[f.key] ?? ''}
                  onChange={(e) => setField(f.key, e.target.value)}
                  placeholder={f.placeholder}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              )}
            </div>
          ))}
          <div>
            <label htmlFor="gto-attempt-reflection" className="block text-xs font-semibold text-navy-900 mb-1">
              Personal Reflection / Improvement Note
            </label>
            <textarea
              id="gto-attempt-reflection"
              rows={2}
              disabled={isLocked}
              value={reflectionNotes}
              onChange={(e) => setReflectionNotes(e.target.value)}
              placeholder="What went smoothly, and what will you refine next time?"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        {errorMsg ? <Alert tone="error" className="mt-3">{errorMsg}</Alert> : null}
        {statusMsg ? <Alert tone="success" className="mt-3">{statusMsg}</Alert> : null}

        {confirming ? (
          <div className="mt-4 space-y-2">
            <Alert tone="warning" title="Confirm Submission">
              Submitted attempts are locked as historical records for self-review.
            </Alert>
            <div className="flex flex-wrap gap-2">
              <Button variant="primary" size="sm" disabled={saving} onClick={() => void handleSubmit()}>
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Confirm &amp; Lock Submission
              </Button>
              <Button variant="outline" size="sm" disabled={saving} onClick={() => setConfirming(false)}>
                Keep Editing
              </Button>
            </div>
          </div>
        ) : (
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="outline" size="sm" disabled={saving || isLocked} onClick={() => void handleSaveDraft()}>
              <Save className="h-4 w-4" aria-hidden="true" />
              Save Draft
            </Button>
            <Button variant="primary" size="sm" disabled={saving || isLocked} onClick={() => setConfirming(true)}>
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Submit Practice
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}

interface IndividualObstaclesWorkspaceProps {
  obstacles: GtoContentItemDTO[];
  logs: ObstacleLogDTO[];
  authenticated: boolean;
  onBack: () => void;
  onLogCreated: (log: ObstacleLogDTO) => void;
}

export function IndividualObstaclesWorkspace({
  obstacles,
  logs,
  authenticated,
  onBack,
  onLogCreated,
}: IndividualObstaclesWorkspaceProps) {
  const [obstacleId, setObstacleId] = useState(obstacles[0]?.id ?? '');
  const [attemptDate, setAttemptDate] = useState(new Date().toISOString().slice(0, 10));
  const [difficulty, setDifficulty] = useState<OirDifficulty>('basic');
  const [completionStatus, setCompletionStatus] = useState<ObstacleCompletionStatus>('attempted');
  const [performanceNotes, setPerformanceNotes] = useState('');
  const [improvementTarget, setImprovementTarget] = useState('');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!obstacleId && obstacles[0]) setObstacleId(obstacles[0].id);
  }, [obstacles, obstacleId]);

  async function handleAddLog() {
    if (!authenticated) {
      setErrorMsg('Please sign in to log obstacle practice sessions.');
      return;
    }
    if (!obstacleId) {
      setErrorMsg('Select an obstacle first.');
      return;
    }
    setSaving(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const log = await createObstacleLog({
        obstacleId,
        attemptDate,
        difficulty,
        completionStatus,
        performanceNotes,
        improvementTarget,
      });
      onLogCreated(log);
      setPerformanceNotes('');
      setImprovementTarget('');
      setStatusMsg('Practice log saved to the backend database.');
    } catch (err) {
      setErrorMsg(describeGtoError(err));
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
            Back to GTO Hub
          </Button>
          <Badge tone="olive">ORIGINAL PRACTICE</Badge>
        </div>
        <CardHeader
          title="Individual Obstacles — Safe Preparation & Practice Log"
          subtitle="Track supervised, progressive practice sessions honestly."
        />
        <Alert tone="warning" title="Mandatory Safety Advisory">
          <span className="inline-flex items-start gap-1.5">
            <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              Always warm up properly, train progressively, and practice physical obstacles only at
              safe facilities under qualified supervision. An app checklist does not measure actual
              physical capability.
            </span>
          </span>
        </Alert>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {obstacles.map((o) => (
          <Card key={o.id}>
            <div className="flex items-center justify-between gap-2 mb-1">
              <h3 className="font-semibold text-navy-900">{o.title}</h3>
              <Badge tone="saffron">{o.difficulty}</Badge>
            </div>
            <p className="text-sm text-slate-700">{o.summary}</p>
            {typeof o.details.safety === 'string' ? (
              <p className="mt-2 text-xs text-amber-800 bg-amber-50 p-2 rounded border border-amber-200">
                <strong>Safety:</strong> {o.details.safety}
              </p>
            ) : null}
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader title="Log a Supervised Practice Session" subtitle="Saved securely to your account" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="io-select" className="block text-xs font-medium text-slate-700 mb-1">Obstacle</label>
            <select
              id="io-select"
              value={obstacleId}
              onChange={(e) => setObstacleId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              {obstacles.map((o) => (
                <option key={o.id} value={o.id}>{o.title}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="io-date" className="block text-xs font-medium text-slate-700 mb-1">Attempt Date</label>
            <input
              id="io-date"
              type="date"
              value={attemptDate}
              onChange={(e) => setAttemptDate(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="io-difficulty" className="block text-xs font-medium text-slate-700 mb-1">Difficulty</label>
            <select
              id="io-difficulty"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as OirDifficulty)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="basic">Basic</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>
          <div>
            <label htmlFor="io-status" className="block text-xs font-medium text-slate-700 mb-1">Completion Status</label>
            <select
              id="io-status"
              value={completionStatus}
              onChange={(e) => setCompletionStatus(e.target.value as ObstacleCompletionStatus)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="attempted">Attempted</option>
              <option value="completed">Completed</option>
              <option value="modified_safe">Modified Safe Drill</option>
              <option value="skipped">Skipped</option>
            </select>
          </div>
        </div>
        <div className="mt-3 space-y-2">
          <input
            aria-label="Performance notes"
            value={performanceNotes}
            onChange={(e) => setPerformanceNotes(e.target.value)}
            placeholder="Personal performance notes (e.g., steady grip, good warm-up)"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            aria-label="Improvement target"
            value={improvementTarget}
            onChange={(e) => setImprovementTarget(e.target.value)}
            placeholder="Next safe improvement target"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        {errorMsg ? <Alert tone="error" className="mt-3">{errorMsg}</Alert> : null}
        {statusMsg ? <Alert tone="success" className="mt-3">{statusMsg}</Alert> : null}
        <div className="mt-3">
          <Button variant="primary" size="sm" disabled={saving || !authenticated} onClick={() => void handleAddLog()}>
            <Save className="h-4 w-4" aria-hidden="true" />
            Save Obstacle Log
          </Button>
        </div>
      </Card>

      <Card>
        <CardHeader title="Obstacle Practice History" subtitle="Real records loaded from the backend" />
        {logs.length === 0 ? (
          <EmptyState title="No obstacle logs yet" description="Log a supervised session above to track your progress." />
        ) : (
          <div className="space-y-2 text-sm">
            {logs.map((l) => (
              <div key={l.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                <div>
                  <p className="font-medium text-navy-900">{l.obstacleTitle}</p>
                  <p className="text-xs text-slate-600">{l.attemptDate} · {l.difficulty} {l.performanceNotes ? `· ${l.performanceNotes}` : ''}</p>
                </div>
                <Badge tone={l.completionStatus === 'completed' ? 'olive' : 'neutral'}>
                  {l.completionStatus}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
