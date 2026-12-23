import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { AttemptScoreSummary } from '@cdsima/shared';
import { ArrowLeft, ArrowRight, CheckSquare, Square } from 'lucide-react';
import type { EnglishChapterContent, EnglishQuestionItem } from './englishTypes.js';
import { EnglishTestRunner } from './EnglishTestRunner.js';
import { Alert, Badge, Button, Card, CardHeader } from '../../components/ui/index.js';

function PracticeReveal({ q, label }: { q: EnglishQuestionItem; label: string }) {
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

export interface EnglishChapterViewProps {
  chapter: EnglishChapterContent;
  isRevised: boolean;
  onToggleRevised: (slug: string) => void;
  onTestEvaluated: (slug: string, summary: AttemptScoreSummary) => void;
}

export function EnglishChapterView({
  chapter,
  isRevised,
  onToggleRevised,
  onTestEvaluated,
}: EnglishChapterViewProps) {
  return (
    <div className="space-y-6">
      <Card padding="lg" className="border-t-4 border-t-navy-900">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="navy">{chapter.syllabusCode}</Badge>
            <Badge tone="olive">{chapter.classification === 'official' ? 'Official Format' : 'Supplementary'}</Badge>
            <Badge tone="neutral">{chapter.branchLabel}</Badge>
            <Badge tone="saffron">20-Part Chapter</Badge>
          </div>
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

        <h1 className="text-2xl sm:text-3xl font-bold text-navy-900">{chapter.title}</h1>
        <p className="mt-1 text-xs text-slate-500">
          Sources: {chapter.sourceReferences.join(' • ')} | Last verified: {chapter.lastVerifiedDate}
        </p>

        <div className="mt-4">
          <Link to="/english">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to English Academy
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
          <CardHeader title="5. Definitions" />
          <dl className="space-y-2.5 text-sm">
            {chapter.part5Definitions.map((d) => (
              <div key={d.term} className="border-b border-slate-100 pb-2 last:border-b-0">
                <dt className="font-semibold text-navy-900">{d.term}</dt>
                <dd className="text-slate-600">{d.definition}</dd>
                {d.hindiTip ? <dd className="mt-0.5 text-xs text-olive-800">Hindi Tip: {d.hindiTip}</dd> : null}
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
                <p className="text-slate-600">{c.explanation}</p>
                {c.hindiTip ? <p className="mt-0.5 text-xs text-olive-800">Hindi Tip: {c.hindiTip}</p> : null}
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader title="7. Rules & Structures (Correct vs Incorrect)" />
        <div className="space-y-3">
          {chapter.part7RulesAndStructures.map((r) => (
            <div key={r.label} className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-1.5 text-sm">
              <p className="font-semibold text-navy-900">{r.label}</p>
              <p className="font-mono text-xs text-slate-600">{r.structure}</p>
              <p className="text-olive-800">✓ {r.correctExample}</p>
              <p className="text-red-700">✗ {r.incorrectExample}</p>
              {r.hindiTip ? <p className="text-xs text-slate-600">Hindi: {r.hindiTip}</p> : null}
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <CardHeader title="8. Important Exceptions & 9. Solved Examples" />
        <div className="space-y-3 mb-5">
          {chapter.part8Exceptions.map((ex) => (
            <div key={ex.title} className="rounded-lg border border-saffron-600/25 bg-saffron-100 p-3.5 text-sm">
              <p className="font-semibold text-navy-900">{ex.title}</p>
              <p className="text-slate-700">{ex.detail}</p>
              <p className="mt-0.5 text-xs italic text-slate-600">{ex.example}</p>
            </div>
          ))}
        </div>
        <div className="space-y-3">
          {chapter.part9SolvedExamples.map((ex) => (
            <div key={ex.title} className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm space-y-1.5">
              <p className="font-semibold text-navy-900">{ex.title}</p>
              <p className="text-slate-800">{ex.prompt}</p>
              <ol className="list-decimal pl-5 text-slate-700 space-y-0.5">
                {ex.steps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
              <p className="font-semibold text-olive-800">Answer: {ex.answer}</p>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <CardHeader title="10–13. Difficulty-Graded Practice (Basic → CDS Level)" />
        <div className="space-y-4">
          {chapter.part10BasicPractice.map((q) => <PracticeReveal key={q.id} q={q} label="10. Basic" />)}
          {chapter.part11IntermediatePractice.map((q) => <PracticeReveal key={q.id} q={q} label="11. Intermediate" />)}
          {chapter.part12AdvancedPractice.map((q) => <PracticeReveal key={q.id} q={q} label="12. Advanced" />)}
          {chapter.part13CdsLevelPractice.map((q) => <PracticeReveal key={q.id} q={q} label="13. CDS Level" />)}
        </div>
      </Card>

      <Alert tone="info" title="14. Verified Official PYQs Status">
        {chapter.part14VerifiedPyqsNote}
      </Alert>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader title="15. Shortcuts & Exam Techniques" />
          <div className="space-y-2.5 text-sm">
            {chapter.part15Shortcuts.map((s) => (
              <div key={s.title}>
                <p className="font-semibold text-navy-900">{s.title}</p>
                <p className="text-slate-700">{s.method}</p>
                <p className="text-xs text-slate-500">Use when: {s.whenToUse}</p>
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <CardHeader title="16. Common Mistakes" />
          <ul className="space-y-2 text-sm">
            {chapter.part16CommonMistakes.map((m) => (
              <li key={m.mistake} className="rounded-lg border border-saffron-600/25 bg-saffron-100 p-3">
                <p className="font-medium text-slate-900">Trap: {m.mistake}</p>
                <p className="text-xs text-slate-700">Fix: {m.correction}</p>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card>
        <CardHeader title="17. Drill Exercises" />
        <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700">
          {chapter.part17DrillExercises.map((ex) => (
            <li key={ex}>{ex}</li>
          ))}
        </ul>
      </Card>

      <EnglishTestRunner
        title={`18. Chapter Test — ${chapter.title}`}
        questions={chapter.part18ChapterTest}
        timedSeconds={480}
        onEvaluated={(summary) => onTestEvaluated(chapter.slug, summary)}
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
          <CardHeader title="20. Recommended Next Chapter" />
          <p className="font-semibold text-navy-900">{chapter.part20RecommendedNext.title}</p>
          <p className="mt-1 text-sm text-slate-600">{chapter.part20RecommendedNext.reason}</p>
          <div className="mt-4">
            <Link to={`/english/${chapter.part20RecommendedNext.targetSlug}`}>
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
