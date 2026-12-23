import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckSquare, Square } from 'lucide-react';
import type { MathChapterContent, MathQuestionItem } from './mathTypes.js';
import { MathTestRunner } from './MathTestRunner.js';
import { Alert, Badge, Button, Card, CardHeader } from '../../components/ui/index.js';

function PracticeReveal({ q, label }: { q: MathQuestionItem; label: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="navy">{label}</Badge>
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
        {open ? 'Hide Answer & Solution' : 'Reveal Answer & Solution'}
      </Button>
      {open ? (
        <div className="rounded-md border border-olive-700/25 bg-olive-100 p-3 text-xs text-olive-800">
          <strong>Answer: {q.correctOption}.</strong> {q.explanation}
        </div>
      ) : null}
    </div>
  );
}

export interface MathChapterViewProps {
  chapter: MathChapterContent;
  isRevised: boolean;
  onToggleRevised: (slug: string) => void;
}

export function MathChapterView({ chapter, isRevised, onToggleRevised }: MathChapterViewProps) {
  return (
    <div className="space-y-6">
      <Card padding="lg" className="border-t-4 border-t-navy-900">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="navy">{chapter.syllabusCode}</Badge>
            <Badge tone="olive">{chapter.classification === 'official' ? 'Official Syllabus' : 'Supplementary'}</Badge>
            <Badge tone="neutral">{chapter.branchLabel}</Badge>
            <Badge tone="saffron">20-Part Chapter</Badge>
          </div>
          <Button
            type="button"
            variant={isRevised ? 'olive' : 'outline'}
            size="sm"
            onClick={() => onToggleRevised(chapter.slug)}
          >
            {isRevised ? (
              <CheckSquare className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Square className="h-4 w-4" aria-hidden="true" />
            )}
            {isRevised ? 'Marked Revised' : 'Mark Revised'}
          </Button>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold text-navy-900">{chapter.title}</h1>
        <p className="mt-1 text-xs text-slate-500">
          Sources: {chapter.sourceReferences.join(' • ')} | Last verified: {chapter.lastVerifiedDate}
        </p>

        <div className="mt-4">
          <Link to="/mathematics">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to All 6 Branches
            </Button>
          </Link>
        </div>
      </Card>

      {/* Parts 1–3 */}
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

      {/* Part 4 */}
      <Card>
        <CardHeader title="4. Complete Theory" />
        <div className="space-y-3 text-sm text-slate-700 leading-relaxed">
          {chapter.part4Theory.map((para) => (
            <p key={para}>{para}</p>
          ))}
        </div>
      </Card>

      {/* Parts 5–6 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader title="5. Definitions" />
          <dl className="space-y-2.5 text-sm">
            {chapter.part5Definitions.map((d) => (
              <div key={d.term} className="border-b border-slate-100 pb-2 last:border-b-0">
                <dt className="font-semibold text-navy-900">{d.term}</dt>
                <dd className="text-slate-600">{d.definition}</dd>
              </div>
            ))}
          </dl>
        </Card>

        <Card>
          <CardHeader title="6. Core Concepts" />
          <div className="space-y-3 text-sm">
            {chapter.part6Concepts.map((c) => (
              <div key={c.heading}>
                <h3 className="font-semibold text-navy-900">{c.heading}</h3>
                <p className="text-slate-600 leading-relaxed">{c.explanation}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Parts 7–8 */}
      <Card>
        <CardHeader title="7. Important Formulas & 8. Derivations" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-5">
          {chapter.part7Formulas.map((f) => (
            <div key={f.label} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{f.label}</p>
              <p className="mt-1 font-mono text-sm font-semibold text-navy-900">{f.expression}</p>
              {f.condition ? <p className="mt-0.5 text-xs text-slate-500">{f.condition}</p> : null}
            </div>
          ))}
        </div>
        <div className="space-y-3">
          {chapter.part8Derivations.map((d) => (
            <div key={d.title} className="rounded-lg border border-slate-200 bg-white p-4">
              <h3 className="text-sm font-semibold text-navy-900">{d.title}</h3>
              <ol className="mt-2 list-decimal pl-5 space-y-1 text-sm text-slate-700">
                {d.steps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </Card>

      {/* Part 9 */}
      <Card>
        <CardHeader title="9. Step-by-Step Solved Examples" />
        <div className="space-y-4">
          {chapter.part9SolvedExamples.map((ex) => (
            <div key={ex.title} className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-2">
              <h3 className="font-semibold text-navy-900 text-sm">{ex.title}</h3>
              <p className="text-sm text-slate-800">{ex.problem}</p>
              <ol className="list-decimal pl-5 space-y-1 text-sm text-slate-700">
                {ex.steps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
              <p className="text-sm font-semibold text-olive-800">Answer: {ex.answer}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Parts 10–13 */}
      <Card>
        <CardHeader
          title="10–13. Difficulty-Graded Practice (Basic → CDS Level)"
          subtitle="All items are verified original practice questions."
        />
        <div className="space-y-4">
          {chapter.part10BasicQuestions.map((q) => (
            <PracticeReveal key={q.id} q={q} label="10. Basic" />
          ))}
          {chapter.part11IntermediateQuestions.map((q) => (
            <PracticeReveal key={q.id} q={q} label="11. Intermediate" />
          ))}
          {chapter.part12AdvancedQuestions.map((q) => (
            <PracticeReveal key={q.id} q={q} label="12. Advanced" />
          ))}
          {chapter.part13CdsLevelQuestions.map((q) => (
            <PracticeReveal key={q.id} q={q} label="13. CDS Level" />
          ))}
        </div>
      </Card>

      {/* Part 14 */}
      <Alert tone="info" title="14. Verified Official PYQs Status">
        {chapter.part14VerifiedPyqsNote}
      </Alert>

      {/* Parts 15–17 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader title="15. Shortcuts & Efficient Methods" />
          <div className="space-y-3 text-sm">
            {chapter.part15Shortcuts.map((s) => (
              <div key={s.title}>
                <h3 className="font-semibold text-navy-900">{s.title}</h3>
                <p className="text-slate-700">{s.method}</p>
                <p className="text-xs text-slate-500 mt-0.5">Valid when: {s.validityCondition}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader title="16. Common Mistakes & Exam Traps" />
          <ul className="space-y-2.5 text-sm">
            {chapter.part16CommonMistakes.map((m) => (
              <li key={m.mistake} className="rounded-lg border border-saffron-600/25 bg-saffron-100 p-3">
                <p className="font-medium text-slate-900">Trap: {m.mistake}</p>
                <p className="text-xs text-slate-700 mt-0.5">Fix: {m.correction}</p>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card>
        <CardHeader title="17. Additional Drill Exercises" />
        <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700">
          {chapter.part17PracticeExercises.map((ex) => (
            <li key={ex}>{ex}</li>
          ))}
        </ul>
      </Card>

      {/* Part 18 */}
      <MathTestRunner
        title={`18. Chapter Test — ${chapter.title}`}
        questions={chapter.part18ChapterTest}
        timedSeconds={600}
      />

      {/* Parts 19–20 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader title="19. Chapter Revision Notes" />
          <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700">
            {chapter.part19RevisionNotes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </Card>

        <Card>
          <CardHeader title="20. Recommended Next Lesson" />
          <p className="font-semibold text-navy-900">{chapter.part20RecommendedNext.title}</p>
          <p className="mt-1 text-sm text-slate-600">{chapter.part20RecommendedNext.reason}</p>
          <div className="mt-4">
            <Link to={`/mathematics/${chapter.part20RecommendedNext.targetSlug}`}>
              <Button variant="primary" size="sm">
                Continue Learning
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
