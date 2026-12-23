import crypto from 'node:crypto';
import {
  computeExamCountdown,
  type AuthenticatedUserDTO,
  type DashboardSummaryDTO,
} from '@cdsima/shared';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import type {
  AuthRepository,
  CreateUserParams,
  StoredUserRecord,
} from '../src/modules/auth/authRepository.js';
import { InMemorySessionStore, type SessionRecord } from '../src/modules/auth/session.js';
import type { DashboardRepository } from '../src/modules/dashboard/dashboardRepository.js';

const TEST_SECRET = 'phase5_dashboard_test_secret_at_least_32_characters';

class InMemoryDashboardHarness implements AuthRepository, DashboardRepository {
  public readonly users = new Map<string, StoredUserRecord>();
  public readonly byEmail = new Map<string, string>();
  public readonly summaries = new Map<string, DashboardSummaryDTO>();
  public failNextSummary = false;
  public nextSummaryError: Error | null = null;

  async findByEmail(email: string): Promise<StoredUserRecord | null> {
    const id = this.byEmail.get(email.toLowerCase());
    return id ? this.users.get(id) ?? null : null;
  }

  async findById(id: string): Promise<StoredUserRecord | null> {
    return this.users.get(id) ?? null;
  }

  async createUser(params: CreateUserParams): Promise<AuthenticatedUserDTO> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const normalized = params.email.toLowerCase();
    const user: StoredUserRecord = {
      id,
      email: normalized,
      passwordHash: params.passwordHash,
      fullName: params.fullName,
      role: params.role,
      targetAcademy: params.targetAcademy,
      isActive: true,
      createdAt: now,
    };
    this.users.set(id, user);
    this.byEmail.set(normalized, id);
    this.summaries.set(id, {
      generatedAt: now,
      user: {
        id,
        fullName: params.fullName,
        targetAcademy: params.targetAcademy,
        dailyStudyGoalMinutes: 180,
      },
      examCountdown: computeExamCountdown(null),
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
    });
    return {
      id,
      email: normalized,
      fullName: params.fullName,
      role: params.role,
      targetAcademy: params.targetAcademy,
      isActive: true,
      createdAt: now,
    };
  }

  async updatePassword(userId: string, newPasswordHash: string): Promise<void> {
    const user = this.users.get(userId);
    if (user) user.passwordHash = newPasswordHash;
  }

  async updatePasswordAndRevokeSessions(userId: string, newPasswordHash: string): Promise<void> {
    await this.updatePassword(userId, newPasswordHash);
  }

  async updateLastLogin(_userId: string): Promise<void> {
    // No-op
  }

  async getDashboardSummary(userId: string): Promise<DashboardSummaryDTO | null> {
    if (this.nextSummaryError) {
      const err = this.nextSummaryError;
      this.nextSummaryError = null;
      throw err;
    }
    if (this.failNextSummary) {
      this.failNextSummary = false;
      throw new Error('Simulated DB error');
    }
    return this.summaries.get(userId) ?? null;
  }
}

class ExpirableSessionStore extends InMemorySessionStore {
  private readonly records = new Map<string, SessionRecord>();
  override async create(sessionId: string, record: SessionRecord): Promise<void> {
    this.records.set(sessionId, record);
    await super.create(sessionId, record);
  }
  expireAll(): void {
    for (const [id, rec] of this.records.entries()) {
      void super.create(id, {
        ...rec,
        expiresAt: new Date(Date.now() - 1000).toISOString(),
      });
    }
  }
}

function buildApp() {
  const repo = new InMemoryDashboardHarness();
  const sessionStore = new ExpirableSessionStore();
  const app = createApp({
    webOrigin: 'http://localhost:5173',
    checkDatabase: async () => true,
    aiConfigured: false,
    sessionSecret: TEST_SECRET,
    isProduction: false,
    authRepo: repo,
    sessionStore,
    dashboardRepo: repo,
  });
  return { app, repo, sessionStore };
}

describe('GET /api/dashboard/summary', () => {
  it('blocks unauthenticated and expired-session requests', async () => {
    const { app, sessionStore } = buildApp();
    expect((await request(app).get('/api/dashboard/summary')).status).toBe(401);

    const agent = request.agent(app);
    await agent.post('/api/auth/register').send({
      fullName: 'Expired Cadet',
      email: 'expired@example.com',
      password: 'StrongPassword1',
    });
    expect((await agent.get('/api/dashboard/summary')).status).toBe(200);

    sessionStore.expireAll();
    const expired = await agent.get('/api/dashboard/summary');
    expect(expired.status).toBe(401);
    expect(expired.body.error.code).toBe('SESSION_EXPIRED');
  });

  it('returns honest zeros, null unavailable progress, and empty arrays for new accounts', async () => {
    const { app } = buildApp();
    const agent = request.agent(app);

    await agent.post('/api/auth/register').send({
      fullName: 'New Aspirant',
      email: 'new@example.com',
      password: 'StrongPassword1',
      targetAcademy: 'IMA',
    });

    const res = await agent.get('/api/dashboard/summary');
    expect(res.status).toBe(200);
    const { summary } = res.body as { summary: DashboardSummaryDTO };
    expect(summary.user.fullName).toBe('New Aspirant');
    expect(summary.examCountdown.status).toBe('not_set');
    expect(summary.examCountdown.daysRemaining).toBeNull();
    expect(summary.overallProgress.completionPct).toBeNull();
    expect(summary.overallProgress.dataAvailability).toBe('no_curriculum_seeded');
    expect(summary.overallProgress.totalStudyMinutesLogged).toBe(0);
    expect(summary.overallProgress.totalMockTestsTaken).toBe(0);
    expect(summary.subjectProgress).toEqual([]);
    expect(summary.todaysStudyPlan).toEqual([]);
    expect(summary.upcomingTasks).toEqual([]);
    expect(summary.revisionReminders).toEqual([]);
    expect(summary.recentResults).toEqual([]);
    expect(summary.weakSubjects).toEqual([]);
    expect(summary.ssbProgress.totalPracticeEntries).toBe(0);
    expect(summary.ssbProgress.olqsAssessedCount).toBe(0);
  });

  it('isolates dashboard summaries strictly per user and handles server errors safely', async () => {
    const { app, repo } = buildApp();
    const agentA = request.agent(app);
    const agentB = request.agent(app);

    const regA = await agentA.post('/api/auth/register').send({
      fullName: 'Alpha Cadet',
      email: 'alpha@example.com',
      password: 'StrongPassword1',
    });
    await agentB.post('/api/auth/register').send({
      fullName: 'Bravo Cadet',
      email: 'bravo@example.com',
      password: 'StrongPassword1',
    });

    const userAId = regA.body.user.id as string;
    const summaryA = repo.summaries.get(userAId)!;
    summaryA.overallProgress = {
      totalTopics: 100,
      completedTopics: 25,
      completionPct: 25,
      totalStudyMinutesLogged: 420,
      totalMockTestsTaken: 3,
      dataAvailability: 'available',
    };
    summaryA.weakSubjects = [
      {
        subjectId: 'math-1',
        subjectName: 'Elementary Mathematics',
        averageAccuracyPct: 48.5,
        attemptsCount: 2,
      },
    ];

    // User B passing ?userId=userAId MUST still only receive User B's own data
    const resB = await agentB.get(`/api/dashboard/summary?userId=${userAId}`);
    expect(resB.status).toBe(200);
    expect(resB.body.summary.user.fullName).toBe('Bravo Cadet');
    expect(resB.body.summary.overallProgress.completedTopics).toBe(0);
    expect(resB.body.summary.weakSubjects).toEqual([]);

    // User A sees populated records
    const resA = await agentA.get('/api/dashboard/summary');
    expect(resA.status).toBe(200);
    expect(resA.body.summary.overallProgress.completionPct).toBe(25);
    expect(resA.body.summary.weakSubjects[0].subjectName).toBe('Elementary Mathematics');

    // Simulated DB error returns safe 500 JSON (no stack trace)
    repo.failNextSummary = true;
    const errRes = await agentA.get('/api/dashboard/summary');
    expect(errRes.status).toBe(500);
    expect(errRes.body.error.code).toBe('INTERNAL_SERVER_ERROR');

    // Simulated PostgreSQL connectivity failure returns 503 DATABASE_UNAVAILABLE
    const connErr = new Error('SELECT * FROM secret_table failed on postgres://user:pass@localhost') as Error & {
      code: string;
    };
    connErr.code = 'ECONNREFUSED';
    repo.nextSummaryError = connErr;
    const unavailableRes = await agentA.get('/api/dashboard/summary');
    expect(unavailableRes.status).toBe(503);
    expect(unavailableRes.body.error.code).toBe('DATABASE_UNAVAILABLE');
    expect(unavailableRes.body.error.requestId).toBeTruthy();
    expect(JSON.stringify(unavailableRes.body)).not.toContain('pass@localhost');
    expect(JSON.stringify(unavailableRes.body)).not.toContain('secret_table');
  });
});
