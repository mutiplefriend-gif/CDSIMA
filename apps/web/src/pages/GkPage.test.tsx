import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { GK_CHAPTER_INVENTORY } from '@cdsima/shared';
import { AuthProvider } from '../features/auth/AuthContext.js';
import {
  AUTHORED_GK_CHAPTERS,
  getAllGkQuestions,
  getBalancedGkMockQuestions,
  getChapterAllQuestions,
} from '../features/gk/chapters/index.js';
import { GkPage } from './GkPage.js';


function renderGkAt(path: string) {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/gk" element={<GkPage />} />
          <Route path="/gk/:section" element={<GkPage />} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  );
}

beforeEach(() => {
  window.localStorage.clear();
});

describe('Phase 9 — Complete CDS General Knowledge Academy (36/36 Chapters)', () => {
  it('verifies all 36 chapters match inventory, contain 20 parts, 360 unique original questions, valid links, and zero fake PYQs', () => {
    expect(AUTHORED_GK_CHAPTERS).toHaveLength(36);
    const inventoryCodes = new Set(GK_CHAPTER_INVENTORY.map((c) => c.syllabusCode));
    const authoredCodes = new Set(AUTHORED_GK_CHAPTERS.map((c) => c.syllabusCode));
    const slugs = new Set(AUTHORED_GK_CHAPTERS.map((c) => c.slug));
    expect(authoredCodes.size).toBe(36);
    expect(slugs.size).toBe(36);
    for (const code of inventoryCodes) {
      expect(authoredCodes.has(code)).toBe(true);
    }

    const questionIds = new Set<string>();
    for (const ch of AUTHORED_GK_CHAPTERS) {
      expect(ch.part1Introduction.length).toBeGreaterThan(20);
      expect(ch.part2Prerequisites.length).toBeGreaterThanOrEqual(1);
      expect(ch.part3LearningObjectives.length).toBeGreaterThanOrEqual(2);
      expect(ch.part4Theory.length).toBeGreaterThanOrEqual(2);
      expect(ch.part5Definitions.length).toBeGreaterThanOrEqual(1);
      expect(ch.part6CoreConcepts.length).toBeGreaterThanOrEqual(1);
      expect(ch.part7ImportantFacts.length).toBeGreaterThanOrEqual(2);
      expect(ch.part8Classifications.length).toBeGreaterThanOrEqual(1);
      expect(ch.part9VisualGuide.items.length).toBeGreaterThanOrEqual(2);
      expect(ch.part10SolvedExamples.length).toBeGreaterThanOrEqual(1);
      expect(ch.part11BeginnerPractice.length).toBe(1);
      expect(ch.part12IntermediatePractice.length).toBe(1);
      expect(ch.part13AdvancedPractice.length).toBe(1);
      expect(ch.part14CdsLevelPractice.length).toBe(2);
      expect(ch.part15VerifiedPyqStatus).toMatch(/No official UPSC PYQs/i);
      expect(ch.part16ExamTechniques.length).toBeGreaterThanOrEqual(1);
      expect(ch.part17CommonMistakes.length).toBeGreaterThanOrEqual(1);
      expect(ch.part18ChapterTest.length).toBe(5);
      expect(ch.part19RevisionNotes.length).toBeGreaterThanOrEqual(2);
      expect(slugs.has(ch.part20RecommendedNext.targetSlug)).toBe(true);

      const qs = getChapterAllQuestions(ch);
      expect(qs).toHaveLength(10);
      for (const q of qs) {
        expect(q.syllabusCode).toBe(ch.syllabusCode);
        expect(q.branch).toBe(ch.branch);
        expect(questionIds.has(q.id)).toBe(false);
        questionIds.add(q.id);
        expect(q.origin).toBe('original_practice');
        expect(['A', 'B', 'C', 'D']).toContain(q.correctOption);
        expect(q.explanation.length).toBeGreaterThan(5);
        expect(q.explanation).not.toMatch(/\bWait[:—]/i);
      }
    }

    expect(questionIds.size).toBe(360);
    expect(getAllGkQuestions()).toHaveLength(360);
    expect(new Set(getBalancedGkMockQuestions(120).map((q) => q.id)).size).toBe(120);
    expect(new Set(getBalancedGkMockQuestions(100).map((q) => q.id)).size).toBe(100);
  });

  it('displays honest 36 / 36 inventory, 120-Q UPSC disclosure, and filters by branch & search', () => {
    renderGkAt('/gk');
    expect(screen.getAllByText(/36 \/ 36 Chapters Authored/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/120 MCQs for 100 marks in 2 hours/i)).toBeInTheDocument();
    expect(screen.getByText(/0 verified official PYQs/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Polity/i }));
    expect(screen.getByRole('heading', { name: /Fundamental Rights, DPSP/i })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /Indus Valley/i })).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Search GK chapters'), { target: { value: 'xyznonexistent' } });
    expect(screen.getByText(/No GK chapters match your current filter/i)).toBeInTheDocument();
  });

  it('evaluates GK chapter test with official 100/120 marking, persists bookmarks, revision, and notes', () => {
    renderGkAt('/gk/indus-valley-and-vedic');

    fireEvent.click(screen.getByRole('button', { name: 'Bookmark' }));
    expect(screen.getByRole('button', { name: 'Bookmarked' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Mark Revised' }));
    expect(screen.getByRole('button', { name: 'Marked Revised' })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Personal chapter notes'), {
      target: { value: 'Lothal = Gujarat dockyard' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save Note' }));
    expect(window.localStorage.getItem('cdsima_gk_notes_v1')).toContain('Lothal = Gujarat dockyard');

    // Q1 correct (B), Q2 wrong (A), Q3 select & clear -> blank, Q4 correct (B), Q5 blank
    fireEvent.click(within(screen.getByRole('group', { name: /Q1\./i })).getByRole('button', { name: /B\./ }));
    fireEvent.click(within(screen.getByRole('group', { name: /Q2\./i })).getByRole('button', { name: /A\./ }));
    const q3 = screen.getByRole('group', { name: /Q3\./i });
    fireEvent.click(within(q3).getByRole('button', { name: /C\./ }));
    fireEvent.click(within(q3).getByRole('button', { name: /Clear response/i }));
    fireEvent.click(within(screen.getByRole('group', { name: /Q4\./i })).getByRole('button', { name: /B\./ }));

    fireEvent.click(screen.getByRole('button', { name: /Submit & Evaluate Test/i }));

    expect(screen.getByText(/1\.39/)).toBeInTheDocument();
    expect(screen.getByText(/Correct: 2/)).toBeInTheDocument();
    expect(screen.getByText(/Incorrect: 1/)).toBeInTheDocument();
    expect(screen.getByText(/Unanswered: 2/)).toBeInTheDocument();
    expect(screen.getByText(/Accuracy: 66\.67%/)).toBeInTheDocument();
  });

  it('supports Current Affairs filtering, manual verified entry validation, bookmark, and deletion', () => {
    renderGkAt('/gk/current-affairs');
    expect(screen.getByRole('heading', { name: /CDS Current Affairs Hub/i })).toBeInTheDocument();
    expect(screen.getByText(/Local Static Database — Not a Live News Feed/i)).toBeInTheDocument();
    expect(screen.getByText(/Last Verified: 2026-12-22/i)).toBeInTheDocument();

    // Validation blocks missing fields
    fireEvent.click(screen.getByRole('button', { name: /Add Verified Entry/i }));
    expect(screen.getByText(/Title, event date, source name, and summary are all required/i)).toBeInTheDocument();

    // Validation blocks non-https URL
    fireEvent.change(screen.getByLabelText('Entry Title'), { target: { value: 'Test PIB Release' } });
    fireEvent.change(screen.getByLabelText('Event Date'), { target: { value: '2026-12-01' } });
    fireEvent.change(screen.getByLabelText('Source Name'), { target: { value: 'PIB' } });
    fireEvent.change(screen.getByLabelText('Source URL'), { target: { value: 'http://insecure.example' } });
    fireEvent.change(screen.getByLabelText('Verified Summary'), { target: { value: 'Summary text.' } });
    fireEvent.click(screen.getByRole('button', { name: /Add Verified Entry/i }));
    expect(screen.getByText(/Source URL must start with https:\/\//i)).toBeInTheDocument();

    // Valid HTTPS entry persists & can be deleted
    fireEvent.change(screen.getByLabelText('Source URL'), { target: { value: 'https://pib.gov.in/' } });
    fireEvent.click(screen.getByRole('button', { name: /Add Verified Entry/i }));
    expect(screen.getByRole('heading', { name: 'Test PIB Release' })).toBeInTheDocument();
    expect(window.localStorage.getItem('cdsima_gk_ca_custom_v1')).toContain('Test PIB Release');

    fireEvent.click(screen.getByRole('button', { name: 'Delete Test PIB Release' }));
    expect(screen.queryByRole('heading', { name: 'Test PIB Release' })).not.toBeInTheDocument();
  });

  it('renders Full Mock Test (120/100 toggle), Daily Drill, Subject Test & Quick Notes routes', () => {
    const { unmount } = renderGkAt('/gk/mock-test');
    expect(screen.getByRole('heading', { name: /Full-Length CDS GK Mock Test/i })).toBeInTheDocument();
    expect(screen.getByText(/Answered: 0\/120/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /100 Qs \/ 1 Mark Each/i }));
    expect(screen.getByText(/Answered: 0\/100/i)).toBeInTheDocument();
    unmount();

    const daily = renderGkAt('/gk/daily');
    expect(screen.getByText(/Answered: 0\/10/i)).toBeInTheDocument();
    daily.unmount();

    const notes = renderGkAt('/gk/quick-notes');
    expect(screen.getByRole('heading', { name: /GK Quick Revision Sheets/i })).toBeInTheDocument();
    notes.unmount();
  });
});
