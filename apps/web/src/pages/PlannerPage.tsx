import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  PLANNER_SUBJECTS,
  TASK_PRIORITIES,
  type PlannerSubject,
  type StudyTaskDTO,
  type TaskPriority,
} from '@cdsima/shared';
import { Calendar, CheckCircle2, Plus, Trash2 } from 'lucide-react';
import { Alert, Badge, Button, Card, CardHeader, EmptyState } from '../components/ui/index.js';
import { useAuth } from '../features/auth/AuthContext.js';
import {
  createStudyTask,
  deleteStudyTask,
  describePlatformError,
  fetchStudyTasks,
  updateStudyTask,
} from '../features/platform/platformApi.js';

export function PlannerPage() {
  const { user, loading: authLoading } = useAuth();
  const [tasks, setTasks] = useState<StudyTaskDTO[]>([]);
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState<PlannerSubject>('mathematics');
  const [scheduledDate, setScheduledDate] = useState(new Date().toISOString().slice(0, 10));
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    setErrorMsg(null);
    try {
      setTasks(await fetchStudyTasks());
    } catch (err) {
      setErrorMsg(describePlatformError(err));
    }
  }, [user]);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleAdd() {
    if (!user) return;
    if (title.trim().length < 2) {
      setErrorMsg('Task title must be at least 2 characters.');
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const created = await createStudyTask({
        title: title.trim(),
        subject,
        topic: '',
        scheduledDate,
        priority,
        notes: '',
      });
      setTasks((prev) => [created, ...prev]);
      setTitle('');
      setStatusMsg('Study task added.');
    } catch (err) {
      setErrorMsg(describePlatformError(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleComplete(id: string) {
    setBusy(true);
    try {
      const updated = await updateStudyTask(id, { status: 'completed' });
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
    } catch (err) {
      setErrorMsg(describePlatformError(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(id: string) {
    setBusy(true);
    try {
      await deleteStudyTask(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      setErrorMsg(describePlatformError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <Card padding="lg" className="border-t-4 border-t-navy-900">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <Badge tone="olive">Phase 17</Badge>
          <Badge tone="navy">Study Planner</Badge>
          <Calendar className="h-4 w-4 text-navy-900" aria-hidden="true" />
        </div>
        <CardHeader title="CDS & SSB Study Planner" subtitle="Create, schedule, complete, and manage your personal study tasks." />
        {!authLoading && !user ? (
          <Alert tone="warning" title="Sign in required">
            Please <Link to="/auth/login" className="font-semibold underline">sign in</Link> to save personal study tasks.
          </Alert>
        ) : null}
        {errorMsg ? <Alert tone="error" className="mt-3">{errorMsg}</Alert> : null}
        {statusMsg ? <Alert tone="success" className="mt-3">{statusMsg}</Alert> : null}
      </Card>

      {user ? (
        <>
          <Card>
            <CardHeader title="Add Study Task" />
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-sm">
              <input aria-label="Task title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Revise Trigonometry identities" className="rounded border border-slate-300 px-2.5 py-1.5 sm:col-span-2" />
              <select aria-label="Subject" value={subject} onChange={(e) => setSubject(e.target.value as PlannerSubject)} className="rounded border border-slate-300 bg-white px-2.5 py-1.5">
                {PLANNER_SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <input type="date" aria-label="Scheduled date" value={scheduledDate} onChange={(e) => setScheduledDate(e.target.value)} className="rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <select aria-label="Priority" value={priority} onChange={(e) => setPriority(e.target.value as TaskPriority)} className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm">
                {TASK_PRIORITIES.map((p) => <option key={p} value={p}>Priority: {p}</option>)}
              </select>
              <Button variant="primary" size="sm" disabled={busy} onClick={() => void handleAdd()}>
                <Plus className="h-4 w-4" aria-hidden="true" /> Add Task
              </Button>
            </div>
          </Card>

          <Card>
            <CardHeader title={`Your Study Tasks (${tasks.length})`} />
            {tasks.length === 0 ? (
              <EmptyState title="No study tasks yet" description="Add your first task above to plan your preparation." />
            ) : (
              <div className="space-y-2 text-sm">
                {tasks.map((t) => (
                  <div key={t.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                    <div>
                      <p className={`font-medium ${t.status === 'completed' ? 'line-through text-slate-400' : 'text-navy-900'}`}>{t.title}</p>
                      <p className="text-xs text-slate-500">{t.subject} · {t.scheduledDate} · {t.priority}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {t.status !== 'completed' ? (
                        <Button variant="outline" size="sm" disabled={busy} onClick={() => void handleComplete(t.id)}>
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Complete
                        </Button>
                      ) : (
                        <Badge tone="olive">Completed</Badge>
                      )}
                      <Button variant="outline" size="sm" aria-label={`Delete ${t.title}`} disabled={busy} onClick={() => void handleDelete(t.id)}>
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
