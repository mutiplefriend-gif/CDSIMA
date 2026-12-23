import { useMemo, useState } from 'react';
import {
  PLANNER_SUBJECTS,
  TASK_PRIORITIES,
  TASK_STATUSES,
  type PlannerSubject,
  type StudyTaskDTO,
  type TaskPriority,
  type TaskStatus,
} from '@cdsima/shared';
import { Plus, Search, SlidersHorizontal, X } from 'lucide-react';
import { Badge, Button, Card, CardHeader, EmptyState } from '../../components/ui/index.js';
import { TaskRow } from './TaskRow.js';
import {
  INPUT_CLASS,
  PRIORITY_LABELS,
  STATUS_LABELS,
  SUBJECT_LABELS,
} from './plannerHelpers.js';

export interface AllTasksViewProps {
  tasks: StudyTaskDTO[];
  today: string;
  busy?: boolean;
  onAddTask: (date: string) => void;
  onToggleComplete: (task: StudyTaskDTO) => void;
  onEdit: (task: StudyTaskDTO) => void;
  onReschedule: (task: StudyTaskDTO) => void;
  onDelete: (task: StudyTaskDTO) => void;
}

const PRIORITY_RANK: Record<TaskPriority, number> = { high: 3, medium: 2, low: 1 };
const STATUS_RANK: Record<TaskStatus, number> = { pending: 1, in_progress: 2, completed: 3 };

export function AllTasksView({
  tasks,
  today,
  busy = false,
  onAddTask,
  onToggleComplete,
  onEdit,
  onReschedule,
  onDelete,
}: AllTasksViewProps) {
  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState<PlannerSubject | 'all'>('all');
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<TaskStatus | 'all'>('all');
  const [dateFilter, setDateFilter] = useState('');
  const [sortBy, setSortBy] = useState<'scheduledDate' | 'priority' | 'title' | 'status'>(
    'scheduledDate',
  );
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = tasks.filter((t) => {
      if (subjectFilter !== 'all' && t.subject !== subjectFilter) return false;
      if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;
      if (dateFilter && t.scheduledDate !== dateFilter) return false;
      if (
        q &&
        !t.title.toLowerCase().includes(q) &&
        !t.topic.toLowerCase().includes(q) &&
        !t.notes.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    const dir = sortOrder === 'desc' ? -1 : 1;
    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'priority':
          return (PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]) * dir;
        case 'status':
          return (STATUS_RANK[a.status] - STATUS_RANK[b.status]) * dir;
        case 'title':
          return a.title.localeCompare(b.title) * dir;
        case 'scheduledDate':
        default:
          return (
            (a.scheduledDate.localeCompare(b.scheduledDate) ||
              (a.startTime ?? '99:99').localeCompare(b.startTime ?? '99:99')) *
            dir
          );
      }
    });
  }, [tasks, search, subjectFilter, priorityFilter, statusFilter, dateFilter, sortBy, sortOrder]);

  const activeFilterCount =
    (search.trim() !== '' ? 1 : 0) +
    (subjectFilter !== 'all' ? 1 : 0) +
    (priorityFilter !== 'all' ? 1 : 0) +
    (statusFilter !== 'all' ? 1 : 0) +
    (dateFilter !== '' ? 1 : 0);

  function clearFilters() {
    setSearch('');
    setSubjectFilter('all');
    setPriorityFilter('all');
    setStatusFilter('all');
    setDateFilter('');
  }

  return (
    <Card>
      <CardHeader
        title={`All Tasks (${filtered.length})`}
        subtitle="Search, filter by subject/priority/status/date, and sort your complete task history."
        action={
          <Button variant="primary" size="sm" onClick={() => onAddTask(today)}>
            <Plus className="h-4 w-4" aria-hidden="true" /> Add Task
          </Button>
        }
      />

      <div className="mb-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]/70 p-3">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative lg:col-span-2">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Search tasks"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, topic, notes..."
              className={`${INPUT_CLASS} pl-9`}
            />
          </div>

          <select
            aria-label="Filter by subject"
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value as PlannerSubject | 'all')}
            className={INPUT_CLASS}
          >
            <option value="all">All Subjects</option>
            {PLANNER_SUBJECTS.map((s) => (
              <option key={s} value={s}>
                {SUBJECT_LABELS[s]}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by priority"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as TaskPriority | 'all')}
            className={INPUT_CLASS}
          >
            <option value="all">All Priorities</option>
            {TASK_PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {PRIORITY_LABELS[p]}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as TaskStatus | 'all')}
            className={INPUT_CLASS}
          >
            <option value="all">All Statuses</option>
            {TASK_STATUSES.map((st) => (
              <option key={st} value={st}>
                {STATUS_LABELS[st]}
              </option>
            ))}
          </select>

          <input
            type="date"
            aria-label="Filter by date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
            <label htmlFor="tasks-sort-by" className="text-[var(--text-muted)]">
              Sort by:
            </label>
            <select
              id="tasks-sort-by"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring)]/25"
            >
              <option value="scheduledDate">Scheduled Date</option>
              <option value="priority">Priority</option>
              <option value="status">Status</option>
              <option value="title">Title</option>
            </select>
            <select
              aria-label="Sort direction"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as 'asc' | 'desc')}
              className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring)]/25"
            >
              <option value="asc">Ascending</option>
              <option value="desc">Descending</option>
            </select>
            {activeFilterCount > 0 ? (
              <Badge tone="navy">{activeFilterCount} active</Badge>
            ) : null}
          </div>

          {activeFilterCount > 0 ? (
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              <X className="h-3.5 w-3.5" aria-hidden="true" /> Clear Filters
            </Button>
          ) : null}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title={tasks.length === 0 ? 'No study tasks yet' : 'No tasks match your filters'}
          description={
            tasks.length === 0
              ? 'Create your first task to start organizing your preparation.'
              : 'Try adjusting your search query or clearing one of the filters.'
          }
          action={
            activeFilterCount > 0 ? (
              <Button variant="outline" size="sm" onClick={clearFilters}>
                Clear Filters
              </Button>
            ) : (
              <Button variant="primary" size="sm" onClick={() => onAddTask(today)}>
                <Plus className="h-4 w-4" aria-hidden="true" /> Create First Task
              </Button>
            )
          }
        />
      ) : (
        <div className="space-y-2.5">
          {filtered.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              today={today}
              showDate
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
  );
}
