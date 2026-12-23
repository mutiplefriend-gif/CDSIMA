import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PSYCHOLOGY_DISCLAIMER, PSYCHOLOGY_TEST_METADATA } from '@cdsima/shared';
import { AuthProvider } from '../auth/AuthContext.js';
import { PsychologyHub } from './PsychologyHub.js';

const MOCK_USER = {
  id: '00000000-0000-4000-8000-000000000001',
  email: 'psy@example.com',
  fullName: 'Cadet Psy',
  role: 'student',
  targetAcademy: 'IMA',
  isActive: true,
  createdAt: new Date().toISOString(),
};

const MOCK_ATTEMPT_ID = '00000000-0000-4000-8a00-000000000001';

const MOCK_SDT_ATTEMPT = {
  id: MOCK_ATTEMPT_ID,
  testType: 'sdt',
  status: 'in_progress',
  title: 'SDT — Structured Self Description (5 sections)',
  startedAt: new Date().toISOString(),
  expiresAt: new Date(Date.now() + 900_000).toISOString(),
  serverNow: new Date().toISOString(),
  submittedAt: null,
  updatedAt: new Date().toISOString(),
  remainingSeconds: 900,
  isExpired: false,
  totalItems: 5,
  answeredItems: 1,
  unansweredItems: 4,
  totalWordCount: 4,
  config: { setSlug: null, exerciseId: null, durationSeconds: 900, perItemSeconds: null, timingIsConfigurableDefault: true },
  reflectionNotes: '',
  reflectionChecklist: { clearExpression: false, realisticResponse: false, completeAttempt: false, originalThought: false },
  items: [
    { kind: 'sdt', itemKey: 'parents', data: { id: '1', sectionKey: 'parents', title: 'What Your Parents Think About You', prompt: 'Describe honestly.', guidance: 'Be authentic.', displayOrder: 1, maxChars: 2500 } },
    { kind: 'sdt', itemKey: 'teachers', data: { id: '2', sectionKey: 'teachers', title: 'What Your Teachers Think About You', prompt: 'Summarise feedback.', guidance: 'Be balanced.', displayOrder: 2, maxChars: 2500 } },
  ],
  responses: [
    { itemKey: 'parents', itemOrder: 0, responseText: 'Supportive and honest daily.', structuredPayload: {}, wordCount: 4, isSkipped: false, savedAt: new Date().toISOString() },
  ],
};

function jsonRes(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

function renderHub(entry = '/ssb/psychology') {
  return render(
    <MemoryRouter initialEntries={[entry]}>
      <AuthProvider>
        <PsychologyHub />
      </AuthProvider>
    </MemoryRouter>,
  );
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Phase 14 PsychologyHub', () => {
  it('renders all 4 psychology test cards and sign-in notice when unauthenticated', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/api/auth/me')) return jsonRes(401, { error: { code: 'UNAUTHENTICATED' } });
      if (url.includes('/api/ssb/psychology/instructions')) {
        return jsonRes(200, { disclaimer: PSYCHOLOGY_DISCLAIMER, provenanceLabel: 'ORIGINAL PRACTICE', items: Object.values(PSYCHOLOGY_TEST_METADATA) });
      }
      if (url.includes('/api/ssb/psychology/wat/sets')) return jsonRes(200, { items: [] });
      return jsonRes(404, {});
    });

    renderHub();
    expect(await screen.findByText(/TAT — Thematic Apperception Test/i)).toBeInTheDocument();
    expect(screen.getByText(/WAT — Word Association Test/i)).toBeInTheDocument();
    expect(screen.getByText(/SRT — Situation Reaction Test/i)).toBeInTheDocument();
    expect(screen.getByText(/SDT — Self Description Test/i)).toBeInTheDocument();
    expect(await screen.findByText(/Sign in required for personal saves/i)).toBeInTheDocument();
  });

  it('shows honest 503 database-unavailable alert when overview fetch fails', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/api/auth/me')) return jsonRes(200, { user: MOCK_USER });
      if (url.includes('/api/ssb/psychology/instructions')) {
        return jsonRes(200, { disclaimer: PSYCHOLOGY_DISCLAIMER, provenanceLabel: 'ORIGINAL PRACTICE', items: Object.values(PSYCHOLOGY_TEST_METADATA) });
      }
      if (url.includes('/api/ssb/psychology/wat/sets')) return jsonRes(200, { items: [] });
      if (url.includes('/api/ssb/psychology/overview')) {
        return jsonRes(503, { error: { code: 'DATABASE_UNAVAILABLE', message: 'DB unavailable' } });
      }
      if (url.includes('/api/ssb/psychology/attempts')) return jsonRes(200, { items: [] });
      return jsonRes(404, {});
    });

    renderHub();
    expect(await screen.findByText(/Your changes were NOT saved/i)).toBeInTheDocument();
  });

  it('renders empty attempt history, resumes active SDT draft, displays server timer, saves draft, and submits to review', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = String(input);
      if (url.includes('/api/auth/me')) return jsonRes(200, { user: MOCK_USER });
      if (url.includes('/api/ssb/psychology/instructions')) {
        return jsonRes(200, { disclaimer: PSYCHOLOGY_DISCLAIMER, provenanceLabel: 'ORIGINAL PRACTICE', items: Object.values(PSYCHOLOGY_TEST_METADATA) });
      }
      if (url.includes('/api/ssb/psychology/wat/sets')) return jsonRes(200, { items: [] });
      if (url.includes('/api/ssb/psychology/overview')) {
        return jsonRes(200, {
          disclaimer: PSYCHOLOGY_DISCLAIMER,
          provenanceLabel: 'ORIGINAL PRACTICE',
          serverNow: new Date().toISOString(),
          tests: Object.values(PSYCHOLOGY_TEST_METADATA).map((m) => ({
            ...m,
            status: m.testType === 'sdt' ? 'in_progress' : 'not_started',
            completedCount: 0, submittedCount: 0, expiredCount: 0, draftCount: 0,
            inProgressCount: m.testType === 'sdt' ? 1 : 0,
            activeAttemptId: m.testType === 'sdt' ? MOCK_ATTEMPT_ID : null,
            draftAttemptId: null, latestAttempt: null, availableContentCount: 5,
          })),
        });
      }
      if (url.endsWith('/api/ssb/psychology/attempts')) return jsonRes(200, { items: [] });
      if (url.includes(`/attempts/${MOCK_ATTEMPT_ID}/resume`) && init?.method === 'POST') {
        return jsonRes(200, { attempt: MOCK_SDT_ATTEMPT });
      }
      if (url.includes(`/attempts/${MOCK_ATTEMPT_ID}/draft`) && init?.method === 'PUT') {
        return jsonRes(200, { attempt: MOCK_SDT_ATTEMPT });
      }
      if (url.includes(`/attempts/${MOCK_ATTEMPT_ID}/submit`) && init?.method === 'POST') {
        return jsonRes(200, { attempt: { ...MOCK_SDT_ATTEMPT, status: 'submitted', remainingSeconds: 0 }, alreadySubmitted: false });
      }
      if (url.includes(`/attempts/${MOCK_ATTEMPT_ID}/review`)) {
        return jsonRes(200, {
          review: {
            disclaimer: PSYCHOLOGY_DISCLAIMER,
            attempt: { ...MOCK_SDT_ATTEMPT, status: 'submitted', remainingSeconds: 0 },
            previousAttemptSummary: null,
            unansweredItemKeys: ['teachers'],
            reflectionPrompts: ['Be honest.'],
          },
        });
      }
      return jsonRes(404, {});
    });

    renderHub();
    expect(await screen.findByText(/No psychology attempts yet/i)).toBeInTheDocument();
    fireEvent.click(await screen.findByRole('button', { name: /Resume Active/i }));

    expect(await screen.findByText(/Time Left:/i)).toBeInTheDocument();
    expect(screen.getByDisplayValue('Supportive and honest daily.')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Save Draft/i }));
    await waitFor(() => {
      expect(screen.getByText(/Draft saved to the backend database/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Submit Attempt/i }));
    fireEvent.click(screen.getByRole('button', { name: /Confirm & Lock Submission/i }));
    expect(await screen.findByText(/Self-Reflection & Improvement Notes/i)).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      `/api/ssb/psychology/attempts/${MOCK_ATTEMPT_ID}/submit`,
      expect.objectContaining({ method: 'POST' }),
    );
  });
});
