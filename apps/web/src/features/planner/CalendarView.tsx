import { useState } from 'react';
import { getMonthCalendarGrid, type StudyTaskDTO } from '@cdsima/shared';
import { CalendarDays, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { Button, Card, CardHeader, EmptyState } from '../../components/ui/index.js';
import { TaskRow } from './TaskRow.js';
import { formatMonthHeading, formatReadableDate } from './plannerHelpers.js';

export interface CalendarViewProps {
  tasks: StudyTaskDTO[];
  today: string;
  busy?: boolean;
  onAddTask: (date: string) => void;
  onToggleComplete: (task: StudyTaskDTO) => void;
  onEdit: (task: StudyTaskDTO) => void;
  onReschedule: (task: StudyTaskDTO) => void;
  onDelete: (task: StudyTaskDTO) => void;
}

const HEADERS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;

export function CalendarView({
  tasks,
  today,
  busy = false,
  onAddTask,
  onToggleComplete,
  onEdit,
  onReschedule,
  onDelete,
}: CalendarViewProps) {
  const [year, setYear] = useState(() => Number(today.slice(0, 4)));
  const [month, setMonth] = useState(() => Number(today.slice(5, 7)));
  const [selectedDate, setSelectedDate] = useState(today);

  const cells = getMonthCalendarGrid(year, month);
  const selectedTasks = tasks
    .filter((t) => t.scheduledDate === selectedDate)
    .sort((a, b) => (a.startTime ?? '99:99').localeCompare(b.startTime ?? '99:99'));

  function prevMonth() {
    if (month === 1) {
      setYear((y) => y - 1);
      setMonth(12);
    } else {
      setMonth((m) => m - 1);
    }
  }

  function nextMonth() {
    if (month === 12) {
      setYear((y) => y + 1);
      setMonth(1);
    } else {
      setMonth((m) => m + 1);
    }
  }

  function goToday() {
    setYear(Number(today.slice(0, 4)));
    setMonth(Number(today.slice(5, 7)));
    setSelectedDate(today);
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader
          title={formatMonthHeading(year, month)}
          subtitle="Select a date to view and manage its study tasks."
          action={
            <div className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-1">
              <Button
                variant="ghost"
                size="sm"
                aria-label="Previous month"
                onClick={prevMonth}
                className="px-2"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button variant="outline" size="sm" onClick={goToday}>
                Today
              </Button>
              <Button
                variant="ghost"
                size="sm"
                aria-label="Next month"
                onClick={nextMonth}
                className="px-2"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          }
        />

        <div className="mb-3.5 flex flex-wrap gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]/60 px-3.5 py-2 text-[11px] font-medium text-[var(--text-secondary)]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[var(--status-success-icon)]" /> Completed
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[var(--status-info-icon)]" /> Routine task
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[var(--status-danger-icon)]" /> Overdue
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[var(--accent-secondary)]" /> Pending
          </span>
        </div>

        <div className="mb-1 grid grid-cols-7 gap-1.5 text-center text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--text-muted)]">
          {HEADERS.map((h) => (
            <div key={h} className="py-1.5">
              {h}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {cells.map((cell) => {
            const dayTasks = tasks.filter((t) => t.scheduledDate === cell.date);
            const hasOverdue = dayTasks.some(
              (t) => t.status !== 'completed' && t.scheduledDate < today,
            );
            const hasRoutine = dayTasks.some((t) => Boolean(t.routineId));
            const allDone = dayTasks.length > 0 && dayTasks.every((t) => t.status === 'completed');
            const hasPending = dayTasks.some((t) => t.status !== 'completed' && !hasOverdue);
            const isSelected = cell.date === selectedDate;
            const isToday = cell.date === today;

            return (
              <button
                key={cell.date}
                type="button"
                onClick={() => setSelectedDate(cell.date)}
                aria-label={`${cell.date}, ${dayTasks.length} tasks`}
                aria-pressed={isSelected}
                className={[
                  'flex min-h-[58px] flex-col items-center justify-between rounded-xl border p-1.5 text-xs transition-all duration-150 sm:min-h-[72px] sm:p-2',
                  isSelected
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] font-semibold shadow-sm ring-1 ring-[var(--accent-primary)]/30'
                    : isToday
                      ? 'border-[var(--accent-secondary)] bg-[var(--bg-surface-elevated)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-elevated)]',
                  cell.inCurrentMonth
                    ? 'text-[var(--text-primary)]'
                    : 'opacity-40 text-[var(--text-muted)]',
                ].join(' ')}
              >
                <span
                  className={[
                    'inline-flex h-6 w-6 items-center justify-center rounded-full text-xs tabular-nums',
                    isToday
                      ? 'bg-[var(--accent-secondary-soft)] font-bold text-[var(--accent-secondary)] ring-1 ring-[var(--accent-secondary-border)]'
                      : isSelected
                        ? 'font-bold text-[var(--text-heading)]'
                        : '',
                  ].join(' ')}
                >
                  {cell.dayOfMonth}
                </span>

                {dayTasks.length > 0 ? (
                  <div className="flex flex-col items-center gap-0.5">
                    <div className="flex items-center gap-1">
                      {allDone ? (
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--status-success-icon)]" />
                      ) : null}
                      {hasOverdue ? (
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--status-danger-icon)]" />
                      ) : null}
                      {hasRoutine ? (
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--status-info-icon)]" />
                      ) : null}
                      {hasPending ? (
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-secondary)]" />
                      ) : null}
                    </div>
                    <span className="text-[10px] font-medium tabular-nums text-[var(--text-muted)]">
                      {dayTasks.length}
                    </span>
                  </div>
                ) : (
                  <span className="h-3" />
                )}
              </button>
            );
          })}
        </div>
      </Card>

      <Card>
        <CardHeader
          title={`Tasks on ${formatReadableDate(selectedDate)}`}
          subtitle={`${selectedTasks.length} task${selectedTasks.length === 1 ? '' : 's'}`}
          action={
            <Button variant="primary" size="sm" onClick={() => onAddTask(selectedDate)}>
              <Plus className="h-4 w-4" aria-hidden="true" /> Add Task
            </Button>
          }
        />

        {selectedTasks.length === 0 ? (
          <EmptyState
            icon={<CalendarDays className="h-5 w-5" aria-hidden="true" />}
            title="No tasks on this date"
            description="Select another highlighted date or add a study task for this day."
            action={
              <Button variant="outline" size="sm" onClick={() => onAddTask(selectedDate)}>
                <Plus className="h-4 w-4" aria-hidden="true" /> Schedule Task
              </Button>
            }
          />
        ) : (
          <div className="space-y-2.5">
            {selectedTasks.map((task) => (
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
        )}
      </Card>
    </div>
  );
}
