import type { StudyTaskDTO } from '@cdsima/shared';
import {
  CalendarClock,
  CheckCircle2,
  Circle,
  Clock,
  Pencil,
  Repeat,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { Badge, Button } from '../../components/ui/index.js';
import {
  PRIORITY_BADGE_TONE,
  PRIORITY_LABELS,
  PRIORITY_RAIL_COLOR,
  STATUS_BADGE_TONE,
  STATUS_LABELS,
  SUBJECT_LABELS,
  formatDurationMinutes,
  formatTaskTimeRange,
} from './plannerHelpers.js';

export interface TaskRowProps {
  task: StudyTaskDTO;
  today: string;
  busy?: boolean;
  showDate?: boolean;
  onToggleComplete: (task: StudyTaskDTO) => void;
  onEdit: (task: StudyTaskDTO) => void;
  onReschedule: (task: StudyTaskDTO) => void;
  onDelete: (task: StudyTaskDTO) => void;
}

export function TaskRow({
  task,
  today,
  busy = false,
  showDate = false,
  onToggleComplete,
  onEdit,
  onReschedule,
  onDelete,
}: TaskRowProps) {
  const isCompleted = task.status === 'completed';
  const isOverdue = !isCompleted && task.scheduledDate < today;

  const railColor = isCompleted
    ? 'var(--status-success-icon)'
    : isOverdue
      ? 'var(--status-danger-icon)'
      : PRIORITY_RAIL_COLOR[task.priority];

  return (
    <div
      className={[
        'group relative flex flex-col gap-3 overflow-hidden rounded-xl border p-3.5 pl-4 transition-all duration-150 sm:flex-row sm:items-center sm:justify-between',
        isOverdue
          ? 'border-[var(--status-danger-border)] bg-[var(--status-danger-bg)]/45 hover:border-[var(--status-danger-icon)]/60'
          : isCompleted
            ? 'border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]/60 opacity-85 hover:opacity-100'
            : 'border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-card)]',
      ].join(' ')}
    >
      <span
        className="pointer-events-none absolute inset-y-0 left-0 w-1 transition-colors"
        style={{ backgroundColor: railColor }}
        aria-hidden="true"
      />

      <div className="flex min-w-0 items-start gap-3">
        <button
          type="button"
          onClick={() => onToggleComplete(task)}
          disabled={busy}
          aria-label={isCompleted ? `Reopen ${task.title}` : `Complete ${task.title}`}
          className="mt-0.5 shrink-0 rounded-full transition-transform duration-150 hover:scale-110 active:scale-95 disabled:opacity-40"
        >
          {isCompleted ? (
            <CheckCircle2 className="h-5 w-5 text-[var(--status-success-icon)]" aria-hidden="true" />
          ) : (
            <Circle
              className="h-5 w-5 text-[var(--text-muted)] transition-colors group-hover:text-[var(--accent-primary)]"
              aria-hidden="true"
            />
          )}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <p
              className={[
                'text-sm font-semibold leading-snug break-words',
                isCompleted
                  ? 'line-through text-[var(--text-muted)]'
                  : 'text-[var(--text-heading)]',
              ].join(' ')}
            >
              {task.title}
            </p>
            {isOverdue ? <Badge tone="danger">Overdue</Badge> : null}
            {task.routineId ? (
              <Badge tone="info">
                <Repeat className="h-2.5 w-2.5" aria-hidden="true" /> Routine
              </Badge>
            ) : null}
            {task.isException ? <Badge tone="saffron">Exception</Badge> : null}
          </div>

          <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[var(--text-secondary)]">
            <span className="font-medium text-[var(--accent-secondary)]">
              {SUBJECT_LABELS[task.subject]}
            </span>
            {task.topic ? <span className="text-[var(--text-secondary)]">· {task.topic}</span> : null}
            {showDate ? <span className="tabular-nums">· {task.scheduledDate}</span> : null}
            <span className="inline-flex items-center gap-1 rounded-md bg-[var(--bg-surface)] px-1.5 py-0.5 text-[11px] tabular-nums border border-[var(--border-subtle)]">
              <Clock className="h-3 w-3 text-[var(--text-muted)]" aria-hidden="true" />
              {formatTaskTimeRange(task)}
            </span>
            {task.estimatedDurationMinutes ? (
              <span className="tabular-nums text-[var(--text-muted)]">
                {formatDurationMinutes(task.estimatedDurationMinutes)}
              </span>
            ) : null}
            {task.deadline ? (
              <span className="tabular-nums text-[var(--status-warning-text)]">
                Due {task.deadline}
              </span>
            ) : null}
          </div>

          {task.notes ? (
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)] line-clamp-2">
              {task.notes}
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-1.5 pl-8 sm:pl-0">
        <Badge tone={PRIORITY_BADGE_TONE[task.priority]}>{PRIORITY_LABELS[task.priority]}</Badge>
        <Badge tone={STATUS_BADGE_TONE[task.status]}>{STATUS_LABELS[task.status]}</Badge>

        <div className="ml-1 inline-flex items-center gap-0.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5">
          <Button
            variant="ghost"
            size="sm"
            disabled={busy}
            aria-label={isCompleted ? `Reopen ${task.title}` : `Mark ${task.title} complete`}
            onClick={() => onToggleComplete(task)}
            title={isCompleted ? 'Reopen task' : 'Complete task'}
            className="px-2 py-1"
          >
            {isCompleted ? (
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </Button>

          {!isCompleted ? (
            <Button
              variant="ghost"
              size="sm"
              disabled={busy}
              aria-label={`Reschedule ${task.title}`}
              onClick={() => onReschedule(task)}
              title="Reschedule"
              className="px-2 py-1"
            >
              <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          ) : null}

          <Button
            variant="ghost"
            size="sm"
            disabled={busy}
            aria-label={`Edit ${task.title}`}
            onClick={() => onEdit(task)}
            title="Edit task"
            className="px-2 py-1"
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>

          <Button
            variant="ghost"
            size="sm"
            disabled={busy}
            aria-label={`Delete ${task.title}`}
            onClick={() => onDelete(task)}
            title="Delete task"
            className="px-2 py-1 hover:text-[var(--status-danger-text)]"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>
  );
}
