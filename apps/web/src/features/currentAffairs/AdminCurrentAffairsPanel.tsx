import { useCallback, useEffect, useState } from 'react';
import {
  CA_VERIFICATION_STATUSES,
  CURRENT_AFFAIRS_CATEGORIES,
  createCurrentAffairsEntrySchema,
  type CaVerificationStatus,
  type CurrentAffairsCategory,
  type CurrentAffairsCoverageDTO,
  type CurrentAffairsEntryDTO,
} from '@cdsima/shared';
import { Alert, Badge, Button, Card, CardHeader, Input } from '../../components/ui/index.js';

interface AdminCurrentAffairsPanelProps {
  isAdmin: boolean;
}

export function AdminCurrentAffairsPanel({ isAdmin }: AdminCurrentAffairsPanelProps) {
  const [coverage, setCoverage] = useState<CurrentAffairsCoverageDTO | null>(null);
  const [items, setItems] = useState<CurrentAffairsEntryDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ tone: 'success' | 'error'; message: string } | null>(null);

  // Create form
  const [title, setTitle] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [publicationDate, setPublicationDate] = useState('');
  const [category, setCategory] = useState<CurrentAffairsCategory>('Defence News');
  const [summary, setSummary] = useState('');
  const [examRelevance, setExamRelevance] = useState('');
  const [sourceName, setSourceName] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [verificationStatus, setVerificationStatus] = useState<CaVerificationStatus>('needs_review');
  const [isPublished, setIsPublished] = useState(false);

  // Edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editSummary, setEditSummary] = useState('');
  const [editVerification, setEditVerification] = useState<CaVerificationStatus>('needs_review');
  const [editPublished, setEditPublished] = useState(false);

  // Bulk import & delete confirmation state
  const [bulkJson, setBulkJson] = useState('');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [covRes, listRes] = await Promise.all([
        fetch('/api/current-affairs/coverage', { credentials: 'include' }),
        fetch('/api/current-affairs/admin/list?limit=25', { credentials: 'include' }),
      ]);
      if (covRes.ok) {
        const data = (await covRes.json()) as { coverage: CurrentAffairsCoverageDTO };
        setCoverage(data.coverage);
      }
      if (listRes.ok) {
        const data = (await listRes.json()) as { items: CurrentAffairsEntryDTO[] };
        setItems(data.items ?? []);
      }
    } catch {
      setNotice({ tone: 'error', message: 'Unable to load current affairs CMS data.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    const parsed = createCurrentAffairsEntrySchema.safeParse({
      title: title.trim(),
      eventDate: eventDate.trim(),
      publicationDate: publicationDate.trim() || eventDate.trim(),
      category,
      summary: summary.trim(),
      examRelevance: examRelevance.trim(),
      keyFacts: [],
      sourceName: sourceName.trim(),
      sourceUrl: sourceUrl.trim(),
      verificationStatus,
      isPublished,
    });
    if (!parsed.success) {
      setNotice({ tone: 'error', message: parsed.error.issues[0]?.message ?? 'Invalid entry.' });
      return;
    }
    setBusy(true);
    try {
      const res = await fetch('/api/current-affairs/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(parsed.data),
      });
      const data = (await res.json()) as { error?: { message?: string } };
      if (!res.ok) {
        setNotice({ tone: 'error', message: data.error?.message ?? 'Failed to add entry.' });
        return;
      }
      setNotice({ tone: 'success', message: 'Current affairs entry saved.' });
      setTitle('');
      setSummary('');
      setExamRelevance('');
      await loadData();
    } catch {
      setNotice({ tone: 'error', message: 'Network error while saving entry.' });
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingId) return;
    setNotice(null);
    setBusy(true);
    try {
      const res = await fetch(`/api/current-affairs/admin/${encodeURIComponent(editingId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          title: editTitle.trim(),
          summary: editSummary.trim(),
          verificationStatus: editVerification,
          isPublished: editPublished,
        }),
      });
      const data = (await res.json()) as { error?: { message?: string } };
      if (!res.ok) {
        setNotice({ tone: 'error', message: data.error?.message ?? 'Update failed.' });
        return;
      }
      setNotice({ tone: 'success', message: 'Entry updated.' });
      setEditingId(null);
      await loadData();
    } catch {
      setNotice({ tone: 'error', message: 'Network error while updating entry.' });
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(id: string) {
    setNotice(null);
    setBusy(true);
    try {
      const res = await fetch(`/api/current-affairs/admin/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!res.ok) {
        setNotice({ tone: 'error', message: 'Failed to delete entry.' });
        return;
      }
      setNotice({ tone: 'success', message: 'Entry deleted.' });
      setPendingDeleteId(null);
      await loadData();
    } catch {
      setNotice({ tone: 'error', message: 'Network error while deleting entry.' });
    } finally {
      setBusy(false);
    }
  }

  async function handleBulkImport() {
    setNotice(null);
    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(bulkJson);
    } catch {
      setNotice({ tone: 'error', message: 'Bulk import must be a valid JSON array.' });
      return;
    }
    if (!Array.isArray(parsedJson) || parsedJson.length === 0) {
      setNotice({ tone: 'error', message: 'Provide a non-empty JSON array of current affairs entries.' });
      return;
    }
    setBusy(true);
    try {
      const res = await fetch('/api/current-affairs/admin/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ items: parsedJson }),
      });
      const data = (await res.json()) as {
        summary?: { created: number; skippedDuplicates: number; errors: Array<{ index: number; message: string }> };
        error?: { message?: string };
      };
      if (!res.ok || !data.summary) {
        setNotice({ tone: 'error', message: data.error?.message ?? 'Bulk import validation failed.' });
        return;
      }
      setNotice({
        tone: 'success',
        message: `Imported ${data.summary.created} entry(ies), skipped ${data.summary.skippedDuplicates} duplicate(s), ${data.summary.errors.length} error(s).`,
      });
      setBulkJson('');
      await loadData();
    } catch {
      setNotice({ tone: 'error', message: 'Network error during bulk import.' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="space-y-5">
      <CardHeader
        title="Current Affairs CMS & Coverage"
        subtitle="Manage verified official current-affairs records. Unverified entries cannot be published."
      />

      {notice ? <Alert tone={notice.tone}>{notice.message}</Alert> : null}

      {coverage ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-3">
            <p className="text-xs text-[var(--text-muted)]">Total DB Entries</p>
            <p className="text-xl font-bold text-[var(--text-heading)]">{coverage.total}</p>
          </div>
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-3">
            <p className="text-xs text-[var(--text-muted)]">Verified</p>
            <p className="text-xl font-bold text-olive-700">{coverage.verified}</p>
          </div>
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-3">
            <p className="text-xs text-[var(--text-muted)]">Published</p>
            <p className="text-xl font-bold text-[var(--text-heading)]">{coverage.published}</p>
          </div>
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-3">
            <p className="text-xs text-[var(--text-muted)]">Pending Verification</p>
            <p className="text-xl font-bold text-saffron-600">{coverage.pendingVerification}</p>
          </div>
        </div>
      ) : null}

      <form onSubmit={(e) => void handleCreate(e)} className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
        <h3 className="text-sm font-semibold text-[var(--text-heading)]">Add Current Affairs Entry</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <Input label="Title" name="caTitle" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Official announcement title" />
          <Input label="Event Date" name="caEventDate" value={eventDate} onChange={(e) => setEventDate(e.target.value)} placeholder="YYYY-MM-DD" />
          <Input label="Publication Date" name="caPubDate" value={publicationDate} onChange={(e) => setPublicationDate(e.target.value)} placeholder="YYYY-MM-DD" />
          <div className="text-sm">
            <label htmlFor="ca-cat" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Category</label>
            <select id="ca-cat" value={category} onChange={(e) => setCategory(e.target.value as CurrentAffairsCategory)} className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-muted)] px-2.5 py-2">
              {CURRENT_AFFAIRS_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input label="Summary" name="caSummary" value={summary} onChange={(e) => setSummary(e.target.value)} />
          <Input label="Exam Relevance" name="caRel" value={examRelevance} onChange={(e) => setExamRelevance(e.target.value)} />
          <Input label="Source Name" name="caSrcName" value={sourceName} onChange={(e) => setSourceName(e.target.value)} placeholder="e.g. PIB / MoD" />
          <Input label="Source URL" name="caSrcUrl" value={sourceUrl} onChange={(e) => setSourceUrl(e.target.value)} placeholder="https://pib.gov.in/..." />
        </div>
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <div>
            <label htmlFor="ca-verif" className="block font-medium text-[var(--text-secondary)] mb-1">Verification</label>
            <select id="ca-verif" value={verificationStatus} onChange={(e) => setVerificationStatus(e.target.value as CaVerificationStatus)} className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-muted)] px-2.5 py-1.5">
              {CA_VERIFICATION_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <label className="flex items-center gap-2 pt-4 font-medium">
            <input type="checkbox" checked={isPublished} onChange={(e) => setIsPublished(e.target.checked)} />
            Publish immediately
          </label>
          <div className="pt-4">
            <Button type="submit" size="sm" disabled={busy} isLoading={busy}>Save Entry</Button>
          </div>
        </div>
      </form>

      {editingId ? (
        <form onSubmit={(e) => void handleSaveEdit(e)} className="space-y-3 rounded-lg border border-[var(--accent-secondary)] bg-[var(--bg-surface-muted)] p-4 text-xs">
          <div className="flex justify-between items-center">
            <h4 className="font-semibold">Edit Entry</h4>
            <Button type="button" size="sm" variant="outline" onClick={() => setEditingId(null)}>Cancel</Button>
          </div>
          <Input label="Title" name="editCaTitle" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} />
          <Input label="Summary" name="editCaSummary" value={editSummary} onChange={(e) => setEditSummary(e.target.value)} />
          <div className="flex flex-wrap items-center gap-4">
            <select aria-label="Edit verification" value={editVerification} onChange={(e) => setEditVerification(e.target.value as CaVerificationStatus)} className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1.5">
              {CA_VERIFICATION_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={editPublished} onChange={(e) => setEditPublished(e.target.checked)} />
              Published
            </label>
            <Button type="submit" size="sm" disabled={busy}>Save Changes</Button>
          </div>
        </form>
      ) : null}

      <div className="space-y-2 border-t border-[var(--border-subtle)] pt-4">
        <h3 className="text-sm font-semibold text-[var(--text-heading)]">Bulk JSON Import</h3>
        <textarea
          aria-label="Current Affairs bulk import JSON"
          rows={3}
          value={bulkJson}
          onChange={(e) => setBulkJson(e.target.value)}
          placeholder='[{"title":"...","eventDate":"2026-05-01","publicationDate":"2026-05-01","category":"Defence News","summary":"...","examRelevance":"...","sourceName":"PIB","sourceUrl":"https://pib.gov.in/...","verificationStatus":"needs_review","isPublished":false}]'
          className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-muted)] p-2.5 text-xs font-mono text-[var(--text-primary)]"
        />
        <Button type="button" size="sm" variant="outline" disabled={busy || !bulkJson.trim()} onClick={() => void handleBulkImport()}>
          Import JSON Array
        </Button>
      </div>

      <div className="space-y-2 border-t border-[var(--border-subtle)] pt-4">
        <h3 className="text-sm font-semibold text-[var(--text-heading)]">
          Database Entries ({loading ? 'Loading…' : items.length})
        </h3>
        {items.map((item) => (
          <div key={item.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap gap-1.5 mb-1">
                <Badge tone="navy">{item.category}</Badge>
                <Badge tone="neutral">{item.eventDate}</Badge>
                <Badge tone={item.verificationStatus === 'verified' ? 'olive' : 'saffron'}>{item.verificationStatus}</Badge>
                <Badge tone={item.isPublished ? 'olive' : 'neutral'}>{item.isPublished ? 'Published' : 'Draft'}</Badge>
              </div>
              <p className="truncate font-medium text-[var(--text-primary)]">{item.title}</p>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => {
                setEditingId(item.id);
                setEditTitle(item.title);
                setEditSummary(item.summary);
                setEditVerification(item.verificationStatus);
                setEditPublished(item.isPublished);
              }}>Edit</Button>
              {isAdmin ? (
                pendingDeleteId === item.id ? (
                  <div className="flex gap-1.5">
                    <Button size="sm" variant="danger" disabled={busy} onClick={() => void handleDelete(item.id)}>
                      Confirm Delete
                    </Button>
                    <Button size="sm" variant="outline" disabled={busy} onClick={() => setPendingDeleteId(null)}>
                      Cancel
                    </Button>
                  </div>
                ) : (
                  <Button size="sm" variant="danger" disabled={busy} onClick={() => setPendingDeleteId(item.id)}>
                    Delete
                  </Button>
                )
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
