import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  countStoryWords,
  FIFTEEN_OLQS,
  OLQ_FACTORS,
  type OirAttemptDTO,
  type OirDifficulty,
  type OirQuestionDTO,
  type OirResultDTO,
  type OirTopicDTO,
  type OlqFactor,
  type OptionLabel,
  type PpdtAttemptDTO,
  type PpdtChecklistDTO,
  type PpdtExerciseDTO,
  type SsbModuleProgressDTO,
  type SsbModuleSlug,
} from '@cdsima/shared';
import {
  Award,
  BookOpen,
  Brain,
  CheckCircle2,
  Compass,
  Eye,
  ExternalLink,
  Flag,
  History,
  Play,
  Save,
} from 'lucide-react';
import { Alert, Badge, Button, Card, CardHeader, EmptyState } from '../components/ui/index.js';
import { useAuth } from '../features/auth/AuthContext.js';
import {
  createPpdtAttempt,
  fetchOirAttempt,
  fetchOirAttempts,
  fetchOirQuestions,
  fetchOirResult,
  fetchOirTopics,
  fetchPpdtAttempt,
  fetchPpdtAttempts,
  fetchPpdtExercises,
  fetchSsbProgress,
  saveOirAnswer,
  saveSsbProgress,
  SsbApiError,
  startOirAttempt,
  submitOirAttempt,
  submitPpdtAttempt,
  updatePpdtAttempt,
} from '../features/ssb/ssbApi.js';
import { SSB_OVERVIEW_STAGES, SSB_RESOURCES } from '../features/ssb/ssbDemoContent.js';
import { PsychologyHub } from '../features/ssb/PsychologyHub.js';
import { GtoHub } from '../features/ssb/GtoHub.js';
import { InterviewHub } from '../features/ssb/InterviewHub.js';

type SsbPageTab = SsbModuleSlug | 'psychology' | 'gto' | 'interview';

function resolveTab(pathname: string): SsbPageTab {
  if (pathname.startsWith('/ssb/interview') || pathname.startsWith('/ssb/conference')) return 'interview';
  if (pathname.startsWith('/ssb/gto')) return 'gto';
  if (pathname.startsWith('/ssb/psychology')) return 'psychology';
  if (pathname.startsWith('/ssb/olq')) return 'olq';
  if (pathname.startsWith('/ssb/oir')) return 'oir';
  if (pathname.startsWith('/ssb/ppdt')) return 'ppdt';
  if (pathname.startsWith('/ssb/resources')) return 'resources';
  return 'overview';
}

const EMPTY_CHECKLIST: PpdtChecklistDTO = {
  clearCharacters: false,
  realisticAction: false,
  positiveOutcome: false,
  noMemorizedCliché: false,
  fitsTimeLimit: false,
};

const GD_GUIDELINES = [
  'State one clear, practical point in calm simple English.',
  'Listen carefully so you can build on teammates’ ideas.',
  'Never interrupt or speak over another candidate.',
  'Handle disagreement politely using logic rather than volume.',
  'Help the group converge on a common realistic story.',
];

const MODULE_LABELS: Record<SsbModuleSlug, string> = {
  overview: 'Overview & 5-Day Process',
  olq: '15 OLQs',
  oir: 'OIR Practice',
  ppdt: 'PPDT & GD',
  resources: 'Resources',
};

function describeError(err: unknown): string {
  if (err instanceof SsbApiError) {
    if (err.status === 503 || err.code === 'DATABASE_UNAVAILABLE') {
      return 'Database is currently unavailable (503). Your data was NOT saved. Please retry once the database is online.';
    }
    if (err.status === 401 || err.code === 'UNAUTHENTICATED') {
      return 'Please sign in to save attempts, drafts, and progress.';
    }
    return err.message;
  }
  return err instanceof Error ? err.message : 'An unexpected error occurred.';
}

export function SsbPage() {
  const { pathname } = useLocation();
  const activeTab = resolveTab(pathname);
  const { user, loading: authLoading } = useAuth();

  // --- Progress API state ---
  const [progressMap, setProgressMap] = useState<Partial<Record<SsbModuleSlug, SsbModuleProgressDTO>>>({});
  const [progressLoading, setProgressLoading] = useState(false);
  const [progressError, setProgressError] = useState<string | null>(null);
  const [progressSaving, setProgressSaving] = useState(false);

  const loadProgress = useCallback(async () => {
    if (!user) {
      setProgressMap({});
      setProgressError(null);
      return;
    }
    setProgressLoading(true);
    setProgressError(null);
    try {
      const items = await fetchSsbProgress();
      const map: Partial<Record<SsbModuleSlug, SsbModuleProgressDTO>> = {};
      for (const item of items) map[item.moduleSlug] = item;
      setProgressMap(map);
    } catch (err) {
      setProgressError(describeError(err));
    } finally {
      setProgressLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void loadProgress();
  }, [loadProgress]);

  async function markModuleComplete(moduleSlug: SsbModuleSlug) {
    if (!user) {
      setProgressError('Please sign in to save your SSB progress.');
      return;
    }
    setProgressSaving(true);
    setProgressError(null);
    try {
      const updated = await saveSsbProgress(moduleSlug, 100);
      setProgressMap((prev) => ({ ...prev, [moduleSlug]: updated }));
    } catch (err) {
      setProgressError(describeError(err));
    } finally {
      setProgressSaving(false);
    }
  }

  // --- OLQ filter (pure static reference) ---
  const [factorFilter, setFactorFilter] = useState<OlqFactor | ''>('');
  const filteredOlqs = useMemo(
    () => (factorFilter ? FIFTEEN_OLQS.filter((o) => o.factor === factorFilter) : FIFTEEN_OLQS),
    [factorFilter],
  );

  // --- OIR API state ---
  const [oirTopics, setOirTopics] = useState<OirTopicDTO[]>([]);
  const [oirQuestions, setOirQuestions] = useState<OirQuestionDTO[]>([]);
  const [oirTopic, setOirTopic] = useState('');
  const [oirDiff, setOirDiff] = useState('');
  const [oirCatalogLoading, setOirCatalogLoading] = useState(false);
  const [oirCatalogError, setOirCatalogError] = useState<string | null>(null);

  const [oirHistory, setOirHistory] = useState<OirAttemptDTO[]>([]);
  const [oirActiveAttempt, setOirActiveAttempt] = useState<OirAttemptDTO | null>(null);
  const [oirAnswers, setOirAnswers] = useState<Record<string, OptionLabel>>({});
  const [oirResult, setOirResult] = useState<OirResultDTO | null>(null);
  const [oirActionError, setOirActionError] = useState<string | null>(null);
  const [oirActionStatus, setOirActionStatus] = useState<string | null>(null);
  const [oirBusy, setOirBusy] = useState(false);

  const loadOirCatalog = useCallback(async () => {
    setOirCatalogLoading(true);
    setOirCatalogError(null);
    try {
      const [topics, qPage] = await Promise.all([
        fetchOirTopics(),
        fetchOirQuestions({ topic: oirTopic || undefined, difficulty: oirDiff || undefined, limit: 20 }),
      ]);
      setOirTopics(topics);
      setOirQuestions(qPage.items);
    } catch (err) {
      setOirCatalogError(describeError(err));
    } finally {
      setOirCatalogLoading(false);
    }
  }, [oirTopic, oirDiff]);

  const loadOirHistoryAndRestore = useCallback(async () => {
    if (!user) {
      setOirHistory([]);
      return;
    }
    try {
      const items = await fetchOirAttempts();
      setOirHistory(items);
      const inProgress = items.find((a) => a.status === 'in_progress');
      if (inProgress) {
        const restored = await fetchOirAttempt(inProgress.id);
        setOirActiveAttempt(restored);
        const restoredAnswers: Record<string, OptionLabel> = {};
        if (restored.savedAnswers) {
          for (const [qid, opt] of Object.entries(restored.savedAnswers)) {
            if (opt) restoredAnswers[qid] = opt;
          }
        }
        setOirAnswers(restoredAnswers);
        setOirActionStatus('Restored your in-progress OIR attempt from the server.');
      }
    } catch (err) {
      setOirActionError(describeError(err));
    }
  }, [user]);

  useEffect(() => {
    if (activeTab === 'oir') {
      void loadOirCatalog();
      void loadOirHistoryAndRestore();
    }
  }, [activeTab, loadOirCatalog, loadOirHistoryAndRestore]);

  async function handleStartOirAttempt() {
    if (!user) {
      setOirActionError('Please sign in to start a saved OIR attempt.');
      return;
    }
    setOirBusy(true);
    setOirActionError(null);
    setOirActionStatus(null);
    setOirResult(null);
    try {
      const attempt = await startOirAttempt({
        topic: oirTopic || undefined,
        difficulty: (oirDiff as OirDifficulty) || undefined,
        questionCount: 6,
        durationSeconds: 300,
      });
      setOirActiveAttempt(attempt);
      setOirAnswers({});
      setOirActionStatus('Attempt started and saved on the server.');
      setOirHistory((prev) => [attempt, ...prev.filter((a) => a.id !== attempt.id)]);
    } catch (err) {
      setOirActionError(describeError(err));
    } finally {
      setOirBusy(false);
    }
  }

  async function handleSelectOirOption(questionId: string, label: OptionLabel) {
    if (!oirActiveAttempt || oirActiveAttempt.status !== 'in_progress') return;
    setOirActionError(null);
    const previous = oirAnswers[questionId];
    setOirAnswers((prev) => ({ ...prev, [questionId]: label }));
    try {
      await saveOirAnswer(oirActiveAttempt.id, questionId, label);
      setOirActionStatus('Answer saved to backend.');
    } catch (err) {
      // Revert optimistic selection if backend save failed — never pretend it saved.
      setOirAnswers((prev) => {
        const next = { ...prev };
        if (previous) next[questionId] = previous;
        else delete next[questionId];
        return next;
      });
      setOirActionError(describeError(err));
      setOirActionStatus(null);
    }
  }

  async function handleSubmitOirAttempt() {
    if (!oirActiveAttempt) return;
    setOirBusy(true);
    setOirActionError(null);
    setOirActionStatus(null);
    try {
      const answersPayload = oirActiveAttempt.questions.map((q) => ({
        questionId: q.id,
        selectedOption: oirAnswers[q.id] ?? null,
      }));
      const result = await submitOirAttempt(oirActiveAttempt.id, answersPayload);
      setOirResult(result);
      setOirActiveAttempt((prev) => (prev ? { ...prev, status: result.status } : prev));
      setOirActionStatus('OIR attempt submitted and scored on the server.');
      const items = await fetchOirAttempts();
      setOirHistory(items);
    } catch (err) {
      setOirActionError(describeError(err));
    } finally {
      setOirBusy(false);
    }
  }

  async function handleViewOirResult(attemptId: string) {
    setOirBusy(true);
    setOirActionError(null);
    try {
      const result = await fetchOirResult(attemptId);
      setOirResult(result);
    } catch (err) {
      setOirActionError(describeError(err));
    } finally {
      setOirBusy(false);
    }
  }

  // --- PPDT API state ---
  const [ppdtExercises, setPpdtExercises] = useState<PpdtExerciseDTO[]>([]);
  const [ppdtLoading, setPpdtLoading] = useState(false);
  const [ppdtCatalogError, setPpdtCatalogError] = useState<string | null>(null);
  const [selectedExId, setSelectedExId] = useState('');

  const [ppdtHistory, setPpdtHistory] = useState<PpdtAttemptDTO[]>([]);
  const [activePpdt, setActivePpdt] = useState<PpdtAttemptDTO | null>(null);
  const [characters, setCharacters] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  const [mood, setMood] = useState('Positive');
  const [situation, setSituation] = useState('');
  const [storyText, setStoryText] = useState('');
  const [checklist, setChecklist] = useState<PpdtChecklistDTO>(EMPTY_CHECKLIST);
  const [draftStatus, setDraftStatus] = useState<string | null>(null);
  const [ppdtError, setPpdtError] = useState<string | null>(null);
  const [ppdtBusy, setPpdtBusy] = useState(false);

  function hydratePpdtForm(attempt: PpdtAttemptDTO) {
    setActivePpdt(attempt);
    setSelectedExId(attempt.exerciseId);
    setCharacters(attempt.charactersSummary);
    setAge(attempt.mainCharacterAge);
    setGender(attempt.mainCharacterGender);
    setMood(attempt.mainCharacterMood || 'Positive');
    setSituation(attempt.situationSummary);
    setStoryText(attempt.storyText);
    setChecklist(attempt.selfEvalChecklist ?? EMPTY_CHECKLIST);
  }

  const loadPpdtData = useCallback(async () => {
    setPpdtLoading(true);
    setPpdtCatalogError(null);
    try {
      const exercises = await fetchPpdtExercises();
      setPpdtExercises(exercises);
      if (exercises.length > 0) {
        setSelectedExId((prev) => prev || exercises[0]!.id);
      }
    } catch (err) {
      setPpdtCatalogError(describeError(err));
    } finally {
      setPpdtLoading(false);
    }

    if (!user) {
      setPpdtHistory([]);
      return;
    }
    try {
      const items = await fetchPpdtAttempts();
      setPpdtHistory(items);
      const latestDraft = items.find((a) => a.status === 'draft');
      if (latestDraft) {
        const restored = await fetchPpdtAttempt(latestDraft.id);
        hydratePpdtForm(restored);
        setDraftStatus('Restored your saved draft from the server.');
      }
    } catch (err) {
      setPpdtError(describeError(err));
    }
  }, [user]);

  useEffect(() => {
    if (activeTab === 'ppdt') {
      void loadPpdtData();
    }
  }, [activeTab, loadPpdtData]);

  const activeExercise = ppdtExercises.find((e) => e.id === selectedExId) ?? ppdtExercises[0] ?? null;
  const wordCount = countStoryWords(storyText);

  async function ensurePpdtAttempt(): Promise<PpdtAttemptDTO> {
    if (activePpdt && activePpdt.status === 'draft' && activePpdt.exerciseId === selectedExId) {
      return activePpdt;
    }
    if (!activeExercise) {
      throw new SsbApiError(400, 'NO_EXERCISE', 'Select a PPDT exercise first.');
    }
    const created = await createPpdtAttempt(activeExercise.id);
    setActivePpdt(created);
    return created;
  }

  async function handleSavePpdtDraft() {
    if (!user) {
      setPpdtError('Please sign in to save PPDT drafts.');
      return;
    }
    setPpdtBusy(true);
    setPpdtError(null);
    setDraftStatus(null);
    try {
      const target = await ensurePpdtAttempt();
      const updated = await updatePpdtAttempt(target.id, {
        charactersSummary: characters,
        mainCharacterAge: age,
        mainCharacterGender: gender,
        mainCharacterMood: mood,
        situationSummary: situation,
        storyText,
        selfEvalChecklist: checklist,
      });
      hydratePpdtForm(updated);
      setPpdtHistory((prev) => [updated, ...prev.filter((a) => a.id !== updated.id)]);
      setDraftStatus('Draft saved to the backend database.');
    } catch (err) {
      setPpdtError(describeError(err));
    } finally {
      setPpdtBusy(false);
    }
  }

  async function handleSubmitPpdtStory() {
    if (!user) {
      setPpdtError('Please sign in to submit PPDT stories.');
      return;
    }
    setPpdtBusy(true);
    setPpdtError(null);
    setDraftStatus(null);
    try {
      const target = await ensurePpdtAttempt();
      await updatePpdtAttempt(target.id, {
        charactersSummary: characters,
        mainCharacterAge: age,
        mainCharacterGender: gender,
        mainCharacterMood: mood,
        situationSummary: situation,
        storyText,
        selfEvalChecklist: checklist,
      });
      const submitted = await submitPpdtAttempt(target.id);
      hydratePpdtForm(submitted);
      setPpdtHistory((prev) => [submitted, ...prev.filter((a) => a.id !== submitted.id)]);
      setDraftStatus(
        'Story submitted for personal self-assessment ONLY (NOT an official SSB evaluation).',
      );
    } catch (err) {
      setPpdtError(describeError(err));
    } finally {
      setPpdtBusy(false);
    }
  }

  async function handleLoadPpdtAttempt(attemptId: string) {
    setPpdtBusy(true);
    setPpdtError(null);
    try {
      const loaded = await fetchPpdtAttempt(attemptId);
      hydratePpdtForm(loaded);
      setDraftStatus(
        loaded.status === 'submitted'
          ? 'Loaded submitted story (read-only self-assessment).'
          : 'Loaded saved draft from the backend.',
      );
    } catch (err) {
      setPpdtError(describeError(err));
    } finally {
      setPpdtBusy(false);
    }
  }

  const completedCount = (Object.values(progressMap).filter((p) => (p?.completionPct ?? 0) >= 100)).length;

  return (
    <div className="space-y-6">
      <Card padding="lg" className="border-t-4 border-t-olive-700">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <Badge tone="olive">SSB Academy</Badge>
          <Badge tone="saffron">Phase 13</Badge>
          <Badge tone="neutral">Stage I: Screening, OIR &amp; PPDT</Badge>
          {user ? (
            <Badge tone="navy">
              Progress: {progressLoading ? '...' : `${completedCount} / 5 modules`}
            </Badge>
          ) : null}
        </div>
        <CardHeader
          title="SSB Preparation Foundation"
          subtitle="Structured preparation for the 5-day Services Selection Board process, all 15 OLQs, OIR reasoning, and PPDT."
        />
        <Alert tone="info" title="Honest Selection Disclaimer">
          SSB assesses candidates holistically. No online practice score or self-evaluation
          predicts actual SSB selection or recommendation.
        </Alert>

        {progressError ? (
          <Alert tone="warning" title="Progress Sync Issue" className="mt-3">
            {progressError}
          </Alert>
        ) : null}

        {!authLoading && !user ? (
          <Alert tone="warning" title="Sign in required for personal saves" className="mt-3">
            You can browse SSB guidance publicly. To save OIR attempts, PPDT drafts, and module
            progress, please{' '}
            <Link to="/login" className="font-semibold underline">
              sign in
            </Link>
            .
          </Alert>
        ) : null}

        <nav className="mt-4 flex flex-wrap gap-2" aria-label="SSB sections">
          {[
            { id: 'overview' as const, label: MODULE_LABELS.overview, to: '/ssb/overview', Icon: Compass },
            { id: 'olq' as const, label: MODULE_LABELS.olq, to: '/ssb/olq', Icon: Award },
            { id: 'oir' as const, label: MODULE_LABELS.oir, to: '/ssb/oir', Icon: Brain },
            { id: 'ppdt' as const, label: MODULE_LABELS.ppdt, to: '/ssb/ppdt', Icon: Eye },
            { id: 'psychology' as const, label: 'Psychology (TAT/WAT/SRT/SDT)', to: '/ssb/psychology', Icon: Brain },
            { id: 'gto' as const, label: 'GTO Tasks', to: '/ssb/gto', Icon: Award },
            { id: 'interview' as const, label: 'Interview & Conference', to: '/ssb/interview', Icon: Flag },
            { id: 'resources' as const, label: MODULE_LABELS.resources, to: '/ssb/resources', Icon: BookOpen },
          ].map(({ id, label, to, Icon }) => {
            const pct = id !== 'psychology' && id !== 'gto' && id !== 'interview' ? (progressMap[id]?.completionPct ?? 0) : 0;
            return (
              <Link key={id} to={to}>
                <Button variant={activeTab === id ? 'primary' : 'outline'} size="sm">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {label}
                  {user && pct > 0 ? <span className="ml-1 text-xs opacity-80">({pct}%)</span> : null}
                </Button>
              </Link>
            );
          })}
        </nav>

        {user && activeTab !== 'psychology' && activeTab !== 'gto' && activeTab !== 'interview' ? (
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-600">
            <span>
              Current section progress:{' '}
              <strong>{progressMap[activeTab]?.completionPct ?? 0}%</strong>
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={progressSaving}
              onClick={() => void markModuleComplete(activeTab)}
            >
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Mark {MODULE_LABELS[activeTab]} Complete
            </Button>
          </div>
        ) : null}
      </Card>

      {activeTab === 'overview' ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {SSB_OVERVIEW_STAGES.map((st) => (
              <Card key={st.day}>
                <div className="flex items-center gap-2 mb-2">
                  <Badge tone="navy">{st.day}</Badge>
                  <h2 className="font-semibold text-navy-900">{st.stage}</h2>
                </div>
                <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1">
                  {st.items.map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
                <p className="mt-3 text-xs text-slate-500">{st.note}</p>
              </Card>
            ))}
          </div>
          <Card>
            <CardHeader title="Recommended Next Activity" subtitle="Start sequentially from fundamentals" />
            <div className="flex flex-wrap gap-3">
              <Link to="/ssb/olq">
                <Button variant="primary" size="sm">Explore All 15 OLQs</Button>
              </Link>
              <Link to="/ssb/oir">
                <Button variant="outline" size="sm">Practice OIR Reasoning</Button>
              </Link>
              <Link to="/ssb/ppdt">
                <Button variant="outline" size="sm">Start PPDT Scenario</Button>
              </Link>
            </div>
          </Card>
        </div>
      ) : null}

      {activeTab === 'olq' ? (
        <div className="space-y-4">
          <Card>
            <CardHeader
              title="All 15 Officer Like Qualities (OLQs)"
              subtitle="Assessed holistically across all tests — never a simple numerical checklist."
            />
            <div className="flex flex-wrap gap-2">
              <Button variant={factorFilter === '' ? 'primary' : 'outline'} size="sm" onClick={() => setFactorFilter('')}>
                All (15)
              </Button>
              {OLQ_FACTORS.map((f) => (
                <Button
                  key={f}
                  variant={factorFilter === f ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => setFactorFilter(f)}
                >
                  {f}
                </Button>
              ))}
            </div>
          </Card>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredOlqs.map((olq) => (
              <Card key={olq.number}>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <h2 className="font-bold text-navy-900">
                    {olq.number}. {olq.name}
                  </h2>
                  <Badge tone="olive">{olq.factor}</Badge>
                </div>
                <p className="text-sm text-slate-700"><strong>Meaning:</strong> {olq.meaning}</p>
                <p className="text-sm text-slate-600 mt-1"><strong>Example:</strong> {olq.everydayExample}</p>
                <p className="text-xs text-slate-600 mt-1"><strong>How to develop:</strong> {olq.howToDevelop}</p>
                <p className="text-xs text-amber-800 mt-1"><strong>Misconception:</strong> {olq.commonMisconception}</p>
                <p className="text-xs text-navy-800 mt-2 rounded bg-slate-50 p-2 border border-slate-200">
                  <strong>Reflection:</strong> {olq.reflectionExercise}
                </p>
              </Card>
            ))}
          </div>
        </div>
      ) : null}

      {activeTab === 'oir' ? (
        <div className="space-y-4">
          <Card>
            <CardHeader
              title="Officer Intelligence Rating (OIR) Practice"
              subtitle="Original verbal & non-verbal practice material loaded from the API (NOT official previous-year questions)."
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
              <select
                aria-label="Filter OIR topic"
                value={oirTopic}
                onChange={(e) => { setOirTopic(e.target.value); setOirResult(null); }}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">All Topics</option>
                {oirTopics.map((t) => (
                  <option key={t.slug} value={t.slug}>{t.name}</option>
                ))}
              </select>
              <select
                aria-label="Filter OIR difficulty"
                value={oirDiff}
                onChange={(e) => { setOirDiff(e.target.value); setOirResult(null); }}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">All Difficulties</option>
                <option value="basic">Basic</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
            {user ? (
              <Button variant="primary" size="sm" disabled={oirBusy} onClick={() => void handleStartOirAttempt()}>
                <Play className="h-4 w-4" aria-hidden="true" />
                Start Saved OIR Attempt
              </Button>
            ) : null}
          </Card>

          {oirCatalogError ? <Alert tone="error" title="Could not load OIR catalogue">{oirCatalogError}</Alert> : null}
          {oirActionError ? <Alert tone="error" title="OIR Action Failed">{oirActionError}</Alert> : null}
          {oirActionStatus ? <Alert tone="success">{oirActionStatus}</Alert> : null}

          {oirCatalogLoading ? (
            <Card><p className="text-sm text-slate-600">Loading OIR questions from server...</p></Card>
          ) : oirActiveAttempt ? (
            <div className="space-y-3">
              <Card>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-semibold text-navy-900">
                    Active Attempt ({oirActiveAttempt.totalQuestions} questions)
                  </h3>
                  <Badge tone={oirActiveAttempt.status === 'in_progress' ? 'saffron' : 'olive'}>
                    {oirActiveAttempt.status}
                  </Badge>
                </div>
              </Card>
              {oirActiveAttempt.questions.map((q, idx) => (
                <Card key={q.id}>
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <Badge tone="navy">Q{idx + 1}</Badge>
                    <Badge tone="neutral">{q.topicName}</Badge>
                    <Badge tone="saffron">{q.difficulty}</Badge>
                    <Badge tone="olive">Original Practice</Badge>
                  </div>
                  <p className="font-medium text-navy-900 mb-3">{q.stem}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt) => (
                      <button
                        key={opt.label}
                        type="button"
                        disabled={oirActiveAttempt.status !== 'in_progress'}
                        onClick={() => void handleSelectOirOption(q.id, opt.label)}
                        className={`text-left rounded-lg border px-3 py-2 text-sm ${
                          oirAnswers[q.id] === opt.label
                            ? 'border-navy-900 bg-navy-50 font-semibold text-navy-900'
                            : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <span className="font-mono font-bold mr-2">{opt.label}.</span>
                        {opt.text}
                      </button>
                    ))}
                  </div>
                </Card>
              ))}
              {oirActiveAttempt.status === 'in_progress' ? (
                <Button variant="primary" disabled={oirBusy} onClick={() => void handleSubmitOirAttempt()}>
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Submit OIR Attempt
                </Button>
              ) : null}
            </div>
          ) : oirQuestions.length === 0 ? (
            <EmptyState title="No OIR questions available" description="Reset filters or ensure the database is seeded." />
          ) : (
            <div className="space-y-3">
              {oirQuestions.map((q, idx) => (
                <Card key={q.id}>
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <Badge tone="navy">Q{idx + 1}</Badge>
                    <Badge tone="neutral">{q.topicName}</Badge>
                    <Badge tone="saffron">{q.difficulty}</Badge>
                    <Badge tone="olive">Original Practice</Badge>
                  </div>
                  <p className="font-medium text-navy-900 mb-3">{q.stem}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt) => (
                      <div key={opt.label} className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700">
                        <span className="font-mono font-bold mr-2">{opt.label}.</span>
                        {opt.text}
                      </div>
                    ))}
                  </div>
                </Card>
              ))}
            </div>
          )}

          {oirResult ? (
            <Card>
              <CardHeader title="OIR Performance Summary" subtitle="Practice feedback only — not an official OIR rating." />
              <p className="text-sm text-navy-900">
                Score: <strong>{oirResult.correctCount} / {oirResult.totalQuestions}</strong> · Accuracy:{' '}
                <strong>{oirResult.accuracyPct}%</strong> · Unattempted: {oirResult.unattemptedCount}
              </p>
              {oirResult.weakTopics.length > 0 ? (
                <p className="text-xs text-amber-800 mt-2">
                  Focus areas to revise: <strong>{oirResult.weakTopics.join(', ')}</strong>
                </p>
              ) : null}
              <div className="mt-3 space-y-2">
                {oirResult.items.map((item, idx) => (
                  <p key={item.questionId} className="text-xs text-slate-700 rounded bg-slate-50 p-2 border border-slate-200">
                    <strong>Q{idx + 1} ({item.topicName}):</strong> Your answer: {item.selectedOption ?? '—'} · Correct: <strong>{item.correctOption}</strong>. {item.explanation}
                  </p>
                ))}
              </div>
            </Card>
          ) : null}

          {user && oirHistory.length > 0 ? (
            <Card>
              <CardHeader title="OIR Attempt History" subtitle="Restored from backend API" />
              <div className="space-y-2 text-sm">
                {oirHistory.map((att) => (
                  <div key={att.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                    <div className="flex items-center gap-2">
                      <History className="h-4 w-4 text-slate-500" aria-hidden="true" />
                      <span>
                        {att.totalQuestions} Qs · {att.status === 'in_progress' ? 'In progress' : `${att.correctCount}/${att.totalQuestions} (${att.accuracyPct}%)`}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge tone={att.status === 'submitted' ? 'olive' : 'saffron'}>{att.status}</Badge>
                      {att.status !== 'in_progress' ? (
                        <Button variant="outline" size="sm" onClick={() => void handleViewOirResult(att.id)}>
                          View Result
                        </Button>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          ) : null}
        </div>
      ) : null}

      {activeTab === 'ppdt' ? (
        <div className="space-y-4">
          {ppdtCatalogError ? <Alert tone="error" title="Could not load PPDT exercises">{ppdtCatalogError}</Alert> : null}
          {ppdtError ? <Alert tone="error" title="PPDT Save Failed">{ppdtError}</Alert> : null}
          {draftStatus ? <Alert tone="success">{draftStatus}</Alert> : null}

          <Card>
            <CardHeader
              title="PPDT Story Writing & Self-Evaluation"
              subtitle="Original text-based scenarios loaded from the API. Self-assessment only — NOT an official SSB evaluation."
            />
            {ppdtLoading ? (
              <p className="text-sm text-slate-600">Loading PPDT exercises from server...</p>
            ) : ppdtExercises.length === 0 ? (
              <EmptyState title="No PPDT exercises available" description="Ensure the database is online and seeded." />
            ) : (
              <>
                <div className="flex flex-wrap gap-2 mb-4">
                  {ppdtExercises.map((ex) => (
                    <Button
                      key={ex.id}
                      variant={selectedExId === ex.id ? 'primary' : 'outline'}
                      size="sm"
                      onClick={() => {
                        setSelectedExId(ex.id);
                        setActivePpdt(null);
                        setDraftStatus(null);
                      }}
                    >
                      {ex.title}
                    </Button>
                  ))}
                </div>
                {activeExercise ? (
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-800">
                    <p className="font-semibold text-navy-900 mb-1">
                      Scene Description (Viewing: ~{activeExercise.recommendedViewingSeconds}s | Writing: ~{activeExercise.recommendedWritingMinutes} min)
                    </p>
                    <p>{activeExercise.sceneDescription}</p>
                  </div>
                ) : null}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
                  <input aria-label="Main character age" placeholder="Age (e.g. 22)" value={age} disabled={activePpdt?.status === 'submitted'} onChange={(e) => setAge(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  <input aria-label="Main character gender" placeholder="Gender (M/F/Other)" value={gender} disabled={activePpdt?.status === 'submitted'} onChange={(e) => setGender(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  <select aria-label="Main character mood" value={mood} disabled={activePpdt?.status === 'submitted'} onChange={(e) => setMood(e.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                    <option value="Positive">Positive (+)</option>
                    <option value="Neutral">Neutral (0)</option>
                    <option value="Negative">Negative (-)</option>
                  </select>
                </div>
                <input aria-label="Characters summary" placeholder="Characters observed" value={characters} disabled={activePpdt?.status === 'submitted'} onChange={(e) => setCharacters(e.target.value)} className="mt-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                <input aria-label="Situation summary" placeholder="Central situation / action theme" value={situation} disabled={activePpdt?.status === 'submitted'} onChange={(e) => setSituation(e.target.value)} className="mt-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                <textarea
                  aria-label="PPDT story text"
                  rows={5}
                  placeholder="Write your realistic story covering: what led to the situation, what is happening, and the outcome..."
                  value={storyText}
                  disabled={activePpdt?.status === 'submitted'}
                  onChange={(e) => setStoryText(e.target.value)}
                  className="mt-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <p className="text-xs text-slate-500 mt-1">Word count: <strong>{wordCount}</strong></p>

                <div className="mt-4 space-y-1.5 text-sm">
                  <p className="font-semibold text-navy-900">
                    Self-Evaluation Checklist (Self-Assessment Only — Non-Official)
                  </p>
                  {([
                    ['clearCharacters', 'Clearly identified characters, age, gender, and mood'],
                    ['realisticAction', 'Proposed realistic, cooperative action'],
                    ['positiveOutcome', 'Concluded with a practical positive outcome'],
                    ['noMemorizedCliché', 'Avoided memorized stories or exaggerated heroism'],
                    ['fitsTimeLimit', 'Can be narrated calmly within ~60 seconds'],
                  ] as const).map(([key, label]) => (
                    <label key={key} className="flex items-center gap-2 text-slate-700">
                      <input
                        type="checkbox"
                        checked={checklist[key]}
                        disabled={activePpdt?.status === 'submitted'}
                        onChange={(e) => setChecklist((prev) => ({ ...prev, [key]: e.target.checked }))}
                      />
                      {label}
                    </label>
                  ))}
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={ppdtBusy || activePpdt?.status === 'submitted'}
                    onClick={() => void handleSavePpdtDraft()}
                  >
                    <Save className="h-4 w-4" aria-hidden="true" />
                    Save Draft
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    disabled={ppdtBusy || activePpdt?.status === 'submitted'}
                    onClick={() => void handleSubmitPpdtStory()}
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Submit Story
                  </Button>
                </div>
              </>
            )}
          </Card>

          <Card>
            <CardHeader title="Group Discussion (GD) Preparation" subtitle="Constructive participation beats loud arguing" />
            <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1">
              {GD_GUIDELINES.map((g) => <li key={g}>{g}</li>)}
            </ul>
          </Card>

          {user && ppdtHistory.length > 0 ? (
            <Card>
              <CardHeader title="Saved PPDT Attempts (Server)" subtitle="Click any draft or submitted story to restore it." />
              <div className="space-y-2 text-sm">
                {ppdtHistory.map((s) => (
                  <div key={s.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                    <span>{s.exerciseTitle} ({s.wordCount} words)</span>
                    <div className="flex items-center gap-2">
                      <Badge tone={s.status === 'submitted' ? 'olive' : 'neutral'}>{s.status}</Badge>
                      <Button variant="outline" size="sm" onClick={() => void handleLoadPpdtAttempt(s.id)}>
                        Restore
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          ) : null}
        </div>
      ) : null}

      {activeTab === 'psychology' ? <PsychologyHub /> : null}
      {activeTab === 'gto' ? <GtoHub /> : null}
      {activeTab === 'interview' ? <InterviewHub /> : null}

      {activeTab === 'resources' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {SSB_RESOURCES.map((res) => (
            <Card key={res.id}>
              <div className="flex items-center justify-between gap-2 mb-1">
                <h2 className="font-semibold text-navy-900">{res.title}</h2>
                <Badge tone={res.category === 'official' ? 'olive' : 'neutral'}>
                  {res.category === 'official' ? 'Official' : 'Guidance'}
                </Badge>
              </div>
              <p className="text-sm text-slate-600">{res.description}</p>
              {res.url ? (
                <a
                  href={res.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-navy-700 hover:underline"
                >
                  <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                  Visit Official Portal
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              ) : null}
            </Card>
          ))}
        </div>
      ) : null}
    </div>
  );
}
