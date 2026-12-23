import { useEffect, useState, type FormEvent } from 'react';
import { addDaysIso, isValidIsoDate, type StudyTaskDTO } from '@cdsima/shared';
import { CalendarClock, X } from 'lucide-react';
import { Alert, Button } from '../../components/ui/index.js';
import { INPUT_CLASS, LABEL_CLASS, formatReadableDate } from './plannerHelpers.js';

export interface RescheduleModalProps {
  task: StudyTaskDTO | null;
  today: string;
  busy?: boolean;
  onClose: () => void;
  onConfirm: (taskId: string, newDate: string) => Promise<void>;
}

export function RescheduleModal({
  task,
  today,
  busy = false,
  onClose,
  onConfirm,
}: RescheduleModalProps) {
  const [newDate, setNewDate] = useState(today);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!task) return;
    setError(null);
    setNewDate(task.scheduledDate < today ? today : addDaysIso(task.scheduledDate, 1));
  }, [task, today]);

  useEffect(() => {
    if (!task) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && !busy) onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [task, busy, onClose]);

  if (!task) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!task) return;
    setError(null);
    if (!isValidIsoDate(newDate)) {
      setError('Please pick a valid calendar date.');
      return;
    }
    if (task.status === 'completed') {
      setError('Completed tasks cannot be rescheduled.');
      return;
    }
    try {
      await onConfirm(task.id, newDate);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reschedule task.');
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reschedule-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--bg-overlay)] p-4 backdrop-blur-sm animate-backdrop-in"
    >
      <div
        className="w-full max-w-md rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 sm:p-6 animate-modal-in"
        style={{ boxShadow: 'var(--shadow-modal)' }}
      >
        <div className="mb-4 flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[var(--accent-secondary-border)] bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary)]">
              <CalendarClock className="h-4 w-4" aria-hidden="true" />
            </span>
            <h2
              id="reschedule-modal-title"
              className="text-base font-semibold tracking-tight text-[var(--text-heading)]"
            >
              Confirm Reschedule
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close reschedule dialog"
            className="rounded-lg p-1.5 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p className="mb-3 text-sm leading-relaxed text-[var(--text-secondary)]">
          Tasks are never moved automatically. Confirm if you want to move{' '}
          <strong className="text-[var(--text-heading)]">{task.title}</strong> to a new date.
        </p>

        <div className="mb-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-3.5 py-2.5 text-xs text-[var(--text-secondary)]">
          Original date:{' '}
          <strong className="text-[var(--text-primary)]">
            {formatReadableDate(task.scheduledDate)}
          </strong>{' '}
          <span className="tabular-nums text-[var(--text-muted)]">({task.scheduledDate})</span>
        </div>

        {error ? (
          <Alert tone="error" className="mb-3">
            {error}
          </Alert>
        ) : null}

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div>
            <label htmlFor="reschedule-new-date" className={LABEL_CLASS}>
              New Scheduled Date
            </label>
            <input
              id="reschedule-new-date"
              type="date"
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              className={INPUT_CLASS}
              required
            />
          </div>

          <div className="flex flex-wrap justify-end gap-2 border-t border-[var(--border-subtle)] pt-4">
            <Button variant="outline" size="sm" onClick={onClose} disabled={busy}>
              Keep Original Date
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={busy}>
              Confirm Reschedule
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
