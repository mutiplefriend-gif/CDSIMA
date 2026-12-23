import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { DashboardSummaryDTO } from '@cdsima/shared';
import {
  AlertTriangle,
  BookOpen,
  Calendar,
  Compass,
  Clock,
  RotateCcw,
  Target,
  Timer,
  TrendingDown,
} from 'lucide-react';
import { Alert, Badge, Button, Card, CardHeader, EmptyState } from '../components/ui/index.js';

const QUICK_LINKS = [
  { label: 'CDS Syllabus', path: '/cds' },
  { label: 'Mathematics', path: '/mathematics' },
  { label: 'English', path: '/english' },
  { label: 'General Knowledge', path: '/gk' },
  { label: 'Mock Tests', path: '/mock-tests' },
  { label: 'SSB Preparation', path: '/ssb' },
  { label: 'Study Planner', path: '/planner' },
  { label: 'Revision Centre', path: '/revision' },
] as const;

function formatTimeRange(startIso: string, endIso: string): string {
  try {
    const start = new Date(startIso).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
    const end = new Date(endIso).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
    return `${start} – ${end}`;
  } catch {
    return startIso;
  }
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

export function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummaryDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/dashboard/summary', { credentials: 'include' })
      .then(async (res) => {
        if (!active) return;
        if (!res.ok) {
          const body = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
          setError(body.error?.message ?? 'Unable to load dashboard summary.');
          return;
        }
        const data = (await res.json()) as { summary: DashboardSummaryDTO };
        setSummary(data.summary);
      })
      .catch(() => {
        if (!active) return;
        setError('Network error while loading dashboard summary.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <Card padding="lg" aria-busy="true">
        <Alert tone="info" title="Loading dashboard">
          Fetching your real preparation metrics from the server...
        </Alert>
      </Card>
    );
  }

  if (error || !summary) {
    return (
      <Card padding="lg">
        <Alert tone="error" title="Dashboard Data Unavailable">
          {error ?? 'No dashboard data returned.'} Verify MongoDB connectivity via /api/health
          resolution if the database service is offline.
        </Alert>
        <div className="mt-4">
          <Link to="/profile">
            <Button variant="outline" size="sm">
              Open Profile &amp; Settings
            </Button>
          </Link>
        </div>
      </Card>
    );
  }

  const { user, examCountdown, overallProgress } = summary;

  return (
    <div className="space-y-6">
      {/* Welcome & Target Countdown */}
      <Card padding="lg" className="border-t-4 border-t-navy-900">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <Badge tone="navy">Target: {user.targetAcademy}</Badge>
              <Badge tone="olive">Daily Goal: {user.dailyStudyGoalMinutes} min</Badge>
            </div>
            <h1 className="text-2xl font-bold text-navy-900">
              Welcome back, {user.fullName}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Every figure below comes directly from your account records. Zero synthetic stats.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 px-5 py-3.5 min-w-[200px] text-left md:text-right">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center md:justify-end gap-1.5">
              <Timer className="h-3.5 w-3.5 text-saffron-600" aria-hidden="true" />
              Exam Countdown
            </p>
            {examCountdown.status === 'not_set' ? (
              <div className="mt-1">
                <p className="text-sm font-medium text-slate-700">Not set</p>
                <Link to="/profile" className="text-xs font-medium text-navy-700 hover:underline">
                  Set target exam date →
                </Link>
              </div>
            ) : examCountdown.status === 'upcoming' ? (
              <div className="mt-1">
                <p className="text-2xl font-bold font-mono text-navy-900">
                  {examCountdown.daysRemaining} days
                </p>
                <p className="text-xs text-slate-600">{examCountdown.targetExamDate}</p>
              </div>
            ) : examCountdown.status === 'today' ? (
              <p className="mt-1 text-lg font-bold text-saffron-600">Exam Day Today</p>
            ) : (
              <div className="mt-1">
                <p className="text-sm font-semibold text-slate-700">Date passed</p>
                <Link to="/profile" className="text-xs font-medium text-navy-700 hover:underline">
                  Update exam date →
                </Link>
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Overall KPI Summary */}
      <section
        aria-label="Overall preparation summary"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <Card>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Overall Progress
          </p>
          {overallProgress.completionPct === null ? (
            <>
              <p className="mt-2 text-lg font-semibold text-slate-700">Data unavailable</p>
              <p className="mt-1 text-xs text-slate-500">Curriculum topics not seeded yet</p>
            </>
          ) : (
            <>
              <p className="mt-2 text-2xl font-bold font-mono text-navy-900">
                {overallProgress.completionPct}%
              </p>
              <p className="mt-1 text-xs text-slate-600">
                {overallProgress.completedTopics} / {overallProgress.totalTopics} topics completed
              </p>
            </>
          )}
        </Card>

        <Card>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Study Time Logged
          </p>
          <p className="mt-2 text-2xl font-bold font-mono text-navy-900">
            {overallProgress.totalStudyMinutesLogged} min
          </p>
          <p className="mt-1 text-xs text-slate-600">Completed study sessions</p>
        </Card>

        <Card>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Mock Tests Taken
          </p>
          <p className="mt-2 text-2xl font-bold font-mono text-navy-900">
            {overallProgress.totalMockTestsTaken}
          </p>
          <p className="mt-1 text-xs text-slate-600">Evaluated attempts</p>
        </Card>

        <Card>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            OLQs Assessed
          </p>
          <p className="mt-2 text-2xl font-bold font-mono text-navy-900">
            {summary.ssbProgress.olqsAssessedCount} / {summary.ssbProgress.totalOlqs}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            {summary.ssbProgress.totalPracticeEntries} SSB practice logs
          </p>
        </Card>
      </section>

      {/* Subject Progress */}
      <Card>
        <CardHeader
          title="Subject Progress"
          subtitle="Calculated strictly from published topics and completed progress records"
          action={<BookOpen className="h-5 w-5 text-slate-400" aria-hidden="true" />}
        />
        {summary.subjectProgress.length === 0 ? (
          <EmptyState
            title="No published subjects yet"
            description="Curriculum subjects and topics will appear here once seeded and verified in Phases 6–19. Progress is not estimated from placeholder pages."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {summary.subjectProgress.map((subj) => (
              <div
                key={subj.subjectId}
                className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-navy-900 text-sm">{subj.name}</h3>
                  <Badge tone="neutral">{subj.category}</Badge>
                </div>
                {subj.completionPct === null ? (
                  <p className="text-xs text-slate-500">Topics not seeded yet</p>
                ) : (
                  <>
                    <div
                      className="h-2 w-full rounded-full bg-slate-200 overflow-hidden"
                      role="progressbar"
                      aria-valuenow={Math.round(subj.completionPct)}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`${subj.name} completion`}
                    >
                      <div
                        className="h-full bg-olive-700"
                        style={{ width: `${Math.min(100, Math.max(0, subj.completionPct))}%` }}
                      />
                    </div>
                    <p className="text-xs text-slate-600">
                      {subj.completedTopics} / {subj.totalTopics} topics ({subj.completionPct}%)
                      {subj.averageAccuracyPct !== null
                        ? ` • Avg accuracy: ${subj.averageAccuracyPct}%`
                        : ''}
                    </p>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Study Schedule & Upcoming Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader
            title="Today's Study Plan"
            subtitle="Sessions scheduled for today"
            action={<Clock className="h-5 w-5 text-slate-400" aria-hidden="true" />}
          />
          {summary.todaysStudyPlan.length === 0 ? (
            <EmptyState
              title="No sessions scheduled today"
              description="Plan your Maths, English, GK, SSB, or fitness blocks in the Study Planner."
              action={
                <Link to="/planner">
                  <Button variant="outline" size="sm">
                    Open Study Planner
                  </Button>
                </Link>
              }
            />
          ) : (
            <ul className="space-y-2.5">
              {summary.todaysStudyPlan.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
                >
                  <div>
                    <p className="font-medium text-navy-900">{item.title}</p>
                    <p className="text-xs text-slate-600">
                      {formatTimeRange(item.scheduledStart, item.scheduledEnd)}
                      {item.subjectName ? ` • ${item.subjectName}` : ''}
                    </p>
                  </div>
                  <Badge tone={item.status === 'completed' ? 'olive' : 'neutral'}>
                    {item.status}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader
            title="Upcoming Tasks"
            subtitle="Pending study sessions from tomorrow onwards"
            action={<Calendar className="h-5 w-5 text-slate-400" aria-hidden="true" />}
          />
          {summary.upcomingTasks.length === 0 ? (
            <EmptyState
              title="No upcoming tasks"
              description="Schedule future goals and mock tests to keep your preparation structured."
            />
          ) : (
            <ul className="space-y-2.5">
              {summary.upcomingTasks.map((task) => (
                <li
                  key={task.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
                >
                  <div>
                    <p className="font-medium text-navy-900">{task.title}</p>
                    <p className="text-xs text-slate-600">{formatDate(task.scheduledStart)}</p>
                  </div>
                  <Badge tone="navy">{task.sessionType}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {/* Revision Reminders & Recent Results */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader
            title="Revision Reminders"
            subtitle="Spaced-repetition items currently due"
            action={<RotateCcw className="h-5 w-5 text-slate-400" aria-hidden="true" />}
          />
          {summary.revisionReminders.length === 0 ? (
            <EmptyState
              title="No revisions due"
              description="Topics and flashcards scheduled for spaced repetition will surface here."
            />
          ) : (
            <ul className="space-y-2.5">
              {summary.revisionReminders.map((rev) => (
                <li
                  key={rev.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
                >
                  <span className="font-medium text-navy-900">{rev.label}</span>
                  <Badge tone="saffron">Due {formatDate(rev.nextReviewAt)}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader
            title="Recent Mock-Test Results"
            subtitle="Your latest evaluated attempts"
            action={<Target className="h-5 w-5 text-slate-400" aria-hidden="true" />}
          />
          {summary.recentResults.length === 0 ? (
            <EmptyState
              title="No test attempts yet"
              description="Complete a chapter test or CDS mock test to see real accuracy and scores."
            />
          ) : (
            <ul className="space-y-2.5">
              {summary.recentResults.map((res) => (
                <li
                  key={res.attemptId}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
                >
                  <div>
                    <p className="font-medium text-navy-900">{res.testTitle}</p>
                    <p className="text-xs text-slate-600">{formatDate(res.evaluatedAt)}</p>
                  </div>
                  <div className="text-right font-mono text-xs">
                    <p className="font-bold text-navy-900">
                      {res.rawScore} / {res.maxScore}
                    </p>
                    <p className="text-slate-600">{res.accuracyPct}% acc</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {/* Weak Subjects & SSB Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader
            title="Weak-Topic Indicators"
            subtitle="Subjects averaging below 60% accuracy across real attempts"
            action={<TrendingDown className="h-5 w-5 text-saffron-600" aria-hidden="true" />}
          />
          {summary.weakSubjects.length === 0 ? (
            <EmptyState
              title="No weak subjects flagged"
              description={
                overallProgress.totalMockTestsTaken === 0
                  ? 'Take mock tests first so weak subjects can be identified from real accuracy.'
                  : 'All attempted subjects are currently at or above 60% accuracy.'
              }
            />
          ) : (
            <ul className="space-y-2.5">
              {summary.weakSubjects.map((weak) => (
                <li
                  key={weak.subjectId}
                  className="flex items-center justify-between gap-2 rounded-lg border border-saffron-600/25 bg-saffron-100 px-3.5 py-2.5 text-sm"
                >
                  <span className="flex items-center gap-2 font-medium text-navy-900">
                    <AlertTriangle className="h-4 w-4 text-saffron-600" aria-hidden="true" />
                    {weak.subjectName}
                  </span>
                  <span className="font-mono text-xs text-slate-700">
                    {weak.averageAccuracyPct}% ({weak.attemptsCount} tests)
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader
            title="SSB Preparation Progress"
            subtitle="Screening, Psychology, GTO, Interview & all 15 OLQs"
            action={<Compass className="h-5 w-5 text-olive-700" aria-hidden="true" />}
          />
          <div className="space-y-3 text-sm">
            <p className="text-slate-700">
              Practice logs recorded:{' '}
              <strong className="font-mono">{summary.ssbProgress.totalPracticeEntries}</strong>
            </p>
            <p className="text-slate-700">
              OLQs self-assessed:{' '}
              <strong className="font-mono">
                {summary.ssbProgress.olqsAssessedCount} / {summary.ssbProgress.totalOlqs}
              </strong>
            </p>
            {summary.ssbProgress.completedModules.length === 0 ? (
              <p className="text-xs text-slate-500">
                No SSB practice modules logged yet. Start with OIR, PPDT, TAT, WAT, or SRT.
              </p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {summary.ssbProgress.completedModules.map((mod) => (
                  <Badge key={mod} tone="olive">
                    {mod.toUpperCase()}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Quick Navigation Links */}
      <Card>
        <CardHeader title="Quick Navigation" subtitle="Jump directly to core preparation modules" />
        <div className="flex flex-wrap gap-2.5">
          {QUICK_LINKS.map((link) => (
            <Link key={link.path} to={link.path}>
              <Button variant="outline" size="sm">
                {link.label}
              </Button>
            </Link>
          ))}
        </div>
      </Card>
    </div>
  );
}
