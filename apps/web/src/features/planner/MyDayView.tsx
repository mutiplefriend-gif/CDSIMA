import type { StudyTaskDTO } from '@cdsima/shared';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Clock,
  Plus,
  Sparkles,
  Target,
} from 'lucide-react';
import { Alert, Button, Card, CardHeader, EmptyState } from '../../components/ui/index.js';
import { TaskRow } from './TaskRow.js';
import { formatDurationMinutes, formatReadableDate } from './plannerHelpers.js';

export interface MyDayViewProps {
  tasks: StudyTaskDTO[];
  today: string;
  busy?: boolean;
  onAddTask: (date: string) => void;
  onToggleComplete: (task: StudyTaskDTO) => void;
  onEdit: (task: StudyTaskDTO) => void;
  onReschedule: (task: StudyTaskDTO) => void;
  onDelete: (task: StudyTaskDTO) => void;
}

export function MyDayView({
  tasks,
  today,
  busy = false,
  onAddTask,
  onToggleComplete,
  onEdit,
  onReschedule,
  onDelete,
}: MyDayViewProps) {
  const todayTasks = tasks
    .filter((t) => t.scheduledDate === today)
    .sort((a, b) => (a.startTime ?? '99:99').localeCompare(b.startTime ?? '99:99'));
  const pendingToday = todayTasks.filter((t) => t.status !== 'completed');
  const completedToday = todayTasks.filter((t) => t.status === 'completed');
  const overdueTasks = tasks
    .filter((t) => t.status !== 'completed' && t.scheduledDate < today)
    .sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate));

  const pct =
    todayTasks.length > 0 ? Math.round((completedToday.length / todayTasks.length) * 100) : 0;
  const totalMinutesToday = todayTasks.reduce(
    (sum, t) => sum + (t.estimatedDurationMinutes ?? 0),
    0,
  );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card padding="sm" className="hover:shadow-[var(--shadow-card-hover)]">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
              Completion
            </p>
            <Target className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold tracking-tight text-[var(--text-heading)] tabular-nums">
            {pct}%
          </p>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--chart-track)]">
            <div
              className="h-full rounded-full bg-[var(--accent-primary)] transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </Card>

        <Card padding="sm" className="hover:shadow-[var(--shadow-card-hover)]">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
              Pending Today
            </p>
            <Clock className="h-4 w-4 text-[var(--accent-secondary)]" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold tracking-tight text-[var(--text-heading)] tabular-nums">
            {pendingToday.length}
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)] tabular-nums">
            {totalMinutesToday > 0 ? `${formatDurationMinutes(totalMinutesToday)} planned` : 'Flexible schedule'}
          </p>
        </Card>

        <Card padding="sm" className="hover:shadow-[var(--shadow-card-hover)]">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
              Completed
            </p>
            <CheckCircle2 className="h-4 w-4 text-[var(--status-success-icon)]" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold tracking-tight text-[var(--status-success-text)] tabular-nums">
            {completedToday.length}
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)] tabular-nums">
            of {todayTasks.length} scheduled
          </p>
        </Card>

        <Card
          padding="sm"
          className={[
            'hover:shadow-[var(--shadow-card-hover)]',
            overdueTasks.length > 0 ? 'border-[var(--status-danger-border)]' : '',
          ].join(' ')}
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
              Overdue
            </p>
            <AlertTriangle
              className={[
                'h-4 w-4',
                overdueTasks.length > 0
                  ? 'text-[var(--status-danger-icon)]'
                  : 'text-[var(--text-muted)]',
              ].join(' ')}
              aria-hidden="true"
            />
          </div>
          <p
            className={[
              'mt-2 text-2xl font-bold tracking-tight tabular-nums',
              overdueTasks.length > 0
                ? 'text-[var(--status-danger-text)]'
                : 'text-[var(--text-heading)]',
            ].join(' ')}
          >
            {overdueTasks.length}
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            {overdueTasks.length > 0 ? 'Action needed' : 'All caught up'}
          </p>
        </Card>
      </div>

      {overdueTasks.length > 0 ? (
        <Alert
          tone="warning"
          title={`Unfinished tasks from previous days (${overdueTasks.length})`}
        >
          <p className="mb-2.5 text-xs">
            These tasks remain on their original dates until you explicitly choose to reschedule
            them.
          </p>
          <div className="space-y-2">
            {overdueTasks.map((t) => (
              <div
                key={t.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs shadow-sm"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <AlertTriangle
                    className="h-3.5 w-3.5 shrink-0 text-[var(--status-warning-icon)]"
                    aria-hidden="true"
                  />
                  <span className="truncate font-semibold text-[var(--text-heading)]">
                    {t.title}
                  </span>
                  <span className="tabular-nums text-[var(--text-muted)]">
                    ({t.scheduledDate})
                  </span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={busy}
                  onClick={() => onReschedule(t)}
                >
                  <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" /> Reschedule
                </Button>
              </div>
            ))}
          </div>
        </Alert>
      ) : null}

      <Card>
        <CardHeader
          title={`My Day — ${formatReadableDate(today)}`}
          subtitle={`${todayTasks.length} scheduled task${todayTasks.length === 1 ? '' : 's'}${totalMinutesToday > 0 ? ` · ${formatDurationMinutes(totalMinutesToday)} planned` : ''}`}
          action={
            <Button variant="primary" size="sm" onClick={() => onAddTask(today)}>
              <Plus className="h-4 w-4" aria-hidden="true" /> Add Task
            </Button>
          }
        />

        {todayTasks.length === 0 ? (
          <EmptyState
            icon={<Sparkles className="h-5 w-5" aria-hidden="true" />}
            title="No tasks scheduled for today"
            description="Plan your study blocks for today or apply one of your saved routines to build momentum."
            action={
              <Button variant="primary" size="sm" onClick={() => onAddTask(today)}>
                <Plus className="h-4 w-4" aria-hidden="true" /> Add Today&apos;s First Task
              </Button>
            }
          />
        ) : (
          <div className="space-y-5">
            {pendingToday.length > 0 ? (
              <div className="space-y-2.5">
                <div className="flex items-center gap-2">
                  <h4 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)]">
                    Scheduled / Pending
                  </h4>
                  <span className="rounded-full bg-[var(--bg-surface-elevated)] px-2 py-0.5 text-[10px] font-bold text-[var(--text-secondary)] tabular-nums">
                    {pendingToday.length}
                  </span>
                </div>
                {pendingToday.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    today={today}
                    busy={busy}
                    onToggleComplete={onToggleComplete}
                    onEdit={onEdit}
                    onReschedule={onReschedule}
                    onDelete={onDelete}
                  />
                ))}
              </div>
            ) : null}

            {completedToday.length > 0 ? (
              <div className="space-y-2.5">
                <div className="flex items-center gap-2">
                  <h4 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)]">
                    Completed
                  </h4>
                  <span className="rounded-full bg-[var(--status-success-bg)] px-2 py-0.5 text-[10px] font-bold text-[var(--status-success-text)] tabular-nums">
                    {completedToday.length}
                  </span>
                </div>
                {completedToday.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    today={today}
                    busy={busy}
                    onToggleComplete={onToggleComplete}
                    onEdit={onEdit}
                    onReschedule={onReschedule}
                    onDelete={onDelete}
                  />
                ))}
              </div>
            ) : null}
          </div>
        )}
      </Card>
    </div>
  );
}
