import crypto from 'node:crypto';
import type {
  AuthenticatedUserDTO,
  UpdateProfileInput,
  UserProfileDTO,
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
import type { UserProfileRepository } from '../src/modules/users/userProfileRepository.js';

const TEST_SECRET = 'phase4_test_session_secret_at_least_32_characters_long';

class CombinedInMemoryRepo implements AuthRepository, UserProfileRepository {
  private readonly users = new Map<string, StoredUserRecord>();
  private readonly profiles = new Map<string, UserProfileDTO>();
  private readonly byEmail = new Map<string, string>();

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
    this.profiles.set(id, {
      userId: id,
      email: normalized,
      role: params.role,
      fullName: params.fullName,
      targetAcademy: params.targetAcademy,
      targetExamDate: null,
      educationLevel: null,
      timezone: 'Asia/Kolkata',
      dailyStudyGoalMinutes: 180,
      isActive: true,
      createdAt: now,
      updatedAt: now,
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
    // No-op in memory
  }

  async getProfileByUserId(userId: string): Promise<UserProfileDTO | null> {
    if (this.nextProfileError) {
      const err = this.nextProfileError;
      this.nextProfileError = null;
      throw err;
    }
    return this.profiles.get(userId) ?? null;
  }
  public nextProfileError: Error | null = null;

  async updateProfileByUserId(
    userId: string,
    patch: UpdateProfileInput,
  ): Promise<UserProfileDTO | null> {
    const existing = this.profiles.get(userId);
    if (!existing) return null;
    const next: UserProfileDTO = {
      ...existing,
      ...(patch.fullName !== undefined ? { fullName: patch.fullName } : {}),
      ...(patch.targetAcademy !== undefined ? { targetAcademy: patch.targetAcademy } : {}),
      ...(patch.targetExamDate !== undefined ? { targetExamDate: patch.targetExamDate } : {}),
      ...(patch.educationLevel !== undefined ? { educationLevel: patch.educationLevel } : {}),
      ...(patch.timezone !== undefined ? { timezone: patch.timezone } : {}),
      ...(patch.dailyStudyGoalMinutes !== undefined
        ? { dailyStudyGoalMinutes: patch.dailyStudyGoalMinutes }
        : {}),
      updatedAt: new Date().toISOString(),
    };
    this.profiles.set(userId, next);
    const user = this.users.get(userId);
    if (user && patch.fullName !== undefined) {
      user.fullName = patch.fullName;
    }
    if (user && patch.targetAcademy !== undefined) {
      user.targetAcademy = patch.targetAcademy;
    }
    return next;
  }
}

class ControllableSessionStore extends InMemorySessionStore {
  public expireAll(): void {
    // Override by tracking created ids
    for (const id of this.ids) {
      void this.create(id, {
        userId: this.userMap.get(id) ?? '',
        createdAt: new Date(Date.now() - 10_000).toISOString(),
        expiresAt: new Date(Date.now() - 1_000).toISOString(),
      });
    }
  }
  private readonly ids: string[] = [];
  private readonly userMap = new Map<string, string>();
  override async create(sessionId: string, record: SessionRecord): Promise<void> {
    if (!this.ids.includes(sessionId)) this.ids.push(sessionId);
    this.userMap.set(sessionId, record.userId);
    await super.create(sessionId, record);
  }
}

function buildHarness() {
  const repo = new CombinedInMemoryRepo();
  const sessionStore = new ControllableSessionStore();
  const app = createApp({
    webOrigin: 'http://localhost:5173',
    checkDatabase: async () => true,
    aiConfigured: false,
    sessionSecret: TEST_SECRET,
    isProduction: false,
    authRepo: repo,
    sessionStore,
    profileRepo: repo,
  });
  return { app, repo, sessionStore };
}

describe('Users Profile API, Ownership & Session Expiry', () => {
  it('blocks unauthenticated access to GET and PATCH /api/users/profile', async () => {
    const { app } = buildHarness();
    expect((await request(app).get('/api/users/profile')).status).toBe(401);
    expect((await request(app).patch('/api/users/profile').send({ fullName: 'Hack' })).status).toBe(401);
  });

  it('allows authenticated user to view and update own profile safely', async () => {
    const { app } = buildHarness();
    const agent = request.agent(app);

    const reg = await agent.post('/api/auth/register').send({
      fullName: 'Vikram Singh',
      email: 'vikram@example.com',
      password: 'StrongPassword1',
      targetAcademy: 'IMA',
    });
    expect(reg.status).toBe(201);

    const initial = await agent.get('/api/users/profile');
    expect(initial.status).toBe(200);
    expect(initial.body.profile.dailyStudyGoalMinutes).toBe(180);
    expect(initial.body.profile.role).toBe('aspirant');

    const updated = await agent.patch('/api/users/profile').send({
      fullName: 'Lt Vikram Singh',
      targetAcademy: 'AFA',
      targetExamDate: '2027-04-11',
      educationLevel: 'B.Tech',
      dailyStudyGoalMinutes: 300,
    });
    expect(updated.status).toBe(200);
    expect(updated.body.profile.fullName).toBe('Lt Vikram Singh');
    expect(updated.body.profile.targetAcademy).toBe('AFA');
    expect(updated.body.profile.targetExamDate).toBe('2027-04-11');
    expect(updated.body.profile.dailyStudyGoalMinutes).toBe(300);
    expect(updated.body.profile.role).toBe('aspirant');
  });

  it('rejects empty patch, invalid dates, out-of-range goals, and role tampering', async () => {
    const { app } = buildHarness();
    const agent = request.agent(app);

    await agent.post('/api/auth/register').send({
      fullName: 'Test User',
      email: 'test@example.com',
      password: 'StrongPassword1',
    });

    expect((await agent.patch('/api/users/profile').send({})).status).toBe(400);
    expect(
      (await agent.patch('/api/users/profile').send({ targetExamDate: '2027-02-30' })).status,
    ).toBe(400);
    expect(
      (await agent.patch('/api/users/profile').send({ dailyStudyGoalMinutes: 5 })).status,
    ).toBe(400);
    expect(
      (await agent.patch('/api/users/profile').send({ dailyStudyGoalMinutes: 1200 })).status,
    ).toBe(400);
    expect(
      (await agent.patch('/api/users/profile').send({ role: 'admin' })).status,
    ).toBe(400);
    expect(
      (await agent.patch('/api/users/profile').send({ email: 'spoof@example.com' })).status,
    ).toBe(400);
  });

  it('strictly isolates user profiles and denies cross-user /:userId/profile routes', async () => {
    const { app } = buildHarness();
    const agentA = request.agent(app);
    const agentB = request.agent(app);

    const regA = await agentA.post('/api/auth/register').send({
      fullName: 'User Alpha',
      email: 'alpha@example.com',
      password: 'StrongPassword1',
    });
    const regB = await agentB.post('/api/auth/register').send({
      fullName: 'User Bravo',
      email: 'bravo@example.com',
      password: 'StrongPassword1',
    });

    const userBId = regB.body.user.id as string;
    expect(regA.body.user.id).not.toBe(userBId);

    // User A tries to read/modify User B's profile URL
    expect((await agentA.get(`/api/users/${userBId}/profile`)).status).toBe(403);
    expect(
      (await agentA.patch(`/api/users/${userBId}/profile`).send({ fullName: 'Tampered' })).status,
    ).toBe(403);

    // Updating A never alters B
    await agentA.patch('/api/users/profile').send({ fullName: 'Alpha Updated' });
    const profileB = await agentB.get('/api/users/profile');
    expect(profileB.body.profile.fullName).toBe('User Bravo');
  });

  it('rejects expired sessions with 401 SESSION_EXPIRED', async () => {
    const { app, sessionStore } = buildHarness();
    const agent = request.agent(app);

    await agent.post('/api/auth/register').send({
      fullName: 'Expire User',
      email: 'expire@example.com',
      password: 'StrongPassword1',
    });

    expect((await agent.get('/api/users/profile')).status).toBe(200);
    sessionStore.expireAll();
    const afterExpiry = await agent.get('/api/users/profile');
    expect(afterExpiry.status).toBe(401);
    expect(afterExpiry.body.error.code).toBe('SESSION_EXPIRED');
  });

  it('returns 503 DATABASE_UNAVAILABLE without leaking details on DB connectivity errors', async () => {
    const { app, repo } = buildHarness();
    const agent = request.agent(app);

    await agent.post('/api/auth/register').send({
      fullName: 'Db Error User',
      email: 'dberror@example.com',
      password: 'StrongPassword1',
    });

    for (const simulated of [
      Object.assign(new Error('mongodb://secret_user:secret_pass@127.0.0.1:27017/cdsima'), {
        code: 'ECONNREFUSED',
      }),
      Object.assign(new Error('mongodb://secret_user:secret_pass@127.0.0.1:27017/cdsima'), {
        name: 'MongoServerSelectionError',
      }),
      Object.assign(new Error('mongodb://secret_user:secret_pass@127.0.0.1:27017/cdsima'), {
        code: 10107,
      }),
    ]) {
      repo.nextProfileError = simulated;

      const res = await agent.get('/api/users/profile');
      expect(res.status).toBe(503);
      expect(res.body.error.code).toBe('DATABASE_UNAVAILABLE');
      expect(res.body.error.requestId).toBeTruthy();
      expect(JSON.stringify(res.body)).not.toContain('secret_pass');
      expect(JSON.stringify(res.body)).not.toContain('mongodb://');
    }

    // Unrelated error retains 500 INTERNAL_SERVER_ERROR
    repo.nextProfileError = new Error('Unexpected bug');
    const generic = await agent.get('/api/users/profile');
    expect(generic.status).toBe(500);
    expect(generic.body.error.code).toBe('INTERNAL_SERVER_ERROR');
  });
});
