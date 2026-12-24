import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PracticePage } from './PracticePage.js';
import { PyqPage } from './PyqPage.js';

describe('Phase 11 Question Bank & PYQ Pages', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows honest empty state on /pyq when no verified official PYQs are seeded', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('offline'));

    render(
      <MemoryRouter>
        <PyqPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('No verified official PYQs seeded yet')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'View Original Demo Practice Questions' }));
    await waitFor(() => {
      expect(screen.getAllByText('DEMO SAMPLE').length).toBeGreaterThan(0);
    });
  });

  it('filters demo practice questions, evaluates an answer, displays explanation, and bookmarks', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('offline'));

    render(
      <MemoryRouter>
        <PracticePage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(
        screen.getByText(/sin²\(theta\) \+ cos²\(theta\)/i),
      ).toBeInTheDocument();
    });

    // Attempt first question and verify explanation display
    const attemptButtons = screen.getAllByRole('button', { name: 'Attempt & Review' });
    fireEvent.click(attemptButtons[0]!);
    fireEvent.click(screen.getByRole('button', { name: /B\.\s*1/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Check Answer' }));

    expect(screen.getByText(/Correct!/i)).toBeInTheDocument();
    expect(screen.getByText(/Pythagorean trigonometric identity/i)).toBeInTheDocument();

    // Bookmark toggle
    const saveButtons = screen.getAllByRole('button', { name: 'Bookmark question' });
    fireEvent.click(saveButtons[0]!);
    expect(screen.getByRole('button', { name: 'Saved (1)' })).toBeInTheDocument();
  });
  it('keeps Practice usable when the API responds successfully but the question collection is empty', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({ items: [], page: 1, limit: 10, total: 0, totalPages: 0 }),
    } as Response);

    render(
      <MemoryRouter>
        <PracticePage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText(/sin²\(theta\) \+ cos²\(theta\)/i)).toBeInTheDocument();
    });
    expect(screen.getByText('Original Practice Sample Mode')).toBeInTheDocument();
    expect(screen.getAllByText('DEMO SAMPLE').length).toBeGreaterThan(0);
  });

});
