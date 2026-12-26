import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { NotificationDTO } from '@cdsima/shared';
import { Bell, CheckCheck, Plus, X } from 'lucide-react';
import { Alert, Badge, Button, Card, CardHeader, EmptyState } from '../components/ui/index.js';
import { useAuth } from '../features/auth/AuthContext.js';
import {
  createNotification,
  describePlatformError,
  dismissNotification,
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../features/platform/platformApi.js';

export function NotificationsPage() {
  const { user, loading: authLoading } = useAuth();
  const [items, setItems] = useState<NotificationDTO[]>([]);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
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
      setItems(await fetchNotifications());
    } catch (err) {
      setErrorMsg(describePlatformError(err));
    }
  }, [user]);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleCreateReminder() {
    if (!user || title.trim().length < 2 || message.trim().length < 2) {
      setErrorMsg('Enter both a reminder title and message.');
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    try {
      const created = await createNotification({
        title: title.trim(),
        message: message.trim(),
        notificationType: 'reminder',
      });
      setItems((prev) => [created, ...prev]);
      setTitle('');
      setMessage('');
    } catch (err) {
      setErrorMsg(describePlatformError(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleMarkRead(id: string) {
    try {
      await markNotificationRead(id);
      setItems((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
    } catch (err) {
      setErrorMsg(describePlatformError(err));
    }
  }

  async function handleMarkAllRead() {
    try {
      await markAllNotificationsRead();
      setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (err) {
      setErrorMsg(describePlatformError(err));
    }
  }

  async function handleDismiss(id: string) {
    try {
      await dismissNotification(id);
      setItems((prev) => prev.filter((n) => n.id !== id));
    } catch (err) {
      setErrorMsg(describePlatformError(err));
    }
  }

  const unread = items.filter((n) => !n.isRead).length;

  return (
    <div className="space-y-5">
      <Card padding="lg" className="border-t-4 border-t-navy-900">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <Badge tone="navy">In-App Only</Badge>
            <Bell className="h-4 w-4 text-navy-900" aria-hidden="true" />
          </div>
          {user && unread > 0 ? (
            <Button variant="outline" size="sm" onClick={() => void handleMarkAllRead()}>
              <CheckCheck className="h-4 w-4" aria-hidden="true" /> Mark All Read ({unread})
            </Button>
          ) : null}
        </div>
        <CardHeader title="Notifications & Reminders" subtitle="In-app reminders only (email/push notifications are not configured)." />
        {!authLoading && !user ? (
          <Alert tone="warning" title="Sign in required">
            Please <Link to="/auth/login" className="font-semibold underline">sign in</Link> to manage your notifications.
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
            <CardHeader title="Add Personal Reminder" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
              <input aria-label="Reminder title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Reminder title" className="rounded border border-slate-300 px-2.5 py-1.5" />
              <input aria-label="Reminder message" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Short message" className="rounded border border-slate-300 px-2.5 py-1.5" />
            </div>
            <Button variant="primary" size="sm" className="mt-2" disabled={busy} onClick={() => void handleCreateReminder()}>
              <Plus className="h-4 w-4" aria-hidden="true" /> Create Reminder
            </Button>
          </Card>

          <Card>
            <CardHeader title={`Notifications (${items.length})`} />
            {items.length === 0 ? (
              <EmptyState title="All caught up" description="No active notifications." />
            ) : (
              <div className="space-y-2 text-sm">
                {items.map((n) => (
                  <div key={n.id} className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3 ${n.isRead ? 'border-slate-200 bg-white' : 'border-navy-200 bg-sky-50'}`}>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-navy-900">{n.title}</p>
                        {!n.isRead ? <Badge tone="saffron">Unread</Badge> : null}
                      </div>
                      <p className="text-xs text-slate-700 mt-0.5">{n.message}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {!n.isRead ? (
                        <Button variant="outline" size="sm" onClick={() => void handleMarkRead(n.id)}>Mark Read</Button>
                      ) : null}
                      <Button variant="outline" size="sm" aria-label={`Dismiss ${n.title}`} onClick={() => void handleDismiss(n.id)}>
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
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
