import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getDefaultTimezone, getTodayInTimezone, type PlannerRoutineDTO, type StudyTaskDTO } from '@cdsima/shared';
import { AuthProvider } from '../features/auth/AuthContext.js';
import { PlannerPage } from './PlannerPage.js';

function jsonRes(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

const TZ = getDefaultTimezone();
const TODAY = getTodayInTimezone(TZ);

const MOCK_TASK: StudyTaskDTO = {
  id: '11111111-1111-4111-8111-111111111111',
  title: 'Solve Trigonometry PYQ',
  subject: 'mathematics',
  topic: 'Identities',
  scheduledDate: TODAY,
  deadline: null,
  startTime: '07:00',
  endTime: '08:00',
  estimatedDurationMinutes: 60,
  timezone: TZ,
  priority: 'high',
  status: 'pending',
  notes: 'Focus on quadrants',
  routineId: null,
  occurrenceKey: null,
  isException: false,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

const MOCK_ROUTINE_TASK: StudyTaskDTO = {
  ...MOCK_TASK,
  id: '22222222-2222-4222-8222-222222222222',
  title: 'Morning GK Reading',
  subject: 'gk',
  routineId: '33333333-3333-4333-8333-333333333333',
  occurrenceKey: `33333333-3333-4333-8333-333333333333:${TODAY}`,
};

const MOCK_ROUTINE: PlannerRoutineDTO = {
  id: '33333333-3333-4333-8333-333333333333',
  userId: 'u1',
  title: 'Morning GK Reading',
  mode: 'weekly',
  subject: 'gk',
  topic: 'Polity',
  notes: '',
  priority: 'medium',
  startTime: '06:00',
  endTime: '06:45',
  estimatedDurationMinutes: 45,
  timezone: TZ,
  repeatType: 'weekdays',
  repeatInterval: 1,
  daysOfWeek: [],
  startDate: TODAY,
  endDate: null,
  isActive: true,
  status: 'active',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

afterEach(() => {
  vi.restoreAllMocks();
});

function setupAuthenticatedFetch() {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
    const url = String(input);
    const method = init?.method ?? 'GET';
    if (url.includes('/api/auth/me')) {
      return jsonRes(200, {
        user: {
          id: 'u1',
          email: 'aspirant@test.com',
          fullName: 'Cadet Test',
          role: 'aspirant',
          targetAcademy: 'IMA',
          isActive: true,
          createdAt: new Date().toISOString(),
        },
      });
    }
    if (url.includes('/api/platform/planner/tasks') && method === 'GET') {
      return jsonRes(200, { items: [MOCK_TASK, MOCK_ROUTINE_TASK] });
    }
    if (url.includes('/api/platform/planner/tasks') && method === 'POST' && !url.includes('reschedule') && !url.includes('occurrence')) {
      const body = JSON.parse(String(init?.body ?? '{}'));
      return jsonRes(201, {
        task: {
          ...MOCK_TASK,
          id: '44444444-4444-4444-8444-444444444444',
          ...body,
          status: 'pending',
        },
      });
    }
    if (url.includes('/reschedule') && method === 'POST') {
      const body = JSON.parse(String(init?.body ?? '{}'));
      return jsonRes(200, { task: { ...MOCK_TASK, scheduledDate: body.scheduledDate } });
    }
    if (url.includes('/api/platform/planner/routines') && method === 'GET') {
      return jsonRes(200, { items: [MOCK_ROUTINE] });
    }
    return jsonRes(200, {});
  });
}

describe('PlannerPage — Complete Study Planner UI', () => {
  it('renders all 6 planner tabs and navigates cleanly between views', async () => {
    setupAuthenticatedFetch();
    render(
      <MemoryRouter>
        <AuthProvider>
          <PlannerPage />
        </AuthProvider>
      </MemoryRouter>,
    );

    expect(await screen.findByText('Solve Trigonometry PYQ')).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /My Day/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /My Week/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /All Tasks/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /My Routines/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Calendar/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Progress/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /My Week/i }));
    expect(await screen.findByText(/My Week \(Mon – Sun\)/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /All Tasks/i }));
    expect(await screen.findByLabelText('Search tasks')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /My Routines/i }));
    expect(await screen.findByText('Morning GK Reading')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Calendar/i }));
    expect(await screen.findByText('Routine task')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Progress/i }));
    expect(await screen.findByText(/Subject-wise Progress/i)).toBeInTheDocument();
  });

  it('requires explicit editing scope when editing a routine-generated occurrence', async () => {
    setupAuthenticatedFetch();
    render(
      <MemoryRouter>
        <AuthProvider>
          <PlannerPage />
        </AuthProvider>
      </MemoryRouter>,
    );

    expect(await screen.findByText('Morning GK Reading')).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText('Edit Morning GK Reading'));
    expect(await screen.findByText('Edit Routine Occurrence')).toBeInTheDocument();
    expect(screen.getByText('This occurrence only')).toBeInTheDocument();
    expect(screen.getByText('This and future occurrences')).toBeInTheDocument();
    expect(screen.getByText('Saved routine template')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Save Changes/i }));
    expect(await screen.findByText(/select an editing scope/i)).toBeInTheDocument();
  });

  it('opens reschedule confirmation dialog and sends confirmed payload', async () => {
    const fetchSpy = setupAuthenticatedFetch();
    render(
      <MemoryRouter>
        <AuthProvider>
          <PlannerPage />
        </AuthProvider>
      </MemoryRouter>,
    );

    expect(await screen.findByText('Solve Trigonometry PYQ')).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText('Reschedule Solve Trigonometry PYQ'));
    expect(await screen.findByText('Confirm Reschedule', { selector: 'h2' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Confirm Reschedule/i }));
    await waitFor(() => {
      const call = fetchSpy.mock.calls.find(([u]) => String(u).includes('/reschedule'));
      expect(call).toBeDefined();
      const body = JSON.parse(String(call?.[1]?.body ?? '{}'));
      expect(body.confirmed).toBe(true);
    });
  });
});
