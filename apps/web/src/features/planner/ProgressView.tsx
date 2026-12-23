import { computePlannerProgress, type PlannerRoutineDTO, type StudyTaskDTO } from '@cdsima/shared';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertTriangle, BarChart3, CheckCircle2, Clock, Repeat, TrendingUp } from 'lucide-react';
import { Badge, Card, CardHeader, EmptyState } from '../../components/ui/index.js';
import { SUBJECT_LABELS, formatDurationMinutes } from './plannerHelpers.js';

export interface ProgressViewProps {
  tasks: StudyTaskDTO[];
  routines: PlannerRoutineDTO[];
  today: string;
}

export function ProgressView({ tasks, routines, today }: ProgressViewProps) {
  const stats = computePlannerProgress(tasks, today);
  const activeRoutines = routines.filter(
    (r) => (r.status ?? (r.isActive ? 'active' : 'paused')) === 'active',
  ).length;

  const subjectChartData = stats.bySubject.map((row) => ({
    name: SUBJECT_LABELS[row.subject as keyof typeof SUBJECT_LABELS] ?? row.subject,
    pct: row.completionPct,
    completed: row.completed,
    total: row.total,
  }));

  const statusChartData = [
    { name: 'Completed', value: stats.totals.completed, color: 'var(--chart-primary)' },
    { name: 'Pending', value: stats.totals.pending, color: 'var(--chart-secondary)' },
    { name: 'Overdue', value: stats.totals.overdue, color: 'var(--chart-danger)' },
  ];

  const hasStatusData = statusChartData.some((d) => d.value > 0);

  return (
    <div className="space-y-4">
      {/* Period Completion Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Card padding="sm" className="hover:shadow-[var(--shadow-card-hover)]">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
              Daily ({stats.today})
            </p>
            <TrendingUp className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
          </div>
          <p className="mt-2 text-3xl font-bold tracking-tight text-[var(--text-heading)] tabular-nums">
            {stats.daily.completionPct}%
          </p>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)] tabular-nums">
            {stats.daily.completed} / {stats.daily.total} completed
          </p>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[var(--chart-track)]">
            <div
              className="h-full rounded-full bg-[var(--accent-primary)] transition-all duration-300"
              style={{ width: `${stats.daily.completionPct}%` }}
            />
          </div>
        </Card>

        <Card padding="sm" className="hover:shadow-[var(--shadow-card-hover)]">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
              Weekly
            </p>
            <BarChart3 className="h-4 w-4 text-[var(--accent-secondary)]" aria-hidden="true" />
          </div>
          <p className="mt-2 text-3xl font-bold tracking-tight text-[var(--text-heading)] tabular-nums">
            {stats.weekly.completionPct}%
          </p>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)] tabular-nums">
            {stats.weekly.completed} / {stats.weekly.total} completed ({stats.weekly.weekStart} to{' '}
            {stats.weekly.weekEnd})
          </p>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[var(--chart-track)]">
            <div
              className="h-full rounded-full bg-[var(--accent-secondary)] transition-all duration-300"
              style={{ width: `${stats.weekly.completionPct}%` }}
            />
          </div>
        </Card>

        <Card padding="sm" className="hover:shadow-[var(--shadow-card-hover)]">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
              Monthly ({stats.monthly.month})
            </p>
            <CheckCircle2 className="h-4 w-4 text-[var(--status-success-icon)]" aria-hidden="true" />
          </div>
          <p className="mt-2 text-3xl font-bold tracking-tight text-[var(--text-heading)] tabular-nums">
            {stats.monthly.completionPct}%
          </p>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)] tabular-nums">
            {stats.monthly.completed} / {stats.monthly.total} completed
          </p>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[var(--chart-track)]">
            <div
              className="h-full rounded-full bg-[var(--accent-primary)] transition-all duration-300"
              style={{ width: `${stats.monthly.completionPct}%` }}
            />
          </div>
        </Card>
      </div>

      {/* Summary Metric Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card padding="sm">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
              Completed Tasks
            </p>
            <CheckCircle2 className="h-3.5 w-3.5 text-[var(--status-success-icon)]" aria-hidden="true" />
          </div>
          <p className="mt-1.5 text-2xl font-bold tabular-nums text-[var(--status-success-text)]">
            {stats.totals.completed}
          </p>
        </Card>

        <Card padding="sm">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
              Pending Tasks
            </p>
            <Clock className="h-3.5 w-3.5 text-[var(--accent-secondary)]" aria-hidden="true" />
          </div>
          <p className="mt-1.5 text-2xl font-bold tabular-nums text-[var(--text-heading)]">
            {stats.totals.pending}
          </p>
        </Card>

        <Card padding="sm">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
              Overdue Tasks
            </p>
            <AlertTriangle className="h-3.5 w-3.5 text-[var(--status-danger-icon)]" aria-hidden="true" />
          </div>
          <p className="mt-1.5 text-2xl font-bold tabular-nums text-[var(--status-danger-text)]">
            {stats.totals.overdue}
          </p>
        </Card>

        <Card padding="sm">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
              Routine Consistency
            </p>
            <Repeat className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
          </div>
          <p className="mt-1.5 text-2xl font-bold tabular-nums text-[var(--accent-secondary)]">
            {stats.routineConsistency.consistencyPct}%
          </p>
          <p className="text-[11px] tabular-nums text-[var(--text-muted)]">
            {stats.routineConsistency.completedRoutineTasks}/
            {stats.routineConsistency.totalRoutineTasks} · {activeRoutines} active
          </p>
        </Card>
      </div>

      {/* Charts Row */}
      {subjectChartData.length > 0 || hasStatusData ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader
              title="Subject Completion Rate"
              subtitle="Percentage of scheduled tasks completed per subject"
            />
            <div className="h-[230px] w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={subjectChartData}
                  margin={{ top: 8, right: 12, left: -16, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                    axisLine={{ stroke: 'var(--border-subtle)' }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    unit="%"
                  />
                  <Tooltip
                    cursor={{ fill: 'var(--accent-primary-soft)' }}
                    contentStyle={{
                      backgroundColor: 'var(--bg-surface-elevated)',
                      borderColor: 'var(--border-strong)',
                      borderRadius: '10px',
                      color: 'var(--text-primary)',
                      fontSize: '12px',
                    }}
                    formatter={(value: number) => [`${value}%`, 'Completion']}
                  />
                  <Bar
                    dataKey="pct"
                    fill="var(--chart-primary)"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={42}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Status Breakdown"
              subtitle="Live task distribution"
            />
            <div className="h-[230px] w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={statusChartData}
                  layout="vertical"
                  margin={{ top: 8, right: 18, left: 10, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" horizontal={false} />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                    axisLine={{ stroke: 'var(--border-subtle)' }}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    width={76}
                  />
                  <Tooltip
                    cursor={{ fill: 'var(--accent-primary-soft)' }}
                    contentStyle={{
                      backgroundColor: 'var(--bg-surface-elevated)',
                      borderColor: 'var(--border-strong)',
                      borderRadius: '10px',
                      color: 'var(--text-primary)',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="value" radius={[0, 6, 6, 0]} maxBarSize={28}>
                    {statusChartData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      ) : null}

      {/* Detailed Subject Progress List */}
      <Card>
        <CardHeader
          title="Subject-wise Progress"
          subtitle={`Real database-backed totals · Study time: ${formatDurationMinutes(stats.totals.completedMinutes)} completed of ${formatDurationMinutes(stats.totals.plannedMinutes)} planned`}
        />

        {stats.bySubject.length === 0 ? (
          <EmptyState
            icon={<BarChart3 className="h-5 w-5" aria-hidden="true" />}
            title="No progress data yet"
            description="Complete study tasks to see real subject-wise completion statistics."
          />
        ) : (
          <div className="space-y-3.5">
            {stats.bySubject.map((row) => (
              <div
                key={row.subject}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-3.5"
              >
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-[var(--text-heading)]">
                      {SUBJECT_LABELS[row.subject as keyof typeof SUBJECT_LABELS] ?? row.subject}
                    </span>
                    {row.overdue > 0 ? <Badge tone="danger">{row.overdue} overdue</Badge> : null}
                  </div>
                  <span className="tabular-nums text-[var(--text-secondary)]">
                    <strong className="text-[var(--text-heading)]">{row.completionPct}%</strong> ·{' '}
                    {row.completed}/{row.total} tasks
                    {row.plannedMinutes > 0
                      ? ` · ${formatDurationMinutes(row.completedMinutes)}/${formatDurationMinutes(row.plannedMinutes)}`
                      : ''}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--chart-track)]">
                  <div
                    className="h-full rounded-full bg-[var(--accent-primary)] transition-all duration-300"
                    style={{ width: `${row.completionPct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
