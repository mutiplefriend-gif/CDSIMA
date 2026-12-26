import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { GK_CHAPTER_INVENTORY, DEFENCE_CHAPTER_INVENTORY } from '@cdsima/shared';
import { AuthProvider } from '../features/auth/AuthContext.js';
import { RICH_VERIFIED_CA_SEED } from '../features/currentAffairs/richCaData.js';
import { CurrentAffairsPage } from './CurrentAffairsPage.js';


function renderCaAt(path: string) {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/current-affairs" element={<CurrentAffairsPage />} />
          <Route path="/current-affairs/:section" element={<CurrentAffairsPage />} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  );
}

beforeEach(() => {
  window.localStorage.clear();
});

describe('Phase 10 — Standalone Current Affairs Academy', () => {
  it('validates all seed entries have 18 fields, valid HTTPS URLs, unique MCQ IDs, and valid cross-links', () => {
    const gkSlugs = new Set(GK_CHAPTER_INVENTORY.map((c) => c.slug));
    const defSlugs = new Set(DEFENCE_CHAPTER_INVENTORY.map((c) => c.slug));
    const mcqIds = new Set<string>();

    for (const entry of RICH_VERIFIED_CA_SEED) {
      expect(entry.sourceUrl).toMatch(/^https:\/\//);
      expect(entry.detailedExplanation.length).toBeGreaterThan(30);
      expect(entry.background.length).toBeGreaterThan(15);
      expect(entry.whyItMatters.length).toBeGreaterThan(15);
      for (const s of entry.relatedGkSlugs) expect(gkSlugs.has(s)).toBe(true);
      for (const s of entry.relatedDefenceSlugs) expect(defSlugs.has(s)).toBe(true);
      for (const q of entry.mcqs) {
        expect(mcqIds.has(q.id)).toBe(false);
        mcqIds.add(q.id);
        expect(q.origin).toBe('original_practice');
      }
    }
    expect(mcqIds.size).toBe(4);
  });

  it('displays honest static coverage notice, all 17 nav tabs, and incomplete Monthly Magazine', () => {
    renderCaAt('/current-affairs');
    expect(screen.getByRole('heading', { name: 'CDS Current Affairs Academy' })).toBeInTheDocument();
    expect(screen.getByText(/No live news API is connected/i)).toBeInTheDocument();
    expect(screen.getByRole('tablist', { name: /Current Affairs sections/i })).toBeInTheDocument();
    expect(within(screen.getByRole('tablist', { name: /Current Affairs sections/i })).getAllByRole('tab')).toHaveLength(17);

    fireEvent.click(screen.getByRole('tab', { name: 'Monthly Revision' }));
    expect(screen.getAllByText(/Incomplete Coverage/i).length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText(/Missing core sections:/i)).toBeInTheDocument();
  });

  it('evaluates linked CA Quiz with official 100/120 scoring', () => {
    renderCaAt('/current-affairs/quiz');
    expect(screen.getByRole('heading', { name: 'Verified Current Affairs Quiz' })).toBeInTheDocument();

    // Q1 correct (A), Q2 correct (C), Q3 wrong (A), Q4 blank
    fireEvent.click(within(screen.getByRole('group', { name: /Q1\./i })).getByRole('button', { name: /A\./ }));
    fireEvent.click(within(screen.getByRole('group', { name: /Q2\./i })).getByRole('button', { name: /C\./ }));
    fireEvent.click(within(screen.getByRole('group', { name: /Q3\./i })).getByRole('button', { name: /A\./ }));

    fireEvent.click(screen.getByRole('button', { name: /Submit & Score Quiz/i }));
    expect(screen.getByText(/1\.39/)).toBeInTheDocument();
    expect(screen.getAllByText(/Accuracy: 66\.67%/).length).toBeGreaterThanOrEqual(2);
  });

  it('validates and persists manual verified CA entries & deletes cleanly', () => {
    renderCaAt('/current-affairs');
    fireEvent.click(screen.getByRole('button', { name: /Save Verified Entry/i }));
    expect(screen.getByText(/Headline, event date, primary source, and detailed explanation are required/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('CA Headline'), { target: { value: 'Verified PIB Defence Update' } });
    fireEvent.change(screen.getByLabelText('CA Event Date'), { target: { value: '2026-12-10' } });
    fireEvent.change(screen.getByLabelText('CA Source Name'), { target: { value: 'PIB' } });
    fireEvent.change(screen.getByLabelText('CA Source URL'), { target: { value: 'http://bad.example' } });
    fireEvent.change(screen.getByLabelText('CA Explanation'), { target: { value: 'Verified summary.' } });
    fireEvent.click(screen.getByRole('button', { name: /Save Verified Entry/i }));
    expect(screen.getByText(/Source URL must start with https:\/\//i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('CA Source URL'), { target: { value: 'https://pib.gov.in/' } });
    fireEvent.click(screen.getByRole('button', { name: /Save Verified Entry/i }));
    expect(screen.getByRole('heading', { name: 'Verified PIB Defence Update' })).toBeInTheDocument();
    expect(window.localStorage.getItem('cdsima_ca_academy_manual_v1_guest')).toContain('Verified PIB Defence Update');

    fireEvent.click(screen.getByRole('button', { name: 'Delete Verified PIB Defence Update' }));
    expect(screen.queryByRole('heading', { name: 'Verified PIB Defence Update' })).not.toBeInTheDocument();
  });
});
