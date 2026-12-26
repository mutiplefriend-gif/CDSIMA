import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from './App.js';
import { EXTRA_NAV_ITEMS, MAIN_NAV_ITEMS } from './config/navigation.js';


const ADMIN_USER = {
  id: 'usr_smoke_admin',
  email: 'admin@example.com',
  fullName: 'Smoke Admin',
  role: 'admin' as const,
  targetAcademy: 'IMA' as const,
  isActive: true,
  createdAt: '2026-01-01T00:00:00.000Z',
};

function mockApiForSmoke(authenticated = true) {
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
    const url = typeof input === 'string' ? input : input.toString();
    if (url.includes('/api/auth/me')) {
      return authenticated
        ? new Response(JSON.stringify({ user: ADMIN_USER }), { status: 200 })
        : new Response(JSON.stringify({ error: { code: 'UNAUTHENTICATED' } }), { status: 401 });
    }
    if (url.includes('/api/health')) {
      return new Response(JSON.stringify({ status: 'ok', db: 'connected' }), { status: 200 });
    }
    if (url.includes('/api/dashboard/summary')) {
      return new Response(
        JSON.stringify({
          summary: {
            profile: {
              fullName: ADMIN_USER.fullName,
              targetAcademy: 'IMA',
              targetExamDate: null,
              daysRemaining: null,
              dailyStudyMinutes: 120,
            },
            studyProgress: { completionPct: 0, topicsCompleted: 0, totalTopics: 0 },
            todayPlan: { totalTasks: 0, completedTasks: 0, minutesPlanned: 0, items: [] },
            weakSubjects: [],
            recentActivity: [],
            ssbProgress: { completionPct: 0, modulesCompleted: 0, totalModules: 5 },
            fitness: { totalRuns: 0, totalDistanceKm: 0, workoutsCompleted: 0 },
            recentMocks: [],
          },
        }),
        { status: 200 },
      );
    }
    if (url.includes('/api/users/profile')) {
      return new Response(
        JSON.stringify({
          profile: {
            id: ADMIN_USER.id,
            email: ADMIN_USER.email,
            fullName: ADMIN_USER.fullName,
            role: ADMIN_USER.role,
            targetAcademy: ADMIN_USER.targetAcademy,
            targetExamDate: null,
            dailyStudyMinutes: 120,
            preferredLanguage: 'en',
            bio: '',
            createdAt: ADMIN_USER.createdAt,
          },
        }),
        { status: 200 },
      );
    }
    if (url.includes('/api/ai/status')) {
      return new Response(
        JSON.stringify({ configured: false, provider: null, message: 'Not configured' }),
        { status: 200 },
      );
    }
    if (url.includes('/api/platform/qa/status')) {
      return new Response(
        JSON.stringify({
          status: {
            apiStatus: 'ok',
            databaseConnected: true,
            aiConfigured: false,
            knownBlockers: [],
            migrationsInventory: [],
          },
        }),
        { status: 200 },
      );
    }
    if (url.includes('/api/platform/medical/guide')) {
      return new Response(
        JSON.stringify({ disclaimer: 'Educational only', officialSources: [], sections: [], faqs: [] }),
        { status: 200 },
      );
    }
    if (url.includes('/api/platform/ima/content')) {
      return new Response(
        JSON.stringify({ disclaimer: 'Educational only', academyOverview: [], armyStructure: [], practiceQuestions: [] }),
        { status: 200 },
      );
    }
    if (url.includes('/api/platform/analytics/summary')) {
      return new Response(
        JSON.stringify({
          summary: {
            disclaimer: 'Real data only',
            studyTasks: { total: 0, completed: 0, pending: 0 },
            revision: { total: 0, reviewed: 0, due: 0 },
            fitness: { totalRuns: 0, totalDistanceKm: 0, workoutsCompleted: 0 },
            ssb: {
              oirAttempts: 0,
              ppdtAttempts: 0,
              psychologyAttempts: 0,
              gtoAttempts: 0,
              gtoObstacleLogs: 0,
              interviewAttempts: 0,
            },
            writtenMockAccuracyPct: null,
          },
        }),
        { status: 200 },
      );
    }
    if (url.includes('/api/platform/fitness/overview')) {
      return new Response(
        JSON.stringify({
          overview: {
            totalRuns: 0,
            totalDistanceKm: 0,
            totalDurationMinutes: 0,
            workoutsPlanned: 0,
            workoutsCompleted: 0,
          },
        }),
        { status: 200 },
      );
    }
    if (url.includes('/api/platform/admin/')) {
      return new Response(JSON.stringify({ items: [] }), { status: 200 });
    }
    if (url.includes('/api/')) {
      return new Response(JSON.stringify({ items: [] }), { status: 200 });
    }
    return new Response('{}', { status: 404 });
  });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Phase 1 Route Smoke & Auth Validation Suite', () => {
  it('renders every sidebar navigation route without crashing', async () => {
    const allRoutes = [
      ...MAIN_NAV_ITEMS.map((item) => ({ path: item.path, label: item.label })),
      ...EXTRA_NAV_ITEMS.map((item) => ({ path: item.path, label: item.label })),
    ];

    mockApiForSmoke(true);
    for (const route of allRoutes) {
      const { unmount } = render(
        <MemoryRouter initialEntries={[route.path]}>
          <App />
        </MemoryRouter>,
      );

      await waitFor(
        () => {
          expect(screen.getByRole('main')).toBeInTheDocument();
          expect(screen.queryByTestId('route-loading-fallback')).not.toBeInTheDocument();
          expect(screen.queryByText(/Unable to load this section/i)).not.toBeInTheDocument();
          expect(screen.queryByText(/Unexpected section error/i)).not.toBeInTheDocument();
          expect(screen.queryByText(/Something went wrong/i)).not.toBeInTheDocument();
        },
        { timeout: 20000 },
      );

      unmount();
    }
  }, 120000);

  it('validates registration fields including confirm password and duplicate email error', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.includes('/api/auth/me')) {
        return new Response(JSON.stringify({ error: { code: 'UNAUTHENTICATED' } }), { status: 401 });
      }
      if (url.includes('/api/auth/register')) {
        return new Response(
          JSON.stringify({
            error: {
              code: 'EMAIL_EXISTS',
              message: 'An account with this email already exists.',
            },
          }),
          { status: 409 },
        );
      }
      return new Response('{}', { status: 404 });
    });

    render(
      <MemoryRouter initialEntries={['/auth/register']}>
        <App />
      </MemoryRouter>,
    );

    const fullNameInput = await screen.findByLabelText('Full Name', undefined, { timeout: 5000 });
    const form = screen.getByRole('main');
    fireEvent.change(fullNameInput, { target: { value: 'Arjun Mehta' } });
    fireEvent.change(within(form).getByLabelText('Email Address'), { target: { value: 'not-an-email' } });
    fireEvent.change(within(form).getByLabelText('Password'), { target: { value: 'weakpassword' } });
    fireEvent.change(within(form).getByLabelText('Confirm Password'), { target: { value: 'mismatch' } });
    fireEvent.click(within(form).getByRole('button', { name: 'Create Account' }));

    expect(await screen.findByText(/Enter a valid email address/i)).toBeInTheDocument();
    expect(screen.getByText(/at least one uppercase letter/i)).toBeInTheDocument();
    expect(screen.getByText(/Passwords do not match/i)).toBeInTheDocument();

    // Fix inputs to trigger duplicate email 409 response
    fireEvent.change(within(form).getByLabelText('Email Address'), { target: { value: 'dup@example.com' } });
    fireEvent.change(within(form).getByLabelText('Password'), { target: { value: 'StrongPass1' } });
    fireEvent.change(within(form).getByLabelText('Confirm Password'), { target: { value: 'StrongPass1' } });
    fireEvent.click(within(form).getByRole('button', { name: 'Create Account' }));

    const dupMessages = await screen.findAllByText(/An account with this email already exists/i);
    expect(dupMessages.length).toBeGreaterThanOrEqual(2);
  });

  it('validates login email format cleanly', async () => {
    mockApiForSmoke(false);
    render(
      <MemoryRouter initialEntries={['/auth/login']}>
        <App />
      </MemoryRouter>,
    );

    const emailInput = await screen.findByLabelText('Email Address', undefined, { timeout: 5000 });
    const form = screen.getByRole('main');
    fireEvent.change(emailInput, { target: { value: 'invalid' } });
    fireEvent.change(within(form).getByLabelText('Password'), { target: { value: 'secret123' } });
    fireEvent.click(within(form).getByRole('button', { name: 'Sign In' }));

    expect(await screen.findByText(/Enter a valid email address/i)).toBeInTheDocument();
  });
});
