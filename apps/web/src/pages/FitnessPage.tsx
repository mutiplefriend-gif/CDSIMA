import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  EXERCISE_CATEGORIES,
  formatPace,
  type ExerciseCategory,
  type FitnessExerciseDTO,
  type FitnessOverviewDTO,
  type RunLogDTO,
  type WorkoutPlanDTO,
} from '@cdsima/shared';
import { Activity, CheckCircle2, Plus, ShieldAlert } from 'lucide-react';
import { Alert, Badge, Button, Card, CardHeader, EmptyState } from '../components/ui/index.js';
import { useAuth } from '../features/auth/AuthContext.js';
import {
  createRunLog,
  createWorkoutPlan,
  describePlatformError,
  fetchExercises,
  fetchFitnessOverview,
  fetchRunLogs,
  fetchWorkoutPlans,
  updateWorkoutPlan,
} from '../features/platform/platformApi.js';

export function FitnessPage() {
  const { user, loading: authLoading } = useAuth();
  const [exercises, setExercises] = useState<FitnessExerciseDTO[]>([]);
  const [catFilter, setCatFilter] = useState('');
  const [overview, setOverview] = useState<FitnessOverviewDTO | null>(null);
  const [runs, setRuns] = useState<RunLogDTO[]>([]);
  const [workouts, setWorkouts] = useState<WorkoutPlanDTO[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Run form
  const [runDate, setRunDate] = useState(new Date().toISOString().slice(0, 10));
  const [distanceKm, setDistanceKm] = useState('3');
  const [durationMin, setDurationMin] = useState('20');
  const [effort, setEffort] = useState('6');
  const [runNotes, setRunNotes] = useState('');

  // Workout form
  const [wTitle, setWTitle] = useState('');
  const [wDate, setWDate] = useState(new Date().toISOString().slice(0, 10));
  const [wArea, setWArea] = useState<ExerciseCategory>('strength');

  const load = useCallback(async () => {
    setErrorMsg(null);
    try {
      const ex = await fetchExercises(catFilter || undefined);
      setExercises(ex);
    } catch (err) {
      setErrorMsg(describePlatformError(err));
    }
    if (!user) return;
    try {
      const [ov, rList, wList] = await Promise.all([
        fetchFitnessOverview(),
        fetchRunLogs(),
        fetchWorkoutPlans(),
      ]);
      setOverview(ov);
      setRuns(rList);
      setWorkouts(wList);
    } catch (err) {
      setErrorMsg(describePlatformError(err));
    }
  }, [user, catFilter]);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleLogRun() {
    if (!user) return;
    const dist = Number(distanceKm);
    const secs = Math.round(Number(durationMin) * 60);
    if (!Number.isFinite(dist) || dist <= 0 || !Number.isFinite(secs) || secs < 10) {
      setErrorMsg('Enter a valid positive distance and duration.');
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const saved = await createRunLog({
        runDate,
        distanceKm: dist,
        durationSeconds: secs,
        perceivedEffort: Number(effort),
        completionStatus: 'completed',
        notes: runNotes,
      });
      setRuns((prev) => [saved, ...prev]);
      setRunNotes('');
      setStatusMsg(`Run logged (${saved.distanceKm} km · ${formatPace(saved.avgPaceMinPerKm)}).`);
      void fetchFitnessOverview().then(setOverview).catch(() => {});
    } catch (err) {
      setErrorMsg(describePlatformError(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleAddWorkout() {
    if (!user) return;
    if (wTitle.trim().length < 2) {
      setErrorMsg('Enter a workout title (at least 2 characters).');
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const created = await createWorkoutPlan({
        title: wTitle.trim(),
        scheduledDate: wDate,
        targetArea: wArea,
        targetDetails: '',
        notes: '',
      });
      setWorkouts((prev) => [created, ...prev]);
      setWTitle('');
      setStatusMsg('Workout scheduled.');
    } catch (err) {
      setErrorMsg(describePlatformError(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleCompleteWorkout(id: string) {
    setBusy(true);
    try {
      const updated = await updateWorkoutPlan(id, { status: 'completed' });
      setWorkouts((prev) => prev.map((w) => (w.id === id ? updated : w)));
    } catch (err) {
      setErrorMsg(describePlatformError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <Card padding="lg" className="border-t-4 border-t-olive-700">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <Badge tone="olive">Phase 17</Badge>
          <Badge tone="navy">Physical Fitness</Badge>
          <Activity className="h-4 w-4 text-olive-700" aria-hidden="true" />
        </div>
        <CardHeader
          title="Physical Fitness Preparation"
          subtitle="Safe progressive conditioning, exercise library, manual running tracker (no GPS claims), and workout planner."
        />
        <Alert tone="warning" title="Safety Advisory (Non-Medical)">
          <span className="inline-flex items-start gap-1.5">
            <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              Warm up, cool down, hydrate, and progress gradually. Stop immediately on dizziness,
              chest pain, or sharp joint pain, and consult a qualified doctor if needed. App logs
              are not official IMA or SSB fitness qualifications.
            </span>
          </span>
        </Alert>
        {!authLoading && !user ? (
          <Alert tone="info" title="Sign in to track runs and workouts" className="mt-3">
            You can browse the exercise library publicly. <Link to="/auth/login" className="font-semibold underline">Sign in</Link> to save personal logs.
          </Alert>
        ) : null}
        {errorMsg ? <Alert tone="error" className="mt-3">{errorMsg}</Alert> : null}
        {statusMsg ? <Alert tone="success" className="mt-3">{statusMsg}</Alert> : null}
      </Card>

      {user && overview ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Card><p className="text-xs text-slate-500">Total Runs</p><p className="text-2xl font-bold text-navy-900">{overview.totalRuns}</p></Card>
          <Card><p className="text-xs text-slate-500">Distance Logged</p><p className="text-2xl font-bold text-navy-900">{overview.totalDistanceKm} km</p></Card>
          <Card><p className="text-xs text-slate-500">Best Avg Pace</p><p className="text-2xl font-bold text-navy-900">{overview.bestPaceMinPerKm ? formatPace(overview.bestPaceMinPerKm) : '—'}</p></Card>
          <Card><p className="text-xs text-slate-500">Workouts Done</p><p className="text-2xl font-bold text-navy-900">{overview.completedWorkouts}</p></Card>
        </div>
      ) : null}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader title="Log a Run (Manual Tracker)" subtitle="Average pace calculated accurately from distance and duration" />
          <div className="grid grid-cols-2 gap-2 text-sm">
            <input type="date" aria-label="Run date" value={runDate} onChange={(e) => setRunDate(e.target.value)} className="rounded border border-slate-300 px-2.5 py-1.5" />
            <input type="number" step="0.1" min="0.1" aria-label="Distance in km" value={distanceKm} onChange={(e) => setDistanceKm(e.target.value)} placeholder="Distance (km)" className="rounded border border-slate-300 px-2.5 py-1.5" />
            <input type="number" min="1" aria-label="Duration in minutes" value={durationMin} onChange={(e) => setDurationMin(e.target.value)} placeholder="Minutes" className="rounded border border-slate-300 px-2.5 py-1.5" />
            <input type="number" min="1" max="10" aria-label="Perceived effort 1 to 10" value={effort} onChange={(e) => setEffort(e.target.value)} placeholder="Effort (1-10)" className="rounded border border-slate-300 px-2.5 py-1.5" />
          </div>
          <input aria-label="Run notes" value={runNotes} onChange={(e) => setRunNotes(e.target.value)} placeholder="Personal notes (surface, hydration, recovery)" className="mt-2 w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm" />
          <Button variant="primary" size="sm" className="mt-3" disabled={busy || !user} onClick={() => void handleLogRun()}>
            <Plus className="h-4 w-4" aria-hidden="true" /> Log Run
          </Button>
          {user ? (
            <div className="mt-4 space-y-1.5 text-xs">
              {runs.length === 0 ? <EmptyState title="No runs logged yet" description="Record your first run above." /> : runs.slice(0, 5).map((r) => (
                <div key={r.id} className="flex justify-between border-b border-slate-100 pb-1">
                  <span>{r.runDate} · <strong>{r.distanceKm} km</strong></span>
                  <span className="font-mono text-slate-600">{formatPace(r.avgPaceMinPerKm)}</span>
                </div>
              ))}
            </div>
          ) : null}
        </Card>

        <Card>
          <CardHeader title="Workout Planner" subtitle="Schedule safe, balanced sessions" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm">
            <input aria-label="Workout title" value={wTitle} onChange={(e) => setWTitle(e.target.value)} placeholder="Session title" className="rounded border border-slate-300 px-2.5 py-1.5 sm:col-span-2" />
            <input type="date" aria-label="Workout date" value={wDate} onChange={(e) => setWDate(e.target.value)} className="rounded border border-slate-300 px-2.5 py-1.5" />
          </div>
          <select aria-label="Target area" value={wArea} onChange={(e) => setWArea(e.target.value as ExerciseCategory)} className="mt-2 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm">
            {EXERCISE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <Button variant="primary" size="sm" className="mt-3" disabled={busy || !user} onClick={() => void handleAddWorkout()}>
            <Plus className="h-4 w-4" aria-hidden="true" /> Schedule Workout
          </Button>
          {user ? (
            <div className="mt-4 space-y-2 text-xs">
              {workouts.length === 0 ? <EmptyState title="No workouts planned" description="Schedule a session above." /> : workouts.slice(0, 6).map((w) => (
                <div key={w.id} className="flex items-center justify-between gap-2 border-b border-slate-100 pb-1.5">
                  <div>
                    <p className="font-medium text-navy-900">{w.title}</p>
                    <p className="text-slate-500">{w.scheduledDate} · {w.targetArea}</p>
                  </div>
                  {w.status === 'completed' ? (
                    <Badge tone="olive">Completed</Badge>
                  ) : (
                    <Button variant="outline" size="sm" onClick={() => void handleCompleteWorkout(w.id)}>
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Done
                    </Button>
                  )}
                </div>
              ))}
            </div>
          ) : null}
        </Card>
      </div>

      <Card>
        <CardHeader title="Safe Exercise Library" subtitle="Filter by conditioning focus" />
        <select aria-label="Filter exercise category" value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="mb-3 rounded border border-slate-300 bg-white px-3 py-1.5 text-sm">
          <option value="">All Categories</option>
          {EXERCISE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {exercises.map((ex) => (
            <div key={ex.id} className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm space-y-1">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-semibold text-navy-900">{ex.name}</h3>
                <Badge tone="olive">{ex.difficulty}</Badge>
              </div>
              <p className="text-slate-700 text-xs">{ex.description}</p>
              <p className="text-xs text-slate-600"><strong>How:</strong> {ex.instructions}</p>
              <p className="text-xs text-amber-800"><strong>Safety:</strong> {ex.safetyPrecautions}</p>
              <p className="text-xs text-slate-600"><strong>Beginner:</strong> {ex.beginnerModification}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
