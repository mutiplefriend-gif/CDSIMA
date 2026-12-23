import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GTO_DISCLAIMER, GTO_MODULE_METADATA } from '@cdsima/shared';
import { AuthProvider } from '../auth/AuthContext.js';
import { GtoHub } from './GtoHub.js';

const MOCK_USER = {
  id: '00000000-0000-4000-8000-000000000001',
  email: 'gto@example.com',
  fullName: 'Cadet GTO',
  role: 'student',
  targetAcademy: 'IMA',
  isActive: true,
  createdAt: new Date().toISOString(),
};

const MOCK_OBSTACLE = {
  id: '00000000-0000-4000-9000-000000000041',
  moduleSlug: 'individual-obstacles',
  slug: 'io-balance-beam',
  title: 'Balance Walk (Conceptual Awareness)',
  category: 'Balance & Focus',
  difficulty: 'basic',
  summary: 'Controlled steady walk across a low flat beam.',
  details: { safety: 'Practice under qualified supervision.' },
  requiresVerification: false,
  isOriginalPractice: true,
  provenance: 'ORIGINAL PRACTICE',
  displayOrder: 1,
};

function jsonRes(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

function renderHub(entry = '/ssb/gto') {
  return render(
    <MemoryRouter initialEntries={[entry]}>
      <AuthProvider>
        <GtoHub />
      </AuthProvider>
    </MemoryRouter>,
  );
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Phase 15 GtoHub', () => {
  it('renders all 9 GTO activity cards and sign-in notice when unauthenticated', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/api/auth/me')) return jsonRes(401, { error: { code: 'UNAUTHENTICATED' } });
      if (url.includes('/api/ssb/gto/instructions')) {
        return jsonRes(200, { disclaimer: GTO_DISCLAIMER, provenanceLabel: 'ORIGINAL PRACTICE', items: Object.values(GTO_MODULE_METADATA) });
      }
      if (url.includes('/api/ssb/gto/resources')) {
        return jsonRes(200, { disclaimer: GTO_DISCLAIMER, items: [{ id: 'r1', title: 'Join Indian Army', category: 'official', topic: 'SSB', description: 'Official portal', url: 'https://joinindianarmy.nic.in' }] });
      }
      return jsonRes(404, {});
    });

    renderHub();
    expect(await screen.findByText('Group Discussion')).toBeInTheDocument();
    expect(screen.getByText('Group Planning Exercise')).toBeInTheDocument();
    expect(screen.getByText('Progressive Group Task')).toBeInTheDocument();
    expect(screen.getByText('Half Group Task')).toBeInTheDocument();
    expect(screen.getByText('Individual Obstacles')).toBeInTheDocument();
    expect(screen.getByText('Command Task')).toBeInTheDocument();
    expect(screen.getByText(/Snake Race/i)).toBeInTheDocument();
    expect(screen.getByText('Lecturette')).toBeInTheDocument();
    expect(screen.getByText('Final Group Task')).toBeInTheDocument();
    expect(await screen.findByText(/Sign in required for personal saves/i)).toBeInTheDocument();
  });

  it('shows honest 503 error alert when database is unavailable', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/api/auth/me')) return jsonRes(200, { user: MOCK_USER });
      if (url.includes('/api/ssb/gto/instructions')) {
        return jsonRes(200, { disclaimer: GTO_DISCLAIMER, provenanceLabel: 'ORIGINAL PRACTICE', items: Object.values(GTO_MODULE_METADATA) });
      }
      if (url.includes('/api/ssb/gto/resources')) return jsonRes(200, { disclaimer: GTO_DISCLAIMER, items: [] });
      if (url.includes('/api/ssb/gto/overview')) {
        return jsonRes(503, { error: { code: 'DATABASE_UNAVAILABLE', message: 'DB unavailable' } });
      }
      if (url.includes('/api/ssb/gto/attempts')) return jsonRes(200, { items: [] });
      if (url.includes('/api/ssb/gto/obstacle-logs')) return jsonRes(200, { items: [] });
      return jsonRes(404, {});
    });

    renderHub();
    expect(await screen.findByText(/Your changes were NOT saved/i)).toBeInTheDocument();
  });

  it('opens Individual Obstacles safe log workspace and persists a new practice log', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = String(input);
      if (url.includes('/api/auth/me')) return jsonRes(200, { user: MOCK_USER });
      if (url.includes('/api/ssb/gto/instructions')) {
        return jsonRes(200, { disclaimer: GTO_DISCLAIMER, provenanceLabel: 'ORIGINAL PRACTICE', items: Object.values(GTO_MODULE_METADATA) });
      }
      if (url.includes('/api/ssb/gto/resources')) return jsonRes(200, { disclaimer: GTO_DISCLAIMER, items: [] });
      if (url.includes('/api/ssb/gto/overview')) {
        return jsonRes(200, {
          disclaimer: GTO_DISCLAIMER, provenanceLabel: 'ORIGINAL PRACTICE',
          totalAttempts: 0, completedAttempts: 0, obstacleLogCount: 0,
          modules: Object.values(GTO_MODULE_METADATA).map((m) => ({
            ...m, status: 'not_started', completedCount: 0, draftCount: 0,
            inProgressCount: 0, activeAttemptId: null, latestAttempt: null, contentCount: 1,
          })),
        });
      }
      if (url.includes('/api/ssb/gto/attempts')) return jsonRes(200, { items: [] });
      if (url.includes('/api/ssb/gto/content/individual-obstacles')) return jsonRes(200, { items: [MOCK_OBSTACLE] });
      if (url.includes('/api/ssb/gto/obstacle-logs') && (!init?.method || init.method === 'GET')) {
        return jsonRes(200, { items: [] });
      }
      if (url.includes('/api/ssb/gto/obstacle-logs') && init?.method === 'POST') {
        return jsonRes(201, {
          log: {
            id: 'log-1', obstacleId: MOCK_OBSTACLE.id, obstacleTitle: MOCK_OBSTACLE.title,
            attemptDate: '2026-12-23', difficulty: 'basic', completionStatus: 'attempted',
            performanceNotes: 'Steady walk', improvementTarget: '', createdAt: new Date().toISOString(),
          },
        });
      }
      return jsonRes(404, {});
    });

    renderHub();
    expect((await screen.findAllByText(/Completed: 0/i)).length).toBeGreaterThanOrEqual(1);
    const openBtn = await screen.findByRole('button', { name: /Open Log/i });
    fireEvent.click(openBtn);
    expect(await screen.findByText(/Mandatory Safety Advisory/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Performance notes'), { target: { value: 'Steady walk' } });
    fireEvent.click(screen.getByRole('button', { name: /Save Obstacle Log/i }));
    await waitFor(() => {
      expect(screen.getByText(/Practice log saved to the backend database/i)).toBeInTheDocument();
    });
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/ssb/gto/obstacle-logs',
      expect.objectContaining({ method: 'POST' }),
    );
  });
});
