import { useCallback, useEffect, useState } from 'react';
import {
  adminCreateQuestionSchema,
  type AdminQuestionItemDTO,
  type OptionLabel,
  type QuestionCoverageDTO,
  type QuestionDifficulty,
  type QuestionSourceType,
  type QuestionSubjectSlug,
  type VerificationStatus,
} from '@cdsima/shared';
import { Alert, Badge, Button, Card, CardHeader, Input } from '../../components/ui/index.js';

interface AdminQuestionBankPanelProps {
  isAdmin: boolean;
}

export function AdminQuestionBankPanel({ isAdmin }: AdminQuestionBankPanelProps) {
  const [coverage, setCoverage] = useState<QuestionCoverageDTO | null>(null);
  const [items, setItems] = useState<AdminQuestionItemDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ tone: 'success' | 'error'; message: string } | null>(null);

  // Create form state
  const [subjectSlug, setSubjectSlug] = useState<QuestionSubjectSlug>('gk');
  const [topicSlug, setTopicSlug] = useState('');
  const [topicName, setTopicName] = useState('');
  const [sourceType, setSourceType] = useState<QuestionSourceType>('practice');
  const [difficulty, setDifficulty] = useState<QuestionDifficulty>('cds_level');
  const [examYear, setExamYear] = useState('');
  const [examSession, setExamSession] = useState<'I' | 'II' | ''>('');
  const [verificationStatus, setVerificationStatus] = useState<VerificationStatus>('under_review');
  const [sourceReference, setSourceReference] = useState('');
  const [stemMarkdown, setStemMarkdown] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [correctOption, setCorrectOption] = useState<OptionLabel>('A');
  const [explanationMarkdown, setExplanationMarkdown] = useState('');
  const [isPublished, setIsPublished] = useState(false);

  // Bulk import state
  const [bulkJson, setBulkJson] = useState('');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  // Edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editStem, setEditStem] = useState('');
  const [editExplanation, setEditExplanation] = useState('');
  const [editTopicName, setEditTopicName] = useState('');
  const [editSourceRef, setEditSourceRef] = useState('');
  const [editVerification, setEditVerification] = useState<VerificationStatus>('under_review');
  const [editExamYear, setEditExamYear] = useState('');
  const [editExamSession, setEditExamSession] = useState<'I' | 'II' | ''>('');
  const [editIsPublished, setEditIsPublished] = useState(false);

  function startEdit(item: AdminQuestionItemDTO) {
    setEditingId(item.id);
    setEditStem(item.stemMarkdown);
    setEditExplanation(item.explanationMarkdown);
    setEditTopicName(item.topicName);
    setEditSourceRef(item.sourceReference ?? '');
    setEditVerification(item.verificationStatus);
    setEditExamYear(item.examYear ? String(item.examYear) : '');
    setEditExamSession(item.examSession ?? '');
    setEditIsPublished(item.isPublished);
    setNotice(null);
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingId) return;
    setNotice(null);
    setBusy(true);
    try {
      const res = await fetch(`/api/questions/admin/${encodeURIComponent(editingId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          stemMarkdown: editStem.trim(),
          explanationMarkdown: editExplanation.trim(),
          topicName: editTopicName.trim(),
          sourceReference: editSourceRef.trim() || null,
          verificationStatus: editVerification,
          examYear: editExamYear.trim() ? Number(editExamYear.trim()) : null,
          examSession: editExamSession || null,
          isPublished: editIsPublished,
        }),
      });
      const data = (await res.json()) as { error?: { message?: string } };
      if (!res.ok) {
        setNotice({ tone: 'error', message: data.error?.message ?? 'Failed to update question.' });
        return;
      }
      setNotice({ tone: 'success', message: 'Question updated successfully.' });
      setEditingId(null);
      await loadData();
    } catch {
      setNotice({ tone: 'error', message: 'Network error while updating question.' });
    } finally {
      setBusy(false);
    }
  }

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [covRes, listRes] = await Promise.all([
        fetch('/api/questions/admin/coverage', { credentials: 'include' }),
        fetch('/api/questions/admin/list?limit=25', { credentials: 'include' }),
      ]);
      if (covRes.ok) {
        const covData = (await covRes.json()) as { coverage: QuestionCoverageDTO };
        setCoverage(covData.coverage);
      }
      if (listRes.ok) {
        const listData = (await listRes.json()) as { items: AdminQuestionItemDTO[] };
        setItems(listData.items ?? []);
      }
    } catch {
      setNotice({ tone: 'error', message: 'Unable to load question bank data.' });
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

    const payload = {
      subjectSlug,
      topicSlug: topicSlug.trim(),
      topicName: topicName.trim(),
      sourceType,
      difficulty,
      examYear: examYear.trim() ? Number(examYear.trim()) : null,
      examSession: examSession || null,
      academyScope: 'ALL' as const,
      stemMarkdown: stemMarkdown.trim(),
      options: [
        { label: 'A' as const, text: optA.trim() },
        { label: 'B' as const, text: optB.trim() },
        { label: 'C' as const, text: optC.trim() },
        { label: 'D' as const, text: optD.trim() },
      ],
      correctOption,
      explanationMarkdown: explanationMarkdown.trim(),
      verificationStatus,
      sourceReference: sourceReference.trim() || null,
      isPublished,
    };

    const parsed = adminCreateQuestionSchema.safeParse(payload);
    if (!parsed.success) {
      setNotice({
        tone: 'error',
        message: parsed.error.issues[0]?.message ?? 'Please check the question fields.',
      });
      return;
    }

    setBusy(true);
    try {
      const res = await fetch('/api/questions/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(parsed.data),
      });
      const data = (await res.json()) as { error?: { message?: string } };
      if (!res.ok) {
        setNotice({ tone: 'error', message: data.error?.message ?? 'Failed to add question.' });
        return;
      }
      setNotice({ tone: 'success', message: 'Question added to the database.' });
      setStemMarkdown('');
      setOptA('');
      setOptB('');
      setOptC('');
      setOptD('');
      setExplanationMarkdown('');
      await loadData();
    } catch {
      setNotice({ tone: 'error', message: 'Network error while creating question.' });
    } finally {
      setBusy(false);
    }
  }

  async function handleTogglePublish(item: AdminQuestionItemDTO) {
    setNotice(null);
    setBusy(true);
    try {
      const res = await fetch(`/api/questions/admin/${encodeURIComponent(item.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ isPublished: !item.isPublished }),
      });
      const data = (await res.json()) as { error?: { message?: string } };
      if (!res.ok) {
        setNotice({ tone: 'error', message: data.error?.message ?? 'Failed to update status.' });
        return;
      }
      setNotice({
        tone: 'success',
        message: !item.isPublished ? 'Question published.' : 'Question unpublished.',
      });
      await loadData();
    } catch {
      setNotice({ tone: 'error', message: 'Network error while updating question.' });
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(id: string) {
    setNotice(null);
    setBusy(true);
    try {
      const res = await fetch(`/api/questions/admin/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      const data = (await res.json()) as { error?: { message?: string } };
      if (!res.ok) {
        setNotice({ tone: 'error', message: data.error?.message ?? 'Failed to delete question.' });
        return;
      }
      setNotice({ tone: 'success', message: 'Question deleted.' });
      setPendingDeleteId(null);
      await loadData();
    } catch {
      setNotice({ tone: 'error', message: 'Network error while deleting question.' });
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
      setNotice({ tone: 'error', message: 'Bulk import must be valid JSON array of questions.' });
      return;
    }
    const itemsArray = Array.isArray(parsedJson) ? parsedJson : null;
    if (!itemsArray || itemsArray.length === 0) {
      setNotice({ tone: 'error', message: 'Provide a non-empty JSON array of question objects.' });
      return;
    }
    setBusy(true);
    try {
      const res = await fetch('/api/questions/admin/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ items: itemsArray }),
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
        message: `Imported ${data.summary.created} question(s), skipped ${data.summary.skippedDuplicates} duplicate(s), ${data.summary.errors.length} error(s).`,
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
        title="Question Bank Management & Coverage"
        subtitle="Add, verify, publish, bulk-import, and audit PYQ vs original practice separation."
      />

      {notice ? <Alert tone={notice.tone}>{notice.message}</Alert> : null}

      {coverage ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-sm">
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-3">
            <p className="text-xs text-[var(--text-muted)]">Total Questions</p>
            <p className="text-xl font-bold text-[var(--text-heading)]">{coverage.total}</p>
          </div>
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-3">
            <p className="text-xs text-[var(--text-muted)]">Official PYQ</p>
            <p className="text-xl font-bold text-olive-700">{coverage.bySource.official_pyq}</p>
          </div>
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-3">
            <p className="text-xs text-[var(--text-muted)]">Adapted PYQ</p>
            <p className="text-xl font-bold text-[var(--text-heading)]">{coverage.bySource.adapted_pyq}</p>
          </div>
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-3">
            <p className="text-xs text-[var(--text-muted)]">Original Practice</p>
            <p className="text-xl font-bold text-[var(--text-heading)]">{coverage.bySource.practice}</p>
          </div>
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-3">
            <p className="text-xs text-[var(--text-muted)]">Published</p>
            <p className="text-xl font-bold text-[var(--text-heading)]">{coverage.published}</p>
          </div>
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-3">
            <p className="text-xs text-[var(--text-muted)]">Pending Review</p>
            <p className="text-xl font-bold text-saffron-600">{coverage.pendingVerification}</p>
          </div>
          <div className="col-span-2 sm:col-span-3 lg:col-span-6 flex flex-wrap gap-2 text-xs">
            <Badge tone="navy">Mathematics: {coverage.bySubject.mathematics}</Badge>
            <Badge tone="navy">English: {coverage.bySubject.english}</Badge>
            <Badge tone="navy">General Knowledge: {coverage.bySubject.gk}</Badge>
            <Badge tone="neutral">Unpublished: {coverage.unpublished}</Badge>
          </div>
        </div>
      ) : null}

      <form onSubmit={(e) => void handleCreate(e)} className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
        <h3 className="text-sm font-semibold text-[var(--text-heading)]">Add Question</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
          <div>
            <label htmlFor="aq-subject" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Subject</label>
            <select id="aq-subject" value={subjectSlug} onChange={(e) => setSubjectSlug(e.target.value as QuestionSubjectSlug)} className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-muted)] px-2.5 py-2">
              <option value="mathematics">Mathematics</option>
              <option value="english">English</option>
              <option value="gk">General Knowledge</option>
            </select>
          </div>
          <div>
            <label htmlFor="aq-source" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Source Category</label>
            <select id="aq-source" value={sourceType} onChange={(e) => setSourceType(e.target.value as QuestionSourceType)} className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-muted)] px-2.5 py-2">
              <option value="practice">Original Practice</option>
              <option value="adapted_pyq">Adapted PYQ</option>
              <option value="official_pyq">Official UPSC PYQ</option>
            </select>
          </div>
          <div>
            <label htmlFor="aq-difficulty" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Difficulty</label>
            <select id="aq-difficulty" value={difficulty} onChange={(e) => setDifficulty(e.target.value as QuestionDifficulty)} className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-muted)] px-2.5 py-2">
              <option value="basic">Basic</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
              <option value="cds_level">CDS Level</option>
            </select>
          </div>
          <div>
            <label htmlFor="aq-verif" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Verification</label>
            <select id="aq-verif" value={verificationStatus} onChange={(e) => setVerificationStatus(e.target.value as VerificationStatus)} className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-muted)] px-2.5 py-2">
              <option value="under_review">Under Review</option>
              <option value="verified">Verified</option>
              <option value="published">Published</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <Input label="Topic Slug" name="aqTopicSlug" value={topicSlug} onChange={(e) => setTopicSlug(e.target.value)} placeholder="indian-polity" />
          <Input label="Topic Name" name="aqTopicName" value={topicName} onChange={(e) => setTopicName(e.target.value)} placeholder="Indian Polity" />
          <Input label="Exam Year (PYQ)" name="aqExamYear" value={examYear} onChange={(e) => setExamYear(e.target.value)} placeholder="2024" />
          <Input label="Source Reference / URL" name="aqSourceRef" value={sourceReference} onChange={(e) => setSourceReference(e.target.value)} placeholder="https://upsc.gov.in/..." />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
          <div>
            <label htmlFor="aq-session" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">CDS Session (PYQ)</label>
            <select id="aq-session" value={examSession} onChange={(e) => setExamSession(e.target.value as 'I' | 'II' | '')} className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-muted)] px-2.5 py-2">
              <option value="">None</option>
              <option value="I">CDS I</option>
              <option value="II">CDS II</option>
            </select>
          </div>
          <div>
            <label htmlFor="aq-correct" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Correct Option</label>
            <select id="aq-correct" value={correctOption} onChange={(e) => setCorrectOption(e.target.value as OptionLabel)} className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-muted)] px-2.5 py-2">
              <option value="A">A</option>
              <option value="B">B</option>
              <option value="C">C</option>
              <option value="D">D</option>
            </select>
          </div>
          <label className="flex items-center gap-2 self-end pb-2 text-xs font-medium text-[var(--text-primary)]">
            <input type="checkbox" checked={isPublished} onChange={(e) => setIsPublished(e.target.checked)} />
            Publish immediately
          </label>
        </div>

        <Input label="Question Text" name="aqStem" value={stemMarkdown} onChange={(e) => setStemMarkdown(e.target.value)} placeholder="Enter question stem..." />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input label="Option A" name="aqOptA" value={optA} onChange={(e) => setOptA(e.target.value)} />
          <Input label="Option B" name="aqOptB" value={optB} onChange={(e) => setOptB(e.target.value)} />
          <Input label="Option C" name="aqOptC" value={optC} onChange={(e) => setOptC(e.target.value)} />
          <Input label="Option D" name="aqOptD" value={optD} onChange={(e) => setOptD(e.target.value)} />
        </div>

        <Input label="Explanation" name="aqExplanation" value={explanationMarkdown} onChange={(e) => setExplanationMarkdown(e.target.value)} placeholder="Explain why the correct option is right..." />

        <Button type="submit" size="sm" disabled={busy} isLoading={busy}>
          Add Question
        </Button>
      </form>

      <div className="space-y-2 border-t border-[var(--border-subtle)] pt-4">
        <h3 className="text-sm font-semibold text-[var(--text-heading)]">Bulk JSON Import</h3>
        <textarea
          aria-label="Bulk import JSON"
          rows={3}
          value={bulkJson}
          onChange={(e) => setBulkJson(e.target.value)}
          placeholder='[{"subjectSlug":"gk","topicSlug":"polity","topicName":"Polity","sourceType":"practice","stemMarkdown":"...","options":[...],"correctOption":"A","explanationMarkdown":"..."}]'
          className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-muted)] p-2.5 text-xs font-mono text-[var(--text-primary)]"
        />
        <Button type="button" size="sm" variant="outline" disabled={busy || !bulkJson.trim()} onClick={() => void handleBulkImport()}>
          Import JSON Array
        </Button>
      </div>

      <div className="space-y-2 border-t border-[var(--border-subtle)] pt-4">
        <h3 className="text-sm font-semibold text-[var(--text-heading)]">
          Recent Questions ({loading ? 'Loading…' : items.length})
        </h3>
        {editingId ? (
          <form
            onSubmit={(e) => void handleSaveEdit(e)}
            className="space-y-3 rounded-lg border border-[var(--accent-secondary)] bg-[var(--bg-surface-muted)] p-4 text-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-semibold text-[var(--text-heading)]">Edit Question</h4>
              <Button size="sm" variant="outline" type="button" onClick={() => setEditingId(null)}>
                Cancel
              </Button>
            </div>
            <Input label="Question Text" name="editStem" value={editStem} onChange={(e) => setEditStem(e.target.value)} />
            <Input label="Explanation" name="editExplanation" value={editExplanation} onChange={(e) => setEditExplanation(e.target.value)} />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <Input label="Topic Name" name="editTopicName" value={editTopicName} onChange={(e) => setEditTopicName(e.target.value)} />
              <Input label="Source Reference" name="editSourceRef" value={editSourceRef} onChange={(e) => setEditSourceRef(e.target.value)} />
              <Input label="Exam Year" name="editExamYear" value={editExamYear} onChange={(e) => setEditExamYear(e.target.value)} />
              <div>
                <label htmlFor="edit-verif" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Verification</label>
                <select id="edit-verif" value={editVerification} onChange={(e) => setEditVerification(e.target.value as VerificationStatus)} className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-2">
                  <option value="under_review">Under Review</option>
                  <option value="verified">Verified</option>
                  <option value="published">Published</option>
                </select>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <div>
                <label htmlFor="edit-session" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">CDS Session</label>
                <select id="edit-session" value={editExamSession} onChange={(e) => setEditExamSession(e.target.value as 'I' | 'II' | '')} className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1.5">
                  <option value="">None</option>
                  <option value="I">CDS I</option>
                  <option value="II">CDS II</option>
                </select>
              </div>
              <label className="flex items-center gap-2 pt-4 font-medium text-[var(--text-primary)]">
                <input type="checkbox" checked={editIsPublished} onChange={(e) => setEditIsPublished(e.target.checked)} />
                Published
              </label>
              <div className="pt-4">
                <Button type="submit" size="sm" disabled={busy} isLoading={busy}>
                  Save Changes
                </Button>
              </div>
            </div>
          </form>
        ) : null}
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {items.map((item) => (
            <div key={item.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap gap-1.5 mb-1">
                  <Badge tone={item.sourceType === 'official_pyq' ? 'olive' : 'neutral'}>{item.sourceType}</Badge>
                  <Badge tone="navy">{item.subjectSlug}</Badge>
                  <Badge tone={item.isPublished ? 'olive' : 'saffron'}>{item.isPublished ? 'Published' : 'Unpublished'}</Badge>
                  <Badge tone="neutral">{item.verificationStatus}</Badge>
                </div>
                <p className="truncate font-medium text-[var(--text-primary)]">{item.stemMarkdown}</p>
              </div>
              <div className="flex gap-2 shrink-0">
                <Button size="sm" variant="outline" disabled={busy} onClick={() => startEdit(item)}>
                  Edit
                </Button>
                <Button size="sm" variant="outline" disabled={busy} onClick={() => void handleTogglePublish(item)}>
                  {item.isPublished ? 'Unpublish' : 'Publish'}
                </Button>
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
      </div>
    </Card>
  );
}
