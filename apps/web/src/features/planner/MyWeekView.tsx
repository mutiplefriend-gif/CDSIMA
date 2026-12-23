import { useState } from 'react';
import {
  addDaysIso,
  getMondayOfWeek,
  getWeekDates,
  getWeekdayIso,
  type StudyTaskDTO,
} from '@cdsima/shared';
import { CheckCircle2, ChevronLeft, ChevronRight, Clock, Plus } from 'lucide-react';
import { Badge, Button, Card, CardHeader } from '../../components/ui/index.js';
import { WEEKDAY_SHORT, formatReadableDate, formatTaskTimeRange } from './plannerHelpers.js';

export interface MyWeekViewProps {
  tasks: StudyTaskDTO[];
  today: string;
  onAddTask: (date: string) => void;
  onEditTask: (task: StudyTaskDTO) => void;
  onToggleComplete: (task: StudyTaskDTO) => void;
}

export function MyWeekView({
  tasks,
  today,
  onAddTask,
  onEditTask,
  onToggleComplete,
}: MyWeekViewProps) {
  const [anchorMonday, setAnchorMonday] = useState(() => getMondayOfWeek(today));
  const weekDates = getWeekDates(anchorMonday);
  const weekStart = weekDates[0]!;
  const weekEnd = weekDates[6]!;

  const weekTasks = tasks.filter((t) => t.scheduledDate >= weekStart && t.scheduledDate <= weekEnd);
  const completedCount = weekTasks.filter((t) => t.status === 'completed').length;
  const pct = weekTasks.length > 0 ? Math.round((completedCount / weekTasks.length) * 100) : 0;

  return (
    <Card>
      <CardHeader
        title="My Week (Mon – Sun)"
        subtitle={`${formatReadableDate(weekStart)} — ${formatReadableDate(weekEnd)} · ${completedCount}/${weekTasks.length} completed (${pct}%)`}
        action={
          <div className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-1">
            <Button
              variant="ghost"
              size="sm"
              aria-label="Previous week"
              onClick={() => setAnchorMonday((m) => addDaysIso(m, -7))}
              className="px-2"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setAnchorMonday(getMondayOfWeek(today))}
            >
              This Week
            </Button>
            <Button
              variant="ghost"
              size="sm"
              aria-label="Next week"
              onClick={() => setAnchorMonday((m) => addDaysIso(m, 7))}
              className="px-2"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        }
      />

      <div className="mb-4 flex items-center gap-3">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--chart-track)]">
          <div
            className="h-full rounded-full bg-[var(--accent-primary)] transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
        <span className="shrink-0 text-xs font-semibold tabular-nums text-[var(--text-secondary)]">
          {pct}%
        </span>
      </div>

      <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:grid-cols-7">
        {weekDates.map((date) => {
          const dayTasks = tasks
            .filter((t) => t.scheduledDate === date)
            .sort((a, b) => (a.startTime ?? '99:99').localeCompare(b.startTime ?? '99:99'));
          const done = dayTasks.filter((t) => t.status === 'completed').length;
          const isToday = date === today;
          const weekdayLabel = WEEKDAY_SHORT[getWeekdayIso(date)] ?? '';
          const dayNumber = date.slice(8, 10);

          return (
            <div
              key={date}
              className={[
                'flex min-h-[190px] flex-col rounded-xl border p-2.5 transition-all duration-150',
                isToday
                  ? 'border-[var(--accent-secondary)] bg-[var(--accent-primary-soft)] shadow-sm ring-1 ring-[var(--accent-secondary)]/25'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] hover:border-[var(--border-strong)]',
              ].join(' ')}
            >
              <div className="mb-2.5 flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
                <div className="flex items-baseline gap-1.5">
                  <span
                    className={[
                      'text-[10px] font-bold uppercase tracking-[0.12em]',
                      isToday ? 'text-[var(--accent-secondary)]' : 'text-[var(--text-muted)]',
                    ].join(' ')}
                  >
                    {weekdayLabel}
                  </span>
                  <span
                    className={[
                      'text-sm font-bold tabular-nums',
                      isToday ? 'text-[var(--text-heading)]' : 'text-[var(--text-heading)]',
                    ].join(' ')}
                  >
                    {dayNumber}
                  </span>
                </div>
                <Badge tone={done === dayTasks.length && dayTasks.length > 0 ? 'olive' : 'neutral'}>
                  {done}/{dayTasks.length}
                </Badge>
              </div>

              <div className="flex-1 space-y-1.5">
                {dayTasks.length === 0 ? (
                  <p className="py-5 text-center text-[11px] font-medium text-[var(--text-muted)]">
                    Open day
                  </p>
                ) : (
                  dayTasks.map((t) => {
                    const isDone = t.status === 'completed';
                    const isOverdue = !isDone && t.scheduledDate < today;
                    return (
                      <div
                        key={t.id}
                        className={[
                          'rounded-lg border px-2 py-1.5 text-xs transition-all duration-150',
                          isOverdue
                            ? 'border-[var(--status-danger-border)] bg-[var(--status-danger-bg)]/55'
                            : isDone
                              ? 'border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]/70 opacity-80'
                              : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent-primary)]/50 hover:shadow-sm',
                        ].join(' ')}
                      >
                        <div className="flex items-start justify-between gap-1.5">
                          <button
                            type="button"
                            onClick={() => onEditTask(t)}
                            className={[
                              'min-w-0 text-left font-medium leading-snug hover:underline',
                              isDone
                                ? 'line-through text-[var(--text-muted)]'
                                : 'text-[var(--text-heading)]',
                            ].join(' ')}
                          >
                            {t.title}
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleComplete(t)}
                            aria-label={isDone ? `Reopen ${t.title}` : `Complete ${t.title}`}
                            className="mt-0.5 shrink-0 transition-transform hover:scale-110"
                          >
                            <CheckCircle2
                              className={[
                                'h-3.5 w-3.5',
                                isDone
                                  ? 'text-[var(--status-success-icon)] opacity-100'
                                  : 'text-[var(--text-muted)] opacity-50 hover:text-[var(--accent-primary)] hover:opacity-100',
                              ].join(' ')}
                              aria-hidden="true"
                            />
                          </button>
                        </div>
                        <p className="mt-1 inline-flex items-center gap-1 text-[10px] tabular-nums text-[var(--text-muted)]">
                          <Clock className="h-2.5 w-2.5" aria-hidden="true" />
                          {formatTaskTimeRange(t)}
                        </p>
                      </div>
                    );
                  })
                )}
              </div>

              <button
                type="button"
                onClick={() => onAddTask(date)}
                aria-label={`Add task for ${date}`}
                className="mt-2.5 inline-flex w-full items-center justify-center gap-1 rounded-lg border border-dashed border-[var(--border-strong)] py-1.5 text-[11px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-primary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-heading)]"
              >
                <Plus className="h-3 w-3" aria-hidden="true" /> Add
              </button>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
