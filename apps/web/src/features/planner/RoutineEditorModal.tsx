import { useEffect, useState, type FormEvent } from 'react';
import {
  PLANNER_SUBJECTS,
  ROUTINE_MODES,
  ROUTINE_REPEAT_TYPES,
  TASK_PRIORITIES,
  isValidIanaTimezone,
  isValidIsoDate,
  type CreatePlannerRoutineInput,
  type PlannerRoutineDTO,
  type PlannerSubject,
  type RoutineMode,
  type RoutineRepeatType,
  type TaskPriority,
  type UpdatePlannerRoutineInput,
} from '@cdsima/shared';
import { Repeat, X } from 'lucide-react';
import { Alert, Button } from '../../components/ui/index.js';
import {
  INPUT_CLASS,
  LABEL_CLASS,
  PRIORITY_LABELS,
  REPEAT_LABELS,
  SUBJECT_LABELS,
  WEEKDAY_SHORT,
  getSelectableTimezones,
} from './plannerHelpers.js';

export interface RoutineEditorModalProps {
  open: boolean;
  initialRoutine?: PlannerRoutineDTO | null;
  defaultDate: string;
  timezone: string;
  busy?: boolean;
  onClose: () => void;
  onCreate: (input: CreatePlannerRoutineInput) => Promise<void>;
  onUpdate: (id: string, input: UpdatePlannerRoutineInput) => Promise<void>;
}

const MON_TO_SUN = [1, 2, 3, 4, 5, 6, 0] as const;

export function RoutineEditorModal({
  open,
  initialRoutine,
  defaultDate,
  timezone,
  busy = false,
  onClose,
  onCreate,
  onUpdate,
}: RoutineEditorModalProps) {
  const isEditing = Boolean(initialRoutine);

  const [title, setTitle] = useState('');
  const [mode, setMode] = useState<RoutineMode>('weekly');
  const [subject, setSubject] = useState<PlannerSubject>('mathematics');
  const [topic, setTopic] = useState('');
  const [notes, setNotes] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [startTime, setStartTime] = useState('06:30');
  const [endTime, setEndTime] = useState('07:30');
  const [estimatedDurationMinutes, setEstimatedDurationMinutes] = useState('60');
  const [routineTz, setRoutineTz] = useState(timezone);
  const [repeatType, setRepeatType] = useState<RoutineRepeatType>('weekly');
  const [repeatInterval, setRepeatInterval] = useState('1');
  const [daysOfWeek, setDaysOfWeek] = useState<number[]>([1, 3, 5]);
  const [startDate, setStartDate] = useState(defaultDate);
  const [endDate, setEndDate] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (initialRoutine) {
      setTitle(initialRoutine.title);
      setMode(initialRoutine.mode);
      setSubject(initialRoutine.subject);
      setTopic(initialRoutine.topic);
      setNotes(initialRoutine.notes);
      setPriority(initialRoutine.priority);
      setStartTime(initialRoutine.startTime ?? '');
      setEndTime(initialRoutine.endTime ?? '');
      setEstimatedDurationMinutes(
        initialRoutine.estimatedDurationMinutes ? String(initialRoutine.estimatedDurationMinutes) : '',
      );
      setRoutineTz(initialRoutine.timezone);
      setRepeatType(initialRoutine.repeatType);
      setRepeatInterval(String(initialRoutine.repeatInterval));
      setDaysOfWeek([...initialRoutine.daysOfWeek]);
      setStartDate(initialRoutine.startDate);
      setEndDate(initialRoutine.endDate ?? '');
    } else {
      setTitle('');
      setMode('weekly');
      setSubject('mathematics');
      setTopic('');
      setNotes('');
      setPriority('medium');
      setStartTime('06:30');
      setEndTime('07:30');
      setEstimatedDurationMinutes('60');
      setRoutineTz(timezone);
      setRepeatType('weekly');
      setRepeatInterval('1');
      setDaysOfWeek([1, 3, 5]);
      setStartDate(defaultDate);
      setEndDate('');
    }
  }, [open, initialRoutine, defaultDate, timezone]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && !busy) onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, busy, onClose]);

  if (!open) return null;

  function toggleDay(day: number) {
    setDaysOfWeek((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day],
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (title.trim().length < 2) {
      setError('Routine title must be at least 2 characters.');
      return;
    }
    if (!isValidIsoDate(startDate)) {
      setError('Please enter a valid start date.');
      return;
    }
    if (endDate && !isValidIsoDate(endDate)) {
      setError('Please enter a valid end date.');
      return;
    }
    if (endDate && endDate < startDate) {
      setError('End date cannot be before start date.');
      return;
    }
    if (startTime && endTime && endTime <= startTime) {
      setError('End time must be after start time.');
      return;
    }
    if (!isValidIanaTimezone(routineTz)) {
      setError('Please select a valid IANA timezone.');
      return;
    }
    const interval = Number(repeatInterval);
    if (!Number.isInteger(interval) || interval < 1 || interval > 52) {
      setError('Repeat interval must be between 1 and 52.');
      return;
    }
    if (repeatType === 'weekly' && daysOfWeek.length === 0) {
      setError('Select at least one weekday for a weekly routine.');
      return;
    }
    let durationVal: number | null = null;
    if (estimatedDurationMinutes.trim() !== '') {
      const parsed = Number(estimatedDurationMinutes);
      if (!Number.isInteger(parsed) || parsed < 5 || parsed > 1440) {
        setError('Estimated duration must be between 5 and 1440 minutes.');
        return;
      }
      durationVal = parsed;
    }

    const payload = {
      title: title.trim(),
      mode,
      subject,
      topic: topic.trim(),
      notes: notes.trim(),
      priority,
      startTime: startTime || null,
      endTime: endTime || null,
      estimatedDurationMinutes: durationVal,
      timezone: routineTz,
      repeatType,
      repeatInterval: interval,
      daysOfWeek: repeatType === 'weekly' || repeatType === 'custom' ? daysOfWeek : [],
      startDate,
      endDate: endDate || null,
    };

    try {
      if (isEditing && initialRoutine) {
        await onUpdate(initialRoutine.id, payload);
      } else {
        await onCreate(payload);
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save routine.');
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="routine-editor-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--bg-overlay)] p-4 backdrop-blur-sm animate-backdrop-in"
    >
      <div
        className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 sm:p-6 animate-modal-in"
        style={{ boxShadow: 'var(--shadow-modal)' }}
      >
        <div className="mb-4 flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[var(--accent-secondary-border)] bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary)]">
              <Repeat className="h-4 w-4" aria-hidden="true" />
            </span>
            <h2
              id="routine-editor-title"
              className="text-lg font-semibold tracking-tight text-[var(--text-heading)]"
            >
              {isEditing ? 'Edit Routine Template' : 'Create Routine Template'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close routine editor"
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
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label htmlFor="routine-title" className={LABEL_CLASS}>
                Routine Title *
              </label>
              <input
                id="routine-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Morning Quantitative Drill"
                className={INPUT_CLASS}
                required
                minLength={2}
                maxLength={120}
              />
            </div>
            <div>
              <label htmlFor="routine-mode" className={LABEL_CLASS}>
                Planning Mode
              </label>
              <select
                id="routine-mode"
                value={mode}
                onChange={(e) => setMode(e.target.value as RoutineMode)}
                className={INPUT_CLASS}
              >
                {ROUTINE_MODES.map((m) => (
                  <option key={m} value={m}>
                    {m === 'daily' ? 'Daily' : 'Weekly'}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="routine-subject" className={LABEL_CLASS}>
                Subject
              </label>
              <select
                id="routine-subject"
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
              <label htmlFor="routine-topic" className={LABEL_CLASS}>
                Topic
              </label>
              <input
                id="routine-topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. Algebra & Ratio"
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="routine-priority" className={LABEL_CLASS}>
                Priority
              </label>
              <select
                id="routine-priority"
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
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="routine-repeat" className={LABEL_CLASS}>
                Repeat Pattern
              </label>
              <select
                id="routine-repeat"
                value={repeatType}
                onChange={(e) => setRepeatType(e.target.value as RoutineRepeatType)}
                className={INPUT_CLASS}
              >
                {ROUTINE_REPEAT_TYPES.map((rt) => (
                  <option key={rt} value={rt}>
                    {REPEAT_LABELS[rt]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="routine-interval" className={LABEL_CLASS}>
                Interval ({repeatType === 'daily' ? 'days' : 'weeks'})
              </label>
              <input
                id="routine-interval"
                type="number"
                min={1}
                max={52}
                value={repeatInterval}
                onChange={(e) => setRepeatInterval(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="routine-timezone" className={LABEL_CLASS}>
                IANA Timezone
              </label>
              <select
                id="routine-timezone"
                value={routineTz}
                onChange={(e) => setRoutineTz(e.target.value)}
                className={INPUT_CLASS}
              >
                {getSelectableTimezones(routineTz).map((tz) => (
                  <option key={tz} value={tz}>
                    {tz}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {repeatType === 'weekly' || repeatType === 'custom' ? (
            <div>
              <span className={LABEL_CLASS}>
                Active Days {repeatType === 'weekly' ? '*' : '(optional for custom)'}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {MON_TO_SUN.map((day) => {
                  const selected = daysOfWeek.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => toggleDay(day)}
                      aria-pressed={selected}
                      className={[
                        'rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all duration-150',
                        selected
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-bg)] text-[var(--accent-primary-fg)] shadow-sm'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-heading)]',
                      ].join(' ')}
                    >
                      {WEEKDAY_SHORT[day]}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="routine-start-date" className={LABEL_CLASS}>
                Start Date *
              </label>
              <input
                id="routine-start-date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className={INPUT_CLASS}
                required
              />
            </div>
            <div>
              <label htmlFor="routine-end-date" className={LABEL_CLASS}>
                End Date (optional)
              </label>
              <input
                id="routine-end-date"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="routine-start-time" className={LABEL_CLASS}>
                Start Time
              </label>
              <input
                id="routine-start-time"
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="routine-end-time" className={LABEL_CLASS}>
                End Time
              </label>
              <input
                id="routine-end-time"
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="routine-duration" className={LABEL_CLASS}>
                Duration (min)
              </label>
              <input
                id="routine-duration"
                type="number"
                min={5}
                max={1440}
                value={estimatedDurationMinutes}
                onChange={(e) => setEstimatedDurationMinutes(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div>
            <label htmlFor="routine-notes" className={LABEL_CLASS}>
              Notes
            </label>
            <textarea
              id="routine-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Default notes copied to generated occurrences..."
              className={INPUT_CLASS}
              maxLength={800}
            />
          </div>

          <div className="flex flex-wrap justify-end gap-2 border-t border-[var(--border-subtle)] pt-4">
            <Button variant="outline" size="sm" onClick={onClose} disabled={busy}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={busy}>
              {isEditing ? 'Save Routine' : 'Create Routine'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
