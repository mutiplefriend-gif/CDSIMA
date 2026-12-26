import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { ENGLISH_CHAPTER_INVENTORY } from '@cdsima/shared';
import { AuthProvider } from '../features/auth/AuthContext.js';
import { AUTHORED_ENGLISH_CHAPTERS } from '../features/english/chapters/index.js';
import { EnglishPage } from './EnglishPage.js';


function renderEnglishAt(path: string) {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/english" element={<EnglishPage />} />
          <Route path="/english/:section" element={<EnglishPage />} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  );
}

beforeEach(() => {
  window.localStorage.clear();
});

describe('Phase 8A — Complete CDS English Academy (30/30 Chapters)', () => {
  it('verifies all 30 authored chapters match inventory, satisfy all 20 parts, unique question IDs, valid links, and zero fake PYQs', () => {
    expect(AUTHORED_ENGLISH_CHAPTERS).toHaveLength(30);
    const inventoryCodes = new Set(ENGLISH_CHAPTER_INVENTORY.map((c) => c.syllabusCode));
    const authoredCodes = new Set(AUTHORED_ENGLISH_CHAPTERS.map((c) => c.syllabusCode));
    const slugs = new Set(AUTHORED_ENGLISH_CHAPTERS.map((c) => c.slug));
    expect(authoredCodes.size).toBe(30);
    expect(slugs.size).toBe(30);
    for (const code of inventoryCodes) {
      expect(authoredCodes.has(code)).toBe(true);
    }

    const questionIds = new Set<string>();

    for (const ch of AUTHORED_ENGLISH_CHAPTERS) {
      expect(ch.part1Introduction.length).toBeGreaterThan(20);
      expect(ch.part2Prerequisites.length).toBeGreaterThanOrEqual(1);
      expect(ch.part3LearningObjectives.length).toBeGreaterThanOrEqual(2);
      expect(ch.part4Theory.length).toBeGreaterThanOrEqual(2);
      expect(ch.part5Definitions.length).toBeGreaterThanOrEqual(1);
      expect(ch.part6Concepts.length).toBeGreaterThanOrEqual(1);
      expect(ch.part7RulesAndStructures.length).toBeGreaterThanOrEqual(1);
      expect(ch.part8Exceptions.length).toBeGreaterThanOrEqual(1);
      expect(ch.part9SolvedExamples.length).toBeGreaterThanOrEqual(1);
      expect(ch.part10BasicPractice.length).toBeGreaterThanOrEqual(1);
      expect(ch.part11IntermediatePractice.length).toBeGreaterThanOrEqual(1);
      expect(ch.part12AdvancedPractice.length).toBeGreaterThanOrEqual(1);
      expect(ch.part13CdsLevelPractice.length).toBeGreaterThanOrEqual(1);
      expect(ch.part14VerifiedPyqsNote).toMatch(/No official UPSC PYQs/i);
      expect(ch.part15Shortcuts.length).toBeGreaterThanOrEqual(1);
      expect(ch.part16CommonMistakes.length).toBeGreaterThanOrEqual(1);
      expect(ch.part17DrillExercises.length).toBeGreaterThanOrEqual(1);
      expect(ch.part18ChapterTest.length).toBe(5);
      expect(ch.part19RevisionNotes.length).toBeGreaterThanOrEqual(2);
      expect(slugs.has(ch.part20RecommendedNext.targetSlug)).toBe(true);

      const allQs = [
        ...ch.part10BasicPractice,
        ...ch.part11IntermediatePractice,
        ...ch.part12AdvancedPractice,
        ...ch.part13CdsLevelPractice,
        ...ch.part18ChapterTest,
      ];
      for (const q of allQs) {
        expect(questionIds.has(q.id)).toBe(false);
        questionIds.add(q.id);
        expect(q.origin).toBe('original_practice');
        expect(['A', 'B', 'C', 'D']).toContain(q.correctOption);
        expect(q.explanation.length).toBeGreaterThan(5);
        expect(q.explanation).not.toMatch(/\bWait[:—]/i);
      }
    }
    // 30 authored chapters × 9 questions = 270 unique original practice questions
    expect(questionIds.size).toBe(270);
  });

  it('displays honest 30 / 30 authored inventory and filters by branch', () => {
    renderEnglishAt('/english');
    expect(screen.getAllByText(/30 \/ 30 Chapters Authored/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/0 verified PYQs/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Vocabulary/i }));
    expect(screen.getByRole('heading', { name: 'Synonyms & Antonyms' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Spelling & Commonly Misspelled Words' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Spotting Errors' })).not.toBeInTheDocument();
  });

  it('evaluates CDS English chapter test with 100/120 marking, clear response, and unanswered = 0', () => {
    renderEnglishAt('/english/verbs-tenses-sva');

    expect(screen.getByRole('heading', { name: 'Verbs, Tenses & Subject-Verb Agreement' })).toBeInTheDocument();
    expect(screen.getByText(/14\. Verified Official PYQs Status/i)).toBeInTheDocument();

    // Mark revised persists locally
    fireEvent.click(screen.getByRole('button', { name: 'Mark Revised' }));
    expect(screen.getByRole('button', { name: 'Marked Revised' })).toBeInTheDocument();

    // Q1 correct (C), Q2 wrong (A), Q3 select & clear -> blank, Q4 correct (B), Q5 blank
    fireEvent.click(within(screen.getByRole('group', { name: /Q1\./i })).getByRole('button', { name: /C\./ }));
    fireEvent.click(within(screen.getByRole('group', { name: /Q2\./i })).getByRole('button', { name: /A\./ }));
    const q3 = screen.getByRole('group', { name: /Q3\./i });
    fireEvent.click(within(q3).getByRole('button', { name: /C\./ }));
    fireEvent.click(within(q3).getByRole('button', { name: /Clear response/i }));
    fireEvent.click(within(screen.getByRole('group', { name: /Q4\./i })).getByRole('button', { name: /B\./ }));

    fireEvent.click(screen.getByRole('button', { name: /Submit & Evaluate Test/i }));

    // 2*(100/120) - 1*(100/360) = 1.6667 - 0.2778 = 1.39 / 4.17; accuracy 66.67%
    expect(screen.getByText(/1\.39/)).toBeInTheDocument();
    expect(screen.getByText(/Correct: 2/)).toBeInTheDocument();
    expect(screen.getByText(/Incorrect: 1/)).toBeInTheDocument();
    expect(screen.getByText(/Unanswered: 2/)).toBeInTheDocument();
    expect(screen.getByText(/Accuracy: 66\.67%/)).toBeInTheDocument();
  });

  it('supports adding, filtering, revising, and deleting custom words in Vocabulary Lab', () => {
    renderEnglishAt('/english/vocabulary-lab');
    expect(screen.getByRole('heading', { name: /Vocabulary Revision Lab/i })).toBeInTheDocument();
    expect(screen.getByText('Lucid')).toBeInTheDocument();

    // Validation rejects empty submit
    fireEvent.click(screen.getByRole('button', { name: /Add Word to Deck/i }));
    expect(screen.getByText(/Both word and meaning are required/i)).toBeInTheDocument();

    // Add custom word
    fireEvent.change(screen.getByLabelText('Word'), { target: { value: 'Ubiquitous' } });
    fireEvent.change(screen.getByLabelText('Meaning'), { target: { value: 'Present everywhere' } });
    fireEvent.click(screen.getByRole('button', { name: /Add Word to Deck/i }));
    expect(screen.getByText('Ubiquitous')).toBeInTheDocument();
    expect(window.localStorage.getItem('cdsima_english_vocab_v1')).toContain('Ubiquitous');

    // Filter
    fireEvent.change(screen.getByLabelText('Filter vocabulary'), { target: { value: 'Ubiquitous' } });
    expect(screen.queryByText('Lucid')).not.toBeInTheDocument();

    // Mark mastered
    fireEvent.click(screen.getByRole('button', { name: 'Mastered (+7d)' }));
    expect(screen.getByText(/1 of 13 words mastered/i)).toBeInTheDocument();

    // Delete custom word
    fireEvent.click(screen.getByRole('button', { name: 'Delete Ubiquitous' }));
    expect(screen.queryByText('Ubiquitous')).not.toBeInTheDocument();
  });

  it('renders Rule Sheets and Timed Mixed-Topic English Test routes', () => {
    const { unmount } = renderEnglishAt('/english/rules');
    expect(screen.getByRole('heading', { name: 'English Quick Rule Sheets' })).toBeInTheDocument();
    unmount();

    renderEnglishAt('/english/mixed-test');
    expect(screen.getByRole('heading', { name: 'Timed Mixed-Topic English Test' })).toBeInTheDocument();
    expect(screen.getByText(/30:00/)).toBeInTheDocument();
    expect(screen.getByText(/30 original CDS-level questions/i)).toBeInTheDocument();
  });
});
