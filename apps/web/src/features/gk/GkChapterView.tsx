import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { AttemptScoreSummary, GkBranchId } from '@cdsima/shared';
import { ArrowLeft, ArrowRight, Bookmark, CheckSquare, Square } from 'lucide-react';
import type { GkChapterContent, GkQuestionItem } from './gkTypes.js';
import { GkTestRunner } from './GkTestRunner.js';
import { Alert, Badge, Button, Card, CardHeader } from '../../components/ui/index.js';

function PracticeReveal({ q, label }: { q: GkQuestionItem; label: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="navy">{label}</Badge>
        <Badge tone="neutral">{q.topic}</Badge>
        <Badge tone="neutral">Original Practice</Badge>
      </div>
      <p className="text-sm font-medium text-navy-900">{q.stem}</p>
      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-sm text-slate-700">
        {(['A', 'B', 'C', 'D'] as const).map((opt) => (
          <li key={opt}>
            <strong className="font-mono">{opt}.</strong> {q.options[opt]}
          </li>
        ))}
      </ul>
      <Button type="button" variant="outline" size="sm" onClick={() => setOpen((v) => !v)}>
        {open ? 'Hide Answer & Explanation' : 'Reveal Answer & Explanation'}
      </Button>
      {open ? (
        <div className="rounded-md border border-olive-700/25 bg-olive-100 p-3 text-xs text-olive-800 space-y-1">
          <p>
            <strong>Answer: {q.correctOption}.</strong> {q.explanation}
          </p>
          {q.wrongOptionsNote ? <p>{q.wrongOptionsNote}</p> : null}
        </div>
      ) : null}
    </div>
  );
}

export interface GkChapterViewProps {
  chapter: GkChapterContent;
  isRevised: boolean;
  isBookmarked: boolean;
  noteText: string;
  onToggleRevised: (slug: string) => void;
  onToggleBookmark: (slug: string) => void;
  onSaveNote: (slug: string, text: string) => void;
  onTestEvaluated: (slug: string, summary: AttemptScoreSummary, weakBranches: GkBranchId[]) => void;
}

export function GkChapterView({
  chapter,
  isRevised,
  isBookmarked,
  noteText,
  onToggleRevised,
  onToggleBookmark,
  onSaveNote,
  onTestEvaluated,
}: GkChapterViewProps) {
  const [draftNote, setDraftNote] = useState(noteText);
  const [noteSaved, setNoteSaved] = useState(false);

  return (
    <div className="space-y-6">
      <Card padding="lg" className="border-t-4 border-t-navy-900">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="navy">{chapter.syllabusCode}</Badge>
            <Badge tone={chapter.classification === 'official' ? 'olive' : 'saffron'}>
              {chapter.classification === 'official' ? 'Official Syllabus Area' : 'Supplementary'}
            </Badge>
            <Badge tone="neutral">{chapter.branchLabel}</Badge>
            <Badge tone="saffron">20-Part Chapter</Badge>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant={isBookmarked ? 'primary' : 'outline'}
              size="sm"
              onClick={() => onToggleBookmark(chapter.slug)}
            >
              <Bookmark className="h-4 w-4" aria-hidden="true" />
              {isBookmarked ? 'Bookmarked' : 'Bookmark'}
            </Button>
            <Button
              type="button"
              variant={isRevised ? 'olive' : 'outline'}
              size="sm"
              onClick={() => onToggleRevised(chapter.slug)}
            >
              {isRevised ? <CheckSquare className="h-4 w-4" aria-hidden="true" /> : <Square className="h-4 w-4" aria-hidden="true" />}
              {isRevised ? 'Marked Revised' : 'Mark Revised'}
            </Button>
          </div>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold text-navy-900">{chapter.title}</h1>
        <p className="mt-1 text-xs text-slate-500">
          Sources: {chapter.sourceReferences.join(' • ')} | Last verified: {chapter.lastVerifiedDate}
        </p>

        <div className="mt-4">
          <Link to="/gk">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to GK Academy
            </Button>
          </Link>
        </div>
      </Card>

      <Card>
        <CardHeader title="1. Introduction, 2. Prerequisites & 3. Learning Objectives" />
        <p className="text-sm text-slate-700 leading-relaxed">{chapter.part1Introduction}</p>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <h3 className="font-semibold text-navy-900 mb-1">Prerequisites</h3>
            <ul className="list-disc pl-5 space-y-1 text-slate-600">
              {chapter.part2Prerequisites.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-navy-900 mb-1">Learning Objectives</h3>
            <ul className="list-disc pl-5 space-y-1 text-slate-600">
              {chapter.part3LearningObjectives.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader title="4. Detailed Theory" />
        <div className="space-y-3 text-sm text-slate-700 leading-relaxed">
          {chapter.part4Theory.map((para) => (
            <p key={para}>{para}</p>
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader title="5. Important Definitions" />
          <dl className="space-y-3 text-sm">
            {chapter.part5Definitions.map((d) => (
              <div key={d.term} className="rounded-lg bg-slate-50 border border-slate-200 p-3">
                <dt className="font-semibold text-navy-900">{d.term}</dt>
                <dd className="text-slate-700 mt-0.5">{d.definition}</dd>
                {d.hindiTip ? <p className="mt-1 text-xs text-olive-800">{d.hindiTip}</p> : null}
              </div>
            ))}
          </dl>
        </Card>

        <Card>
          <CardHeader title="6. Core Concepts" />
          <div className="space-y-3 text-sm">
            {chapter.part6CoreConcepts.map((c) => (
              <div key={c.heading} className="rounded-lg bg-slate-50 border border-slate-200 p-3">
                <h3 className="font-semibold text-navy-900">{c.heading}</h3>
                <p className="text-slate-700 mt-0.5">{c.explanation}</p>
                {c.hindiTip ? <p className="mt-1 text-xs text-olive-800">{c.hindiTip}</p> : null}
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader title="7. Important Facts & Explanations" />
        <ul className="space-y-2 text-sm">
          {chapter.part7ImportantFacts.map((item) => (
            <li key={item.fact} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="font-semibold text-navy-900">{item.fact}</p>
              <p className="text-slate-600 mt-0.5">{item.context}</p>
            </li>
          ))}
        </ul>
      </Card>

      <Card>
        <CardHeader title="8. Classifications & Comparisons" />
        <div className="space-y-4">
          {chapter.part8Classifications.map((table) => (
            <div key={table.title} className="overflow-x-auto">
              <h3 className="text-sm font-semibold text-navy-900 mb-2">{table.title}</h3>
              <table className="w-full text-xs sm:text-sm border-collapse border border-slate-200">
                <thead>
                  <tr className="bg-navy-900 text-white">
                    {table.headers.map((h) => (
                      <th key={h} className="border border-slate-300 px-3 py-2 text-left font-medium">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {table.rows.map((row, idx) => (
                    <tr key={idx} className="odd:bg-white even:bg-slate-50">
                      {row.map((cell, ci) => (
                        <td key={ci} className="border border-slate-200 px-3 py-2 text-slate-700">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <CardHeader
          title={`9. ${chapter.part9VisualGuide.title}`}
          subtitle={`Visual Study Guide (${chapter.part9VisualGuide.kind.replace('_', ' ')})`}
        />
        <ol className="space-y-2 border-l-2 border-olive-700 pl-4 text-sm">
          {chapter.part9VisualGuide.items.map((item) => (
            <li key={item.marker} className="relative">
              <span className="font-mono font-semibold text-navy-900">{item.marker}:</span>{' '}
              <span className="text-slate-700">{item.detail}</span>
            </li>
          ))}
        </ol>
      </Card>

      <Card>
        <CardHeader title="10. Solved Examples" />
        <div className="space-y-3 text-sm">
          {chapter.part10SolvedExamples.map((ex) => (
            <div key={ex.title} className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-1.5">
              <p className="font-semibold text-navy-900">{ex.title}</p>
              <p className="text-slate-800">{ex.prompt}</p>
              <ol className="list-decimal pl-5 text-xs text-slate-600 space-y-0.5">
                {ex.steps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
              <p className="text-xs font-semibold text-olive-800">Answer: {ex.answer}</p>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <CardHeader title="11–14. Graded Original Practice Questions" />
        <div className="space-y-4">
          {chapter.part11BeginnerPractice.map((q) => (
            <PracticeReveal key={q.id} q={q} label="11. Beginner" />
          ))}
          {chapter.part12IntermediatePractice.map((q) => (
            <PracticeReveal key={q.id} q={q} label="12. Intermediate" />
          ))}
          {chapter.part13AdvancedPractice.map((q) => (
            <PracticeReveal key={q.id} q={q} label="13. Advanced" />
          ))}
          {chapter.part14CdsLevelPractice.map((q) => (
            <PracticeReveal key={q.id} q={q} label="14. CDS-Level" />
          ))}
        </div>
      </Card>

      <Alert tone="warning" title="15. Verified Official PYQ Status">
        {chapter.part15VerifiedPyqStatus}
      </Alert>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader title="16. Shortcuts & Examination Techniques" />
          <ul className="space-y-2.5 text-sm">
            {chapter.part16ExamTechniques.map((t) => (
              <li key={t.title} className="rounded-lg bg-slate-50 border border-slate-200 p-3">
                <p className="font-semibold text-navy-900">{t.title}</p>
                <p className="text-slate-700 mt-0.5">{t.method}</p>
                <p className="text-xs text-slate-500 mt-0.5">When to use: {t.whenToUse}</p>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <CardHeader title="17. Common Mistakes & Traps" />
          <ul className="space-y-2.5 text-sm">
            {chapter.part17CommonMistakes.map((m) => (
              <li key={m.mistake} className="rounded-lg bg-red-50/70 border border-red-200 p-3">
                <p className="font-medium text-red-900">Trap: {m.mistake}</p>
                <p className="text-slate-700 mt-0.5">Fix: {m.correction}</p>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <GkTestRunner
        title={`18. Chapter Test — ${chapter.title}`}
        questions={chapter.part18ChapterTest}
        markingMode="official_120_100"
        onEvaluated={(summary, weak) => onTestEvaluated(chapter.slug, summary, weak)}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader title="19. Revision Notes" />
          <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700">
            {chapter.part19RevisionNotes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </Card>

        <Card>
          <CardHeader title="Personal Notes" subtitle="Synced to your account when signed in; stored locally for guests" />
          <textarea
            aria-label="Personal chapter notes"
            rows={4}
            value={draftNote}
            onChange={(e) => {
              setDraftNote(e.target.value);
              setNoteSaved(false);
            }}
            placeholder="Write mnemonics, doubts, or facts to revise..."
            className="w-full rounded-lg border border-slate-300 p-2.5 text-sm focus:border-navy-900 focus:outline-none"
          />
          <div className="mt-2 flex items-center gap-3">
            <Button
              type="button"
              variant="olive"
              size="sm"
              onClick={() => {
                onSaveNote(chapter.slug, draftNote);
                setNoteSaved(true);
              }}
            >
              Save Note
            </Button>
            {noteSaved ? <span className="text-xs text-olive-800 font-medium">Saved locally</span> : null}
          </div>
        </Card>
      </div>

      <Card padding="lg" className="bg-slate-50 border-l-4 border-l-olive-700">
        <h2 className="text-sm font-semibold text-navy-900">20. Recommended Next Chapter</h2>
        <p className="mt-1 text-base font-bold text-navy-900">{chapter.part20RecommendedNext.title}</p>
        <p className="mt-0.5 text-sm text-slate-600">{chapter.part20RecommendedNext.reason}</p>
        <div className="mt-3">
          <Link to={`/gk/${chapter.part20RecommendedNext.targetSlug}`}>
            <Button variant="primary" size="sm">
              Continue to Next Chapter
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
