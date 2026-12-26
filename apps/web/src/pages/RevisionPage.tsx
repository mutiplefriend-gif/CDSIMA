import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  PLANNER_SUBJECTS,
  type PlannerSubject,
  type RevisionConfidence,
  type RevisionItemDTO,
} from '@cdsima/shared';
import { CheckCircle2, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { Alert, Badge, Button, Card, CardHeader, EmptyState } from '../components/ui/index.js';
import { useAuth } from '../features/auth/AuthContext.js';
import {
  createRevisionItem,
  deleteRevisionItem,
  describePlatformError,
  fetchRevisionItems,
  updateRevisionItem,
} from '../features/platform/platformApi.js';

export function RevisionPage() {
  const { user, loading: authLoading } = useAuth();
  const [items, setItems] = useState<RevisionItemDTO[]>([]);
  const [topicTitle, setTopicTitle] = useState('');
  const [subject, setSubject] = useState<PlannerSubject>('gk');
  const [nextDate, setNextDate] = useState(new Date().toISOString().slice(0, 10));
  const [confidence, setConfidence] = useState<RevisionConfidence>('medium');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!user) {
      setItems([]);
      setErrorMsg(null);
      return;
    }
    setErrorMsg(null);
    try {
      setItems(await fetchRevisionItems());
    } catch (err) {
      setErrorMsg(describePlatformError(err));
    }
  }, [user]);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleAdd() {
    if (!user || topicTitle.trim().length < 2) {
      setErrorMsg('Enter a topic title (at least 2 characters).');
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    try {
      const created = await createRevisionItem({
        topicTitle: topicTitle.trim(),
        subject,
        sourceModule: 'manual',
        nextReviewDate: nextDate,
        intervalDays: 1,
        confidence,
        isBookmarked: false,
        notes: '',
      });
      setItems((prev) => [created, ...prev]);
      setTopicTitle('');
    } catch (err) {
      setErrorMsg(describePlatformError(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleMarkReviewed(id: string) {
    setBusy(true);
    try {
      const updated = await updateRevisionItem(id, { markReviewed: true });
      setItems((prev) => prev.map((it) => (it.id === id ? updated : it)));
    } catch (err) {
      setErrorMsg(describePlatformError(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(id: string) {
    setBusy(true);
    try {
      await deleteRevisionItem(id);
      setItems((prev) => prev.filter((it) => it.id !== id));
    } catch (err) {
      setErrorMsg(describePlatformError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <Card padding="lg" className="border-t-4 border-t-olive-700">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <Badge tone="navy">Revision Centre</Badge>
          <RotateCcw className="h-4 w-4 text-olive-700" aria-hidden="true" />
        </div>
        <CardHeader title="Spaced Revision Centre" subtitle="Track due topics, confidence, and progressive revision intervals." />
        {!authLoading && !user ? (
          <Alert tone="warning" title="Sign in required">
            Please <Link to="/auth/login" className="font-semibold underline">sign in</Link> to manage your revision list.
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

      {user ? (
        <>
          <Card>
            <CardHeader title="Add Revision Topic" />
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-sm">
              <input aria-label="Revision topic" value={topicTitle} onChange={(e) => setTopicTitle(e.target.value)} placeholder="Topic title" className="rounded border border-slate-300 px-2.5 py-1.5 sm:col-span-2" />
              <select aria-label="Revision subject" value={subject} onChange={(e) => setSubject(e.target.value as PlannerSubject)} className="rounded border border-slate-300 bg-white px-2.5 py-1.5">
                {PLANNER_SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <input type="date" aria-label="Next review date" value={nextDate} onChange={(e) => setNextDate(e.target.value)} className="rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              <select aria-label="Confidence" value={confidence} onChange={(e) => setConfidence(e.target.value as RevisionConfidence)} className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm">
                <option value="low">Confidence: Low</option>
                <option value="medium">Confidence: Medium</option>
                <option value="high">Confidence: High</option>
              </select>
              <Button variant="primary" size="sm" disabled={busy} onClick={() => void handleAdd()}>
                <Plus className="h-4 w-4" aria-hidden="true" /> Add Topic
              </Button>
            </div>
          </Card>

          <Card>
            <CardHeader title={`Revision Queue (${items.length})`} />
            {items.length === 0 ? (
              <EmptyState title="No revision topics yet" description="Add weak or important topics above to schedule spaced reviews." />
            ) : (
              <div className="space-y-2 text-sm">
                {items.map((it) => (
                  <div key={it.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                    <div>
                      <p className="font-medium text-navy-900">{it.topicTitle}</p>
                      <p className="text-xs text-slate-500">{it.subject} · Next: {it.nextReviewDate} · Interval: {it.intervalDays}d · Reviews: {it.reviewCount}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge tone={it.status === 'reviewed' ? 'olive' : 'saffron'}>{it.status}</Badge>
                      <Button variant="outline" size="sm" disabled={busy} onClick={() => void handleMarkReviewed(it.id)}>
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Mark Reviewed
                      </Button>
                      <Button variant="outline" size="sm" aria-label={`Delete ${it.topicTitle}`} disabled={busy} onClick={() => void handleDelete(it.id)}>
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </>
      ) : null}
    </div>
  );
}
