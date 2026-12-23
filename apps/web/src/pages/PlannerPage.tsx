import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  getDefaultTimezone,
  getTodayInTimezone,
  type CreatePlannerRoutineInput,
  type CreateStudyTaskInput,
  type PlannerRoutineDTO,
  type StudyTaskDTO,
  type UpdatePlannerRoutineInput,
  type UpdateRoutineOccurrenceInput,
  type UpdateStudyTaskInput,
} from '@cdsima/shared';
import {
  BarChart3,
  CalendarDays,
  CalendarRange,
  Compass,
  Globe,
  ListTodo,
  Plus,
  Repeat,
  Sun,
} from 'lucide-react';
import { Alert, Badge, Button, Card } from '../components/ui/index.js';
import { useAuth } from '../features/auth/AuthContext.js';
import {
  applyPlannerRoutine,
  archivePlannerRoutine,
  createPlannerRoutine,
  createStudyTask,
  deleteStudyTask,
  describePlatformError,
  fetchPlannerRoutines,
  fetchStudyTasks,
  pausePlannerRoutine,
  rescheduleStudyTask,
  resumePlannerRoutine,
  updatePlannerRoutine,
  updateRoutineOccurrence,
  updateStudyTask,
} from '../features/platform/platformApi.js';
import { AllTasksView } from '../features/planner/AllTasksView.js';
import { ApplyRoutineModal } from '../features/planner/ApplyRoutineModal.js';
import { CalendarView } from '../features/planner/CalendarView.js';
import { MyDayView } from '../features/planner/MyDayView.js';
import { MyRoutinesView } from '../features/planner/MyRoutinesView.js';
import { MyWeekView } from '../features/planner/MyWeekView.js';
import { ProgressView } from '../features/planner/ProgressView.js';
import { RescheduleModal } from '../features/planner/RescheduleModal.js';
import { RoutineEditorModal } from '../features/planner/RoutineEditorModal.js';
import { TaskEditorModal } from '../features/planner/TaskEditorModal.js';
import { formatReadableDate, getSelectableTimezones } from '../features/planner/plannerHelpers.js';

type PlannerTab = 'day' | 'week' | 'tasks' | 'routines' | 'calendar' | 'progress';

const PLANNER_TABS: Array<{ id: PlannerTab; label: string; icon: typeof Sun }> = [
  { id: 'day', label: 'My Day', icon: Sun },
  { id: 'week', label: 'My Week', icon: CalendarRange },
  { id: 'tasks', label: 'All Tasks', icon: ListTodo },
  { id: 'routines', label: 'My Routines', icon: Repeat },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays },
  { id: 'progress', label: 'Progress', icon: BarChart3 },
];

export function PlannerPage() {
  const { user, loading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState<PlannerTab>('day');
  const [timezone, setTimezone] = useState<string>(() => getDefaultTimezone());
  const today = useMemo(() => getTodayInTimezone(timezone), [timezone]);

  const [tasks, setTasks] = useState<StudyTaskDTO[]>([]);
  const [routines, setRoutines] = useState<PlannerRoutineDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Modal state
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<StudyTaskDTO | null>(null);
  const [taskDefaultDate, setTaskDefaultDate] = useState(today);
  const [rescheduleTarget, setRescheduleTarget] = useState<StudyTaskDTO | null>(null);

  const [routineModalOpen, setRoutineModalOpen] = useState(false);
  const [editingRoutine, setEditingRoutine] = useState<PlannerRoutineDTO | null>(null);
  const [applyTarget, setApplyTarget] = useState<PlannerRoutineDTO | null>(null);

  const loadAll = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const [taskItems, routineItems] = await Promise.all([
        fetchStudyTasks(),
        fetchPlannerRoutines(),
      ]);
      setTasks(taskItems);
      setRoutines(routineItems);
    } catch (err) {
      setErrorMsg(describePlatformError(err));
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const summaryCounts = useMemo(() => {
    const todayTasks = tasks.filter((t) => t.scheduledDate === today);
    const todayPending = todayTasks.filter((t) => t.status !== 'completed').length;
    const activeRoutines = routines.filter(
      (r) => (r.status ?? (r.isActive ? 'active' : 'paused')) === 'active',
    ).length;
    const overdue = tasks.filter((t) => t.status !== 'completed' && t.scheduledDate < today).length;
    return {
      todayPending,
      totalTasks: tasks.length,
      activeRoutines,
      overdue,
    };
  }, [tasks, routines, today]);

  function openNewTask(date: string) {
    setEditingTask(null);
    setTaskDefaultDate(date);
    setTaskModalOpen(true);
  }

  function openEditTask(task: StudyTaskDTO) {
    setEditingTask(task);
    setTaskDefaultDate(task.scheduledDate);
    setTaskModalOpen(true);
  }

  async function handleCreateTask(input: CreateStudyTaskInput) {
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const created = await createStudyTask(input);
      setTasks((prev) => [created, ...prev]);
      setStatusMsg('Study task created.');
    } catch (err) {
      const msg = describePlatformError(err);
      setErrorMsg(msg);
      throw new Error(msg);
    } finally {
      setBusy(false);
    }
  }

  async function handleUpdateTask(id: string, input: UpdateStudyTaskInput) {
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const updated = await updateStudyTask(id, input);
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
      setStatusMsg('Study task updated.');
    } catch (err) {
      const msg = describePlatformError(err);
      setErrorMsg(msg);
      throw new Error(msg);
    } finally {
      setBusy(false);
    }
  }

  async function handleUpdateOccurrence(taskId: string, input: UpdateRoutineOccurrenceInput) {
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      await updateRoutineOccurrence(taskId, input);
      await loadAll();
      setStatusMsg(
        input.scope === 'this_occurrence'
          ? 'Updated this occurrence only (saved as exception).'
          : input.scope === 'this_and_future'
            ? 'Updated this and future occurrences while preserving history.'
            : 'Updated saved routine template.',
      );
    } catch (err) {
      const msg = describePlatformError(err);
      setErrorMsg(msg);
      throw new Error(msg);
    } finally {
      setBusy(false);
    }
  }

  async function handleToggleComplete(task: StudyTaskDTO) {
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const nextStatus = task.status === 'completed' ? 'pending' : 'completed';
      const updated = await updateStudyTask(task.id, { status: nextStatus });
      setTasks((prev) => prev.map((t) => (t.id === task.id ? updated : t)));
      setStatusMsg(nextStatus === 'completed' ? 'Task marked completed.' : 'Task reopened.');
    } catch (err) {
      setErrorMsg(describePlatformError(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteTask(task: StudyTaskDTO) {
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      await deleteStudyTask(task.id);
      setTasks((prev) => prev.filter((t) => t.id !== task.id));
      setStatusMsg(
        task.routineId
          ? 'Routine occurrence deleted and marked cancelled so it will not regenerate.'
          : 'Study task deleted.',
      );
    } catch (err) {
      setErrorMsg(describePlatformError(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleConfirmReschedule(taskId: string, newDate: string) {
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const updated = await rescheduleStudyTask(taskId, {
        scheduledDate: newDate,
        confirmed: true,
      });
      setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
      setStatusMsg(`Task rescheduled to ${newDate}.`);
    } catch (err) {
      const msg = describePlatformError(err);
      setErrorMsg(msg);
      throw new Error(msg);
    } finally {
      setBusy(false);
    }
  }

  async function handleCreateRoutine(input: CreatePlannerRoutineInput) {
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const created = await createPlannerRoutine(input);
      setRoutines((prev) => [created, ...prev]);
      setStatusMsg('Routine template created.');
    } catch (err) {
      const msg = describePlatformError(err);
      setErrorMsg(msg);
      throw new Error(msg);
    } finally {
      setBusy(false);
    }
  }

  async function handleUpdateRoutine(id: string, input: UpdatePlannerRoutineInput) {
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const updated = await updatePlannerRoutine(id, input);
      setRoutines((prev) => prev.map((r) => (r.id === id ? updated : r)));
      setStatusMsg('Routine template updated.');
    } catch (err) {
      const msg = describePlatformError(err);
      setErrorMsg(msg);
      throw new Error(msg);
    } finally {
      setBusy(false);
    }
  }

  async function handlePauseRoutine(routine: PlannerRoutineDTO) {
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const updated = await pausePlannerRoutine(routine.id);
      setRoutines((prev) => prev.map((r) => (r.id === routine.id ? updated : r)));
      setStatusMsg(`Paused routine "${routine.title}".`);
    } catch (err) {
      setErrorMsg(describePlatformError(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleResumeRoutine(routine: PlannerRoutineDTO) {
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const updated = await resumePlannerRoutine(routine.id);
      setRoutines((prev) => prev.map((r) => (r.id === routine.id ? updated : r)));
      setStatusMsg(`Resumed routine "${routine.title}".`);
    } catch (err) {
      setErrorMsg(describePlatformError(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleArchiveRoutine(routine: PlannerRoutineDTO) {
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      await archivePlannerRoutine(routine.id);
      setRoutines((prev) =>
        prev.map((r) =>
          r.id === routine.id ? { ...r, isActive: false, status: 'archived' as const } : r,
        ),
      );
      setStatusMsg(`Archived routine "${routine.title}". Existing task history is preserved.`);
    } catch (err) {
      setErrorMsg(describePlatformError(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleApplyRoutine(routineId: string, fromDate: string, toDate: string) {
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const result = await applyPlannerRoutine(routineId, { fromDate, toDate });
      await loadAll();
      setStatusMsg(
        `Applied routine: ${result.created} task${result.created === 1 ? '' : 's'} created, ${result.skipped} skipped (existing/cancelled).`,
      );
      return result;
    } catch (err) {
      const msg = describePlatformError(err);
      setErrorMsg(msg);
      throw new Error(msg);
    } finally {
      setBusy(false);
    }
  }

  function getTabCount(tabId: PlannerTab): number | null {
    if (tabId === 'day' && summaryCounts.todayPending > 0) return summaryCounts.todayPending;
    if (tabId === 'tasks' && summaryCounts.totalTasks > 0) return summaryCounts.totalTasks;
    if (tabId === 'routines' && summaryCounts.activeRoutines > 0) return summaryCounts.activeRoutines;
    return null;
  }

  return (
    <div className="space-y-5">
      {/* Command Header */}
      <section className="planner-hero-surface relative overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)] sm:p-6">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[3px]"
          style={{
            background:
              'linear-gradient(90deg, var(--accent-primary-bg) 0%, var(--accent-primary) 42%, var(--accent-secondary) 75%, transparent 100%)',
          }}
          aria-hidden="true"
        />

        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="olive">
                <Compass className="h-3 w-3" aria-hidden="true" />
                Study Planner
              </Badge>
              <Badge tone="navy">Routines &amp; Recurrence</Badge>
              {user && summaryCounts.overdue > 0 ? (
                <Badge tone="danger">{summaryCounts.overdue} overdue</Badge>
              ) : null}
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[var(--text-heading)] sm:text-[26px]">
                CDS &amp; SSB Study Planner
              </h1>
              <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
                Daily planning, weekly Mon–Sun schedules, reusable timezone-aware routines,
                calendar, and real progress tracking.
              </p>
            </div>
          </div>

          {user ? (
            <div className="flex flex-col items-start gap-2.5 sm:flex-row sm:items-center lg:flex-col lg:items-end">
              <div className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-2.5 py-1.5 text-xs text-[var(--text-secondary)]">
                <Globe className="h-3.5 w-3.5 shrink-0 text-[var(--accent-secondary)]" aria-hidden="true" />
                <label htmlFor="planner-timezone-select" className="sr-only">
                  Planner timezone
                </label>
                <select
                  id="planner-timezone-select"
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="bg-transparent text-xs font-medium text-[var(--text-primary)] focus:outline-none"
                >
                  {getSelectableTimezones(timezone).map((tz) => (
                    <option key={tz} value={tz}>
                      {tz}
                    </option>
                  ))}
                </select>
                <span className="hidden h-3 w-px bg-[var(--border-strong)] sm:inline-block" aria-hidden="true" />
                <span className="hidden text-[11px] text-[var(--text-muted)] tabular-nums sm:inline">
                  {formatReadableDate(today)}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setEditingRoutine(null);
                    setRoutineModalOpen(true);
                  }}
                >
                  <Repeat className="h-3.5 w-3.5" aria-hidden="true" /> New Routine
                </Button>
                <Button variant="primary" size="sm" onClick={() => openNewTask(today)}>
                  <Plus className="h-4 w-4" aria-hidden="true" /> Add Task
                </Button>
              </div>
            </div>
          ) : null}
        </div>

        {!authLoading && !user ? (
          <div className="mt-4">
            <Alert tone="warning" title="Sign in required">
              Please{' '}
              <Link to="/auth/login" className="font-semibold underline">
                sign in
              </Link>{' '}
              to save personal study tasks and routines.
            </Alert>
          </div>
        ) : null}
        {errorMsg ? (
          <Alert tone="error" className="mt-4 animate-fade-up">
            {errorMsg}
          </Alert>
        ) : null}
        {statusMsg ? (
          <Alert tone="success" className="mt-4 animate-fade-up">
            {statusMsg}
          </Alert>
        ) : null}

        {user ? (
          <div className="mt-5 border-t border-[var(--border-subtle)] pt-4">
            <nav
              aria-label="Study planner sections"
              role="tablist"
              className="flex gap-1.5 overflow-x-auto pb-0.5"
            >
              {PLANNER_TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                const count = getTabCount(tab.id);
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.id)}
                    className={[
                      'inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all duration-150',
                      isActive
                        ? 'border-[var(--accent-primary)]/60 bg-[var(--accent-primary-bg)] text-[var(--accent-primary-fg)] shadow-sm'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--text-heading)]',
                    ].join(' ')}
                  >
                    <Icon
                      className={[
                        'h-3.5 w-3.5 shrink-0',
                        isActive ? 'text-[var(--accent-secondary)]' : '',
                      ].join(' ')}
                      aria-hidden="true"
                    />
                    <span>{tab.label}</span>
                    {count !== null ? (
                      <span
                        className={[
                          'ml-0.5 inline-flex min-w-[18px] items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums',
                          isActive
                            ? 'bg-white/15 text-[var(--accent-primary-fg)]'
                            : 'bg-[var(--bg-surface-elevated)] text-[var(--text-muted)]',
                        ].join(' ')}
                      >
                        {count}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </nav>
          </div>
        ) : null}
      </section>

      {user ? (
        loading && tasks.length === 0 && routines.length === 0 ? (
          <div className="space-y-4 animate-fade-up" aria-busy="true" aria-label="Loading your study planner">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[0, 1, 2, 3].map((i) => (
                <Card key={i} padding="sm">
                  <div className="skeleton-shimmer h-3 w-24 rounded" />
                  <div className="skeleton-shimmer mt-3 h-7 w-14 rounded" />
                  <div className="skeleton-shimmer mt-3 h-1.5 w-full rounded-full" />
                </Card>
              ))}
            </div>
            <Card>
              <div className="skeleton-shimmer h-5 w-48 rounded" />
              <div className="mt-4 space-y-2.5">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="skeleton-shimmer h-16 w-full rounded-xl" />
                ))}
              </div>
            </Card>
          </div>
        ) : (
          <div key={activeTab} className="animate-fade-up">
            {activeTab === 'day' ? (
              <MyDayView
                tasks={tasks}
                today={today}
                busy={busy}
                onAddTask={openNewTask}
                onToggleComplete={(t) => void handleToggleComplete(t)}
                onEdit={openEditTask}
                onReschedule={setRescheduleTarget}
                onDelete={(t) => void handleDeleteTask(t)}
              />
            ) : null}

            {activeTab === 'week' ? (
              <MyWeekView
                tasks={tasks}
                today={today}
                onAddTask={openNewTask}
                onEditTask={openEditTask}
                onToggleComplete={(t) => void handleToggleComplete(t)}
              />
            ) : null}

            {activeTab === 'tasks' ? (
              <AllTasksView
                tasks={tasks}
                today={today}
                busy={busy}
                onAddTask={openNewTask}
                onToggleComplete={(t) => void handleToggleComplete(t)}
                onEdit={openEditTask}
                onReschedule={setRescheduleTarget}
                onDelete={(t) => void handleDeleteTask(t)}
              />
            ) : null}

            {activeTab === 'routines' ? (
              <MyRoutinesView
                routines={routines}
                busy={busy}
                onCreate={() => {
                  setEditingRoutine(null);
                  setRoutineModalOpen(true);
                }}
                onEdit={(r) => {
                  setEditingRoutine(r);
                  setRoutineModalOpen(true);
                }}
                onPause={(r) => void handlePauseRoutine(r)}
                onResume={(r) => void handleResumeRoutine(r)}
                onArchive={(r) => void handleArchiveRoutine(r)}
                onApply={setApplyTarget}
              />
            ) : null}

            {activeTab === 'calendar' ? (
              <CalendarView
                tasks={tasks}
                today={today}
                busy={busy}
                onAddTask={openNewTask}
                onToggleComplete={(t) => void handleToggleComplete(t)}
                onEdit={openEditTask}
                onReschedule={setRescheduleTarget}
                onDelete={(t) => void handleDeleteTask(t)}
              />
            ) : null}

            {activeTab === 'progress' ? (
              <ProgressView tasks={tasks} routines={routines} today={today} />
            ) : null}
          </div>
        )
      ) : null}

      <TaskEditorModal
        open={taskModalOpen}
        initialTask={editingTask}
        defaultDate={taskDefaultDate}
        timezone={timezone}
        busy={busy}
        onClose={() => setTaskModalOpen(false)}
        onCreate={handleCreateTask}
        onUpdate={handleUpdateTask}
        onUpdateOccurrence={handleUpdateOccurrence}
      />

      <RescheduleModal
        task={rescheduleTarget}
        today={today}
        busy={busy}
        onClose={() => setRescheduleTarget(null)}
        onConfirm={handleConfirmReschedule}
      />

      <RoutineEditorModal
        open={routineModalOpen}
        initialRoutine={editingRoutine}
        defaultDate={today}
        timezone={timezone}
        busy={busy}
        onClose={() => setRoutineModalOpen(false)}
        onCreate={handleCreateRoutine}
        onUpdate={handleUpdateRoutine}
      />

      <ApplyRoutineModal
        routine={applyTarget}
        today={today}
        busy={busy}
        onClose={() => setApplyTarget(null)}
        onApply={handleApplyRoutine}
      />
    </div>
  );
}
