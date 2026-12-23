import { useEffect, useState, type FormEvent } from 'react';
import { addDaysIso, differenceInDaysIso, isValidIsoDate, type PlannerRoutineDTO } from '@cdsima/shared';
import { Play, X } from 'lucide-react';
import { Alert, Button } from '../../components/ui/index.js';
import { INPUT_CLASS, LABEL_CLASS, formatRoutineScheduleSummary } from './plannerHelpers.js';

export interface ApplyRoutineModalProps {
  routine: PlannerRoutineDTO | null;
  today: string;
  busy?: boolean;
  onClose: () => void;
  onApply: (routineId: string, fromDate: string, toDate: string) => Promise<{ created: number; skipped: number }>;
}

export function ApplyRoutineModal({
  routine,
  today,
  busy = false,
  onClose,
  onApply,
}: ApplyRoutineModalProps) {
  const [fromDate, setFromDate] = useState(today);
  const [toDate, setToDate] = useState(addDaysIso(today, 13));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!routine) return;
    setError(null);
    const start = routine.startDate > today ? routine.startDate : today;
    setFromDate(start);
    setToDate(
      routine.endDate && routine.endDate < addDaysIso(start, 13)
        ? routine.endDate
        : addDaysIso(start, 13),
    );
  }, [routine, today]);

  useEffect(() => {
    if (!routine) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && !busy) onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [routine, busy, onClose]);

  if (!routine) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!routine) return;
    setError(null);
    if (!isValidIsoDate(fromDate) || !isValidIsoDate(toDate)) {
      setError('Enter valid YYYY-MM-DD dates.');
      return;
    }
    if (fromDate > toDate) {
      setError('End date cannot be before start date.');
      return;
    }
    if (differenceInDaysIso(fromDate, toDate) > 366) {
      setError('Date range cannot exceed 366 days.');
      return;
    }
    try {
      await onApply(routine.id, fromDate, toDate);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to apply routine.');
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="apply-routine-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--bg-overlay)] p-4 backdrop-blur-sm animate-backdrop-in"
    >
      <div
        className="w-full max-w-md rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 sm:p-6 animate-modal-in"
        style={{ boxShadow: 'var(--shadow-modal)' }}
      >
        <div className="mb-4 flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[var(--status-success-border)] bg-[var(--status-success-bg)] text-[var(--status-success-icon)]">
              <Play className="h-4 w-4" aria-hidden="true" />
            </span>
            <h2
              id="apply-routine-title"
              className="text-base font-semibold tracking-tight text-[var(--text-heading)]"
            >
              Apply Routine to Date Range
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close apply routine dialog"
            className="rounded-lg p-1.5 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mb-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-3.5 text-xs text-[var(--text-secondary)]">
          <p className="text-sm font-semibold text-[var(--text-heading)]">{routine.title}</p>
          <p className="mt-1">
            {formatRoutineScheduleSummary(routine)} · {routine.timezone}
          </p>
          <p className="mt-1.5 leading-relaxed text-[var(--text-muted)]">
            Already generated, completed, or cancelled occurrences are automatically skipped
            (idempotent).
          </p>
        </div>

        {error ? (
          <Alert tone="error" className="mb-3">
            {error}
          </Alert>
        ) : null}

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="apply-from-date" className={LABEL_CLASS}>
                From Date
              </label>
              <input
                id="apply-from-date"
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className={INPUT_CLASS}
                required
              />
            </div>
            <div>
              <label htmlFor="apply-to-date" className={LABEL_CLASS}>
                To Date
              </label>
              <input
                id="apply-to-date"
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className={INPUT_CLASS}
                required
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-[var(--border-subtle)] pt-4">
            <Button variant="outline" size="sm" onClick={onClose} disabled={busy}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={busy}>
              Generate Occurrences
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
