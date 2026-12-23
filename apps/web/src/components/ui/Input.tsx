import type { InputHTMLAttributes } from 'react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
}

export function Input({ label, error, hint, id, className = '', ...props }: InputProps) {
  const inputId = id ?? props.name ?? label.toLowerCase().replace(/\s+/g, '-');
  const errorId = `${inputId}-error`;
  const hintId = `${inputId}-hint`;
  const describedBy = [error ? errorId : '', hint ? hintId : ''].filter(Boolean).join(' ') || undefined;

  return (
    <div className="space-y-1.5">
      <label htmlFor={inputId} className="block text-sm font-medium text-[var(--text-primary)]">
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={[
          'block w-full rounded-lg border bg-[var(--bg-surface-muted)] px-3 py-2 text-sm text-[var(--text-primary)]',
          'placeholder:text-[var(--text-muted)] transition-colors',
          error
            ? 'border-red-500 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/25'
            : 'border-[var(--border-strong)] focus:border-[var(--accent-secondary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-secondary)]/20',
          'disabled:bg-[var(--bg-surface-elevated)] disabled:text-[var(--text-muted)]',
          className,
        ].join(' ')}
        {...props}
      />
      {hint && !error ? (
        <p id={hintId} className="text-xs text-[var(--text-muted)]">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} role="alert" className="text-xs font-medium text-[var(--status-danger-text)]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
