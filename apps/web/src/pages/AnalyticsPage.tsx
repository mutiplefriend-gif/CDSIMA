import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { AnalyticsSummaryDTO } from '@cdsima/shared';
import { BarChart3 } from 'lucide-react';
import { Alert, Badge, Button, Card, CardHeader } from '../components/ui/index.js';
import { useAuth } from '../features/auth/AuthContext.js';
import { describePlatformError, fetchAnalyticsSummary } from '../features/platform/platformApi.js';

export function AnalyticsPage() {
  const { user, loading: authLoading } = useAuth();
  const [summary, setSummary] = useState<AnalyticsSummaryDTO | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!user) {
      setSummary(null);
      setErrorMsg(null);
      return;
    }
    setErrorMsg(null);
    try {
      setSummary(await fetchAnalyticsSummary());
    } catch (err) {
      setErrorMsg(describePlatformError(err));
    }
  }, [user]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="space-y-5">
      <Card padding="lg" className="border-t-4 border-t-navy-900">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <Badge tone="navy">Analytics</Badge>
          <Badge tone="olive">Real Data Only</Badge>
          <BarChart3 className="h-4 w-4 text-navy-900" aria-hidden="true" />
        </div>
        <CardHeader title="Performance Analytics" subtitle="Honest counts aggregated directly from your stored activity (zero fabricated scores)." />
        {!authLoading && !user ? (
          <Alert tone="warning" title="Sign in required">
            Please <Link to="/auth/login" className="font-semibold underline">sign in</Link> to view your personal analytics.
          </Alert>
        ) : null}
        {errorMsg ? (
          <Alert tone="error" className="mt-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span>{errorMsg}</span>
              <Button variant="outline" size="sm" onClick={() => void load()}>Retry</Button>
            </div>
          </Alert>
        ) : null}
      </Card>

      {summary ? (
        <>
          <Alert tone="info">{summary.disclaimer}</Alert>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <p className="text-xs text-slate-500">Study Tasks</p>
              <p className="text-2xl font-bold text-navy-900">{summary.studyTasks.completed} / {summary.studyTasks.total}</p>
              <p className="text-xs text-slate-600 mt-1">Pending: {summary.studyTasks.pending}</p>
            </Card>
            <Card>
              <p className="text-xs text-slate-500">Revision Topics</p>
              <p className="text-2xl font-bold text-navy-900">{summary.revision.reviewed} / {summary.revision.total}</p>
              <p className="text-xs text-slate-600 mt-1">Due: {summary.revision.due}</p>
            </Card>
            <Card>
              <p className="text-xs text-slate-500">Fitness Activity</p>
              <p className="text-2xl font-bold text-navy-900">{summary.fitness.totalDistanceKm} km</p>
              <p className="text-xs text-slate-600 mt-1">Runs: {summary.fitness.totalRuns} · Workouts: {summary.fitness.workoutsCompleted}</p>
            </Card>
            <Card>
              <p className="text-xs text-slate-500">Written Mock Accuracy</p>
              <p className="text-2xl font-bold text-navy-900">
                {summary.writtenMockAccuracyPct !== null ? `${summary.writtenMockAccuracyPct}%` : 'N/A'}
              </p>
              <p className="text-xs text-slate-600 mt-1">
                {summary.writtenMockAttempts !== null && summary.writtenMockAttempts > 0
                  ? `From ${summary.writtenMockAttempts} submitted mock test${summary.writtenMockAttempts === 1 ? '' : 's'}`
                  : 'No submitted mock tests yet'}
              </p>
            </Card>
          </div>

          <Card>
            <CardHeader title="SSB Preparation Activity" subtitle="Real attempt counts across all SSB stages" />
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-sm">
              <div className="rounded bg-slate-50 p-3 border border-slate-200"><p className="text-xs text-slate-500">OIR</p><p className="text-xl font-bold text-navy-900">{summary.ssb.oirAttempts}</p></div>
              <div className="rounded bg-slate-50 p-3 border border-slate-200"><p className="text-xs text-slate-500">PPDT</p><p className="text-xl font-bold text-navy-900">{summary.ssb.ppdtAttempts}</p></div>
              <div className="rounded bg-slate-50 p-3 border border-slate-200"><p className="text-xs text-slate-500">Psychology</p><p className="text-xl font-bold text-navy-900">{summary.ssb.psychologyAttempts}</p></div>
              <div className="rounded bg-slate-50 p-3 border border-slate-200"><p className="text-xs text-slate-500">GTO Tasks</p><p className="text-xl font-bold text-navy-900">{summary.ssb.gtoAttempts}</p></div>
              <div className="rounded bg-slate-50 p-3 border border-slate-200"><p className="text-xs text-slate-500">IO Logs</p><p className="text-xl font-bold text-navy-900">{summary.ssb.gtoObstacleLogs}</p></div>
              <div className="rounded bg-slate-50 p-3 border border-slate-200"><p className="text-xs text-slate-500">Interview</p><p className="text-xl font-bold text-navy-900">{summary.ssb.interviewAttempts}</p></div>
            </div>
          </Card>
        </>
      ) : null}
    </div>
  );
}
