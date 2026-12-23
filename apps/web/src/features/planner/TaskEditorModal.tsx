import { useEffect, useState, type FormEvent } from 'react';
import {
  PLANNER_SUBJECTS,
  TASK_PRIORITIES,
  TASK_STATUSES,
  isValidIsoDate,
  type CreateStudyTaskInput,
  type OccurrenceEditScope,
  type PlannerSubject,
  type StudyTaskDTO,
  type TaskPriority,
  type TaskStatus,
  type UpdateRoutineOccurrenceInput,
  type UpdateStudyTaskInput,
} from '@cdsima/shared';
import { ListTodo, X } from 'lucide-react';
import { Alert, Button } from '../../components/ui/index.js';
import {
  INPUT_CLASS,
  LABEL_CLASS,
  PRIORITY_LABELS,
  STATUS_LABELS,
  SUBJECT_LABELS,
  getSelectableTimezones,
} from './plannerHelpers.js';

export interface TaskEditorModalProps {
  open: boolean;
  initialTask?: StudyTaskDTO | null;
  defaultDate: string;
  timezone: string;
  busy?: boolean;
  onClose: () => void;
  onCreate: (input: CreateStudyTaskInput) => Promise<void>;
  onUpdate: (id: string, input: UpdateStudyTaskInput) => Promise<void>;
  onUpdateOccurrence: (taskId: string, input: UpdateRoutineOccurrenceInput) => Promise<void>;
}

const SCOPE_OPTIONS: Array<{ value: OccurrenceEditScope; label: string; description: string }> = [
  {
    value: 'this_occurrence',
    label: 'This occurrence only',
    description: 'Creates a one-day exception without modifying the saved routine or other dates.',
  },
  {
    value: 'this_and_future',
    label: 'This and future occurrences',
    description: 'Preserves past history and updates this occurrence and all future dates.',
  },
  {
    value: 'template',
    label: 'Saved routine template',
    description: 'Updates the reusable template; completed and historical occurrences remain untouched.',
  },
];

export function TaskEditorModal({
  open,
  initialTask,
  defaultDate,
  timezone,
  busy = false,
  onClose,
  onCreate,
  onUpdate,
  onUpdateOccurrence,
}: TaskEditorModalProps) {
  const isEditing = Boolean(initialTask);
  const isRoutineOccurrence = Boolean(initialTask?.routineId && initialTask?.occurrenceKey);

  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState<PlannerSubject>('mathematics');
  const [topic, setTopic] = useState('');
  const [scheduledDate, setScheduledDate] = useState(defaultDate);
  const [deadline, setDeadline] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [estimatedDurationMinutes, setEstimatedDurationMinutes] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [status, setStatus] = useState<TaskStatus>('pending');
  const [taskTimezone, setTaskTimezone] = useState(timezone);
  const [notes, setNotes] = useState('');
  const [scope, setScope] = useState<OccurrenceEditScope | ''>('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setScope('');
    if (initialTask) {
      setTitle(initialTask.title);
      setSubject(initialTask.subject);
      setTopic(initialTask.topic);
      setScheduledDate(initialTask.scheduledDate);
      setDeadline(initialTask.deadline ?? '');
      setStartTime(initialTask.startTime ?? '');
      setEndTime(initialTask.endTime ?? '');
      setEstimatedDurationMinutes(
        initialTask.estimatedDurationMinutes ? String(initialTask.estimatedDurationMinutes) : '',
      );
      setPriority(initialTask.priority);
      setStatus(initialTask.status);
      setTaskTimezone(initialTask.timezone ?? timezone);
      setNotes(initialTask.notes);
    } else {
      setTitle('');
      setSubject('mathematics');
      setTopic('');
      setScheduledDate(defaultDate);
      setDeadline('');
      setStartTime('');
      setEndTime('');
      setEstimatedDurationMinutes('');
      setPriority('medium');
      setStatus('pending');
      setTaskTimezone(timezone);
      setNotes('');
    }
  }, [open, initialTask, defaultDate, timezone]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && !busy) onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, busy, onClose]);

  if (!open) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const trimmedTitle = title.trim();
    if (trimmedTitle.length < 2) {
      setError('Task title must be at least 2 characters.');
      return;
    }
    if (!isValidIsoDate(scheduledDate)) {
      setError('Please enter a valid scheduled date (YYYY-MM-DD).');
      return;
    }
    if (deadline && !isValidIsoDate(deadline)) {
      setError('Please enter a valid deadline date (YYYY-MM-DD).');
      return;
    }
    if (startTime && endTime && endTime <= startTime) {
      setError('End time must be after start time.');
      return;
    }
    let durationVal: number | null = null;
    if (estimatedDurationMinutes.trim() !== '') {
      const parsed = Number(estimatedDurationMinutes);
      if (!Number.isInteger(parsed) || parsed < 5 || parsed > 1440) {
        setError('Estimated duration must be a whole number between 5 and 1440 minutes.');
        return;
      }
      durationVal = parsed;
    }

    if (isRoutineOccurrence && !scope) {
      setError('Please select an editing scope for this routine occurrence.');
      return;
    }

    try {
      if (!isEditing) {
        await onCreate({
          title: trimmedTitle,
          subject,
          topic: topic.trim(),
          scheduledDate,
          deadline: deadline || null,
          startTime: startTime || null,
          endTime: endTime || null,
          estimatedDurationMinutes: durationVal,
          timezone: taskTimezone || null,
          priority,
          notes: notes.trim(),
        });
      } else if (isRoutineOccurrence && initialTask) {
        await onUpdateOccurrence(initialTask.id, {
          scope: scope as OccurrenceEditScope,
          title: trimmedTitle,
          subject,
          topic: topic.trim(),
          scheduledDate,
          deadline: deadline || null,
          startTime: startTime || null,
          endTime: endTime || null,
          estimatedDurationMinutes: durationVal,
          timezone: taskTimezone || undefined,
          priority,
          status,
          notes: notes.trim(),
        });
      } else if (initialTask) {
        await onUpdate(initialTask.id, {
          title: trimmedTitle,
          subject,
          topic: topic.trim(),
          scheduledDate,
          deadline: deadline || null,
          startTime: startTime || null,
          endTime: endTime || null,
          estimatedDurationMinutes: durationVal,
          timezone: taskTimezone || null,
          priority,
          status,
          notes: notes.trim(),
        });
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save task.');
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-editor-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--bg-overlay)] p-4 backdrop-blur-sm animate-backdrop-in"
    >
      <div
        className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 sm:p-6 animate-modal-in"
        style={{ boxShadow: 'var(--shadow-modal)' }}
      >
        <div className="mb-4 flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[var(--accent-secondary-border)] bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary)]">
              <ListTodo className="h-4 w-4" aria-hidden="true" />
            </span>
            <h2
              id="task-editor-title"
              className="text-lg font-semibold tracking-tight text-[var(--text-heading)]"
            >
              {isEditing
                ? isRoutineOccurrence
                  ? 'Edit Routine Occurrence'
                  : 'Edit Study Task'
                : 'New Study Task'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close task editor"
            className="rounded-lg p-1.5 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {error ? (
          <Alert tone="error" className="mb-4">
            {error}
          </Alert>
        ) : null}

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          {isRoutineOccurrence ? (
            <fieldset className="rounded-xl border border-[var(--accent-secondary-border)] bg-[var(--accent-secondary-soft)] p-3.5">
              <legend className="px-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--accent-secondary)]">
                Editing Scope (Required)
              </legend>
              <p className="mb-2.5 text-xs text-[var(--text-secondary)]">
                This task was generated from a routine. Choose exactly how this edit should apply:
              </p>
              <div className="space-y-2">
                {SCOPE_OPTIONS.map((opt) => (
                  <label
                    key={opt.value}
                    className={[
                      'flex cursor-pointer items-start gap-2.5 rounded-xl border p-2.5 text-xs transition-all duration-150',
                      scope === opt.value
                        ? 'border-[var(--accent-primary)] bg-[var(--bg-surface)] shadow-sm'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] hover:border-[var(--border-strong)]',
                    ].join(' ')}
                  >
                    <input
                      type="radio"
                      name="editing-scope"
                      value={opt.value}
                      checked={scope === opt.value}
                      onChange={() => setScope(opt.value)}
                      className="mt-0.5 accent-[var(--accent-primary)]"
                    />
                    <span>
                      <span className="block font-semibold text-[var(--text-heading)]">
                        {opt.label}
                      </span>
                      <span className="text-[var(--text-secondary)]">{opt.description}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          ) : null}

          <div>
            <label htmlFor="task-title" className={LABEL_CLASS}>
              Title *
            </label>
            <input
              id="task-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Solve Trigonometry PYQ set"
              className={INPUT_CLASS}
              required
              minLength={2}
              maxLength={160}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="task-subject" className={LABEL_CLASS}>
                Subject *
              </label>
              <select
                id="task-subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value as PlannerSubject)}
                className={INPUT_CLASS}
              >
                {PLANNER_SUBJECTS.map((s) => (
                  <option key={s} value={s}>
                    {SUBJECT_LABELS[s]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="task-topic" className={LABEL_CLASS}>
                Topic
              </label>
              <input
                id="task-topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. Heights & Distances"
                className={INPUT_CLASS}
                maxLength={120}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="task-date" className={LABEL_CLASS}>
                Scheduled Date *
              </label>
              <input
                id="task-date"
                type="date"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                className={INPUT_CLASS}
                required
              />
            </div>
            <div>
              <label htmlFor="task-deadline" className={LABEL_CLASS}>
                Deadline (optional)
              </label>
              <input
                id="task-deadline"
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="task-start-time" className={LABEL_CLASS}>
                Start Time
              </label>
              <input
                id="task-start-time"
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="task-end-time" className={LABEL_CLASS}>
                End Time
              </label>
              <input
                id="task-end-time"
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="task-duration" className={LABEL_CLASS}>
                Duration (min)
              </label>
              <input
                id="task-duration"
                type="number"
                min={5}
                max={1440}
                value={estimatedDurationMinutes}
                onChange={(e) => setEstimatedDurationMinutes(e.target.value)}
                placeholder="60"
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="task-priority" className={LABEL_CLASS}>
                Priority
              </label>
              <select
                id="task-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className={INPUT_CLASS}
              >
                {TASK_PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {PRIORITY_LABELS[p]}
                  </option>
                ))}
              </select>
            </div>
            {isEditing ? (
              <div>
                <label htmlFor="task-status" className={LABEL_CLASS}>
                  Status
                </label>
                <select
                  id="task-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as TaskStatus)}
                  className={INPUT_CLASS}
                >
                  {TASK_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {STATUS_LABELS[st]}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}
            <div>
              <label htmlFor="task-timezone" className={LABEL_CLASS}>
                Timezone
              </label>
              <select
                id="task-timezone"
                value={taskTimezone}
                onChange={(e) => setTaskTimezone(e.target.value)}
                className={INPUT_CLASS}
              >
                {getSelectableTimezones(taskTimezone).map((tz) => (
                  <option key={tz} value={tz}>
                    {tz}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="task-notes" className={LABEL_CLASS}>
              Notes
            </label>
            <textarea
              id="task-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional study notes, resources, or checklist..."
              className={INPUT_CLASS}
              maxLength={800}
            />
          </div>

          <div className="flex flex-wrap justify-end gap-2 border-t border-[var(--border-subtle)] pt-4">
            <Button variant="outline" size="sm" onClick={onClose} disabled={busy}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={busy}>
              {isEditing ? 'Save Changes' : 'Create Task'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
