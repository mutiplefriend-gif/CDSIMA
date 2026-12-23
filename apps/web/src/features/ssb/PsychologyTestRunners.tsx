import { useEffect, useMemo, useRef, useState } from 'react';
import {
  countPsychologyWords,
  formatTimerSeconds,
  type PsychologyAttemptDTO,
  type PsychologyResponseItemInput,
  type SdtSectionDTO,
  type SrtSituationDTO,
  type TatExerciseDTO,
  type WatWordDTO,
} from '@cdsima/shared';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Save,
  SkipForward,
} from 'lucide-react';
import { Alert, Badge, Button, Card, CardHeader } from '../../components/ui/index.js';
import {
  describePsychologyError,
  savePsychologyDraft,
  savePsychologyResponse,
  submitPsychologyAttempt,
} from './psychologyApi.js';
import { PsychologyTimer } from './PsychologyTimer.js';

interface ActiveWorkspaceProps {
  attempt: PsychologyAttemptDTO;
  onExit: () => void;
  onSubmitted: (attempt: PsychologyAttemptDTO) => void;
  onExpired: () => void;
}

interface TatLocalEntry {
  charactersSummary: string;
  mainCharacterAge: string;
  mainCharacterGender: string;
  mainCharacterMood: string;
  situationSummary: string;
  actionSummary: string;
  outcomeSummary: string;
  storyText: string;
}

const EMPTY_TAT_ENTRY: TatLocalEntry = {
  charactersSummary: '',
  mainCharacterAge: '',
  mainCharacterGender: '',
  mainCharacterMood: 'Positive',
  situationSummary: '',
  actionSummary: '',
  outcomeSummary: '',
  storyText: '',
};

export function ActivePsychologyWorkspace({
  attempt: initialAttempt,
  onExit,
  onSubmitted,
  onExpired,
}: ActiveWorkspaceProps) {
  const [attempt, setAttempt] = useState(initialAttempt);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [confirmingSubmit, setConfirmingSubmit] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [expiredState, setExpiredState] = useState(initialAttempt.isExpired || initialAttempt.status === 'expired');

  const isLocked = attempt.status === 'submitted' || expiredState;

  // Hydrate initial local state from server responses
  const initialTextMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const r of initialAttempt.responses) map[r.itemKey] = r.responseText;
    return map;
  }, [initialAttempt.responses]);

  const initialSkipMap = useMemo(() => {
    const map: Record<string, boolean> = {};
    for (const r of initialAttempt.responses) map[r.itemKey] = r.isSkipped;
    return map;
  }, [initialAttempt.responses]);

  const initialTatMap = useMemo(() => {
    const map: Record<string, TatLocalEntry> = {};
    for (const r of initialAttempt.responses) {
      const p = r.structuredPayload ?? {};
      map[r.itemKey] = {
        charactersSummary: String(p.charactersSummary ?? ''),
        mainCharacterAge: String(p.mainCharacterAge ?? ''),
        mainCharacterGender: String(p.mainCharacterGender ?? ''),
        mainCharacterMood: String(p.mainCharacterMood ?? 'Positive'),
        situationSummary: String(p.situationSummary ?? ''),
        actionSummary: String(p.actionSummary ?? ''),
        outcomeSummary: String(p.outcomeSummary ?? ''),
        storyText: r.responseText ?? '',
      };
    }
    return map;
  }, [initialAttempt.responses]);

  const [textMap, setTextMap] = useState<Record<string, string>>(initialTextMap);
  const [skipMap, setSkipMap] = useState<Record<string, boolean>>(initialSkipMap);
  const [tatMap, setTatMap] = useState<Record<string, TatLocalEntry>>(initialTatMap);

  useEffect(() => {
    setAttempt(initialAttempt);
    setExpiredState(initialAttempt.isExpired || initialAttempt.status === 'expired');
    setCurrentIdx(0);
    setConfirmingSubmit(false);
    setErrorMsg(null);
    setStatusMsg(null);
  }, [initialAttempt.id, initialAttempt]);

  // --- WAT per-word countdown (auto-progression) ---
  const perWordLimit = attempt.config.perItemSeconds ?? 15;
  const [wordSecondsLeft, setWordSecondsLeft] = useState(perWordLimit);
  const advancingRef = useRef(false);

  useEffect(() => {
    if (attempt.testType !== 'wat' || isLocked) return;
    setWordSecondsLeft(perWordLimit);
    advancingRef.current = false;
  }, [attempt.testType, currentIdx, perWordLimit, isLocked]);

  useEffect(() => {
    if (attempt.testType !== 'wat' || isLocked) return;
    if (wordSecondsLeft <= 0) {
      if (!advancingRef.current) {
        advancingRef.current = true;
        void handleWatAdvance(true);
      }
      return;
    }
    const id = window.setInterval(() => {
      setWordSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [attempt.testType, wordSecondsLeft, isLocked, currentIdx]);

  function buildPayload(): PsychologyResponseItemInput[] {
    if (attempt.testType === 'tat') {
      return attempt.items.map((item) => {
        const entry = tatMap[item.itemKey] ?? EMPTY_TAT_ENTRY;
        return {
          itemKey: item.itemKey,
          responseText: entry.storyText,
          structuredPayload: {
            charactersSummary: entry.charactersSummary,
            mainCharacterAge: entry.mainCharacterAge,
            mainCharacterGender: entry.mainCharacterGender,
            mainCharacterMood: entry.mainCharacterMood,
            situationSummary: entry.situationSummary,
            actionSummary: entry.actionSummary,
            outcomeSummary: entry.outcomeSummary,
          },
          isSkipped: false,
        };
      });
    }
    return attempt.items.map((item) => {
      const text = textMap[item.itemKey] ?? '';
      return {
        itemKey: item.itemKey,
        responseText: text,
        isSkipped: Boolean(skipMap[item.itemKey]) || text.trim().length === 0,
      };
    });
  }

  const unansweredCount = attempt.items.reduce((acc, item) => {
    if (attempt.testType === 'tat') {
      const txt = tatMap[item.itemKey]?.storyText ?? '';
      return countPsychologyWords(txt) > 0 ? acc : acc + 1;
    }
    const txt = textMap[item.itemKey] ?? '';
    return !skipMap[item.itemKey] && countPsychologyWords(txt) > 0 ? acc : acc + 1;
  }, 0);

  const totalWordCount = attempt.items.reduce((acc, item) => {
    const txt = attempt.testType === 'tat' ? (tatMap[item.itemKey]?.storyText ?? '') : (textMap[item.itemKey] ?? '');
    return acc + countPsychologyWords(txt);
  }, 0);

  async function handleSaveDraft() {
    if (isLocked) return;
    setSaving(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const updated = await savePsychologyDraft(attempt.id, buildPayload());
      setAttempt(updated);
      setStatusMsg('Draft saved to the backend database.');
    } catch (err) {
      setErrorMsg(describePsychologyError(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveCurrentItem(overrideSkip?: boolean) {
    const item = attempt.items[currentIdx];
    if (!item || isLocked) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      const responseText =
        attempt.testType === 'tat'
          ? (tatMap[item.itemKey]?.storyText ?? '')
          : (textMap[item.itemKey] ?? '');
      const isSkipped =
        overrideSkip !== undefined
          ? overrideSkip
          : Boolean(skipMap[item.itemKey]) || responseText.trim().length === 0;
      const structuredPayload =
        attempt.testType === 'tat'
          ? {
              charactersSummary: tatMap[item.itemKey]?.charactersSummary ?? '',
              mainCharacterAge: tatMap[item.itemKey]?.mainCharacterAge ?? '',
              mainCharacterGender: tatMap[item.itemKey]?.mainCharacterGender ?? '',
              mainCharacterMood: tatMap[item.itemKey]?.mainCharacterMood ?? 'Positive',
              situationSummary: tatMap[item.itemKey]?.situationSummary ?? '',
              actionSummary: tatMap[item.itemKey]?.actionSummary ?? '',
              outcomeSummary: tatMap[item.itemKey]?.outcomeSummary ?? '',
            }
          : undefined;
      await savePsychologyResponse(attempt.id, {
        itemKey: item.itemKey,
        responseText,
        structuredPayload,
        isSkipped,
      });
      setStatusMsg('Response saved.');
    } catch (err) {
      setErrorMsg(describePsychologyError(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleWatAdvance(autoSkipWhenBlank: boolean) {
    const item = attempt.items[currentIdx];
    if (!item || isLocked) return;
    const text = (textMap[item.itemKey] ?? '').trim();
    const skipped = autoSkipWhenBlank && text.length === 0;
    if (skipped) {
      setSkipMap((prev) => ({ ...prev, [item.itemKey]: true }));
    }
    try {
      await savePsychologyResponse(attempt.id, {
        itemKey: item.itemKey,
        responseText: text,
        isSkipped: skipped || text.length === 0,
      });
    } catch (err) {
      setErrorMsg(describePsychologyError(err));
    }
    if (currentIdx + 1 < attempt.items.length) {
      setCurrentIdx((i) => i + 1);
    } else {
      setConfirmingSubmit(true);
    }
  }

  async function handleConfirmSubmit() {
    if (submitting || attempt.status === 'submitted') return;
    setSubmitting(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const outcome = await submitPsychologyAttempt(attempt.id, buildPayload());
      setAttempt(outcome.attempt);
      setConfirmingSubmit(false);
      onSubmitted(outcome.attempt);
    } catch (err) {
      setErrorMsg(describePsychologyError(err));
    } finally {
      setSubmitting(false);
    }
  }

  function handleExpire() {
    setExpiredState(true);
    setStatusMsg(null);
    setErrorMsg(
      'Server-authoritative timer has expired. Further edits and submissions are locked. You may review your saved responses.',
    );
    onExpired();
  }

  const currentItem = attempt.items[currentIdx];

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <Button variant="outline" size="sm" onClick={onExit}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Hub
          </Button>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="olive">ORIGINAL PRACTICE</Badge>
            <Badge tone="navy">{attempt.testType.toUpperCase()}</Badge>
            <Badge tone={isLocked ? 'saffron' : 'neutral'}>
              Unanswered: {unansweredCount} / {attempt.totalItems}
            </Badge>
            <PsychologyTimer
              serverNow={attempt.serverNow}
              expiresAt={attempt.expiresAt}
              stopped={attempt.status === 'submitted'}
              onExpire={handleExpire}
            />
          </div>
        </div>
        <CardHeader
          title={attempt.title}
          subtitle={`Server-authoritative deadline · Total words: ${totalWordCount} · Configurable practice default (not official SSB timing)`}
        />
        {errorMsg ? <Alert tone="error" className="mt-2">{errorMsg}</Alert> : null}
        {statusMsg ? <Alert tone="success" className="mt-2">{statusMsg}</Alert> : null}
      </Card>

      {/* TAT WORKSPACE */}
      {attempt.testType === 'tat' && currentItem?.kind === 'tat' ? (
        <TatItemEditor
          exercise={currentItem.data}
          index={currentIdx}
          total={attempt.items.length}
          value={tatMap[currentItem.itemKey] ?? EMPTY_TAT_ENTRY}
          disabled={isLocked}
          onChange={(next) =>
            setTatMap((prev) => ({ ...prev, [currentItem.itemKey]: next }))
          }
          onPrev={() => setCurrentIdx((i) => Math.max(0, i - 1))}
          onNext={() => setCurrentIdx((i) => Math.min(attempt.items.length - 1, i + 1))}
          onSelectIndex={setCurrentIdx}
        />
      ) : null}

      {/* WAT WORKSPACE */}
      {attempt.testType === 'wat' && currentItem?.kind === 'wat' ? (
        <WatItemRunner
          word={currentItem.data}
          index={currentIdx}
          total={attempt.items.length}
          value={textMap[currentItem.itemKey] ?? ''}
          secondsLeft={wordSecondsLeft}
          disabled={isLocked}
          onChange={(val) => {
            setTextMap((prev) => ({ ...prev, [currentItem.itemKey]: val }));
            setSkipMap((prev) => ({ ...prev, [currentItem.itemKey]: false }));
          }}
          onNext={() => void handleWatAdvance(false)}
          onSkip={() => void handleWatAdvance(true)}
        />
      ) : null}

      {/* SRT WORKSPACE */}
      {attempt.testType === 'srt' && currentItem?.kind === 'srt' ? (
        <SrtItemRunner
          situation={currentItem.data}
          index={currentIdx}
          total={attempt.items.length}
          value={textMap[currentItem.itemKey] ?? ''}
          disabled={isLocked}
          onChange={(val) => {
            setTextMap((prev) => ({ ...prev, [currentItem.itemKey]: val }));
            setSkipMap((prev) => ({ ...prev, [currentItem.itemKey]: false }));
          }}
          onPrev={() => setCurrentIdx((i) => Math.max(0, i - 1))}
          onNext={() => setCurrentIdx((i) => Math.min(attempt.items.length - 1, i + 1))}
          onSelectIndex={setCurrentIdx}
          onSaveItem={() => void handleSaveCurrentItem()}
          saving={saving}
        />
      ) : null}

      {/* SDT WORKSPACE (all 5 sections visible together) */}
      {attempt.testType === 'sdt' ? (
        <SdtAllSectionsEditor
          sections={attempt.items
            .filter((i): i is { kind: 'sdt'; itemKey: string; data: SdtSectionDTO } => i.kind === 'sdt')
            .map((i) => i.data)}
          values={textMap}
          disabled={isLocked}
          onChange={(sectionKey, val) =>
            setTextMap((prev) => ({ ...prev, [sectionKey]: val }))
          }
        />
      ) : null}

      {/* Actions & Submit Confirmation */}
      <Card>
        {confirmingSubmit ? (
          <div className="space-y-3">
            <Alert tone="warning" title="Confirm Submission">
              Once submitted, this attempt will be <strong>locked as a historical record</strong> for
              self-review. Unanswered items: <strong>{unansweredCount}</strong> of{' '}
              <strong>{attempt.totalItems}</strong>.
            </Alert>
            <div className="flex flex-wrap gap-2">
              <Button variant="primary" size="sm" disabled={submitting || isLocked} onClick={() => void handleConfirmSubmit()}>
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                {submitting ? 'Submitting...' : 'Confirm & Lock Submission'}
              </Button>
              <Button variant="outline" size="sm" disabled={submitting} onClick={() => setConfirmingSubmit(false)}>
                Keep Editing
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-slate-600">
              {isLocked
                ? 'This attempt is read-only.'
                : 'Save your draft anytime—saved responses persist across browser refreshes.'}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" disabled={saving || isLocked} onClick={() => void handleSaveDraft()}>
                <Save className="h-4 w-4" aria-hidden="true" />
                {saving ? 'Saving...' : 'Save Draft'}
              </Button>
              <Button variant="primary" size="sm" disabled={submitting || isLocked} onClick={() => setConfirmingSubmit(true)}>
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Submit Attempt
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}

function TatItemEditor(props: {
  exercise: TatExerciseDTO;
  index: number;
  total: number;
  value: TatLocalEntry;
  disabled: boolean;
  onChange: (next: TatLocalEntry) => void;
  onPrev: () => void;
  onNext: () => void;
  onSelectIndex: (idx: number) => void;
}) {
  const { exercise, index, total, value, disabled, onChange, onPrev, onNext, onSelectIndex } = props;
  const wordCount = countPsychologyWords(value.storyText);

  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <Badge tone="navy">Scenario {index + 1} / {total}</Badge>
          <Badge tone="olive">{exercise.provenance}</Badge>
          <Badge tone="saffron">{exercise.difficulty}</Badge>
        </div>
        <div className="flex gap-1">
          {Array.from({ length: total }, (_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Go to scenario ${i + 1}`}
              onClick={() => onSelectIndex(i)}
              className={`h-7 w-7 rounded text-xs font-medium border ${
                i === index
                  ? 'bg-navy-900 text-white border-navy-900'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>

      <h3 className="font-semibold text-navy-900 mb-1">{exercise.title}</h3>
      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-800 mb-3">
        <p>{exercise.sceneDescription}</p>
        <p className="mt-2 text-xs text-slate-500">
          DEMO PRACTICE text scenario — NOT an official SSB picture. Practice timing default:{' '}
          {exercise.recommendedViewingSeconds}s viewing / {Math.round(exercise.recommendedWritingSeconds / 60)} min writing.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
        <div>
          <label htmlFor="tat-age" className="block text-xs font-medium text-slate-700 mb-1">Character Age</label>
          <input
            id="tat-age"
            value={value.mainCharacterAge}
            disabled={disabled}
            onChange={(e) => onChange({ ...value, mainCharacterAge: e.target.value })}
            placeholder="e.g. 22"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label htmlFor="tat-gender" className="block text-xs font-medium text-slate-700 mb-1">Character Gender</label>
          <input
            id="tat-gender"
            value={value.mainCharacterGender}
            disabled={disabled}
            onChange={(e) => onChange({ ...value, mainCharacterGender: e.target.value })}
            placeholder="M / F / Other"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label htmlFor="tat-mood" className="block text-xs font-medium text-slate-700 mb-1">Mood</label>
          <select
            id="tat-mood"
            value={value.mainCharacterMood}
            disabled={disabled}
            onChange={(e) => onChange({ ...value, mainCharacterMood: e.target.value })}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="Positive">Positive (+)</option>
            <option value="Neutral">Neutral (0)</option>
            <option value="Negative">Negative (-)</option>
          </select>
        </div>
      </div>

      <div className="space-y-2 mb-3">
        <label htmlFor="tat-chars" className="block text-xs font-medium text-slate-700">Characters Identified</label>
        <input
          id="tat-chars"
          value={value.charactersSummary}
          disabled={disabled}
          onChange={(e) => onChange({ ...value, charactersSummary: e.target.value })}
          placeholder="Who is present in the scene?"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <label htmlFor="tat-situation" className="block text-xs font-medium text-slate-700">Situation</label>
        <input
          id="tat-situation"
          value={value.situationSummary}
          disabled={disabled}
          onChange={(e) => onChange({ ...value, situationSummary: e.target.value })}
          placeholder="What led up to this situation?"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <label htmlFor="tat-action" className="block text-xs font-medium text-slate-700">Action</label>
        <input
          id="tat-action"
          value={value.actionSummary}
          disabled={disabled}
          onChange={(e) => onChange({ ...value, actionSummary: e.target.value })}
          placeholder="Practical steps being taken"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <label htmlFor="tat-outcome" className="block text-xs font-medium text-slate-700">Outcome</label>
        <input
          id="tat-outcome"
          value={value.outcomeSummary}
          disabled={disabled}
          onChange={(e) => onChange({ ...value, outcomeSummary: e.target.value })}
          placeholder="Realistic result or conclusion"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      </div>

      <label htmlFor="tat-story" className="block text-xs font-medium text-slate-700 mb-1">Full Story</label>
      <textarea
        id="tat-story"
        rows={6}
        value={value.storyText}
        disabled={disabled}
        onChange={(e) => onChange({ ...value, storyText: e.target.value })}
        placeholder="Write your complete story covering past context, present action, and outcome..."
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
      />
      <div className="mt-2 flex items-center justify-between text-xs text-slate-600">
        <span>Word count: <strong>{wordCount}</strong></span>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" disabled={index === 0} onClick={onPrev}>
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Previous
          </Button>
          <Button variant="outline" size="sm" disabled={index + 1 >= total} onClick={onNext}>
            Next
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </Card>
  );
}

function WatItemRunner(props: {
  word: WatWordDTO;
  index: number;
  total: number;
  value: string;
  secondsLeft: number;
  disabled: boolean;
  onChange: (val: string) => void;
  onNext: () => void;
  onSkip: () => void;
}) {
  const { word, index, total, value, secondsLeft, disabled, onChange, onNext, onSkip } = props;

  return (
    <Card className="text-center">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <Badge tone="navy">Word {index + 1} / {total}</Badge>
        <Badge tone="olive">{word.provenance}</Badge>
        <Badge tone={secondsLeft <= 5 ? 'danger' : 'saffron'} className="font-mono">
          Word Timer: {formatTimerSeconds(secondsLeft)}
        </Badge>
      </div>
      <div className="py-8">
        <p className="text-4xl font-bold tracking-wider text-navy-900">{word.word}</p>
        <p className="mt-2 text-xs text-slate-500">Auto-advances when the word timer ends.</p>
      </div>
      <label htmlFor="wat-response" className="sr-only">
        Sentence response for {word.word}
      </label>
      <input
        id="wat-response"
        autoFocus
        maxLength={300}
        disabled={disabled}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !disabled) {
            e.preventDefault();
            onNext();
          }
        }}
        placeholder="Type a short, natural sentence and press Enter..."
        className="w-full max-w-xl mx-auto rounded-lg border border-slate-300 px-4 py-2.5 text-sm"
      />
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <Button variant="outline" size="sm" disabled={disabled} onClick={onSkip}>
          <SkipForward className="h-4 w-4" aria-hidden="true" />
          Skip Word
        </Button>
        <Button variant="primary" size="sm" disabled={disabled} onClick={onNext}>
          {index + 1 >= total ? 'Finish Words' : 'Save & Next Word'}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </Card>
  );
}

function SrtItemRunner(props: {
  situation: SrtSituationDTO;
  index: number;
  total: number;
  value: string;
  disabled: boolean;
  saving: boolean;
  onChange: (val: string) => void;
  onPrev: () => void;
  onNext: () => void;
  onSelectIndex: (idx: number) => void;
  onSaveItem: () => void;
}) {
  const { situation, index, total, value, disabled, saving, onChange, onPrev, onNext, onSelectIndex, onSaveItem } = props;

  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="navy">Situation {index + 1} / {total}</Badge>
          <Badge tone="olive">{situation.provenance}</Badge>
          <Badge tone="neutral">{situation.category}</Badge>
          <Badge tone="saffron">{situation.difficulty}</Badge>
        </div>
        <div className="flex flex-wrap gap-1">
          {Array.from({ length: total }, (_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Go to situation ${i + 1}`}
              onClick={() => onSelectIndex(i)}
              className={`h-7 w-7 rounded text-xs font-medium border ${
                i === index
                  ? 'bg-navy-900 text-white border-navy-900'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>
      <h3 className="font-semibold text-navy-900 mb-1">{situation.title}</h3>
      <p className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-800 mb-3">
        {situation.situationText}
      </p>
      <label htmlFor="srt-response" className="block text-xs font-medium text-slate-700 mb-1">
        Your Practical Reaction
      </label>
      <textarea
        id="srt-response"
        rows={4}
        maxLength={600}
        disabled={disabled}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Describe your calm, immediate, practical steps..."
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
      />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
        <span>Words: <strong>{countPsychologyWords(value)}</strong></span>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" disabled={index === 0} onClick={onPrev}>
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Previous
          </Button>
          <Button variant="outline" size="sm" disabled={saving || disabled} onClick={onSaveItem}>
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            Save Reaction
          </Button>
          <Button variant="primary" size="sm" disabled={index + 1 >= total} onClick={onNext}>
            Next
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </Card>
  );
}

function SdtAllSectionsEditor(props: {
  sections: SdtSectionDTO[];
  values: Record<string, string>;
  disabled: boolean;
  onChange: (sectionKey: string, value: string) => void;
}) {
  const { sections, values, disabled, onChange } = props;
  return (
    <div className="space-y-3">
      {sections.map((sec) => {
        const val = values[sec.sectionKey] ?? '';
        const words = countPsychologyWords(val);
        return (
          <Card key={sec.sectionKey}>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
              <h3 className="font-semibold text-navy-900">
                {sec.displayOrder}. {sec.title}
              </h3>
              <Badge tone={words > 0 ? 'olive' : 'neutral'}>{words} words</Badge>
            </div>
            <p className="text-sm text-slate-700 mb-1">{sec.prompt}</p>
            <p className="text-xs text-slate-500 mb-2">{sec.guidance}</p>
            <label htmlFor={`sdt-${sec.sectionKey}`} className="sr-only">
              {sec.title}
            </label>
            <textarea
              id={`sdt-${sec.sectionKey}`}
              rows={4}
              maxLength={sec.maxChars}
              disabled={disabled}
              value={val}
              onChange={(e) => onChange(sec.sectionKey, e.target.value)}
              placeholder={`Write honestly for "${sec.title}"...`}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </Card>
        );
      })}
    </div>
  );
}
