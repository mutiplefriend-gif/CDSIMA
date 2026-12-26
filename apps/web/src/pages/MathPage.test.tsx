import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { AuthProvider } from '../features/auth/AuthContext.js';
import { AUTHORED_MATH_CHAPTERS } from '../features/math/chapters/index.js';
import { MathPage } from './MathPage.js';


function renderMathAt(path: string) {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/mathematics" element={<MathPage />} />
          <Route path="/mathematics/:section" element={<MathPage />} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  );
}

beforeEach(() => {
  window.localStorage.clear();
});

describe('Phase 7 — Mathematics Academy', () => {
  it('ensures ALL 42 authored chapters satisfy all 20 parts, unique IDs, valid links, and zero fake PYQs', () => {
    expect(AUTHORED_MATH_CHAPTERS).toHaveLength(42);
    const slugs = new Set(AUTHORED_MATH_CHAPTERS.map((c) => c.slug));
    const codes = new Set(AUTHORED_MATH_CHAPTERS.map((c) => c.syllabusCode));
    expect(slugs.size).toBe(42);
    expect(codes.size).toBe(42);

    const allQuestionIds = new Set<string>();
    for (const ch of AUTHORED_MATH_CHAPTERS) {
      expect(ch.part1Introduction.length).toBeGreaterThan(20);
      expect(ch.part2Prerequisites.length).toBeGreaterThanOrEqual(1);
      expect(ch.part3LearningObjectives.length).toBeGreaterThanOrEqual(2);
      expect(ch.part4Theory.length).toBeGreaterThanOrEqual(2);
      expect(ch.part5Definitions.length).toBeGreaterThanOrEqual(1);
      expect(ch.part6Concepts.length).toBeGreaterThanOrEqual(1);
      expect(ch.part7Formulas.length).toBeGreaterThanOrEqual(1);
      expect(ch.part8Derivations.length).toBeGreaterThanOrEqual(1);
      expect(ch.part9SolvedExamples.length).toBeGreaterThanOrEqual(1);
      expect(ch.part10BasicQuestions.length).toBeGreaterThanOrEqual(1);
      expect(ch.part11IntermediateQuestions.length).toBeGreaterThanOrEqual(1);
      expect(ch.part12AdvancedQuestions.length).toBeGreaterThanOrEqual(1);
      expect(ch.part13CdsLevelQuestions.length).toBeGreaterThanOrEqual(1);
      expect(ch.part14VerifiedPyqsNote).toMatch(/No official UPSC PYQs/i);
      expect(ch.part15Shortcuts.length).toBeGreaterThanOrEqual(1);
      expect(ch.part16CommonMistakes.length).toBeGreaterThanOrEqual(1);
      expect(ch.part17PracticeExercises.length).toBeGreaterThanOrEqual(1);
      expect(ch.part18ChapterTest.length).toBe(5);
      expect(ch.part19RevisionNotes.length).toBeGreaterThanOrEqual(2);
      expect(slugs.has(ch.part20RecommendedNext.targetSlug)).toBe(true);

      const chapterQs = [
        ...ch.part10BasicQuestions,
        ...ch.part11IntermediateQuestions,
        ...ch.part12AdvancedQuestions,
        ...ch.part13CdsLevelQuestions,
        ...ch.part18ChapterTest,
      ];
      for (const q of chapterQs) {
        expect(allQuestionIds.has(q.id)).toBe(false);
        allQuestionIds.add(q.id);
        expect(q.origin).toBe('original_practice');
        expect(['A', 'B', 'C', 'D']).toContain(q.correctOption);
        expect(q.explanation.length).toBeGreaterThan(5);
      }
    }
    // 42 chapters × 9 questions = 378 unique verified original practice questions
    expect(allQuestionIds.size).toBe(378);
  });

  it('displays honest 42 / 42 authored inventory and filters by branch', () => {
    renderMathAt('/mathematics');
    expect(screen.getAllByText(/42 \/ 42 Chapters Authored/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/not yet extracted\/bundled/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Algebra/i }));
    expect(screen.getByRole('heading', { name: 'Quadratic Equations & Roots' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Number System' })).not.toBeInTheDocument();
  });

  it('scores chapter test using evaluateTestAttempt with 1/3 negative marking, clear, and unanswered = 0', () => {
    renderMathAt('/mathematics/number-system');

    expect(screen.getByRole('heading', { name: 'Number System' })).toBeInTheDocument();
    expect(screen.getByText(/14\. Verified Official PYQs Status/i)).toBeInTheDocument();

    // Mark revised persists locally
    fireEvent.click(screen.getByRole('button', { name: 'Mark Revised' }));
    expect(screen.getByRole('button', { name: 'Marked Revised' })).toBeInTheDocument();
    expect(window.localStorage.getItem('cdsima_math_revised_v1')).toContain('"number-system":true');

    // Interact with chapter test: Q1 correct (B), Q2 wrong (C), Q3 select then clear -> unanswered, Q4 correct (B), Q5 unanswered
    const q1 = screen.getByRole('group', { name: /Q1\./i });
    fireEvent.click(within(q1).getByRole('button', { name: /B\./ }));

    const q2 = screen.getByRole('group', { name: /Q2\./i });
    fireEvent.click(within(q2).getByRole('button', { name: /C\./ }));

    const q3 = screen.getByRole('group', { name: /Q3\./i });
    fireEvent.click(within(q3).getByRole('button', { name: /A\./ }));
    fireEvent.click(within(q3).getByRole('button', { name: /Clear response/i }));

    const q4 = screen.getByRole('group', { name: /Q4\./i });
    fireEvent.click(within(q4).getByRole('button', { name: /B\./ }));

    fireEvent.click(screen.getByRole('button', { name: /Submit & Evaluate Test/i }));

    // 2 correct (+2) + 1 incorrect (-1/3) + 2 unanswered (0) = 1.67 / 5, Accuracy = 2/3 = 66.67%
    expect(screen.getByText(/1\.67/)).toBeInTheDocument();
    expect(screen.getByText(/Correct: 2/)).toBeInTheDocument();
    expect(screen.getByText(/Incorrect: 1/)).toBeInTheDocument();
    expect(screen.getByText(/Unanswered: 2/)).toBeInTheDocument();
    expect(screen.getByText(/Accuracy: 66\.67%/)).toBeInTheDocument();
  });

  it('renders Formula Sheets and Timed Mixed-Topic Test routes', () => {
    const { unmount } = renderMathAt('/mathematics/formulas');
    expect(screen.getByRole('heading', { name: 'Mathematics Formula Sheets' })).toBeInTheDocument();
    unmount();

    renderMathAt('/mathematics/mixed-test');
    expect(screen.getByRole('heading', { name: 'Mixed-Topic CDS Maths Practice Test' })).toBeInTheDocument();
    expect(screen.getByText(/15:00/)).toBeInTheDocument();
  });
});
