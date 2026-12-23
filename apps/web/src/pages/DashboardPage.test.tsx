import type { DashboardSummaryDTO } from '@cdsima/shared';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DashboardPage } from './DashboardPage.js';

const ROUTER_FUTURE = { v7_startTransition: true, v7_relativeSplatPath: true } as const;

const EMPTY_SUMMARY: DashboardSummaryDTO = {
  generatedAt: '2026-12-22T17:30:00.000Z',
  user: {
    id: 'u-1',
    fullName: 'New Cadet',
    targetAcademy: 'IMA',
    dailyStudyGoalMinutes: 180,
  },
  examCountdown: {
    targetExamDate: null,
    daysRemaining: null,
    status: 'not_set',
  },
  overallProgress: {
    totalTopics: 0,
    completedTopics: 0,
    completionPct: null,
    totalStudyMinutesLogged: 0,
    totalMockTestsTaken: 0,
    dataAvailability: 'no_curriculum_seeded',
  },
  subjectProgress: [],
  todaysStudyPlan: [],
  upcomingTasks: [],
  revisionReminders: [],
  recentResults: [],
  weakSubjects: [],
  ssbProgress: {
    totalPracticeEntries: 0,
    completedModules: [],
    olqsAssessedCount: 0,
    totalOlqs: 15,
  },
};

const POPULATED_SUMMARY: DashboardSummaryDTO = {
  generatedAt: '2026-12-22T17:30:00.000Z',
  user: {
    id: 'u-2',
    fullName: 'Cadet Vikram',
    targetAcademy: 'IMA',
    dailyStudyGoalMinutes: 240,
  },
  examCountdown: {
    targetExamDate: '2027-04-11',
    daysRemaining: 110,
    status: 'upcoming',
  },
  overallProgress: {
    totalTopics: 40,
    completedTopics: 10,
    completionPct: 25,
    totalStudyMinutesLogged: 360,
    totalMockTestsTaken: 2,
    dataAvailability: 'available',
  },
  subjectProgress: [
    {
      subjectId: 'math',
      slug: 'mathematics',
      name: 'Elementary Mathematics',
      category: 'cds_written',
      totalTopics: 20,
      completedTopics: 5,
      completionPct: 25,
      averageAccuracyPct: 52.5,
    },
  ],
  todaysStudyPlan: [
    {
      id: 's1',
      title: 'Trigonometry Revision',
      sessionType: 'revision',
      scheduledStart: '2026-12-22T09:00:00.000Z',
      scheduledEnd: '2026-12-22T10:30:00.000Z',
      status: 'pending',
      subjectName: 'Elementary Mathematics',
    },
  ],
  upcomingTasks: [
    {
      id: 's2',
      title: 'CDS Mock 1',
      sessionType: 'mock',
      scheduledStart: '2026-12-24T09:00:00.000Z',
      scheduledEnd: '2026-12-24T11:00:00.000Z',
      status: 'pending',
      subjectName: null,
    },
  ],
  revisionReminders: [
    {
      id: 'r1',
      topicId: 't1',
      label: 'Number System Divisibility',
      nextReviewAt: '2026-12-23T06:00:00.000Z',
      status: 'due',
    },
  ],
  recentResults: [
    {
      attemptId: 'a1',
      testId: 'test1',
      testTitle: 'Maths Sectional 1',
      rawScore: 48.33,
      maxScore: 100,
      accuracyPct: 52.5,
      evaluatedAt: '2026-12-21T15:00:00.000Z',
    },
  ],
  weakSubjects: [
    {
      subjectId: 'math',
      subjectName: 'Elementary Mathematics',
      averageAccuracyPct: 52.5,
      attemptsCount: 2,
    },
  ],
  ssbProgress: {
    totalPracticeEntries: 4,
    completedModules: ['oir', 'ppdt'],
    olqsAssessedCount: 6,
    totalOlqs: 15,
  },
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe('DashboardPage', () => {
  it('shows honest empty beginner state, unavailable curriculum notice, and unset exam date prompt', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ summary: EMPTY_SUMMARY }), { status: 200 }),
    );

    render(
      <MemoryRouter future={ROUTER_FUTURE}>
        <DashboardPage />
      </MemoryRouter>,
    );

    expect(await screen.findByRole('heading', { name: /Welcome back, New Cadet/i })).toBeInTheDocument();
    expect(screen.getByText(/Set target exam date/i)).toBeInTheDocument();
    expect(screen.getByText('Data unavailable')).toBeInTheDocument();
    expect(screen.getByText('No published subjects yet')).toBeInTheDocument();
    expect(screen.getByText('No sessions scheduled today')).toBeInTheDocument();
    expect(screen.getByText('No upcoming tasks')).toBeInTheDocument();
    expect(screen.getByText('No revisions due')).toBeInTheDocument();
    expect(screen.getByText('No test attempts yet')).toBeInTheDocument();
    expect(screen.getAllByText('0 / 15')).toHaveLength(2);
  });

  it('renders populated preparation metrics, countdown, schedule, weak subjects, and SSB badges', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ summary: POPULATED_SUMMARY }), { status: 200 }),
    );

    render(
      <MemoryRouter future={ROUTER_FUTURE}>
        <DashboardPage />
      </MemoryRouter>,
    );

    expect(await screen.findByRole('heading', { name: /Welcome back, Cadet Vikram/i })).toBeInTheDocument();
    expect(screen.getByText('110 days')).toBeInTheDocument();
    expect(screen.getByText('25%')).toBeInTheDocument();
    expect(screen.getByText('360 min')).toBeInTheDocument();
    expect(screen.getByRole('progressbar', { name: 'Elementary Mathematics completion' })).toHaveAttribute(
      'aria-valuenow',
      '25',
    );
    expect(screen.getByText('Trigonometry Revision')).toBeInTheDocument();
    expect(screen.getByText('CDS Mock 1')).toBeInTheDocument();
    expect(screen.getByText('Number System Divisibility')).toBeInTheDocument();
    expect(screen.getByText('Maths Sectional 1')).toBeInTheDocument();
    expect(screen.getByText('OIR')).toBeInTheDocument();
    expect(screen.getByText('PPDT')).toBeInTheDocument();
    expect(screen.getAllByText('6 / 15')).toHaveLength(2);
  });

  it('shows clear error state when API fails or rejects', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ error: { message: 'Database service unavailable' } }), {
        status: 503,
      }),
    );

    render(
      <MemoryRouter future={ROUTER_FUTURE}>
        <DashboardPage />
      </MemoryRouter>,
    );

    expect(await screen.findByText('Dashboard Data Unavailable')).toBeInTheDocument();
    expect(screen.getByText(/Database service unavailable/i)).toBeInTheDocument();
  });
});
