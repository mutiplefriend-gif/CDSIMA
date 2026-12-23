import crypto from 'node:crypto';
import type { AuthenticatedUserDTO, UserRole } from '@cdsima/shared';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import {
  type AuthRepository,
  type CreateUserParams,
  type StoredUserRecord,
} from '../src/modules/auth/authRepository.js';
import { hashPassword, verifyPassword } from '../src/modules/auth/password.js';
import {
  InMemorySessionStore,
  SESSION_COOKIE_NAME,
  signSessionId,
  verifySignedSessionId,
} from '../src/modules/auth/session.js';

const TEST_SECRET = 'test_only_session_secret_at_least_32_characters_long';

class InMemoryAuthRepository implements AuthRepository {
  private readonly byId = new Map<string, StoredUserRecord>();
  private readonly byEmail = new Map<string, string>();
  public sessionStore?: InMemorySessionStore;
  public failNextPasswordUpdate = false;
  public failNextSessionRevoke = false;

  async findByEmail(email: string): Promise<StoredUserRecord | null> {
    const id = this.byEmail.get(email.toLowerCase());
    if (!id) return null;
    return this.byId.get(id) ?? null;
  }

  async findById(id: string): Promise<StoredUserRecord | null> {
    return this.byId.get(id) ?? null;
  }

  async createUser(params: CreateUserParams): Promise<AuthenticatedUserDTO> {
    const normalized = params.email.toLowerCase();
    if (this.byEmail.has(normalized)) {
      const err = new Error('Duplicate email') as Error & { code: number };
      err.code = 11000;
      throw err;
    }
    const id = crypto.randomUUID();
    const createdAt = new Date().toISOString();
    const record: StoredUserRecord = {
      id,
      email: normalized,
      passwordHash: params.passwordHash,
      fullName: params.fullName,
      role: params.role,
      targetAcademy: params.targetAcademy,
      isActive: true,
      createdAt,
    };
    this.byId.set(id, record);
    this.byEmail.set(normalized, id);
    return {
      id,
      email: normalized,
      fullName: record.fullName,
      role: record.role,
      targetAcademy: record.targetAcademy,
      isActive: true,
      createdAt,
    };
  }

  async updatePassword(userId: string, newPasswordHash: string): Promise<void> {
    if (this.failNextPasswordUpdate) {
      this.failNextPasswordUpdate = false;
      throw new Error('Simulated password update failure');
    }
    const record = this.byId.get(userId);
    if (record) record.passwordHash = newPasswordHash;
  }

  async updatePasswordAndRevokeSessions(userId: string, newPasswordHash: string): Promise<void> {
    const record = this.byId.get(userId);
    if (!record) throw new Error('User not found');
    const prevHash = record.passwordHash;
    try {
      await this.updatePassword(userId, newPasswordHash);
      if (this.failNextSessionRevoke) {
        this.failNextSessionRevoke = false;
        throw new Error('Simulated session revocation failure');
      }
      if (this.sessionStore) {
        await this.sessionStore.destroyAllForUser(userId);
      }
    } catch (err) {
      // Simulate SQL transaction rollback
      record.passwordHash = prevHash;
      throw err;
    }
  }

  async updateLastLogin(_userId: string): Promise<void> {
    // No-op in memory
  }

  setRole(userId: string, role: UserRole): void {
    const record = this.byId.get(userId);
    if (record) record.role = role;
  }

  setActive(userId: string, isActive: boolean): void {
    const record = this.byId.get(userId);
    if (record) record.isActive = isActive;
  }
}

function buildTestHarness() {
  const authRepo = new InMemoryAuthRepository();
  const sessionStore = new InMemorySessionStore();
  authRepo.sessionStore = sessionStore;
  const app = createApp({
    webOrigin: 'http://localhost:5173',
    checkDatabase: async () => true,
    aiConfigured: false,
    sessionSecret: TEST_SECRET,
    isProduction: false,
    authRepo,
    sessionStore,
  });
  return { app, authRepo, sessionStore };
}

describe('Auth Crypto & Session Signing', () => {
  it('hashes and verifies passwords with scrypt and rejects mismatches/corrupt hashes', async () => {
    const hash = await hashPassword('CadetPass123');
    expect(hash).toMatch(/^scrypt:/);
    expect(await verifyPassword('CadetPass123', hash)).toBe(true);
    expect(await verifyPassword('WrongPass123', hash)).toBe(false);
    expect(await verifyPassword('CadetPass123', 'corrupt-hash')).toBe(false);
  });

  it('signs and verifies session tokens and rejects tampering', () => {
    const signed = signSessionId('sid_abc123', TEST_SECRET);
    expect(verifySignedSessionId(signed, TEST_SECRET)).toBe('sid_abc123');
    expect(verifySignedSessionId(`${signed}x`, TEST_SECRET)).toBeNull();
    expect(verifySignedSessionId(signed, 'different_secret_value_at_least_32_chars')).toBeNull();
  });
});

describe('Auth API Routes, RBAC & CSRF', () => {
  it('registers, authenticates, checks /me, changes password, and logs out', async () => {
    const { app } = buildTestHarness();
    const agent = request.agent(app);

    // Register normal aspirant
    const reg = await agent.post('/api/auth/register').send({
      fullName: 'Arjun Sharma',
      email: 'Arjun@Example.COM',
      password: 'StrongPassword1',
      targetAcademy: 'IMA',
    });
    expect(reg.status).toBe(201);
    expect(reg.body.user.email).toBe('arjun@example.com');
    expect(reg.body.user.role).toBe('aspirant');
    expect(reg.body.user.passwordHash).toBeUndefined();
    expect(String(reg.headers['set-cookie'])).toContain('HttpOnly');
    expect(String(reg.headers['set-cookie'])).toContain('SameSite=Lax');

    // Duplicate email rejected
    const dup = await request(app).post('/api/auth/register').send({
      fullName: 'Duplicate',
      email: 'arjun@example.com',
      password: 'StrongPassword1',
    });
    expect(dup.status).toBe(409);

    // /me succeeds with session cookie
    const me = await agent.get('/api/auth/me');
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe('arjun@example.com');

    // Change password rejects wrong current password
    const badPw = await agent.post('/api/auth/change-password').send({
      currentPassword: 'WrongPassword1',
      newPassword: 'NewStrongPassword2',
    });
    expect(badPw.status).toBe(400);

    // Change password succeeds with correct current password and revokes current session
    const goodPw = await agent.post('/api/auth/change-password').send({
      currentPassword: 'StrongPassword1',
      newPassword: 'NewStrongPassword2',
    });
    expect(goodPw.status).toBe(200);
    expect(goodPw.body.status).toBe('password_updated');

    // Current session is invalidated immediately after password change
    const meAfterPw = await agent.get('/api/auth/me');
    expect(meAfterPw.status).toBe(401);

    // Logout remains safe even when session is already invalidated
    const out = await agent.post('/api/auth/logout');
    expect(out.status).toBe(200);
    const meAfter = await agent.get('/api/auth/me');
    expect(meAfter.status).toBe(401);

    // Old password fails, new password succeeds
    const oldLogin = await agent.post('/api/auth/login').send({
      email: 'arjun@example.com',
      password: 'StrongPassword1',
    });
    expect(oldLogin.status).toBe(401);

    const newLogin = await agent.post('/api/auth/login').send({
      email: 'arjun@example.com',
      password: 'NewStrongPassword2',
    });
    expect(newLogin.status).toBe(200);
  });

  it('rejects role escalation on register and enforces server-side RBAC on /api/admin/status', async () => {
    const { app, authRepo } = buildTestHarness();
    const agent = request.agent(app);

    const escalation = await agent.post('/api/auth/register').send({
      fullName: 'Eve',
      email: 'eve@example.com',
      password: 'StrongPassword1',
      role: 'admin',
    });
    expect(escalation.status).toBe(400);

    // Unauthenticated rejected
    expect((await request(app).get('/api/admin/status')).status).toBe(401);

    const reg = await agent.post('/api/auth/register').send({
      fullName: 'Cadet User',
      email: 'cadet@example.com',
      password: 'StrongPassword1',
    });
    expect(reg.status).toBe(201);
    const userId = reg.body.user.id as string;

    // Aspirant forbidden
    expect((await agent.get('/api/admin/status')).status).toBe(403);

    // Editor allowed
    authRepo.setRole(userId, 'editor');
    const editorRes = await agent.get('/api/admin/status');
    expect(editorRes.status).toBe(200);
    expect(editorRes.body.actorRole).toBe('editor');

    // Admin allowed
    authRepo.setRole(userId, 'admin');
    const adminRes = await agent.get('/api/admin/status');
    expect(adminRes.status).toBe(200);
    expect(adminRes.body.actorRole).toBe('admin');

    // Inactive account rejected on /me
    authRepo.setActive(userId, false);
    expect((await agent.get('/api/auth/me')).status).toBe(401);
  });

  it('rejects tampered session cookies and mismatched CSRF Origin headers', async () => {
    const { app } = buildTestHarness();

    const tampered = await request(app)
      .get('/api/auth/me')
      .set('Cookie', `${SESSION_COOKIE_NAME}=fake.invalid`);
    expect(tampered.status).toBe(401);

    const csrf = await request(app)
      .post('/api/auth/login')
      .set('Origin', 'https://evil.example.com')
      .send({ email: 'a@b.com', password: 'Password123' });
    expect(csrf.status).toBe(403);
    expect(csrf.body.error.code).toBe('CSRF_ORIGIN_MISMATCH');
  });

  it('revokes all sessions for the user on password change without touching other users', async () => {
    const { app } = buildTestHarness();
    const userSession1 = request.agent(app);
    const userSession2 = request.agent(app);
    const otherUser = request.agent(app);

    await userSession1.post('/api/auth/register').send({
      fullName: 'Primary User',
      email: 'primary@example.com',
      password: 'StrongPassword1',
    });
    await userSession2.post('/api/auth/login').send({
      email: 'primary@example.com',
      password: 'StrongPassword1',
    });
    await otherUser.post('/api/auth/register').send({
      fullName: 'Other User',
      email: 'other@example.com',
      password: 'StrongPassword1',
    });

    expect((await userSession1.get('/api/auth/me')).status).toBe(200);
    expect((await userSession2.get('/api/auth/me')).status).toBe(200);
    expect((await otherUser.get('/api/auth/me')).status).toBe(200);

    const change = await userSession1.post('/api/auth/change-password').send({
      currentPassword: 'StrongPassword1',
      newPassword: 'UpdatedPassword2',
    });
    expect(change.status).toBe(200);

    // Both sessions of primary user revoked
    expect((await userSession1.get('/api/auth/me')).status).toBe(401);
    expect((await userSession2.get('/api/auth/me')).status).toBe(401);

    // Other user's session remains active
    const otherMe = await otherUser.get('/api/auth/me');
    expect(otherMe.status).toBe(200);
    expect(otherMe.body.user.email).toBe('other@example.com');
  });

  it('leaves sessions unchanged on failed password update and rolls back password on failed revocation', async () => {
    const { app, authRepo } = buildTestHarness();
    const agent = request.agent(app);

    await agent.post('/api/auth/register').send({
      fullName: 'Rollback User',
      email: 'rollback@example.com',
      password: 'StrongPassword1',
    });

    // Failed password update leaves session active
    authRepo.failNextPasswordUpdate = true;
    const failUpdate = await agent.post('/api/auth/change-password').send({
      currentPassword: 'StrongPassword1',
      newPassword: 'NewPassword2',
    });
    expect(failUpdate.status).toBe(500);
    expect((await agent.get('/api/auth/me')).status).toBe(200);

    // Failed session revocation rolls back password update
    authRepo.failNextSessionRevoke = true;
    const failRevoke = await agent.post('/api/auth/change-password').send({
      currentPassword: 'StrongPassword1',
      newPassword: 'NewPassword2',
    });
    expect(failRevoke.status).toBe(500);
    expect((await agent.get('/api/auth/me')).status).toBe(200);
    // Old password still works
    expect(
      (
        await request(app).post('/api/auth/login').send({
          email: 'rollback@example.com',
          password: 'StrongPassword1',
        })
      ).status,
    ).toBe(200);
  });

});
