import type { ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';

export type AlertTone = 'info' | 'success' | 'warning' | 'error';

export interface AlertProps {
  tone?: AlertTone;
  title?: string;
  children: ReactNode;
  className?: string;
}

const ALERT_STYLES: Record<AlertTone, { box: string; icon: typeof Info; iconColor: string }> = {
  info: {
    box: 'bg-[var(--status-info-bg)] border-[var(--status-info-border)] text-[var(--status-info-text)]',
    icon: Info,
    iconColor: 'text-[var(--status-info-icon)]',
  },
  success: {
    box: 'bg-[var(--status-success-bg)] border-[var(--status-success-border)] text-[var(--status-success-text)]',
    icon: CheckCircle2,
    iconColor: 'text-[var(--status-success-icon)]',
  },
  warning: {
    box: 'bg-[var(--status-warning-bg)] border-[var(--status-warning-border)] text-[var(--status-warning-text)]',
    icon: AlertTriangle,
    iconColor: 'text-[var(--status-warning-icon)]',
  },
  error: {
    box: 'bg-[var(--status-danger-bg)] border-[var(--status-danger-border)] text-[var(--status-danger-text)]',
    icon: XCircle,
    iconColor: 'text-[var(--status-danger-icon)]',
  },
};

export function Alert({ tone = 'info', title, children, className = '' }: AlertProps) {
  const { box, icon: Icon, iconColor } = ALERT_STYLES[tone];
  return (
    <div
      role={tone === 'error' || tone === 'warning' ? 'alert' : 'status'}
      className={['flex items-start gap-3 rounded-lg border p-3.5 text-sm', box, className].join(
        ' ',
      )}
    >
      <Icon className={['h-5 w-5 shrink-0 mt-0.5', iconColor].join(' ')} aria-hidden="true" />
      <div className="min-w-0 flex-1 space-y-0.5">
        {title ? <p className="font-semibold">{title}</p> : null}
        <div className="leading-relaxed">{children}</div>
      </div>
    </div>
  );
}
