import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  evaluateQuestionAnswer,
  type AcademyScope,
  type ExamSession,
  type OptionLabel,
  type PaginatedQuestionsDTO,
  type QuestionAnswerReviewDTO,
  type QuestionAttemptDTO,
  type QuestionDetailDTO,
  type QuestionDifficulty,
  type QuestionSortOption,
  type QuestionSourceType,
  type QuestionSubjectSlug,
  type QuestionSummaryDTO,
} from '@cdsima/shared';
import { Bookmark, CheckCircle2, RotateCcw, Search, XCircle } from 'lucide-react';
import { useAuth } from '../auth/AuthContext.js';
import { Alert, Badge, Button, Card, CardHeader, EmptyState, Input } from '../../components/ui/index.js';
import { SAMPLE_DEMO_QUESTIONS, type SampleQuestionItem } from './sampleQuestions.js';

export interface QuestionBankViewProps {
  mode: 'pyq' | 'practice';
  title: string;
  subtitle: string;
}

const SOURCE_LABELS: Record<QuestionSourceType, string> = {
  official_pyq: 'Verified Official PYQ',
  adapted_pyq: 'Adapted PYQ',
  practice: 'Original Practice',
};

const SUBJECT_LABELS: Record<QuestionSubjectSlug, string> = {
  english: 'English',
  gk: 'General Knowledge',
  mathematics: 'Elementary Mathematics',
};

const DIFFICULTY_LABELS: Record<QuestionDifficulty, string> = {
  basic: 'Basic',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
  cds_level: 'CDS Level',
};

function filterSamples(params: {
  subject: string;
  topic: string;
  sourceType: string;
  examYear: string;
  examSession: string;
  academyScope: string;
  difficulty: string;
  q: string;
  sort: QuestionSortOption;
}): SampleQuestionItem[] {
  let list = SAMPLE_DEMO_QUESTIONS.filter((item) => {
    if (params.subject && item.subjectSlug !== params.subject) return false;
    if (
      params.topic.trim() &&
      !item.topicSlug.toLowerCase().includes(params.topic.trim().toLowerCase()) &&
      !item.topicName.toLowerCase().includes(params.topic.trim().toLowerCase())
    ) {
      return false;
    }
    if (params.sourceType && item.sourceType !== params.sourceType) return false;
    if (params.examYear && String(item.examYear ?? '') !== params.examYear) return false;
    if (params.examSession && item.examSession !== params.examSession) return false;
    if (params.academyScope && item.academyScope !== params.academyScope) return false;
    if (params.difficulty && item.difficulty !== params.difficulty) return false;
    if (params.q.trim()) {
      const needle = params.q.trim().toLowerCase();
      if (
        !item.stemMarkdown.toLowerCase().includes(needle) &&
        !item.topicName.toLowerCase().includes(needle)
      ) {
        return false;
      }
    }
    return true;
  });

  if (params.sort === 'year_desc') {
    list = [...list].sort((a, b) => (b.examYear ?? 0) - (a.examYear ?? 0));
  } else if (params.sort === 'year_asc') {
    list = [...list].sort((a, b) => (a.examYear ?? 9999) - (b.examYear ?? 9999));
  }
  return list;
}

export function QuestionBankView({ mode, title, subtitle }: QuestionBankViewProps) {
  const { user } = useAuth();
  const userId = user?.id;
  const defaultSourceType = mode === 'pyq' ? 'official_pyq' : '';

  const [subject, setSubject] = useState('');
  const [topic, setTopic] = useState('');
  const [sourceType, setSourceType] = useState(defaultSourceType);
  const [examYear, setExamYear] = useState('');
  const [examSession, setExamSession] = useState('');
  const [academyScope, setAcademyScope] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<QuestionSortOption>('year_desc');
  const [page, setPage] = useState(1);

  const [items, setItems] = useState<QuestionSummaryDTO[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [apiUnavailable, setApiUnavailable] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedDetail, setSelectedDetail] = useState<QuestionDetailDTO | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [selectedOption, setSelectedOption] = useState<OptionLabel | null>(null);
  const [review, setReview] = useState<QuestionAnswerReviewDTO | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);
  const [savedItems, setSavedItems] = useState<QuestionSummaryDTO[]>([]);
  const [attemptHistory, setAttemptHistory] = useState<QuestionAttemptDTO[]>([]);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'browse' | 'saved' | 'history'>('browse');
  const [localHistory, setLocalHistory] = useState<
    Array<{ questionId: string; topicName: string; isCorrect: boolean | null; marksAwarded: number; selectedOption: OptionLabel | null }>
  >([]);

  const limit = 10;

  const loadPersonalData = useCallback(async () => {
    if (apiUnavailable) return;
    try {
      const [bmRes, attRes] = await Promise.all([
        fetch('/api/questions/me/bookmarks', { credentials: 'include' }),
        fetch('/api/questions/me/attempts?limit=30', { credentials: 'include' }),
      ]);
      if (bmRes.ok) {
        const data = (await bmRes.json()) as { items?: QuestionSummaryDTO[] };
        const list = data.items ?? [];
        setSavedItems(list);
        setBookmarkedIds(list.map((x) => x.id));
      }
      if (attRes.ok) {
        const data = (await attRes.json()) as { items?: QuestionAttemptDTO[] };
        setAttemptHistory(data.items ?? []);
      }
    } catch {
      // Unauthenticated or unreachable — keep browsing functional
    }
  }, [apiUnavailable]);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (subject) params.set('subject', subject);
    if (topic.trim()) params.set('topic', topic.trim().toLowerCase());
    if (sourceType) params.set('sourceType', sourceType);
    if (examYear) params.set('examYear', examYear);
    if (examSession) params.set('examSession', examSession);
    if (academyScope) params.set('academyScope', academyScope);
    if (difficulty) params.set('difficulty', difficulty);
    if (q.trim()) params.set('q', q.trim());
    params.set('sort', sort);
    params.set('page', String(page));
    params.set('limit', String(limit));

    setLoading(true);
    setErrorMsg(null);
    fetch(`/api/questions?${params.toString()}`, { credentials: 'include' })
      .then(async (res) => {
        if (!active) return;
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const data = (await res.json()) as PaginatedQuestionsDTO;
        setApiUnavailable(false);
        setItems(data.items);
        setTotal(data.total);
        setTotalPages(data.totalPages);
        const serverBookmarked = data.items.filter((i) => i.isBookmarked).map((i) => i.id);
        if (serverBookmarked.length > 0) {
          setBookmarkedIds((prev) => Array.from(new Set([...prev, ...serverBookmarked])));
        }
      })
      .catch(() => {
        if (!active) return;
        // Honest fallback to clearly labeled original practice sample items when API is offline
        const local = filterSamples({
          subject,
          topic,
          sourceType,
          examYear,
          examSession,
          academyScope,
          difficulty,
          q,
          sort,
        });
        setApiUnavailable(true);
        setItems(local.slice((page - 1) * limit, page * limit));
        setTotal(local.length);
        setTotalPages(local.length === 0 ? 0 : Math.ceil(local.length / limit));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [subject, topic, sourceType, examYear, examSession, academyScope, difficulty, q, sort, page]);

  // Clear user-specific caches when switching accounts or logging out
  useEffect(() => {
    setBookmarkedIds([]);
    setSavedItems([]);
    setAttemptHistory([]);
    setLocalHistory([]);
    setFeedbackMsg(null);
  }, [userId]);

  useEffect(() => {
    if (!apiUnavailable && (activeTab === 'saved' || activeTab === 'history')) {
      void loadPersonalData();
    }
  }, [activeTab, apiUnavailable, loadPersonalData, userId]);

  const activeSample = useMemo(
    () => SAMPLE_DEMO_QUESTIONS.find((item) => item.id === selectedId) ?? null,
    [selectedId],
  );

  const activeQuestionDetail = apiUnavailable ? activeSample : selectedDetail;

  function resetFilters() {
    setSubject('');
    setTopic('');
    setSourceType(defaultSourceType);
    setExamYear('');
    setExamSession('');
    setAcademyScope('');
    setDifficulty('');
    setQ('');
    setSort('year_desc');
    setPage(1);
    setSelectedId(null);
    setSelectedDetail(null);
    setSelectedOption(null);
    setReview(null);
    setFeedbackMsg(null);
  }

  async function handleSelectQuestion(id: string) {
    if (selectedId === id) {
      setSelectedId(null);
      setSelectedDetail(null);
      setSelectedOption(null);
      setReview(null);
      return;
    }

    setSelectedId(id);
    setSelectedOption(null);
    setReview(null);
    setFeedbackMsg(null);
    setErrorMsg(null);

    if (apiUnavailable) {
      const sample = SAMPLE_DEMO_QUESTIONS.find((item) => item.id === id) ?? null;
      setSelectedDetail(sample);
      return;
    }

    setDetailLoading(true);
    setSelectedDetail(null);
    try {
      const res = await fetch(`/api/questions/${encodeURIComponent(id)}`, {
        credentials: 'include',
      });
      if (!res.ok) {
        setErrorMsg('Unable to load question details. Please retry.');
        return;
      }
      const data = (await res.json()) as { question?: QuestionDetailDTO };
      if (data.question) {
        setSelectedDetail(data.question);
      }
    } catch {
      setErrorMsg('Network error while loading question details.');
    } finally {
      setDetailLoading(false);
    }
  }

  async function handleToggleBookmark(id: string, summary?: QuestionSummaryDTO) {
    const exists = bookmarkedIds.includes(id);
    setFeedbackMsg(null);
    setErrorMsg(null);

    if (apiUnavailable) {
      setBookmarkedIds((prev) => (exists ? prev.filter((x) => x !== id) : [...prev, id]));
      setFeedbackMsg(
        exists
          ? 'Removed from saved questions (offline session).'
          : 'Saved to bookmarks for this offline session.',
      );
      return;
    }

    try {
      const res = await fetch(`/api/questions/${encodeURIComponent(id)}/bookmark`, {
        method: exists ? 'DELETE' : 'POST',
        credentials: 'include',
      });
      if (res.status === 401) {
        setFeedbackMsg('Please sign in to save bookmarks to your account.');
        return;
      }
      if (!res.ok) {
        setErrorMsg('Unable to update bookmark right now.');
        return;
      }
      setBookmarkedIds((prev) => (exists ? prev.filter((x) => x !== id) : [...prev, id]));
      if (exists) {
        setSavedItems((prev) => prev.filter((item) => item.id !== id));
      } else if (summary) {
        setSavedItems((prev) =>
          prev.some((item) => item.id === id) ? prev : [{ ...summary, isBookmarked: true }, ...prev],
        );
      }
      setFeedbackMsg(exists ? 'Removed from saved questions.' : 'Saved to your bookmarks.');
    } catch {
      setErrorMsg('Network error while updating bookmark.');
    }
  }

  async function handleSubmitAnswer() {
    if (!selectedId || !selectedOption || submitting) return;
    setErrorMsg(null);
    if (apiUnavailable && activeSample) {
      const ev = evaluateQuestionAnswer({
        selectedOption,
        correctOption: activeSample.correctOption,
        marks: activeSample.marks,
        negativeMarks: activeSample.negativeMarks,
      });
      const localReview: QuestionAnswerReviewDTO = {
        questionId: activeSample.id,
        selectedOption,
        correctOption: activeSample.correctOption,
        isCorrect: ev.isCorrect,
        marksAwarded: ev.marksAwarded,
        explanationMarkdown: activeSample.explanationMarkdown,
        shortcutMarkdown: activeSample.shortcutMarkdown,
        commonMistakeNote: activeSample.commonMistakeNote,
      };
      setReview(localReview);
      setLocalHistory((prev) => [
        {
          questionId: activeSample.id,
          topicName: activeSample.topicName,
          isCorrect: ev.isCorrect,
          marksAwarded: ev.marksAwarded,
          selectedOption,
        },
        ...prev,
      ]);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/questions/${encodeURIComponent(selectedId)}/evaluate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ selectedOption, timeSpentSeconds: 0 }),
      });
      if (!res.ok) {
        setErrorMsg('Unable to evaluate answer right now.');
        return;
      }
      const data = (await res.json()) as { review: QuestionAnswerReviewDTO };
      setReview(data.review);
      void loadPersonalData();
    } catch {
      setErrorMsg('Network error while evaluating answer.');
    } finally {
      setSubmitting(false);
    }
  }

  const displayedItems =
    activeTab === 'saved'
      ? apiUnavailable
        ? items.filter((item) => bookmarkedIds.includes(item.id))
        : savedItems
      : items;

  const historyCount = apiUnavailable ? localHistory.length : attemptHistory.length;

  return (
    <div className="space-y-6">
      <Card padding="lg" className="border-t-4 border-t-navy-900">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <Badge tone={mode === 'pyq' ? 'olive' : 'navy'}>
            {mode === 'pyq' ? 'PYQ Archive' : 'Question Bank'}
          </Badge>
          <Badge tone="neutral">
            {sourceType === 'official_pyq' ? 'Official UPSC Provenance Only' : 'Strict Source Separation'}
          </Badge>
        </div>
        <CardHeader title={title} subtitle={subtitle} />

        {apiUnavailable ? (
          <Alert tone="warning" title="Offline Practice Mode">
            Live question storage is currently unreachable. Showing clearly labeled{' '}
            <strong>original CDSIMA demo practice questions</strong> only — zero fabricated or
            copyrighted official UPSC PYQs are included.
          </Alert>
        ) : null}

        {feedbackMsg ? (
          <Alert tone="info" className="mt-3">
            {feedbackMsg}
          </Alert>
        ) : null}

        {errorMsg ? (
          <Alert tone="error" className="mt-3">
            {errorMsg}
          </Alert>
        ) : null}

        <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Question Bank Views">
          <Button
            variant={activeTab === 'browse' ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setActiveTab('browse')}
          >
            Browse ({total})
          </Button>
          <Button
            variant={activeTab === 'saved' ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setActiveTab('saved')}
          >
            Saved ({bookmarkedIds.length})
          </Button>
          <Button
            variant={activeTab === 'history' ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setActiveTab('history')}
          >
            Attempt History ({historyCount})
          </Button>
        </div>
      </Card>

      <Card>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label htmlFor="qb-subject" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Subject
            </label>
            <select
              id="qb-subject"
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-muted)] px-3 py-2 text-sm text-[var(--text-primary)]"
            >
              <option value="">All Subjects</option>
              <option value="english">English</option>
              <option value="gk">General Knowledge</option>
              <option value="mathematics">Elementary Mathematics</option>
            </select>
          </div>

          <div>
            <label htmlFor="qb-source" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Source Classification
            </label>
            <select
              id="qb-source"
              value={sourceType}
              onChange={(e) => {
                setSourceType(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-muted)] px-3 py-2 text-sm text-[var(--text-primary)]"
            >
              <option value="">All Sources</option>
              <option value="official_pyq">Verified Official PYQ</option>
              <option value="adapted_pyq">Adapted PYQ</option>
              <option value="practice">Original Practice</option>
            </select>
          </div>

          <div>
            <label htmlFor="qb-difficulty" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Difficulty
            </label>
            <select
              id="qb-difficulty"
              value={difficulty}
              onChange={(e) => {
                setDifficulty(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-muted)] px-3 py-2 text-sm text-[var(--text-primary)]"
            >
              <option value="">All Levels</option>
              <option value="basic">Basic</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
              <option value="cds_level">CDS Level</option>
            </select>
          </div>

          <div>
            <label htmlFor="qb-academy" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Academy Scope
            </label>
            <select
              id="qb-academy"
              value={academyScope}
              onChange={(e) => {
                setAcademyScope(e.target.value as AcademyScope | '');
                setPage(1);
              }}
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-muted)] px-3 py-2 text-sm text-[var(--text-primary)]"
            >
              <option value="">All Academies</option>
              <option value="ALL">Common (ALL)</option>
              <option value="IMA">IMA</option>
              <option value="INA">INA</option>
              <option value="AFA">AFA</option>
              <option value="OTA">OTA</option>
            </select>
          </div>

          <div>
            <label htmlFor="qb-year" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Exam Year
            </label>
            <Input
              id="qb-year"
              label=""
              name="examYear"
              value={examYear}
              onChange={(e) => {
                setExamYear(e.target.value);
                setPage(1);
              }}
              placeholder="e.g. 2024"
            />
          </div>

          <div>
            <label htmlFor="qb-session" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              CDS Session
            </label>
            <select
              id="qb-session"
              value={examSession}
              onChange={(e) => {
                setExamSession(e.target.value as ExamSession | '');
                setPage(1);
              }}
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-muted)] px-3 py-2 text-sm text-[var(--text-primary)]"
            >
              <option value="">Both Sessions</option>
              <option value="I">CDS I</option>
              <option value="II">CDS II</option>
            </select>
          </div>

          <div>
            <label htmlFor="qb-topic" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Topic Slug
            </label>
            <input
              id="qb-topic"
              type="text"
              value={topic}
              onChange={(e) => {
                setTopic(e.target.value);
                setPage(1);
              }}
              placeholder="e.g. arithmetic, algebra"
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-muted)] px-3 py-2 text-sm text-[var(--text-primary)]"
            />
          </div>

          <div>
            <label htmlFor="qb-sort" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Sort By
            </label>
            <select
              id="qb-sort"
              value={sort}
              onChange={(e) => {
                setSort(e.target.value as QuestionSortOption);
                setPage(1);
              }}
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-muted)] px-3 py-2 text-sm text-[var(--text-primary)]"
            >
              <option value="year_desc">Year (Newest First)</option>
              <option value="year_asc">Year (Oldest First)</option>
              <option value="difficulty_asc">Difficulty (Basic First)</option>
              <option value="newest">Recently Added</option>
            </select>
          </div>
        </div>

        <div className="mt-3 flex flex-col sm:flex-row gap-3 sm:items-end justify-between">
          <div className="flex-1 max-w-md">
            <label htmlFor="qb-search" className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Search
            </label>
            <div className="relative">
              <Search className="h-4 w-4 text-[var(--text-muted)] absolute left-3 top-2.5" aria-hidden="true" />
              <input
                id="qb-search"
                type="text"
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setPage(1);
                }}
                placeholder="Topic or keyword..."
                className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-muted)] pl-9 pr-3 py-2 text-sm text-[var(--text-primary)]"
              />
            </div>
          </div>

          <Button variant="outline" size="sm" onClick={resetFilters}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reset Filters
          </Button>
        </div>
      </Card>

      {activeTab === 'history' ? (
        historyCount === 0 ? (
          <EmptyState
            title="No attempts recorded yet"
            description="Open any question and submit an answer to review explanations and track attempts."
          />
        ) : (
          <div className="space-y-3">
            {(apiUnavailable ? localHistory : attemptHistory).map((h, idx) => (
              <Card key={`${h.questionId}-${idx}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-medium text-[var(--text-heading)]">{h.topicName}</p>
                    <p className="text-xs text-[var(--text-muted)]">
                      Question: {h.questionId} · Selected: {h.selectedOption ?? 'Skipped'} · Marks:{' '}
                      {h.marksAwarded}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone={h.isCorrect ? 'olive' : 'saffron'}>
                      {h.isCorrect ? 'Correct' : 'Incorrect'}
                    </Badge>
                    {!h.isCorrect ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setActiveTab('browse');
                          void handleSelectQuestion(h.questionId);
                        }}
                      >
                        Retry
                      </Button>
                    ) : null}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )
      ) : loading ? (
        <Card padding="lg" aria-busy="true">
          <Alert tone="info">Loading questions...</Alert>
        </Card>
      ) : displayedItems.length === 0 ? (
        <EmptyState
          title={
            activeTab === 'saved'
              ? 'No saved questions yet'
              : sourceType === 'official_pyq'
                ? 'No verified official PYQs seeded yet'
                : 'No matching questions found'
          }
          description={
            activeTab === 'saved'
              ? 'Bookmark questions while browsing to review them here.'
              : sourceType === 'official_pyq'
                ? 'CDSIMA never fabricates official UPSC PYQs. Switch Source Classification to "Original Practice" or "All Sources" to practice clearly labeled original questions.'
                : 'Try broadening or resetting your filters.'
          }
          action={
            activeTab === 'browse' && sourceType === 'official_pyq' ? (
              <Button variant="primary" size="sm" onClick={() => setSourceType('practice')}>
                View Original Practice Questions
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-4">
          {displayedItems.map((item) => {
            const isSelected = selectedId === item.id;
            const isSaved = bookmarkedIds.includes(item.id) || Boolean(item.isBookmarked);
            return (
              <Card key={item.id}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={item.sourceType === 'official_pyq' ? 'olive' : 'neutral'}>
                      {SOURCE_LABELS[item.sourceType]}
                    </Badge>
                    <Badge tone="navy">{SUBJECT_LABELS[item.subjectSlug]}</Badge>
                    <Badge tone="neutral">{DIFFICULTY_LABELS[item.difficulty]}</Badge>
                    {item.examYear ? (
                      <Badge tone="saffron">
                        CDS {item.examSession ?? ''} {item.examYear}
                      </Badge>
                    ) : null}
                    {item.isDemoSample ? <Badge tone="saffron">DEMO SAMPLE</Badge> : null}
                  </div>
                  <Button
                    variant={isSaved ? 'primary' : 'outline'}
                    size="sm"
                    onClick={() => void handleToggleBookmark(item.id, item)}
                    aria-label={isSaved ? 'Remove bookmark' : 'Bookmark question'}
                  >
                    <Bookmark className="h-4 w-4" aria-hidden="true" />
                    {isSaved ? 'Saved' : 'Save'}
                  </Button>
                </div>

                <p className="mt-3 text-[var(--text-heading)] font-medium leading-relaxed">
                  {item.stemMarkdown}
                </p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  Topic: {item.topicName} · Marks: +{item.marks} / −{item.negativeMarks} · Source:{' '}
                  {item.sourceReference ?? 'Unspecified'}
                </p>

                <div className="mt-3">
                  <Button
                    variant={isSelected ? 'primary' : 'outline'}
                    size="sm"
                    onClick={() => void handleSelectQuestion(item.id)}
                  >
                    {isSelected ? 'Hide Answer Panel' : 'Attempt & Review'}
                  </Button>
                </div>

                {isSelected ? (
                  <div className="mt-4 border-t border-[var(--border-subtle)] pt-4 space-y-3">
                    {detailLoading ? (
                      <Alert tone="info">Loading options...</Alert>
                    ) : activeQuestionDetail && activeQuestionDetail.id === item.id ? (
                      <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {activeQuestionDetail.options.map((opt) => (
                            <button
                              key={opt.label}
                              type="button"
                              onClick={() => setSelectedOption(opt.label)}
                              className={`text-left rounded-lg border px-3 py-2 text-sm transition ${
                                selectedOption === opt.label
                                  ? 'border-[var(--accent-secondary)] bg-[var(--accent-primary-soft)] font-medium text-[var(--text-heading)]'
                                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-elevated)] text-[var(--text-primary)]'
                              }`}
                            >
                              <span className="font-mono font-semibold mr-2">{opt.label}.</span>
                              {opt.text}
                            </button>
                          ))}
                        </div>

                        <Button
                          variant="primary"
                          size="sm"
                          disabled={!selectedOption || submitting}
                          isLoading={submitting}
                          onClick={() => void handleSubmitAnswer()}
                        >
                          Check Answer
                        </Button>
                      </>
                    ) : (
                      <Alert tone="warning">Options unavailable for this question.</Alert>
                    )}

                    {review && review.questionId === item.id ? (
                      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-4 space-y-2 text-sm">
                        <div className="flex items-center gap-2 font-semibold">
                          {review.isCorrect ? (
                            <>
                              <CheckCircle2 className="h-4 w-4 text-olive-700" aria-hidden="true" />
                              <span className="text-olive-700">
                                Correct! (+{review.marksAwarded} marks)
                              </span>
                            </>
                          ) : (
                            <>
                              <XCircle className="h-4 w-4 text-red-600" aria-hidden="true" />
                              <span className="text-[var(--status-danger-text)]">
                                Incorrect ({review.marksAwarded} marks). Correct answer:{' '}
                                {review.correctOption}
                              </span>
                            </>
                          )}
                        </div>
                        <p className="text-[var(--text-primary)]">
                          <strong>Explanation:</strong> {review.explanationMarkdown}
                        </p>
                        {review.shortcutMarkdown ? (
                          <p className="text-[var(--text-secondary)]">
                            <strong>Shortcut:</strong> {review.shortcutMarkdown}
                          </p>
                        ) : null}
                        {review.commonMistakeNote ? (
                          <p className="text-[var(--text-secondary)]">
                            <strong>Common Mistake:</strong> {review.commonMistakeNote}
                          </p>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </Card>
            );
          })}

          {activeTab === 'browse' && totalPages > 1 ? (
            <div className="flex items-center justify-between pt-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <span className="text-xs text-[var(--text-muted)]">
                Page {page} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
              </Button>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
