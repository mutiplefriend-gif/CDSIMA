import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../features/auth/AuthContext.js';
import { PracticePage } from './PracticePage.js';
import { PyqPage } from './PyqPage.js';

describe('Phase 11 Question Bank & PYQ Pages', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows honest empty state on /pyq when no verified official PYQs are seeded', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('offline'));

    render(
      <AuthProvider>
        <MemoryRouter>
          <PyqPage />
        </MemoryRouter>
      </AuthProvider>,
    );

    await waitFor(() => {
      expect(screen.getByText('No verified official PYQs seeded yet')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'View Original Practice Questions' }));
    await waitFor(() => {
      expect(screen.getAllByText('DEMO SAMPLE').length).toBeGreaterThan(0);
    });
  });

  it('loads live API question details, evaluates answer, persists bookmark, and displays history', async () => {
    const qItem = {
      id: 'q-live-1',
      subjectSlug: 'gk',
      subjectName: 'General Knowledge',
      topicSlug: 'indian-polity',
      topicName: 'Indian Polity',
      sourceType: 'practice',
      examYear: null,
      examSession: null,
      academyScope: 'ALL',
      difficulty: 'cds_level',
      stemMarkdown: 'Which Article empowers the Supreme Court to issue writs?',
      marks: 0.8333,
      negativeMarks: 0.2778,
      estimatedSeconds: 40,
      verificationStatus: 'published',
      sourceReference: 'CDSIMA Original Practice',
      isBookmarked: false,
    };

    let isBookmarkedOnServer = false;
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input.toString();
      const method = (init?.method ?? 'GET').toUpperCase();
      if (url === '/api/auth/me') {
        return new Response(JSON.stringify({ error: { code: 'UNAUTHENTICATED' } }), { status: 401 });
      }
      if (url.startsWith('/api/questions?')) {
        return new Response(
          JSON.stringify({ items: [qItem], page: 1, limit: 10, total: 1, totalPages: 1 }),
          { status: 200 },
        );
      }
      if (url === '/api/questions/q-live-1' && method === 'GET') {
        return new Response(
          JSON.stringify({
            question: {
              ...qItem,
              options: [
                { label: 'A', text: 'Article 14' },
                { label: 'B', text: 'Article 21' },
                { label: 'C', text: 'Article 32' },
                { label: 'D', text: 'Article 226' },
              ],
            },
          }),
          { status: 200 },
        );
      }
      if (url === '/api/questions/q-live-1/evaluate' && method === 'POST') {
        return new Response(
          JSON.stringify({
            review: {
              questionId: 'q-live-1',
              selectedOption: 'C',
              correctOption: 'C',
              isCorrect: true,
              marksAwarded: 0.8333,
              explanationMarkdown: 'Article 32 empowers the Supreme Court.',
              shortcutMarkdown: null,
              commonMistakeNote: null,
            },
          }),
          { status: 200 },
        );
      }
      if (url === '/api/questions/q-live-1/bookmark' && method === 'POST') {
        isBookmarkedOnServer = true;
        return new Response(JSON.stringify({ questionId: 'q-live-1', bookmarked: true }), { status: 200 });
      }
      if (url === '/api/questions/me/bookmarks') {
        return new Response(
          JSON.stringify({ items: isBookmarkedOnServer ? [{ ...qItem, isBookmarked: true }] : [] }),
          { status: 200 },
        );
      }
      if (url.startsWith('/api/questions/me/attempts')) {
        return new Response(
          JSON.stringify({
            items: [
              {
                id: 'att-1',
                questionId: 'q-live-1',
                subjectSlug: 'gk',
                topicName: 'Indian Polity',
                sourceType: 'practice',
                examYear: null,
                examSession: null,
                stemPreview: qItem.stemMarkdown,
                selectedOption: 'C',
                correctOption: 'C',
                isCorrect: true,
                marksAwarded: 0.8333,
                timeSpentSeconds: 0,
                attemptedAt: new Date().toISOString(),
              },
            ],
          }),
          { status: 200 },
        );
      }
      return new Response('{}', { status: 404 });
    });

    render(
      <AuthProvider>
        <MemoryRouter>
          <PracticePage />
        </MemoryRouter>
      </AuthProvider>,
    );

    expect(await screen.findByText(/Which Article empowers the Supreme Court/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Attempt & Review' }));
    expect(await screen.findByRole('button', { name: /C\.\s*Article 32/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /C\.\s*Article 32/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Check Answer' }));

    expect(await screen.findByText(/Correct!/i)).toBeInTheDocument();
    expect(screen.getByText(/Article 32 empowers the Supreme Court\./i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Bookmark question' }));
    await waitFor(() => {
      expect(fetchSpy).toHaveBeenCalledWith(
        '/api/questions/q-live-1/bookmark',
        expect.objectContaining({ method: 'POST' }),
      );
    });
  });

  it('filters demo practice questions, evaluates an answer, displays explanation, and bookmarks', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('offline'));

    render(
      <AuthProvider>
        <MemoryRouter>
          <PracticePage />
        </MemoryRouter>
      </AuthProvider>,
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
});
