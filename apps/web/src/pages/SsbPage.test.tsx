import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../features/auth/AuthContext.js';
import { SsbPage } from './SsbPage.js';

const MOCK_USER = {
  id: '00000000-0000-4000-8000-000000000001',
  email: 'cadet@example.com',
  fullName: 'Cadet Test',
  role: 'student',
  targetAcademy: 'IMA',
  isActive: true,
  createdAt: new Date().toISOString(),
};

const MOCK_TOPIC = {
  slug: 'series-completion',
  name: 'Series Completion',
  category: 'verbal',
  description: 'Finding missing terms.',
};

const MOCK_QUESTION = {
  id: '00000000-0000-4000-8200-000000000001',
  topicSlug: 'series-completion',
  topicName: 'Series Completion',
  category: 'verbal',
  difficulty: 'basic',
  stem: 'Find the next number in the series: 3, 6, 12, 24, ?',
  options: [
    { label: 'A', text: '36' },
    { label: 'B', text: '42' },
    { label: 'C', text: '48' },
    { label: 'D', text: '54' },
  ],
  isOriginalPractice: true,
  sourceReference: 'CDSIMA Original Practice Material',
};

const MOCK_EXERCISE = {
  id: '00000000-0000-4000-8300-000000000001',
  slug: 'rural-footbridge-rain',
  title: 'Footbridge After Heavy Rain (Original Text Scenario)',
  difficulty: 'basic',
  sceneDescription: 'A narrow footbridge over a swollen stream.',
  observationPrompts: ['Identify characters.'],
  isOriginalExercise: true,
  recommendedViewingSeconds: 30,
  recommendedWritingMinutes: 4,
};

function mockJsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function renderSsb(initialEntry: string) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <AuthProvider>
        <SsbPage />
      </AuthProvider>
    </MemoryRouter>,
  );
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Phase 13 SsbPage — API-Integrated', () => {
  it('renders SSB overview and shows sign-in prompt when unauthenticated', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/api/auth/me')) return mockJsonResponse(401, { error: { message: 'Unauthenticated' } });
      return mockJsonResponse(404, {});
    });

    renderSsb('/ssb');
    expect(screen.getByText('SSB Preparation Foundation')).toBeInTheDocument();
    expect(screen.getByText(/Stage I — Screening/i)).toBeInTheDocument();
    expect(screen.getByText(/predicts actual SSB selection/i)).toBeInTheDocument();
    expect(await screen.findByText(/Sign in required for personal saves/i)).toBeInTheDocument();
  });

  it('displays all 15 OLQs and filters by factor', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () =>
      mockJsonResponse(401, { error: { message: 'Unauthenticated' } }),
    );
    renderSsb('/ssb/olq');
    expect(screen.getByText('1. Effective Intelligence')).toBeInTheDocument();
    expect(screen.getByText('15. Stamina')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Dynamic' }));
    expect(screen.getByText('15. Stamina')).toBeInTheDocument();
    expect(screen.queryByText('1. Effective Intelligence')).not.toBeInTheDocument();
    expect(await screen.findByText(/Sign in required for personal saves/i)).toBeInTheDocument();
  });

  it('loads and updates SSB module progress via Progress API', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = String(input);
      if (url.includes('/api/auth/me')) return mockJsonResponse(200, { user: MOCK_USER });
      if (url.includes('/api/ssb/progress/me') && (!init?.method || init.method === 'GET')) {
        return mockJsonResponse(200, { items: [] });
      }
      if (url.includes('/api/ssb/progress/me') && init?.method === 'PUT') {
        return mockJsonResponse(200, {
          progress: {
            moduleSlug: 'overview',
            completionPct: 100,
            lastAccessedAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        });
      }
      return mockJsonResponse(404, {});
    });

    renderSsb('/ssb/overview');
    const btn = await screen.findByRole('button', { name: /Mark Overview & 5-Day Process Complete/i });
    fireEvent.click(btn);
    expect(await screen.findByText(/Progress: 1 \/ 5 modules/i)).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/ssb/progress/me',
      expect.objectContaining({ method: 'PUT' }),
    );
  });

  it('fetches OIR catalog, restores in-progress attempt, saves answer via PUT, and handles 503 failure honestly', async () => {
    const attemptId = '00000000-0000-4000-8400-000000000001';
    let failNextSave = false;

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = String(input);
      if (url.includes('/api/auth/me')) return mockJsonResponse(200, { user: MOCK_USER });
      if (url.includes('/api/ssb/progress/me')) return mockJsonResponse(200, { items: [] });
      if (url.includes('/api/ssb/oir/topics')) return mockJsonResponse(200, { items: [MOCK_TOPIC] });
      if (url.includes('/api/ssb/oir/questions')) {
        return mockJsonResponse(200, { items: [MOCK_QUESTION], total: 1, page: 1, totalPages: 1 });
      }
      if (url.includes('/api/ssb/oir/attempts/me')) {
        return mockJsonResponse(200, {
          items: [
            {
              id: attemptId,
              status: 'in_progress',
              topicSlug: null,
              difficulty: null,
              totalQuestions: 1,
              startedAt: new Date().toISOString(),
              expiresAt: new Date(Date.now() + 300_000).toISOString(),
              submittedAt: null,
              correctCount: 0,
              incorrectCount: 0,
              unattemptedCount: 0,
              accuracyPct: 0,
              questions: [],
            },
          ],
        });
      }
      if (url.includes(`/api/ssb/oir/attempts/${attemptId}/answers`) && init?.method === 'PUT') {
        if (failNextSave) {
          return mockJsonResponse(503, {
            error: { code: 'DATABASE_UNAVAILABLE', message: 'Database unavailable.' },
          });
        }
        return mockJsonResponse(200, { saved: true });
      }
      if (url.includes(`/api/ssb/oir/attempts/${attemptId}`)) {
        return mockJsonResponse(200, {
          attempt: {
            id: attemptId,
            status: 'in_progress',
            topicSlug: null,
            difficulty: null,
            totalQuestions: 1,
            startedAt: new Date().toISOString(),
            expiresAt: new Date(Date.now() + 300_000).toISOString(),
            submittedAt: null,
            correctCount: 0,
            incorrectCount: 0,
            unattemptedCount: 0,
            accuracyPct: 0,
            questions: [MOCK_QUESTION],
            savedAnswers: {},
          },
        });
      }
      return mockJsonResponse(404, {});
    });

    renderSsb('/ssb/oir');
    expect(await screen.findByText(/Restored your in-progress OIR attempt/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /C\.\s*48/i }));
    expect(await screen.findByText(/Answer saved to backend/i)).toBeInTheDocument();

    failNextSave = true;
    fireEvent.click(screen.getByRole('button', { name: /B\.\s*42/i }));
    expect(await screen.findByText(/Your data was NOT saved/i)).toBeInTheDocument();
  });

  it('fetches PPDT exercises, restores draft, saves draft via PUT, and shows non-official self-assessment label', async () => {
    const attemptId = '00000000-0000-4000-8500-000000000001';
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = String(input);
      if (url.includes('/api/auth/me')) return mockJsonResponse(200, { user: MOCK_USER });
      if (url.includes('/api/ssb/progress/me')) return mockJsonResponse(200, { items: [] });
      if (url.includes('/api/ssb/ppdt/exercises')) return mockJsonResponse(200, { items: [MOCK_EXERCISE] });
      if (url.includes('/api/ssb/ppdt/attempts/me')) {
        return mockJsonResponse(200, {
          items: [
            {
              id: attemptId,
              exerciseId: MOCK_EXERCISE.id,
              exerciseTitle: MOCK_EXERCISE.title,
              status: 'draft',
              charactersSummary: 'Two students',
              mainCharacterAge: '22',
              mainCharacterGender: 'M',
              mainCharacterMood: 'Positive',
              situationSummary: 'Crossing stream',
              storyText: 'Aman helped the elderly cyclist cross safely.',
              selfEvalChecklist: {
                clearCharacters: true,
                realisticAction: false,
                positiveOutcome: false,
                noMemorizedCliché: false,
                fitsTimeLimit: false,
              },
              wordCount: 7,
              updatedAt: new Date().toISOString(),
              submittedAt: null,
            },
          ],
        });
      }
      if (url.includes(`/api/ssb/ppdt/attempts/${attemptId}`) && init?.method === 'PUT') {
        return mockJsonResponse(200, {
          attempt: {
            id: attemptId,
            exerciseId: MOCK_EXERCISE.id,
            exerciseTitle: MOCK_EXERCISE.title,
            status: 'draft',
            charactersSummary: 'Two students',
            mainCharacterAge: '22',
            mainCharacterGender: 'M',
            mainCharacterMood: 'Positive',
            situationSummary: 'Crossing stream',
            storyText: 'Aman helped the elderly cyclist cross safely.',
            selfEvalChecklist: {
              clearCharacters: true,
              realisticAction: false,
              positiveOutcome: false,
              noMemorizedCliché: false,
              fitsTimeLimit: false,
            },
            wordCount: 7,
            updatedAt: new Date().toISOString(),
            submittedAt: null,
          },
        });
      }
      if (url.includes(`/api/ssb/ppdt/attempts/${attemptId}`)) {
        return mockJsonResponse(200, {
          attempt: {
            id: attemptId,
            exerciseId: MOCK_EXERCISE.id,
            exerciseTitle: MOCK_EXERCISE.title,
            status: 'draft',
            charactersSummary: 'Two students',
            mainCharacterAge: '22',
            mainCharacterGender: 'M',
            mainCharacterMood: 'Positive',
            situationSummary: 'Crossing stream',
            storyText: 'Aman helped the elderly cyclist cross safely.',
            selfEvalChecklist: {
              clearCharacters: true,
              realisticAction: false,
              positiveOutcome: false,
              noMemorizedCliché: false,
              fitsTimeLimit: false,
            },
            wordCount: 7,
            updatedAt: new Date().toISOString(),
            submittedAt: null,
          },
        });
      }
      return mockJsonResponse(404, {});
    });

    renderSsb('/ssb/ppdt');
    expect(await screen.findByText(/Restored your saved draft from the server/i)).toBeInTheDocument();
    expect(screen.getByText(/Self-Assessment Only — Non-Official/i)).toBeInTheDocument();
    expect(screen.getByText('7')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Save Draft' }));
    await waitFor(() => {
      expect(screen.getByText(/Draft saved to the backend database/i)).toBeInTheDocument();
    });
    expect(fetchMock).toHaveBeenCalledWith(
      `/api/ssb/ppdt/attempts/${attemptId}`,
      expect.objectContaining({ method: 'PUT' }),
    );
  });
});
