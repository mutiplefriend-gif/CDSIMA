import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  GTO_DISCLAIMER,
  type GtoAttemptDTO,
  type GtoAttemptSummaryDTO,
  type GtoCardStatus,
  type GtoContentItemDTO,
  type GtoModuleMetaDTO,
  type GtoModuleSlug,
  type GtoOverviewDTO,
  type GtoResourceDTO,
  type GtoReviewDTO,
  type ObstacleLogDTO,
} from '@cdsima/shared';
import {
  BookOpen,
  CheckCircle2,
  ExternalLink,
  History,
  Play,
  RotateCcw,
  Users,
} from 'lucide-react';
import { Alert, Badge, Button, Card, CardHeader, EmptyState } from '../../components/ui/index.js';
import { useAuth } from '../auth/AuthContext.js';
import {
  describeGtoError,
  fetchGtoAttempts,
  fetchGtoContent,
  fetchGtoInstructions,
  fetchGtoOverview,
  fetchGtoResources,
  fetchGtoReview,
  fetchObstacleLogs,
  GtoApiError,
  resumeGtoAttempt,
  startGtoAttempt,
} from './gtoApi.js';
import { GtoAttemptWorkspace, IndividualObstaclesWorkspace } from './GtoModuleWorkspaces.js';
import { GtoReviewView } from './GtoReviewView.js';

const STATUS_BADGE: Record<GtoCardStatus, { label: string; tone: 'neutral' | 'saffron' | 'olive' | 'navy' }> = {
  not_started: { label: 'Not Started', tone: 'neutral' },
  in_progress: { label: 'In Progress', tone: 'saffron' },
  draft_available: { label: 'Draft Available', tone: 'navy' },
  completed: { label: 'Completed', tone: 'olive' },
  submitted: { label: 'Submitted', tone: 'olive' },
};

const RESOURCE_BADGE: Record<GtoResourceDTO['category'], { label: string; tone: 'olive' | 'info' | 'neutral' }> = {
  official: { label: 'Official Resource', tone: 'olive' },
  educational: { label: 'General Educational', tone: 'info' },
  original_practice: { label: 'Original CDSIMA Practice', tone: 'neutral' },
};

export function GtoHub() {
  const { user, loading: authLoading } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { attemptId: routeAttemptId } = useParams<{ attemptId?: string }>();

  const [instructions, setInstructions] = useState<GtoModuleMetaDTO[]>([]);
  const [resources, setResources] = useState<GtoResourceDTO[]>([]);
  const [overview, setOverview] = useState<GtoOverviewDTO | null>(null);
  const [history, setHistory] = useState<GtoAttemptSummaryDTO[]>([]);
  const [obstacleLogs, setObstacleLogs] = useState<ObstacleLogDTO[]>([]);
  const [obstaclesCatalog, setObstaclesCatalog] = useState<GtoContentItemDTO[]>([]);

  const [activeAttempt, setActiveAttempt] = useState<GtoAttemptDTO | null>(null);
  const [activeContentItems, setActiveContentItems] = useState<GtoContentItemDTO[]>([]);
  const [activeReview, setActiveReview] = useState<GtoReviewDTO | null>(null);
  const [showObstacles, setShowObstacles] = useState(false);
  const [showResources, setShowResources] = useState(false);

  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadPublic = useCallback(async () => {
    try {
      const [inst, resList] = await Promise.all([
        fetchGtoInstructions(),
        fetchGtoResources(),
      ]);
      setInstructions(inst.items);
      setResources(resList.items);
    } catch (err) {
      setErrorMsg(describeGtoError(err));
    }
  }, []);

  const loadUserData = useCallback(async () => {
    if (!user) {
      setOverview(null);
      setHistory([]);
      setObstacleLogs([]);
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    try {
      const [ov, attList, obsList] = await Promise.all([
        fetchGtoOverview(),
        fetchGtoAttempts(),
        fetchObstacleLogs(),
      ]);
      setOverview(ov);
      setHistory(attList);
      setObstacleLogs(obsList);
    } catch (err) {
      setErrorMsg(describeGtoError(err));
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void loadPublic();
  }, [loadPublic]);

  useEffect(() => {
    void loadUserData();
  }, [loadUserData]);

  useEffect(() => {
    if (pathname.endsWith('/resources')) {
      setShowResources(true);
      setShowObstacles(false);
    } else if (pathname.endsWith('/individual-obstacles')) {
      setShowObstacles(true);
      setShowResources(false);
      void fetchGtoContent('individual-obstacles')
        .then(setObstaclesCatalog)
        .catch((err) => setErrorMsg(describeGtoError(err)));
    }
  }, [pathname]);

  useEffect(() => {
    if (!routeAttemptId || !user || !pathname.includes('/review/')) return;
    setBusy(true);
    fetchGtoReview(routeAttemptId)
      .then(setActiveReview)
      .catch((err) => setErrorMsg(describeGtoError(err)))
      .finally(() => setBusy(false));
  }, [routeAttemptId, user, pathname]);

  async function handleOpenModule(moduleSlug: GtoModuleSlug) {
    if (moduleSlug === 'individual-obstacles') {
      setBusy(true);
      setErrorMsg(null);
      try {
        const items = await fetchGtoContent('individual-obstacles');
        setObstaclesCatalog(items);
        setShowObstacles(true);
        setShowResources(false);
      } catch (err) {
        setErrorMsg(describeGtoError(err));
      } finally {
        setBusy(false);
      }
      return;
    }
    if (!user) {
      setErrorMsg('Please sign in to start and save a GTO practice attempt.');
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    setActiveReview(null);
    try {
      const [items, attempt] = await Promise.all([
        fetchGtoContent(moduleSlug),
        startGtoAttempt({ moduleSlug }),
      ]);
      setActiveContentItems(items);
      setActiveAttempt(attempt);
    } catch (err) {
      if (err instanceof GtoApiError && err.code === 'ACTIVE_ATTEMPT_EXISTS' && err.existingAttemptId) {
        try {
          const [items, resumed] = await Promise.all([
            fetchGtoContent(moduleSlug),
            resumeGtoAttempt(err.existingAttemptId),
          ]);
          setActiveContentItems(items);
          setActiveAttempt(resumed);
          return;
        } catch (rErr) {
          setErrorMsg(describeGtoError(rErr));
          return;
        }
      }
      setErrorMsg(describeGtoError(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleResume(attempt: { id: string; moduleSlug: GtoModuleSlug }) {
    setBusy(true);
    setErrorMsg(null);
    setActiveReview(null);
    try {
      const [items, resumed] = await Promise.all([
        fetchGtoContent(attempt.moduleSlug),
        resumeGtoAttempt(attempt.id),
      ]);
      setActiveContentItems(items);
      setActiveAttempt(resumed);
    } catch (err) {
      setErrorMsg(describeGtoError(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleOpenReview(attemptId: string) {
    setBusy(true);
    setErrorMsg(null);
    setActiveAttempt(null);
    try {
      const rev = await fetchGtoReview(attemptId);
      setActiveReview(rev);
    } catch (err) {
      setErrorMsg(describeGtoError(err));
    } finally {
      setBusy(false);
    }
  }

  if (activeAttempt) {
    return (
      <GtoAttemptWorkspace
        attempt={activeAttempt}
        contentItems={activeContentItems}
        onBack={() => {
          setActiveAttempt(null);
          void loadUserData();
        }}
        onSubmitted={(submitted) => {
          setActiveAttempt(null);
          void loadUserData();
          void handleOpenReview(submitted.id);
        }}
      />
    );
  }

  if (activeReview) {
    return (
      <GtoReviewView
        review={activeReview}
        onBack={() => {
          setActiveReview(null);
          if (routeAttemptId) navigate('/ssb/gto');
          void loadUserData();
        }}
      />
    );
  }

  if (showObstacles) {
    return (
      <IndividualObstaclesWorkspace
        obstacles={obstaclesCatalog}
        logs={obstacleLogs}
        authenticated={Boolean(user)}
        onBack={() => {
          setShowObstacles(false);
          void loadUserData();
        }}
        onLogCreated={(log) => setObstacleLogs((prev) => [log, ...prev])}
      />
    );
  }

  const cards =
    overview?.modules ??
    instructions.map((meta) => ({
      ...meta,
      status: 'not_started' as GtoCardStatus,
      completedCount: 0,
      draftCount: 0,
      inProgressCount: 0,
      activeAttemptId: null,
      latestAttempt: null,
      contentCount: 0,
    }));

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <Badge tone="olive">ORIGINAL PRACTICE</Badge>
          <Badge tone="saffron">Phase 15</Badge>
          <Badge tone="navy">Day 3–4 GTO Tasks</Badge>
          {user && overview ? (
            <Badge tone="info">Completed: {overview.completedAttempts}</Badge>
          ) : null}
        </div>
        <CardHeader
          title="SSB GTO Tasks & Group Testing"
          subtitle="All nine group testing activities plus curated resources, draft saving, obstacle logs, and self-review."
        />
        <Alert tone="info" title="Honest Practice & Safety Disclaimer">
          {GTO_DISCLAIMER}
        </Alert>

        {!authLoading && !user ? (
          <Alert tone="warning" title="Sign in required for personal saves" className="mt-3">
            You can explore all 9 GTO module guides and resources publicly. Please{' '}
            <Link to="/auth/login" className="font-semibold underline">
              sign in
            </Link>{' '}
            to save attempts, obstacle logs, and reflections.
          </Alert>
        ) : null}

        {errorMsg ? (
          <Alert tone="error" title="GTO Module Error" className="mt-3">
            {errorMsg}
          </Alert>
        ) : null}

        <div className="mt-3 flex flex-wrap gap-2">
          <Button
            variant={!showResources ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setShowResources(false)}
          >
            <Users className="h-4 w-4" aria-hidden="true" />
            All 9 GTO Tasks
          </Button>
          <Button
            variant={showResources ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setShowResources(true)}
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            GTO Resources
          </Button>
        </div>
      </Card>

      {showResources ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {resources.map((res) => {
            const b = RESOURCE_BADGE[res.category];
            return (
              <Card key={res.id}>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <h2 className="font-semibold text-navy-900">{res.title}</h2>
                  <Badge tone={b.tone}>{b.label}</Badge>
                </div>
                <p className="text-xs font-medium text-slate-500 mb-1">{res.topic}</p>
                <p className="text-sm text-slate-700">{res.description}</p>
                {res.url ? (
                  <a
                    href={res.url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-navy-700 hover:underline"
                  >
                    Visit Official Site
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                ) : null}
              </Card>
            );
          })}
        </div>
      ) : loading ? (
        <Card>
          <p className="text-sm text-slate-600">Loading your GTO dashboard from server...</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {cards.map((card) => {
            const badgeInfo = STATUS_BADGE[card.status];
            return (
              <Card key={card.moduleSlug} className="flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <Badge tone="navy">{card.shortName}</Badge>
                    <Badge tone={badgeInfo.tone}>{badgeInfo.label}</Badge>
                  </div>
                  <h2 className="font-bold text-navy-900 mb-1">{card.title}</h2>
                  <p className="text-xs text-slate-600 mb-2">{card.description}</p>
                  <p className="text-xs text-slate-500 mb-2">
                    {card.difficulty} · ~{card.estimatedMinutes} min
                    {user ? ` · Completed: ${card.completedCount}` : ''}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {card.activeAttemptId ? (
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={busy}
                      onClick={() => void handleResume({ id: card.activeAttemptId!, moduleSlug: card.moduleSlug })}
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      Resume
                    </Button>
                  ) : (
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={busy || (!user && card.moduleSlug !== 'individual-obstacles')}
                      onClick={() => void handleOpenModule(card.moduleSlug)}
                    >
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      {card.moduleSlug === 'individual-obstacles' ? 'Open Log' : `Start ${card.shortName}`}
                    </Button>
                  )}
                  {card.latestAttempt && card.latestAttempt.status === 'submitted' ? (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={busy}
                      onClick={() => void handleOpenReview(card.latestAttempt!.id)}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Review
                    </Button>
                  ) : null}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {user && !showResources ? (
        <Card>
          <CardHeader
            title="GTO Attempt History"
            subtitle="All attempts restored from the MongoDB-backed API (no fabricated history)."
          />
          {history.length === 0 ? (
            <EmptyState
              title="No GTO attempts yet"
              description="Start any GTO practice task above to record your planning and reflections."
            />
          ) : (
            <div className="space-y-2 text-sm">
              {history.map((att) => (
                <div
                  key={att.id}
                  className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2"
                >
                  <div className="flex items-center gap-2">
                    <History className="h-4 w-4 text-slate-500" aria-hidden="true" />
                    <span className="font-medium text-navy-900">{att.title}</span>
                    <span className="text-xs text-slate-500">({att.wordCount} words)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone={att.status === 'submitted' ? 'olive' : 'saffron'}>{att.status}</Badge>
                    {att.status === 'in_progress' ? (
                      <Button variant="primary" size="sm" onClick={() => void handleResume(att)}>
                        Resume
                      </Button>
                    ) : (
                      <Button variant="outline" size="sm" onClick={() => void handleOpenReview(att.id)}>
                        Review
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      ) : null}
    </div>
  );
}
