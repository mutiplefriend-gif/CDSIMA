import type { PlannerRoutineDTO } from '@cdsima/shared';
import { Archive, Calendar, Clock, Globe, Pause, Pencil, Play, Plus, Repeat } from 'lucide-react';
import { Badge, Button, Card, CardHeader, EmptyState } from '../../components/ui/index.js';
import {
  PRIORITY_BADGE_TONE,
  PRIORITY_LABELS,
  SUBJECT_LABELS,
  formatDurationMinutes,
  formatRoutineScheduleSummary,
} from './plannerHelpers.js';

export interface MyRoutinesViewProps {
  routines: PlannerRoutineDTO[];
  busy?: boolean;
  onCreate: () => void;
  onEdit: (routine: PlannerRoutineDTO) => void;
  onPause: (routine: PlannerRoutineDTO) => void;
  onResume: (routine: PlannerRoutineDTO) => void;
  onArchive: (routine: PlannerRoutineDTO) => void;
  onApply: (routine: PlannerRoutineDTO) => void;
}

export function MyRoutinesView({
  routines,
  busy = false,
  onCreate,
  onEdit,
  onPause,
  onResume,
  onArchive,
  onApply,
}: MyRoutinesViewProps) {
  return (
    <Card>
      <CardHeader
        title={`My Routines (${routines.length})`}
        subtitle="Reusable daily and weekly templates with timezone-aware recurrence. Archiving preserves task history."
        action={
          <Button variant="primary" size="sm" onClick={onCreate}>
            <Plus className="h-4 w-4" aria-hidden="true" /> Create Routine
          </Button>
        }
      />

      {routines.length === 0 ? (
        <EmptyState
          icon={<Repeat className="h-5 w-5" aria-hidden="true" />}
          title="No routine templates yet"
          description="Create reusable daily or weekly routines to generate your CDS & SSB study blocks effortlessly."
          action={
            <Button variant="primary" size="sm" onClick={onCreate}>
              <Plus className="h-4 w-4" aria-hidden="true" /> Create First Routine
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {routines.map((r) => {
            const status = r.status ?? (r.isActive ? 'active' : 'paused');
            const badgeTone =
              status === 'active' ? 'olive' : status === 'paused' ? 'saffron' : 'neutral';
            const railColor =
              status === 'active'
                ? 'var(--status-success-icon)'
                : status === 'paused'
                  ? 'var(--accent-secondary)'
                  : 'var(--border-strong)';

            return (
              <div
                key={r.id}
                className={[
                  'relative flex flex-col gap-4 overflow-hidden rounded-xl border p-4 pl-5 transition-all duration-150 sm:flex-row sm:items-center sm:justify-between',
                  status === 'archived'
                    ? 'border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]/60 opacity-80'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-card)]',
                ].join(' ')}
              >
                <span
                  className="pointer-events-none absolute inset-y-0 left-0 w-1"
                  style={{ backgroundColor: railColor }}
                  aria-hidden="true"
                />

                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[15px] font-semibold text-[var(--text-heading)]">{r.title}</p>
                    <Badge tone={badgeTone}>{status.charAt(0).toUpperCase() + status.slice(1)}</Badge>
                    <Badge tone={PRIORITY_BADGE_TONE[r.priority]}>
                      {PRIORITY_LABELS[r.priority]}
                    </Badge>
                    <Badge tone="neutral">{r.mode === 'daily' ? 'Daily' : 'Weekly'}</Badge>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
                    <span className="font-medium text-[var(--accent-secondary)]">
                      {SUBJECT_LABELS[r.subject]}
                    </span>
                    {r.topic ? <span>· {r.topic}</span> : null}
                    <span className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 text-[11px]">
                      <Repeat className="h-3 w-3 text-[var(--accent-primary)]" aria-hidden="true" />
                      {formatRoutineScheduleSummary(r)}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] tabular-nums">
                      <Clock className="h-3 w-3 text-[var(--text-muted)]" aria-hidden="true" />
                      {r.startTime && r.endTime
                        ? `${r.startTime} – ${r.endTime}`
                        : (r.startTime ?? 'Flexible')}
                    </span>
                    {r.estimatedDurationMinutes ? (
                      <span className="tabular-nums text-[var(--text-muted)]">
                        {formatDurationMinutes(r.estimatedDurationMinutes)}
                      </span>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[var(--text-muted)]">
                    <span className="inline-flex items-center gap-1">
                      <Globe className="h-3 w-3" aria-hidden="true" />
                      {r.timezone}
                    </span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Calendar className="h-3 w-3" aria-hidden="true" />
                      Starts {r.startDate}
                      {r.endDate ? ` · Ends ${r.endDate}` : ' · No end date'}
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                  {status === 'active' ? (
                    <Button variant="primary" size="sm" disabled={busy} onClick={() => onApply(r)}>
                      <Play className="h-3.5 w-3.5" aria-hidden="true" /> Apply
                    </Button>
                  ) : null}

                  {status !== 'archived' ? (
                    <Button variant="outline" size="sm" disabled={busy} onClick={() => onEdit(r)}>
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Edit
                    </Button>
                  ) : null}

                  {status === 'active' ? (
                    <Button variant="outline" size="sm" disabled={busy} onClick={() => onPause(r)}>
                      <Pause className="h-3.5 w-3.5" aria-hidden="true" /> Pause
                    </Button>
                  ) : status === 'paused' ? (
                    <Button variant="outline" size="sm" disabled={busy} onClick={() => onResume(r)}>
                      <Play className="h-3.5 w-3.5" aria-hidden="true" /> Resume
                    </Button>
                  ) : null}

                  {status !== 'archived' ? (
                    <Button variant="outline" size="sm" disabled={busy} onClick={() => onArchive(r)}>
                      <Archive className="h-3.5 w-3.5" aria-hidden="true" /> Archive
                    </Button>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
