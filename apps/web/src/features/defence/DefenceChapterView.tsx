import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  STANDARD_CDS_MARKING_SCHEMES,
  evaluateTestAttempt,
  type AttemptScoreSummary,
  type QuestionOptionLabel,
} from '@cdsima/shared';
import { ArrowLeft, ArrowRight, Bookmark, CheckCircle2, CheckSquare, RotateCcw, Square, XCircle } from 'lucide-react';
import type { DefenceChapterContent, DefenceQuestionItem } from './defenceTypes.js';
import { Alert, Badge, Button, Card, CardHeader } from '../../components/ui/index.js';

const DEF_MARKS_PER_Q =
  STANDARD_CDS_MARKING_SCHEMES.GK.maxMarks / STANDARD_CDS_MARKING_SCHEMES.GK.totalQuestions;

export function DefenceTestRunner({
  title,
  questions,
  onEvaluated,
}: {
  title: string;
  questions: readonly DefenceQuestionItem[];
  onEvaluated?: (summary: AttemptScoreSummary, selected: Record<string, QuestionOptionLabel | null>) => void;
}) {
  const [selected, setSelected] = useState<Record<string, QuestionOptionLabel | null>>({});
  const [submitted, setSubmitted] = useState(false);
  const reportedRef = useRef(false);
  const onEvaluatedRef = useRef(onEvaluated);
  onEvaluatedRef.current = onEvaluated;

  const compute = useCallback(
    (ans: Record<string, QuestionOptionLabel | null>) =>
      evaluateTestAttempt(
        questions.map((q) => ({
          questionId: q.id,
          marks: DEF_MARKS_PER_Q,
          negativeMarkingFactor: 1 / 3,
          correctOption: q.correctOption,
          selectedOption: ans[q.id] ?? null,
          timeSpentSeconds: 20,
        })),
      ),
    [questions],
  );

  const summary = useMemo(() => (submitted ? compute(selected) : null), [submitted, compute, selected]);

  useEffect(() => {
    if (submitted && summary && !reportedRef.current) {
      reportedRef.current = true;
      onEvaluatedRef.current?.(summary, selected);
    }
  }, [submitted, summary, selected]);

  function reset() {
    reportedRef.current = false;
    setSelected({});
    setSubmitted(false);
  }

  return (
    <Card padding="lg">
      <CardHeader
        title={title}
        subtitle="Scored using official CDS GK marking (+100/120 correct, −1/3 wrong, 0 unanswered). All items are original_practice."
        action={<Badge tone="neutral">{questions.length} Qs</Badge>}
      />
      {summary ? (
        <Alert tone="info" title="Defence Test Evaluated" className="mb-4">
          <div className="flex flex-wrap gap-x-5 gap-y-1 font-mono text-sm">
            <span>Score: <strong>{summary.rawScore}</strong> / {summary.maxScore}</span>
            <span>Correct: {summary.correctCount}</span>
            <span>Incorrect: {summary.incorrectCount}</span>
            <span>Unanswered: {summary.unattemptedCount}</span>
            <span>Accuracy: {summary.accuracyPct}%</span>
          </div>
        </Alert>
      ) : null}
      <div className="space-y-4">
        {questions.map((q, idx) => {
          const picked = selected[q.id] ?? null;
          const ok = submitted && picked === q.correctOption;
          const bad = submitted && picked !== null && picked !== q.correctOption;
          return (
            <fieldset key={q.id} className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-2.5">
              <legend className="text-sm font-semibold text-navy-900 px-1">
                Q{idx + 1}. {q.stem}
              </legend>
              <div className="flex flex-wrap gap-1.5">
                <Badge tone="neutral">{q.difficulty.replace('_', ' ')}</Badge>
                <Badge tone="neutral">{q.syllabusCode}</Badge>
                {submitted ? (
                  ok ? (
                    <Badge tone="olive"><CheckCircle2 className="h-3 w-3" aria-hidden="true" />+0.83</Badge>
                  ) : bad ? (
                    <Badge tone="danger"><XCircle className="h-3 w-3" aria-hidden="true" />−0.28</Badge>
                  ) : (
                    <Badge tone="neutral">0 (Unanswered)</Badge>
                  )
                ) : null}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {(['A', 'B', 'C', 'D'] as const).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    disabled={submitted}
                    onClick={() => setSelected((p) => ({ ...p, [q.id]: opt }))}
                    className={[
                      'rounded-lg border px-3 py-2 text-left text-xs sm:text-sm',
                      submitted && q.correctOption === opt
                        ? 'bg-olive-100 border-olive-700 text-olive-800 font-medium'
                        : submitted && picked === opt
                          ? 'bg-red-50 border-red-500 text-red-900'
                          : picked === opt
                            ? 'bg-navy-900 text-white border-navy-900'
                            : 'bg-white text-slate-800 border-slate-300',
                    ].join(' ')}
                  >
                    <strong className="font-mono">{opt}.</strong> {q.options[opt]}
                  </button>
                ))}
              </div>
              {submitted ? (
                <p className="text-xs text-slate-700 bg-white border border-slate-200 rounded p-2">
                  <strong>Answer: {q.correctOption}.</strong> {q.explanation}
                </p>
              ) : null}
            </fieldset>
          );
        })}
      </div>
      <div className="mt-5">
        {!submitted ? (
          <Button type="button" variant="primary" onClick={() => setSubmitted(true)}>
            Submit &amp; Evaluate Test
          </Button>
        ) : (
          <Button type="button" variant="outline" onClick={reset}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reattempt Test
          </Button>
        )}
      </div>
    </Card>
  );
}

function PracticeBox({ q, label }: { q: DefenceQuestionItem; label: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-2 text-sm">
      <div className="flex gap-1.5">
        <Badge tone="navy">{label}</Badge>
        <Badge tone="neutral">Original Practice</Badge>
      </div>
      <p className="font-medium text-navy-900">{q.stem}</p>
      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-xs text-slate-700">
        {(['A', 'B', 'C', 'D'] as const).map((opt) => (
          <li key={opt}><strong className="font-mono">{opt}.</strong> {q.options[opt]}</li>
        ))}
      </ul>
      <Button type="button" variant="outline" size="sm" onClick={() => setOpen((v) => !v)}>
        {open ? 'Hide Explanation' : 'Reveal Explanation'}
      </Button>
      {open ? (
        <p className="rounded bg-olive-100 border border-olive-700/25 p-2 text-xs text-olive-800">
          <strong>Answer: {q.correctOption}.</strong> {q.explanation}
        </p>
      ) : null}
    </div>
  );
}

export function DefenceChapterView({
  chapter,
  isRevised,
  isBookmarked,
  noteText,
  onToggleRevised,
  onToggleBookmark,
  onSaveNote,
  onTestEvaluated,
}: {
  chapter: DefenceChapterContent;
  isRevised: boolean;
  isBookmarked: boolean;
  noteText: string;
  onToggleRevised: (slug: string) => void;
  onToggleBookmark: (slug: string) => void;
  onSaveNote: (slug: string, text: string) => void;
  onTestEvaluated: (slug: string, summary: AttemptScoreSummary, selected?: Record<string, QuestionOptionLabel | null>) => void;
}) {
  const [draftNote, setDraftNote] = useState(noteText);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setDraftNote(noteText);
  }, [noteText, chapter.slug]);

  return (
    <div className="space-y-6">
      <Card padding="lg" className="border-t-4 border-t-navy-900">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex flex-wrap gap-1.5">
            <Badge tone="navy">{chapter.syllabusCode}</Badge>
            <Badge tone={chapter.classification === 'official' ? 'olive' : 'saffron'}>
              {chapter.classification}
            </Badge>
            <Badge tone="neutral">{chapter.serviceLabel}</Badge>
            <Badge tone="saffron">20-Part Defence Chapter</Badge>
          </div>
          <div className="flex gap-2">
            <Button type="button" variant={isBookmarked ? 'primary' : 'outline'} size="sm" onClick={() => onToggleBookmark(chapter.slug)}>
              <Bookmark className="h-4 w-4" aria-hidden="true" />
              {isBookmarked ? 'Bookmarked' : 'Bookmark'}
            </Button>
            <Button type="button" variant={isRevised ? 'olive' : 'outline'} size="sm" onClick={() => onToggleRevised(chapter.slug)}>
              {isRevised ? <CheckSquare className="h-4 w-4" aria-hidden="true" /> : <Square className="h-4 w-4" aria-hidden="true" />}
              {isRevised ? 'Marked Revised' : 'Mark Revised'}
            </Button>
          </div>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-navy-900">{chapter.title}</h1>
        <p className="mt-1 text-xs text-slate-500">
          Sources: {chapter.sourceReferences.join(' • ')} | Last verified: {chapter.lastVerifiedDate} | Public educational content only
        </p>
        <Link to="/defence" className="inline-block mt-4">
          <Button variant="ghost" size="sm"><ArrowLeft className="h-4 w-4" aria-hidden="true" />Back to Defence Academy</Button>
        </Link>
      </Card>

      <Card>
        <CardHeader title="1. Introduction, 2. Learning Objectives & 3. Background" />
        <p className="text-sm text-slate-700">{chapter.part1Introduction}</p>
        <p className="mt-2 text-sm text-slate-600">{chapter.part3Background}</p>
        <ul className="mt-3 list-disc pl-5 text-sm text-slate-700 space-y-1">
          {chapter.part2LearningObjectives.map((o) => <li key={o}>{o}</li>)}
        </ul>
      </Card>

      <Card>
        <CardHeader title="4. Detailed Theory" />
        <div className="space-y-2.5 text-sm text-slate-700 leading-relaxed">
          {chapter.part4DetailedTheory.map((p) => <p key={p}>{p}</p>)}
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader title="5. Important Terminology" />
          <dl className="space-y-2 text-sm">
            {chapter.part5Terminology.map((t) => (
              <div key={t.term} className="rounded bg-slate-50 border border-slate-200 p-2.5">
                <dt className="font-semibold text-navy-900">{t.term}</dt>
                <dd className="text-slate-700 text-xs mt-0.5">{t.definition}</dd>
              </div>
            ))}
          </dl>
        </Card>
        <Card>
          <CardHeader title="6. Organisation Structure & 7. Important Facts" />
          <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1">
            {chapter.part6OrganizationStructure.map((s) => <li key={s}>{s}</li>)}
          </ul>
          <ul className="mt-3 space-y-1.5 text-xs">
            {chapter.part7ImportantFacts.map((f) => (
              <li key={f.fact} className="rounded bg-slate-50 border border-slate-200 p-2">
                <strong>{f.fact}:</strong> {f.context}
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card>
        <CardHeader title="8. Comparison Tables & 9. Visual Guide" />
        {chapter.part8ComparisonTables.map((tb) => (
          <div key={tb.title} className="overflow-x-auto mb-4">
            <h3 className="text-sm font-semibold text-navy-900 mb-1.5">{tb.title}</h3>
            <table className="w-full text-xs sm:text-sm border-collapse border border-slate-200">
              <thead>
                <tr className="bg-navy-900 text-white">
                  {tb.headers.map((h) => <th key={h} className="border border-slate-300 px-3 py-1.5 text-left">{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {tb.rows.map((r, i) => (
                  <tr key={i} className="odd:bg-white even:bg-slate-50">
                    {r.map((c, ci) => <td key={ci} className="border border-slate-200 px-3 py-1.5 text-slate-700">{c}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
        <h3 className="text-sm font-semibold text-navy-900 mb-1.5">{chapter.part9TimelineOrDiagram.title}</h3>
        <ol className="space-y-1.5 border-l-2 border-olive-700 pl-4 text-sm">
          {chapter.part9TimelineOrDiagram.items.map((it) => (
            <li key={it.marker}><strong className="font-mono text-navy-900">{it.marker}:</strong> {it.detail}</li>
          ))}
        </ol>
      </Card>

      <Card>
        <CardHeader title="10. Indian Context, 11. International Context & 12. CDS Relevance" />
        <div className="space-y-2 text-sm text-slate-700">
          <p><strong>India:</strong> {chapter.part10IndianContext}</p>
          <p><strong>International:</strong> {chapter.part11InternationalContext}</p>
          <p><strong>CDS / SSB Relevance:</strong> {chapter.part12CdsRelevance}</p>
        </div>
      </Card>

      <Card>
        <CardHeader title="13–16. Graded Original Practice" />
        <div className="space-y-3">
          {chapter.part13BeginnerPractice.map((q) => <PracticeBox key={q.id} q={q} label="13. Beginner" />)}
          {chapter.part14IntermediatePractice.map((q) => <PracticeBox key={q.id} q={q} label="14. Intermediate" />)}
          {chapter.part15AdvancedPractice.map((q) => <PracticeBox key={q.id} q={q} label="15. Advanced" />)}
          {chapter.part16CdsLevelPractice.map((q) => <PracticeBox key={q.id} q={q} label="16. CDS-Level" />)}
        </div>
      </Card>

      <Alert tone="warning" title="17. Verified Official PYQ Status">{chapter.part17VerifiedPyqStatus}</Alert>

      <Card>
        <CardHeader title="18. Common Mistakes" />
        <ul className="space-y-2 text-sm">
          {chapter.part18CommonMistakes.map((m) => (
            <li key={m.mistake} className="rounded bg-red-50/70 border border-red-200 p-2.5">
              <p className="font-medium text-red-900">Trap: {m.mistake}</p>
              <p className="text-slate-700">Fix: {m.correction}</p>
            </li>
          ))}
        </ul>
      </Card>

      <DefenceTestRunner
        title={`19. Chapter Test — ${chapter.title}`}
        questions={chapter.part19ChapterTest}
        onEvaluated={(s, sel) => onTestEvaluated(chapter.slug, s, sel)}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader title="20. Revision Notes & Next Chapter" />
          <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1 mb-4">
            {chapter.part20RevisionAndNext.notes.map((n) => <li key={n}>{n}</li>)}
          </ul>
          <p className="text-sm font-semibold text-navy-900">{chapter.part20RevisionAndNext.nextTitle}</p>
          <p className="text-xs text-slate-600 mb-3">{chapter.part20RevisionAndNext.reason}</p>
          <Link to={`/defence/${chapter.part20RevisionAndNext.nextSlug}`}>
            <Button variant="primary" size="sm">Next Defence Chapter<ArrowRight className="h-4 w-4" aria-hidden="true" /></Button>
          </Link>
        </Card>
        <Card>
          <CardHeader title="Personal Notes" />
          <textarea
            aria-label="Personal defence chapter notes"
            rows={4}
            value={draftNote}
            onChange={(e) => { setDraftNote(e.target.value); setSaved(false); }}
            className="w-full rounded-lg border border-slate-300 p-2.5 text-sm"
            placeholder="Write rank hooks, SSB points, or key institutions..."
          />
          <div className="mt-2 flex items-center gap-2">
            <Button type="button" variant="olive" size="sm" onClick={() => { onSaveNote(chapter.slug, draftNote); setSaved(true); }}>
              Save Note
            </Button>
            {saved ? <span className="text-xs text-olive-800">Saved</span> : null}
          </div>
        </Card>
      </div>
    </div>
  );
}
