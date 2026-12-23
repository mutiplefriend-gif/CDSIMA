import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { INTERVIEW_DISCLAIMER, PIQ_PRIVACY_NOTICE } from '@cdsima/shared';
import { AuthProvider } from '../auth/AuthContext.js';
import { InterviewHub } from './InterviewHub.js';

const MOCK_USER = {
  id: '00000000-0000-4000-8000-000000000001',
  email: 'int@example.com',
  fullName: 'Cadet Int',
  role: 'student',
  targetAcademy: 'IMA',
  isActive: true,
  createdAt: new Date().toISOString(),
};

function jsonRes(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

function renderHub(entry = '/ssb/interview') {
  return render(
    <MemoryRouter initialEntries={[entry]}>
      <AuthProvider>
        <InterviewHub />
      </AuthProvider>
    </MemoryRouter>,
  );
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Phase 16 InterviewHub', () => {
  it('renders interview dashboard and unauthenticated sign-in notice', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/api/auth/me')) return jsonRes(401, { error: { code: 'UNAUTHENTICATED' } });
      if (url.includes('/api/ssb/interview/rapid-fire/sets')) return jsonRes(200, { items: [] });
      return jsonRes(404, {});
    });

    renderHub();
    expect(screen.getByText(/SSB Personal Interview & Conference Preparation/i)).toBeInTheDocument();
    expect(screen.getByText(/PIQ Builder \(19 Sections\)/i)).toBeInTheDocument();
    expect(await screen.findByText(/Sign in required for personal saves & private PIQ/i)).toBeInTheDocument();
  });

  it('shows honest 503 error alert when database is unavailable', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/api/auth/me')) return jsonRes(200, { user: MOCK_USER });
      if (url.includes('/api/ssb/interview/rapid-fire/sets')) return jsonRes(200, { items: [] });
      if (url.includes('/api/ssb/interview/overview')) {
        return jsonRes(503, { error: { code: 'DATABASE_UNAVAILABLE', message: 'DB unavailable' } });
      }
      if (url.includes('/api/ssb/interview/attempts')) return jsonRes(200, { items: [] });
      return jsonRes(404, {});
    });

    renderHub();
    expect(await screen.findByText(/Your changes were NOT saved/i)).toBeInTheDocument();
  });

  it('opens private PIQ builder, loads draft, and saves updates via PUT', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = String(input);
      if (url.includes('/api/auth/me')) return jsonRes(200, { user: MOCK_USER });
      if (url.includes('/api/ssb/interview/rapid-fire/sets')) return jsonRes(200, { items: [] });
      if (url.includes('/api/ssb/interview/overview')) {
        return jsonRes(200, {
          disclaimer: INTERVIEW_DISCLAIMER, privacyNotice: PIQ_PRIVACY_NOTICE, provenanceLabel: 'ORIGINAL PRACTICE',
          piq: { status: 'draft_available', completionPct: 5, revisionCount: 0, updatedAt: new Date().toISOString() },
          conference: { status: 'not_started', completionPct: 0, updatedAt: null },
          countsByCategory: { personal: 8, defence_awareness: 6, current_affairs: 4, situational: 4, rapid_fire: 6, mock: 4 },
          attemptsTotal: 0, attemptsCompleted: 0, activeAttemptId: null, activeAttemptType: null, recentAttempts: [],
        });
      }
      if (url.includes('/api/ssb/interview/attempts')) return jsonRes(200, { items: [] });
      if (url.includes('/api/ssb/interview/piq/revisions')) return jsonRes(200, { items: [] });
      if (url.endsWith('/api/ssb/interview/piq') && (!init?.method || init.method === 'GET')) {
        return jsonRes(200, {
          privacyNotice: PIQ_PRIVACY_NOTICE,
          profile: {
            id: 'piq-1', status: 'draft', sections: { personal_details: 'Saved hometown note' },
            completionPct: 5, revisionCount: 0, updatedAt: new Date().toISOString(), finalizedAt: null,
          },
        });
      }
      if (url.endsWith('/api/ssb/interview/piq') && init?.method === 'PUT') {
        return jsonRes(200, {
          profile: {
            id: 'piq-1', status: 'draft', sections: { personal_details: 'Updated hometown note' },
            completionPct: 5, revisionCount: 0, updatedAt: new Date().toISOString(), finalizedAt: null,
          },
        });
      }
      return jsonRes(404, {});
    });

    renderHub('/ssb/interview/piq');
    expect(await screen.findByDisplayValue('Saved hometown note')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('1. Personal Details'), { target: { value: 'Updated hometown note' } });
    fireEvent.click(screen.getByRole('button', { name: /Save Draft/i }));
    await waitFor(() => {
      expect(screen.getByText(/PIQ draft saved privately to your account/i)).toBeInTheDocument();
    });
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/ssb/interview/piq',
      expect.objectContaining({ method: 'PUT' }),
    );
  });
});
