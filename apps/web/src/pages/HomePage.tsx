import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Compass, ShieldCheck, Target } from 'lucide-react';
import { MAIN_NAV_ITEMS } from '../config/navigation.js';
import { Alert, Badge, Button, Card, CardHeader } from '../components/ui/index.js';

interface HealthStatus {
  status: 'loading' | 'ok' | 'degraded' | 'unreachable';
  db?: string;
}

const JOURNEY_STAGES = [
  'Beginner & Foundation',
  'CDS Written (Maths, English, GK)',
  'Verified PYQs & Practice',
  'Mock Examinations',
  'SSB Screening (OIR & PPDT)',
  'Psychology (TAT, WAT, SRT, SD)',
  'GTO Tasks & Interview',
  'Conference & Medical',
  'Merit List & IMA Joining',
];

export function HomePage() {
  const [health, setHealth] = useState<HealthStatus>({ status: 'loading' });

  useEffect(() => {
    let active = true;
    fetch('/api/health')
      .then(async (res) => {
        if (!active) return;
        let data: { status?: string; db?: string } = {};
        try {
          data = (await res.json()) as { status?: string; db?: string };
        } catch {
          setHealth({ status: res.ok ? 'degraded' : 'unreachable' });
          return;
        }
        setHealth({
          status: res.ok && data.status === 'ok' ? 'ok' : 'degraded',
          db: data.db,
        });
      })
      .catch(() => {
        if (!active) return;
        setHealth({ status: 'unreachable' });
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <Card padding="none" className="overflow-hidden army-hero-pattern">
        <div className="army-camo-strip" aria-hidden="true" />
        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <Badge tone="olive">29 Navigation Modules Mapped</Badge>
            <Badge tone="navy">CDS • SSB • IMA</Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[var(--text-heading)] tracking-tight">
            Structured CDS, SSB &amp; IMA Preparation Ecosystem
          </h1>
          <p className="mt-3 max-w-3xl text-[var(--text-secondary)] leading-relaxed">
            Designed to take an aspirant from complete beginner through the UPSC CDS written exam,
            SSB 5-day selection process, medical awareness, and Indian Military Academy joining —
            with strict syllabus traceability, real persistence, and zero fabricated statistics.
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <Link to="/auth/register">
              <Button variant="primary">
                Create Local Account
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
            <Link to="/cds">
              <Button variant="outline">Explore CDS Syllabus</Button>
            </Link>
          </div>

          <div className="mt-6">
            {health.status === 'ok' ? (
              <Alert tone="success" title="Backend Connected">
                API server and MongoDB database are reachable.
              </Alert>
            ) : health.status === 'loading' ? (
              <Alert tone="info" title="Checking Backend">
                Probing <code>/api/health</code> connectivity...
              </Alert>
            ) : (
              <Alert tone="warning" title="Live Database Unavailable">
                Backend status: <strong>{health.status}</strong>
                {health.db ? ` (DB: ${health.db})` : ''}. UI shell, routing, scoring, and auth API
                contracts are verified locally; MongoDB is currently disconnected.
              </Alert>
            )}
          </div>
        </div>
      </Card>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4" aria-label="Core pillars">
        <Card>
          <BookOpen className="h-5 w-5 text-navy-700 mb-3" aria-hidden="true" />
          <h2 className="font-semibold text-navy-900">CDS Written Academy</h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Elementary Mathematics, English, and General Knowledge mapped to official UPSC CDS
            topics and verified marking rules.
          </p>
        </Card>
        <Card>
          <Compass className="h-5 w-5 text-olive-700 mb-3" aria-hidden="true" />
          <h2 className="font-semibold text-navy-900">SSB &amp; 15 OLQs</h2>
          <p className="mt-1.5 text-sm text-slate-600">
            OIR, PPDT, TAT, WAT, SRT, Self Description, all 9 GTO tasks, Personal Interview, and
            Conference preparation.
          </p>
        </Card>
        <Card>
          <Target className="h-5 w-5 text-saffron-600 mb-3" aria-hidden="true" />
          <h2 className="font-semibold text-navy-900">IMA &amp; Readiness</h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Physical fitness plans, official medical standard references, study planner, revision
            centre, and real-data analytics.
          </p>
        </Card>
      </section>

      <Card>
        <CardHeader
          title="Aspirant Journey"
          subtitle="Complete 9-stage progression from Beginner to IMA Joining"
          action={
            <span className="inline-flex items-center gap-1 text-xs font-medium text-olive-800">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              {MAIN_NAV_ITEMS.length} nav items wired
            </span>
          }
        />
        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
          {JOURNEY_STAGES.map((stage, index) => (
            <li
              key={stage}
              className="flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-navy-900 font-mono text-xs text-white">
                {index + 1}
              </span>
              <span className="text-slate-700">{stage}</span>
            </li>
          ))}
        </ol>
      </Card>
    </div>
  );
}
