import { useEffect, useMemo, useState } from 'react';
import {
  evaluateQuestionAnswer,
  type AcademyScope,
  type ExamSession,
  type OptionLabel,
  type PaginatedQuestionsDTO,
  type QuestionAnswerReviewDTO,
  type QuestionDifficulty,
  type QuestionSortOption,
  type QuestionSourceType,
  type QuestionSubjectSlug,
  type QuestionSummaryDTO,
} from '@cdsima/shared';
import { Bookmark, CheckCircle2, RotateCcw, Search, XCircle } from 'lucide-react';
import { Alert, Badge, Button, Card, CardHeader, EmptyState, Input } from '../../components/ui/index.js';
import { SAMPLE_DEMO_QUESTIONS, type SampleQuestionItem } from './sampleQuestions.js';

export interface QuestionBankViewProps {
  mode: 'pyq' | 'practice';
  title: string;
  subtitle: string;
}

const SOURCE_LABELS: Record<QuestionSourceType, string> = {
  official_pyq: 'Verified PYQ',
  adapted_pyq: 'Adapted PYQ',
  practice: 'Practice (Demo)',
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
  const defaultSourceType = mode === 'pyq' ? 'official_pyq' : '';

  const [subject, setSubject] = useState('');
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
  const [selectedOption, setSelectedOption] = useState<OptionLabel | null>(null);
  const [review, setReview] = useState<QuestionAnswerReviewDTO | null>(null);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'browse' | 'saved' | 'history'>('browse');
  const [localHistory, setLocalHistory] = useState<
    Array<{ questionId: string; topicName: string; isCorrect: boolean | null; marksAwarded: number; selectedOption: OptionLabel | null }>
  >([]);

  const limit = 10;

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (subject) params.set('subject', subject);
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
        // A reachable API can still return an empty collection when the database
        // has not been seeded. Keep Practice usable with clearly labelled authored
        // samples; never substitute samples into the official PYQ archive.
        if (mode === 'practice' && data.items.length === 0) {
          const local = filterSamples({
            subject,
            sourceType: sourceType || 'practice',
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
          return;
        }
        setApiUnavailable(false);
        setItems(data.items);
        setTotal(data.total);
        setTotalPages(data.totalPages);
      })
      .catch(() => {
        if (!active) return;
        // Honest fallback to clearly labeled demo/practice sample items when backend DB is offline
        const local = filterSamples({
          subject,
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
  }, [subject, sourceType, examYear, examSession, academyScope, difficulty, q, sort, page]);

  const activeSample = useMemo(
    () => SAMPLE_DEMO_QUESTIONS.find((item) => item.id === selectedId) ?? null,
    [selectedId],
  );

  function resetFilters() {
    setSubject('');
    setSourceType(defaultSourceType);
    setExamYear('');
    setExamSession('');
    setAcademyScope('');
    setDifficulty('');
    setQ('');
    setSort('year_desc');
    setPage(1);
    setSelectedId(null);
    setSelectedOption(null);
    setReview(null);
    setFeedbackMsg(null);
  }

  function handleSelectQuestion(id: string) {
    setSelectedId(id);
    setSelectedOption(null);
    setReview(null);
    setFeedbackMsg(null);
  }

  function handleToggleBookmark(id: string) {
    setBookmarkedIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((x) => x !== id) : [...prev, id];
      setFeedbackMsg(
        exists
          ? 'Removed from saved questions (local session).'
          : 'Saved to bookmarks (local session — DB persistence activates after Phase 10 recovery).',
      );
      return next;
    });
  }

  async function handleSubmitAnswer() {
    if (!selectedId || !selectedOption) return;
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

    try {
      const res = await fetch(`/api/questions/${selectedId}/evaluate`, {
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
    } catch {
      setErrorMsg('Network error while evaluating answer.');
    }
  }

  const displayedItems =
    activeTab === 'saved'
      ? items.filter((item) => bookmarkedIds.includes(item.id))
      : items;

  return (
    <div className="space-y-6">
      <Card padding="lg" className="border-t-4 border-t-navy-900">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <Badge tone={mode === 'pyq' ? 'olive' : 'navy'}>
            {mode === 'pyq' ? 'PYQ Archive' : 'Question Bank'}
          </Badge>
          <Badge tone="saffron">Phase 11</Badge>
        </div>
        <CardHeader title={title} subtitle={subtitle} />

        {apiUnavailable ? (
          <Alert tone="warning" title="Original Practice Sample Mode">
            The question database is unavailable or has no published practice questions yet.
            Showing clearly labeled <strong>original CDSIMA demo practice questions</strong> so
            Practice remains usable. Official UPSC PYQs are never replaced with demo content.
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
            Attempt History ({localHistory.length})
          </Button>
        </div>
      </Card>

      <Card>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label htmlFor="qb-subject" className="block text-xs font-medium text-slate-600 mb-1">
              Subject
            </label>
            <select
              id="qb-subject"
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="">All Subjects</option>
              <option value="english">English</option>
              <option value="gk">General Knowledge</option>
              <option value="mathematics">Elementary Mathematics</option>
            </select>
          </div>

          <div>
            <label htmlFor="qb-source" className="block text-xs font-medium text-slate-600 mb-1">
              Source Classification
            </label>
            <select
              id="qb-source"
              value={sourceType}
              onChange={(e) => {
                setSourceType(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="">All Sources</option>
              <option value="official_pyq">Verified Official PYQ</option>
              <option value="adapted_pyq">Adapted PYQ</option>
              <option value="practice">Practice / Demo</option>
            </select>
          </div>

          <div>
            <label htmlFor="qb-difficulty" className="block text-xs font-medium text-slate-600 mb-1">
              Difficulty
            </label>
            <select
              id="qb-difficulty"
              value={difficulty}
              onChange={(e) => {
                setDifficulty(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="">All Levels</option>
              <option value="basic">Basic</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
              <option value="cds_level">CDS Level</option>
            </select>
          </div>

          <div>
            <label htmlFor="qb-academy" className="block text-xs font-medium text-slate-600 mb-1">
              Academy Scope
            </label>
            <select
              id="qb-academy"
              value={academyScope}
              onChange={(e) => {
                setAcademyScope(e.target.value as AcademyScope | '');
                setPage(1);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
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
            <label htmlFor="qb-year" className="block text-xs font-medium text-slate-600 mb-1">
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
            <label htmlFor="qb-session" className="block text-xs font-medium text-slate-600 mb-1">
              CDS Session
            </label>
            <select
              id="qb-session"
              value={examSession}
              onChange={(e) => {
                setExamSession(e.target.value as ExamSession | '');
                setPage(1);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="">Both Sessions</option>
              <option value="I">CDS I</option>
              <option value="II">CDS II</option>
            </select>
          </div>

          <div>
            <label htmlFor="qb-sort" className="block text-xs font-medium text-slate-600 mb-1">
              Sort By
            </label>
            <select
              id="qb-sort"
              value={sort}
              onChange={(e) => {
                setSort(e.target.value as QuestionSortOption);
                setPage(1);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="year_desc">Year (Newest First)</option>
              <option value="year_asc">Year (Oldest First)</option>
              <option value="difficulty_asc">Difficulty (Basic First)</option>
              <option value="newest">Recently Added</option>
            </select>
          </div>

          <div>
            <label htmlFor="qb-search" className="block text-xs font-medium text-slate-600 mb-1">
              Search
            </label>
            <div className="relative">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" aria-hidden="true" />
              <input
                id="qb-search"
                type="text"
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setPage(1);
                }}
                placeholder="Topic or keyword..."
                className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm"
              />
            </div>
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <Button variant="outline" size="sm" onClick={resetFilters}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reset Filters
          </Button>
        </div>
      </Card>

      {activeTab === 'history' ? (
        localHistory.length === 0 ? (
          <EmptyState
            title="No attempts recorded yet"
            description="Open any question and submit an answer to review explanations and track attempts."
          />
        ) : (
          <div className="space-y-3">
            {localHistory.map((h, idx) => (
              <Card key={`${h.questionId}-${idx}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-medium text-navy-900">{h.topicName}</p>
                    <p className="text-xs text-slate-500">
                      Question: {h.questionId} · Selected: {h.selectedOption ?? 'Skipped'} · Marks:{' '}
                      {h.marksAwarded}
                    </p>
                  </div>
                  <Badge tone={h.isCorrect ? 'olive' : 'saffron'}>
                    {h.isCorrect ? 'Correct' : 'Incorrect'}
                  </Badge>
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
            sourceType === 'official_pyq'
              ? 'No verified official PYQs seeded yet'
              : 'No matching questions found'
          }
          description={
            sourceType === 'official_pyq'
              ? 'CDSIMA never fabricates official UPSC PYQs. Switch Source Classification to "Practice / Demo" or "All Sources" to try clearly labeled original demo questions.'
              : 'Try broadening or resetting your filters.'
          }
          action={
            sourceType === 'official_pyq' ? (
              <Button variant="primary" size="sm" onClick={() => setSourceType('practice')}>
                View Original Demo Practice Questions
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
                    onClick={() => handleToggleBookmark(item.id)}
                    aria-label={isSaved ? 'Remove bookmark' : 'Bookmark question'}
                  >
                    <Bookmark className="h-4 w-4" aria-hidden="true" />
                    {isSaved ? 'Saved' : 'Save'}
                  </Button>
                </div>

                <p className="mt-3 text-navy-900 font-medium leading-relaxed">
                  {item.stemMarkdown}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Topic: {item.topicName} · Marks: +{item.marks} / −{item.negativeMarks} · Source:{' '}
                  {item.sourceReference ?? 'Unspecified'}
                </p>

                <div className="mt-3">
                  <Button
                    variant={isSelected ? 'primary' : 'outline'}
                    size="sm"
                    onClick={() => handleSelectQuestion(item.id)}
                  >
                    {isSelected ? 'Hide Answer Panel' : 'Attempt & Review'}
                  </Button>
                </div>

                {isSelected && activeSample ? (
                  <div className="mt-4 border-t border-slate-200 pt-4 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {activeSample.options.map((opt) => (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() => setSelectedOption(opt.label)}
                          className={`text-left rounded-lg border px-3 py-2 text-sm transition ${
                            selectedOption === opt.label
                              ? 'border-navy-900 bg-navy-50 font-medium text-navy-900'
                              : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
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
                      disabled={!selectedOption}
                      onClick={() => void handleSubmitAnswer()}
                    >
                      Check Answer
                    </Button>

                    {review && review.questionId === item.id ? (
                      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-2 text-sm">
                        <div className="flex items-center gap-2 font-semibold">
                          {review.isCorrect ? (
                            <>
                              <CheckCircle2 className="h-4 w-4 text-olive-700" aria-hidden="true" />
                              <span className="text-olive-800">
                                Correct! (+{review.marksAwarded} marks)
                              </span>
                            </>
                          ) : (
                            <>
                              <XCircle className="h-4 w-4 text-red-600" aria-hidden="true" />
                              <span className="text-red-700">
                                Incorrect ({review.marksAwarded} marks). Correct answer:{' '}
                                {review.correctOption}
                              </span>
                            </>
                          )}
                        </div>
                        <p className="text-slate-700">
                          <strong>Explanation:</strong> {review.explanationMarkdown}
                        </p>
                        {review.shortcutMarkdown ? (
                          <p className="text-slate-600">
                            <strong>Shortcut:</strong> {review.shortcutMarkdown}
                          </p>
                        ) : null}
                        {review.commonMistakeNote ? (
                          <p className="text-slate-600">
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

          {totalPages > 1 ? (
            <div className="flex items-center justify-between pt-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <span className="text-xs text-slate-600">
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
