import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  adminCreateMockTestSchema,
  MOCK_TEST_CATEGORIES,
  type AdminMockTestItemDTO,
  type MockTestCategory,
  type QuestionSummaryDTO,
} from '@cdsima/shared';
import { Eye, Pencil, X } from 'lucide-react';
import { Alert, Badge, Button, Card, CardHeader, Input } from '../../components/ui/index.js';

interface AdminMockTestPanelProps {
  isAdmin: boolean;
}

export function AdminMockTestPanel({ isAdmin }: AdminMockTestPanelProps) {
  const [tests, setTests] = useState<AdminMockTestItemDTO[]>([]);
  const [availableQuestions, setAvailableQuestions] = useState<QuestionSummaryDTO[]>([]);
  const [qSearch, setQSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ tone: 'success' | 'error'; message: string } | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [previewTest, setPreviewTest] = useState<AdminMockTestItemDTO | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [instructions, setInstructions] = useState(
    'Answer all questions carefully. Negative marking applies as configured.',
  );
  const [category, setCategory] = useState<MockTestCategory>('custom');
  const [durationMinutes, setDurationMinutes] = useState('30');
  const [negativeFactor, setNegativeFactor] = useState('0.3333');
  const [selectedQuestionIds, setSelectedQuestionIds] = useState<string[]>([]);
  const [manualQuestionIds, setManualQuestionIds] = useState('');
  const [isPublished, setIsPublished] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [testsRes, qRes] = await Promise.all([
        fetch('/api/mock-tests/admin/list', { credentials: 'include' }),
        fetch('/api/questions?limit=50', { credentials: 'include' }),
      ]);
      if (testsRes.ok) {
        const data = (await testsRes.json()) as { items?: AdminMockTestItemDTO[] };
        setTests(data.items ?? []);
      } else {
        setNotice({ tone: 'error', message: 'Unable to load mock tests.' });
      }
      if (qRes.ok) {
        const qData = (await qRes.json()) as { items?: QuestionSummaryDTO[] };
        setAvailableQuestions(qData.items ?? []);
      }
    } catch {
      setNotice({ tone: 'error', message: 'Network error while loading mock tests.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  function resetForm() {
    setEditingId(null);
    setTitle('');
    setDescription('');
    setInstructions('Answer all questions carefully. Negative marking applies as configured.');
    setCategory('custom');
    setDurationMinutes('30');
    setNegativeFactor('0.3333');
    setSelectedQuestionIds([]);
    setManualQuestionIds('');
    setIsPublished(false);
  }

  function startEdit(test: AdminMockTestItemDTO) {
    setEditingId(test.id);
    setTitle(test.title);
    setDescription(test.description);
    setInstructions(test.instructions || 'Answer all questions carefully.');
    setCategory(test.category);
    setDurationMinutes(String(Math.max(1, Math.round(test.durationSeconds / 60))));
    setNegativeFactor(String(test.negativeMarkingFactor));
    setSelectedQuestionIds(test.questionIds);
    setManualQuestionIds('');
    setIsPublished(test.isPublished);
    setNotice(null);
  }

  function toggleQuestion(id: string) {
    setSelectedQuestionIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  const combinedQuestionIds = useMemo(() => {
    const manual = manualQuestionIds
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    return Array.from(new Set([...selectedQuestionIds, ...manual]));
  }, [selectedQuestionIds, manualQuestionIds]);

  const filteredQuestions = useMemo(() => {
    const q = qSearch.trim().toLowerCase();
    if (!q) return availableQuestions;
    return availableQuestions.filter((item) =>
      `${item.stemMarkdown} ${item.subjectSlug} ${item.topicName} ${item.id}`.toLowerCase().includes(q),
    );
  }, [availableQuestions, qSearch]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    const payload = {
      title: title.trim(),
      description: description.trim(),
      instructions: instructions.trim(),
      category,
      academyTarget: 'ALL' as const,
      durationSeconds: Math.max(60, Math.round(Number(durationMinutes) * 60)),
      negativeMarkingFactor: Number(negativeFactor),
      questionIds: combinedQuestionIds,
      isOfficialProvenance: false,
      isPublished,
    };

    const parsed = adminCreateMockTestSchema.safeParse(payload);
    if (!parsed.success) {
      setNotice({
        tone: 'error',
        message: parsed.error.issues[0]?.message ?? 'Invalid mock test settings.',
      });
      return;
    }

    setBusy(true);
    try {
      const url = editingId
        ? `/api/mock-tests/admin/${encodeURIComponent(editingId)}`
        : '/api/mock-tests/admin';
      const method = editingId ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(parsed.data),
      });
      const data = (await res.json()) as { error?: { message?: string } };
      if (!res.ok) {
        setNotice({
          tone: 'error',
          message: data.error?.message ?? 'Failed to save mock test.',
        });
        return;
      }
      setNotice({
        tone: 'success',
        message: editingId ? 'Mock test updated.' : 'Mock test created.',
      });
      resetForm();
      await loadData();
    } catch {
      setNotice({ tone: 'error', message: 'Network error while saving mock test.' });
    } finally {
      setBusy(false);
    }
  }

  async function handleTogglePublish(test: AdminMockTestItemDTO) {
    setNotice(null);
    setBusy(true);
    try {
      const res = await fetch(`/api/mock-tests/admin/${encodeURIComponent(test.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ isPublished: !test.isPublished }),
      });
      const data = (await res.json()) as { error?: { message?: string } };
      if (!res.ok) {
        setNotice({ tone: 'error', message: data.error?.message ?? 'Failed to update status.' });
        return;
      }
      setNotice({
        tone: 'success',
        message: !test.isPublished ? 'Test published.' : 'Test unpublished.',
      });
      await loadData();
    } catch {
      setNotice({ tone: 'error', message: 'Network error while updating mock test.' });
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(id: string) {
    setNotice(null);
    setBusy(true);
    try {
      const res = await fetch(`/api/mock-tests/admin/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!res.ok) {
        setNotice({ tone: 'error', message: 'Failed to delete mock test.' });
        return;
      }
      setNotice({ tone: 'success', message: 'Mock test deleted.' });
      setPendingDeleteId(null);
      if (editingId === id) resetForm();
      if (previewTest?.id === id) setPreviewTest(null);
      await loadData();
    } catch {
      setNotice({ tone: 'error', message: 'Network error while deleting mock test.' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="space-y-5">
      <CardHeader
        title="Mock Test CMS"
        subtitle="Create, edit, select questions from the Question Bank, preview, configure duration & negative marking, and publish tests."
      />
      {notice ? <Alert tone={notice.tone}>{notice.message}</Alert> : null}

      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[var(--text-heading)]">
            {editingId ? 'Edit Mock Test' : 'Create New Mock Test'}
          </h3>
          {editingId ? (
            <Button type="button" size="sm" variant="outline" onClick={resetForm}>
              Cancel Edit
            </Button>
          ) : null}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <Input label="Test Title" name="mtTitle" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="GK Practice Mock 1" />
          <div className="text-sm">
            <label htmlFor="mt-cat" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Category</label>
            <select id="mt-cat" value={category} onChange={(e) => setCategory(e.target.value as MockTestCategory)} className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-muted)] px-2.5 py-2">
              {MOCK_TEST_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <Input label="Duration (minutes)" name="mtDur" value={durationMinutes} onChange={(e) => setDurationMinutes(e.target.value)} />
          <Input label="Negative Factor" name="mtNeg" value={negativeFactor} onChange={(e) => setNegativeFactor(e.target.value)} />
        </div>
        <Input label="Description" name="mtDesc" value={description} onChange={(e) => setDescription(e.target.value)} />
        <div className="text-sm">
          <label htmlFor="mt-instr" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
            Instructions
          </label>
          <textarea
            id="mt-instr"
            rows={2}
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-muted)] px-3 py-2 text-xs"
          />
        </div>

        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[var(--text-heading)]">
              Question Selector ({combinedQuestionIds.length} selected)
            </span>
            <input
              type="search"
              aria-label="Filter available questions"
              value={qSearch}
              onChange={(e) => setQSearch(e.target.value)}
              placeholder="Search question bank..."
              className="rounded border border-[var(--border-strong)] px-2.5 py-1 text-xs bg-white"
            />
          </div>
          {filteredQuestions.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">
              No published questions found in the Question Bank picker.
            </p>
          ) : (
            <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
              {filteredQuestions.map((q) => {
                const checked = selectedQuestionIds.includes(q.id);
                return (
                  <label
                    key={q.id}
                    className={[
                      'flex items-start gap-2 rounded border px-2.5 py-1.5 text-xs cursor-pointer',
                      checked
                        ? 'border-navy-900 bg-navy-50/50'
                        : 'border-[var(--border-subtle)] bg-white hover:bg-slate-50',
                    ].join(' ')}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleQuestion(q.id)}
                      className="mt-0.5"
                    />
                    <span className="flex-1">
                      <strong className="text-navy-900 uppercase">{q.subjectSlug}</strong> · {q.topicName} —{' '}
                      {q.stemMarkdown.slice(0, 120)}
                    </span>
                  </label>
                );
              })}
            </div>
          )}
          <Input
            label="Additional Question IDs (optional, comma-separated)"
            name="mtQIds"
            value={manualQuestionIds}
            onChange={(e) => setManualQuestionIds(e.target.value)}
            placeholder="Paste IDs if not listed above"
          />
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs">
          <label className="flex items-center gap-2 font-medium">
            <input type="checkbox" checked={isPublished} onChange={(e) => setIsPublished(e.target.checked)} />
            Publish immediately
          </label>
          <Button type="submit" size="sm" disabled={busy} isLoading={busy}>
            {editingId ? 'Save Changes' : 'Create Mock Test'}
          </Button>
        </div>
      </form>

      {previewTest ? (
        <div
          role="dialog"
          aria-label="Mock test preview"
          className="rounded-lg border-2 border-navy-900 bg-slate-50 p-4 space-y-2"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-navy-900">Preview: {previewTest.title}</h3>
            <button
              type="button"
              aria-label="Close preview"
              onClick={() => setPreviewTest(null)}
              className="rounded p-1 hover:bg-slate-200"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <p className="text-xs text-slate-700">{previewTest.description || 'No description provided.'}</p>
          <div className="flex flex-wrap gap-2 text-xs">
            <Badge tone="navy">{previewTest.category}</Badge>
            <Badge tone="olive">{previewTest.totalQuestions} Questions</Badge>
            <Badge tone="neutral">{Math.round(previewTest.durationSeconds / 60)} minutes</Badge>
            <Badge tone="saffron">Negative: -{previewTest.negativeMarkingFactor}</Badge>
          </div>
          <p className="text-xs text-slate-600">
            <strong>Instructions:</strong> {previewTest.instructions || 'Standard CDS instructions.'}
          </p>
          <p className="text-xs font-mono text-slate-500">
            Assigned IDs: {previewTest.questionIds.length ? previewTest.questionIds.join(', ') : 'None (cannot publish empty test)'}
          </p>
        </div>
      ) : null}

      <div className="space-y-2 border-t border-[var(--border-subtle)] pt-4">
        <h3 className="text-sm font-semibold text-[var(--text-heading)]">
          Configured Mock Tests ({loading ? 'Loading…' : tests.length})
        </h3>
        {tests.length === 0 && !loading ? (
          <p className="text-xs text-[var(--text-muted)]">No mock tests configured in the database yet.</p>
        ) : (
          tests.map((t) => (
            <div key={t.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs">
              <div>
                <div className="flex flex-wrap gap-1.5 mb-1">
                  <Badge tone="navy">{t.category}</Badge>
                  <Badge tone={t.isPublished ? 'olive' : 'saffron'}>{t.isPublished ? 'Published' : 'Draft'}</Badge>
                  <Badge tone="neutral">{t.totalQuestions} Qs · {Math.round(t.durationSeconds / 60)} min</Badge>
                </div>
                <p className="font-medium text-[var(--text-primary)]">{t.title}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="outline" onClick={() => setPreviewTest(t)}>
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  Preview
                </Button>
                <Button size="sm" variant="outline" onClick={() => startEdit(t)}>
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  Edit
                </Button>
                <Button size="sm" variant="outline" disabled={busy} onClick={() => void handleTogglePublish(t)}>
                  {t.isPublished ? 'Unpublish' : 'Publish'}
                </Button>
                {isAdmin ? (
                  pendingDeleteId === t.id ? (
                    <div className="flex gap-1.5">
                      <Button size="sm" variant="danger" disabled={busy} onClick={() => void handleDelete(t.id)}>
                        Confirm Delete
                      </Button>
                      <Button size="sm" variant="outline" disabled={busy} onClick={() => setPendingDeleteId(null)}>
                        Cancel
                      </Button>
                    </div>
                  ) : (
                    <Button size="sm" variant="danger" disabled={busy} onClick={() => setPendingDeleteId(t.id)}>
                      Delete
                    </Button>
                  )
                ) : null}
              </div>
            </div>
          ))
        )}
      </div>
    </Card>
  );
}
