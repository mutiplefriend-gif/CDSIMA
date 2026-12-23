import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { DEFENCE_CHAPTER_INVENTORY } from '@cdsima/shared';
import {
  AUTHORED_DEFENCE_CHAPTERS,
  getAllDefenceQuestions,
  getDefenceChapterQuestions,
} from '../features/defence/chapters/index.js';
import { DefencePage } from './DefencePage.js';

const ROUTER_FUTURE = { v7_startTransition: true, v7_relativeSplatPath: true } as const;

function renderDefAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]} future={ROUTER_FUTURE}>
      <Routes>
        <Route path="/defence" element={<DefencePage />} />
        <Route path="/defence/:section" element={<DefencePage />} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  window.localStorage.clear();
});

describe('Phase 10 — Standalone Defence Knowledge Academy (10/10 Chapters + 2 Linked GK)', () => {
  it('validates all 10 chapters satisfy the 20-part Defence standard, 100 unique Qs, valid next links, and zero fake PYQs', () => {
    expect(AUTHORED_DEFENCE_CHAPTERS).toHaveLength(10);
    const invCodes = new Set(DEFENCE_CHAPTER_INVENTORY.map((c) => c.syllabusCode));
    const slugs = new Set(AUTHORED_DEFENCE_CHAPTERS.map((c) => c.slug));
    const qIds = new Set<string>();

    for (const ch of AUTHORED_DEFENCE_CHAPTERS) {
      expect(invCodes.has(ch.syllabusCode)).toBe(true);
      expect(ch.part1Introduction.length).toBeGreaterThan(20);
      expect(ch.part2LearningObjectives.length).toBeGreaterThanOrEqual(2);
      expect(ch.part3Background.length).toBeGreaterThan(20);
      expect(ch.part4DetailedTheory.length).toBeGreaterThanOrEqual(2);
      expect(ch.part5Terminology.length).toBeGreaterThanOrEqual(2);
      expect(ch.part6OrganizationStructure.length).toBeGreaterThanOrEqual(1);
      expect(ch.part7ImportantFacts.length).toBeGreaterThanOrEqual(2);
      expect(ch.part8ComparisonTables.length).toBeGreaterThanOrEqual(1);
      expect(ch.part9TimelineOrDiagram.items.length).toBeGreaterThanOrEqual(2);
      expect(ch.part10IndianContext.length).toBeGreaterThan(15);
      expect(ch.part11InternationalContext.length).toBeGreaterThan(15);
      expect(ch.part12CdsRelevance.length).toBeGreaterThan(15);
      expect(ch.part13BeginnerPractice).toHaveLength(1);
      expect(ch.part14IntermediatePractice).toHaveLength(1);
      expect(ch.part15AdvancedPractice).toHaveLength(1);
      expect(ch.part16CdsLevelPractice).toHaveLength(2);
      expect(ch.part17VerifiedPyqStatus).toMatch(/No official UPSC PYQs/i);
      expect(ch.part18CommonMistakes.length).toBeGreaterThanOrEqual(1);
      expect(ch.part19ChapterTest).toHaveLength(5);
      expect(slugs.has(ch.part20RevisionAndNext.nextSlug)).toBe(true);

      const qs = getDefenceChapterQuestions(ch);
      expect(qs).toHaveLength(10);
      for (const q of qs) {
        expect(qIds.has(q.id)).toBe(false);
        qIds.add(q.id);
        expect(q.origin).toBe('original_practice');
      }
    }
    expect(qIds.size).toBe(100);
    expect(getAllDefenceQuestions()).toHaveLength(100);
  });

  it('displays reused Phase 9 GK defence links and filters by service tab', () => {
    renderDefAt('/defence');
    expect(screen.getByText(/Reused Phase 9 GK Defence Chapters/i)).toBeInTheDocument();
    expect(screen.getByText(/GK-DF-001/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Coast Guard' }));
    expect(screen.getByRole('heading', { name: /Indian Coast Guard: Coastal Security/i })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /Indian Army: Organisation/i })).not.toBeInTheDocument();
  });

  it('evaluates Defence chapter test and persists Bookmark/Revised/Notes', () => {
    renderDefAt('/defence/armed-forces-constitutional-overview');
    fireEvent.click(screen.getByRole('button', { name: 'Bookmark' }));
    fireEvent.click(screen.getByRole('button', { name: 'Mark Revised' }));
    expect(screen.getByRole('button', { name: 'Bookmarked' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Marked Revised' })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Personal defence chapter notes'), { target: { value: 'DMA headed by CDS' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save Note' }));
    expect(window.localStorage.getItem('cdsima_defence_notes_v1')).toContain('DMA headed by CDS');

    // Q1 correct (A), Q2 wrong (A), Q3 correct (B), Q4 & Q5 blank
    fireEvent.click(within(screen.getByRole('group', { name: /Q1\./i })).getByRole('button', { name: /A\./ }));
    fireEvent.click(within(screen.getByRole('group', { name: /Q2\./i })).getByRole('button', { name: /A\./ }));
    fireEvent.click(within(screen.getByRole('group', { name: /Q3\./i })).getByRole('button', { name: /B\./ }));
    fireEvent.click(screen.getByRole('button', { name: /Submit & Evaluate Test/i }));
    expect(screen.getByText(/1\.39/)).toBeInTheDocument();
  });

  it('renders Rank Comparison Tool, Institutions, Exercises, Glossary & Quiz routes', () => {
    const r = renderDefAt('/defence/ranks');
    expect(screen.getByRole('heading', { name: 'Tri-Service Rank Comparison Tool' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'JCO / Equivalent' }));
    expect(screen.getByText('Subedar Major')).toBeInTheDocument();
    r.unmount();

    const g = renderDefAt('/defence/glossary');
    fireEvent.change(screen.getByLabelText('Search defence glossary'), { target: { value: 'HADR' } });
    expect(screen.getByText(/Humanitarian Assistance/i)).toBeInTheDocument();
    g.unmount();

    const ex = renderDefAt('/defence/exercises');
    expect(screen.getByRole('heading', { name: 'Recurring Defence Exercises Directory' })).toBeInTheDocument();
    ex.unmount();

    const q = renderDefAt('/defence/quiz');
    expect(screen.getAllByText(/100 Qs/i).length).toBeGreaterThanOrEqual(2);
    q.unmount();
  });
});
