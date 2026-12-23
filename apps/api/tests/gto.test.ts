import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  countGtoPayloadWords,
  GTO_DISCLAIMER,
  GTO_MODULE_METADATA,
  GTO_MODULE_SLUGS,
  GTO_PROVENANCE_LABEL,
  type AuthenticatedUserDTO,
  type CreateObstacleLogInput,
  type GtoAttemptDTO,
  type GtoAttemptSummaryDTO,
  type GtoFilterInput,
  type GtoModuleSlug,
  type GtoOverviewDTO,
  type GtoProgressDTO,
  type GtoReviewDTO,
  type GtoSelfEvalDTO,
  type ObstacleLogDTO,
  type StartGtoAttemptInput,
  type UpdateGtoReflectionInput,
} from '@cdsima/shared';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import type {
  AuthRepository,
  CreateUserParams,
  StoredUserRecord,
} from '../src/modules/auth/authRepository.js';
import { InMemorySessionStore } from '../src/modules/auth/session.js';
import { SEED_GTO_CONTENT } from '../src/modules/ssb/gtoData.js';
import {
  type GtoConflict,
  type SsbGtoRepository,
} from '../src/modules/ssb/gtoRepository.js';
import type { SsbRepository } from '../src/modules/ssb/ssbRepository.js';

const TEST_SECRET = 'phase15_gto_test_secret_at_least_32_characters_long';
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

class SimpleAuthRepo implements AuthRepository {
  private readonly byId = new Map<string, StoredUserRecord>();
  private readonly byEmail = new Map<string, string>();
  async findByEmail(email: string) {
    const id = this.byEmail.get(email.toLowerCase());
    return id ? this.byId.get(id) ?? null : null;
  }
  async findById(id: string) {
    return this.byId.get(id) ?? null;
  }
  async createUser(params: CreateUserParams): Promise<AuthenticatedUserDTO> {
    const id = crypto.randomUUID();
    const createdAt = new Date().toISOString();
    const email = params.email.toLowerCase();
    const rec: StoredUserRecord = {
      id, email, passwordHash: params.passwordHash, fullName: params.fullName,
      role: params.role, targetAcademy: params.targetAcademy, isActive: true, createdAt,
    };
    this.byId.set(id, rec);
    this.byEmail.set(email, id);
    return { id, email, fullName: rec.fullName, role: rec.role, targetAcademy: rec.targetAcademy, isActive: true, createdAt };
  }
  async updatePassword(id: string, hash: string) {
    const r = this.byId.get(id);
    if (r) r.passwordHash = hash;
  }
  async updatePasswordAndRevokeSessions(id: string, hash: string) {
    await this.updatePassword(id, hash);
  }
  async updateLastLogin() {}
}

class InMemoryGtoRepo implements SsbGtoRepository {
  private readonly attempts = new Map<string, GtoAttemptDTO & { userId: string }>();
  private readonly logs: Array<ObstacleLogDTO & { userId: string }> = [];
  public nextError: Error | null = null;

  private maybeThrow() {
    if (this.nextError) {
      const e = this.nextError;
      this.nextError = null;
      throw e;
    }
  }

  private toSummary(a: GtoAttemptDTO & { userId: string }): GtoAttemptSummaryDTO {
    return {
      id: a.id, moduleSlug: a.moduleSlug, contentId: a.contentId, status: a.status,
      title: a.title, wordCount: a.wordCount, startedAt: a.startedAt,
      updatedAt: a.updatedAt, submittedAt: a.submittedAt,
    };
  }

  async listContent(filter: GtoFilterInput) {
    this.maybeThrow();
    return SEED_GTO_CONTENT.filter((c) => {
      if (filter.moduleSlug && c.moduleSlug !== filter.moduleSlug) return false;
      if (filter.category && c.category !== filter.category) return false;
      if (filter.difficulty && c.difficulty !== filter.difficulty) return false;
      return true;
    });
  }

  async getContentById(id: string) {
    this.maybeThrow();
    return SEED_GTO_CONTENT.find((c) => c.id === id) ?? null;
  }

  async getOverview(userId: string): Promise<GtoOverviewDTO> {
    this.maybeThrow();
    const userAtt = Array.from(this.attempts.values()).filter((a) => a.userId === userId);
    const userLogs = this.logs.filter((l) => l.userId === userId);
    const modules = GTO_MODULE_SLUGS.map((slug) => {
      const meta = GTO_MODULE_METADATA[slug];
      if (slug === 'individual-obstacles') {
        return {
          ...meta,
          status: userLogs.length > 0 ? ('completed' as const) : ('not_started' as const),
          completedCount: userLogs.length, draftCount: 0, inProgressCount: 0,
          activeAttemptId: null, latestAttempt: null,
          contentCount: SEED_GTO_CONTENT.filter((c) => c.moduleSlug === slug).length,
        };
      }
      const rows = userAtt.filter((r) => r.moduleSlug === slug);
      const active = rows.find((r) => r.status === 'in_progress') ?? null;
      const completedCount = rows.filter((r) => r.status === 'submitted').length;
      return {
        ...meta,
        status: active ? ('in_progress' as const) : completedCount > 0 ? ('submitted' as const) : ('not_started' as const),
        completedCount, draftCount: 0, inProgressCount: active ? 1 : 0,
        activeAttemptId: active?.id ?? null,
        latestAttempt: rows[0] ? this.toSummary(rows[0]) : null,
        contentCount: SEED_GTO_CONTENT.filter((c) => c.moduleSlug === slug).length,
      };
    });
    return {
      disclaimer: GTO_DISCLAIMER,
      provenanceLabel: GTO_PROVENANCE_LABEL,
      modules,
      totalAttempts: userAtt.length + userLogs.length,
      completedAttempts: userAtt.filter((a) => a.status === 'submitted').length + userLogs.length,
      obstacleLogCount: userLogs.length,
    };
  }

  async getProgress(userId: string): Promise<GtoProgressDTO> {
    const ov = await this.getOverview(userId);
    const byModule = {} as GtoProgressDTO['byModule'];
    for (const m of ov.modules) {
      byModule[m.moduleSlug] = { completed: m.completedCount, drafts: m.draftCount, inProgress: m.inProgressCount, lastPracticeAt: null };
    }
    return {
      modulesStarted: ov.modules.filter((m) => m.status !== 'not_started').length,
      modulesCompleted: ov.modules.filter((m) => m.completedCount > 0).length,
      totalAttempts: ov.totalAttempts,
      completedAttempts: ov.completedAttempts,
      draftAttempts: 0,
      obstacleLogsCount: ov.obstacleLogCount,
      lastPracticeAt: null,
      byModule,
    };
  }

  async listAttempts(userId: string, moduleSlug?: GtoModuleSlug) {
    this.maybeThrow();
    return Array.from(this.attempts.values())
      .filter((a) => a.userId === userId && (!moduleSlug || a.moduleSlug === moduleSlug))
      .map((a) => this.toSummary(a));
  }

  async startAttempt(userId: string, input: StartGtoAttemptInput): Promise<{ attempt: GtoAttemptDTO } | { conflict: GtoConflict; existingAttemptId?: string }> {
    this.maybeThrow();
    const existing = Array.from(this.attempts.values()).find(
      (a) => a.userId === userId && a.moduleSlug === input.moduleSlug && a.status === 'in_progress',
    );
    if (existing) return { conflict: 'ACTIVE_ATTEMPT_EXISTS', existingAttemptId: existing.id };
    let content = null;
    if (input.contentId) {
      content = SEED_GTO_CONTENT.find((c) => c.id === input.contentId && c.moduleSlug === input.moduleSlug) ?? null;
      if (!content) return { conflict: 'CONTENT_NOT_FOUND' };
    }
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const rec: GtoAttemptDTO & { userId: string } = {
      id, userId, moduleSlug: input.moduleSlug, contentId: input.contentId ?? null,
      status: 'in_progress', title: input.title ?? content?.title ?? `${input.moduleSlug.toUpperCase()} Practice`,
      wordCount: 0, startedAt: now, updatedAt: now, submittedAt: null,
      payload: {}, reflectionNotes: '',
      selfEval: { clarity: false, teamwork: false, safetyAwareness: false, timeManagement: false, practicalApproach: false },
      content,
    };
    this.attempts.set(id, rec);
    const { userId: _u, ...pub } = rec;
    return { attempt: pub };
  }

  async getAttempt(userId: string, attemptId: string) {
    this.maybeThrow();
    const a = this.attempts.get(attemptId);
    if (!a || a.userId !== userId) return null;
    const { userId: _u, ...pub } = a;
    return pub;
  }

  async resumeAttempt(userId: string, attemptId: string) {
    const a = await this.getAttempt(userId, attemptId);
    return a ? { attempt: a } : { conflict: 'NOT_FOUND' as const };
  }

  async saveDraft(userId: string, attemptId: string, payload: Record<string, unknown>, reflectionNotes?: string, selfEval?: GtoSelfEvalDTO) {
    this.maybeThrow();
    const a = this.attempts.get(attemptId);
    if (!a || a.userId !== userId) return { conflict: 'NOT_FOUND' as const };
    if (a.status === 'submitted') return { conflict: 'ALREADY_SUBMITTED' as const };
    a.payload = payload;
    a.wordCount = countGtoPayloadWords(payload);
    if (reflectionNotes !== undefined) a.reflectionNotes = reflectionNotes;
    if (selfEval) a.selfEval = selfEval;
    a.updatedAt = new Date().toISOString();
    const { userId: _u, ...pub } = a;
    return { attempt: pub };
  }

  async submitAttempt(userId: string, attemptId: string, payload?: Record<string, unknown>, reflectionNotes?: string, selfEval?: GtoSelfEvalDTO) {
    this.maybeThrow();
    const a = this.attempts.get(attemptId);
    if (!a || a.userId !== userId) return { conflict: 'NOT_FOUND' as const };
    if (a.status === 'submitted') {
      const { userId: _u, ...pub } = a;
      return { attempt: pub, alreadySubmitted: true };
    }
    if (payload) {
      a.payload = payload;
      a.wordCount = countGtoPayloadWords(payload);
    }
    if (reflectionNotes !== undefined) a.reflectionNotes = reflectionNotes;
    if (selfEval) a.selfEval = selfEval;
    a.status = 'submitted';
    a.submittedAt = new Date().toISOString();
    a.updatedAt = a.submittedAt;
    const { userId: _u, ...pub } = a;
    return { attempt: pub, alreadySubmitted: false };
  }

  async getReview(userId: string, attemptId: string): Promise<GtoReviewDTO | null> {
    const attempt = await this.getAttempt(userId, attemptId);
    if (!attempt) return null;
    return { disclaimer: GTO_DISCLAIMER, attempt, moduleMeta: GTO_MODULE_METADATA[attempt.moduleSlug] };
  }

  async updateReflection(userId: string, attemptId: string, input: UpdateGtoReflectionInput) {
    this.maybeThrow();
    const a = this.attempts.get(attemptId);
    if (!a || a.userId !== userId) return { conflict: 'NOT_FOUND' as const };
    a.reflectionNotes = input.reflectionNotes;
    a.selfEval = input.selfEval;
    a.updatedAt = new Date().toISOString();
    const { userId: _u, ...pub } = a;
    return { attempt: pub };
  }

  async listObstacleLogs(userId: string) {
    this.maybeThrow();
    return this.logs.filter((l) => l.userId === userId).map(({ userId: _u, ...pub }) => pub);
  }

  async createObstacleLog(userId: string, input: CreateObstacleLogInput) {
    this.maybeThrow();
    const obs = SEED_GTO_CONTENT.find((c) => c.id === input.obstacleId && c.moduleSlug === 'individual-obstacles');
    if (!obs) return { conflict: 'CONTENT_NOT_FOUND' as const };
    const log: ObstacleLogDTO & { userId: string } = {
      id: crypto.randomUUID(),
      userId,
      obstacleId: obs.id,
      obstacleTitle: obs.title,
      attemptDate: input.attemptDate,
      difficulty: input.difficulty,
      completionStatus: input.completionStatus,
      performanceNotes: input.performanceNotes,
      improvementTarget: input.improvementTarget,
      createdAt: new Date().toISOString(),
    };
    this.logs.unshift(log);
    const { userId: _u, ...pub } = log;
    return { log: pub };
  }
}

function buildApp() {
  const gtoRepo = new InMemoryGtoRepo();
  const ssbRepo = {} as SsbRepository;
  const app = createApp({
    webOrigin: 'http://localhost:5173',
    checkDatabase: async () => true,
    aiConfigured: false,
    sessionSecret: TEST_SECRET,
    isProduction: false,
    authRepo: new SimpleAuthRepo(),
    sessionStore: new InMemorySessionStore(),
    ssbRepo,
    gtoRepo,
  });
  return { app, gtoRepo };
}

describe('Phase 15 — SSB GTO Tasks & Group Testing API', () => {
  it('verifies Migration 006 seed UUID consistency, preflight checks, and forward/down parity', () => {
    const fwdPath = path.resolve(process.cwd(), '../../database/migrations/006_ssb_gto_tasks.sql');
    const downPath = path.resolve(process.cwd(), '../../database/migrations/006_ssb_gto_tasks.down.sql');
    const sql = fs.readFileSync(fwdPath, 'utf8');
    const downSql = fs.readFileSync(downPath, 'utf8');

    expect(sql).toContain('Migration 006 aborted: ssb_gto_content slug');
    expect(sql).toContain('ON CONFLICT (id) DO NOTHING');
    expect(sql).toContain('idx_ssb_gto_active_attempt_unique');

    for (const item of SEED_GTO_CONTENT) {
      expect(item.id).toMatch(UUID_REGEX);
      expect(sql).toContain(item.id);
      expect(sql).toContain(`'${item.slug}'`);
    }

    const createdTables = [...sql.matchAll(/CREATE TABLE IF NOT EXISTS (\w+)/g)].map((m) => m[1]!);
    const createdIndexes = [...sql.matchAll(/CREATE (?:UNIQUE )?INDEX IF NOT EXISTS (\w+)/g)].map((m) => m[1]!);
    for (const tbl of createdTables) expect(downSql).toContain(`DROP TABLE IF EXISTS ${tbl};`);
    for (const idx of createdIndexes) expect(downSql).toContain(`DROP INDEX IF EXISTS ${idx};`);
  });

  it('serves public GTO instructions, resources, and content catalogues across all 9 modules', async () => {
    const { app } = buildApp();
    expect((await request(app).get('/api/ssb/gto/instructions')).body.items).toHaveLength(9);
    const resList = await request(app).get('/api/ssb/gto/resources');
    expect(resList.status).toBe(200);
    expect(resList.body.items.some((r: { category: string }) => r.category === 'official')).toBe(true);
    expect(resList.body.items.some((r: { category: string }) => r.category === 'educational')).toBe(true);
    expect(resList.body.items.some((r: { category: string }) => r.category === 'original_practice')).toBe(true);

    expect((await request(app).get('/api/ssb/gto/content/gd')).body.items).toHaveLength(9);
    expect((await request(app).get('/api/ssb/gto/content/gpe')).body.items).toHaveLength(2);
    expect((await request(app).get('/api/ssb/gto/content/lecturette')).body.items).toHaveLength(9);
    expect((await request(app).get('/api/ssb/gto/content/individual-obstacles')).body.items).toHaveLength(6);
    expect((await request(app).get('/api/ssb/gto/content/bad-slug')).status).toBe(400);
  });

  it('enforces auth, ownership, single active attempt, draft save, idempotent submit, immutability & obstacle logs', async () => {
    const { app, gtoRepo } = buildApp();
    expect((await request(app).get('/api/ssb/gto/overview')).status).toBe(401);
    expect((await request(app).post('/api/ssb/gto/attempts').send({ moduleSlug: 'gd' })).status).toBe(401);
    expect((await request(app).get('/api/ssb/gto/obstacle-logs')).status).toBe(401);

    const userA = request.agent(app);
    const userB = request.agent(app);
    expect((await userA.post('/api/auth/register').send({ fullName: 'GTO Alpha', email: 'ga@ssb.test', password: 'StrongPassword1' })).status).toBe(201);
    expect((await userB.post('/api/auth/register').send({ fullName: 'GTO Bravo', email: 'gb@ssb.test', password: 'StrongPassword1' })).status).toBe(201);

    // Reject client-supplied userId
    expect((await userA.post('/api/ssb/gto/attempts').send({ moduleSlug: 'gd', userId: crypto.randomUUID() })).status).toBe(400);

    const start = await userA.post('/api/ssb/gto/attempts').send({
      moduleSlug: 'gpe',
      contentId: '00000000-0000-4000-9000-000000000011',
    });
    expect(start.status).toBe(201);
    const attemptId = start.body.attempt.id as string;

    // Duplicate active attempt rejected
    const dup = await userA.post('/api/ssb/gto/attempts').send({ moduleSlug: 'gpe' });
    expect(dup.status).toBe(409);
    expect(dup.body.error.code).toBe('ACTIVE_ATTEMPT_EXISTS');

    // Cross-user isolation
    expect((await userB.get(`/api/ssb/gto/attempts/${attemptId}`)).status).toBe(404);
    expect((await userB.get(`/api/ssb/gto/attempts/${attemptId}/review`)).status).toBe(404);
    expect((await userB.put(`/api/ssb/gto/attempts/${attemptId}/draft`).send({ payload: { writtenSolution: 'hijack' } })).status).toBe(404);
    expect((await userB.get('/api/ssb/gto/attempts')).body.items).toHaveLength(0);

    // Save draft & submit idempotently
    const draft = await userA.put(`/api/ssb/gto/attempts/${attemptId}/draft`).send({
      payload: { prioritySelection: 'Injured hiker first, clinic medicine second.' },
    });
    expect(draft.status).toBe(200);
    expect(draft.body.attempt.wordCount).toBe(6);

    const sub1 = await userA.post(`/api/ssb/gto/attempts/${attemptId}/submit`).send({ confirmSubmission: true });
    expect(sub1.status).toBe(200);
    expect(sub1.body.alreadySubmitted).toBe(false);

    const sub2 = await userA.post(`/api/ssb/gto/attempts/${attemptId}/submit`).send({ confirmSubmission: true });
    expect(sub2.status).toBe(200);
    expect(sub2.body.alreadySubmitted).toBe(true);

    // Locked after submit
    expect((await userA.put(`/api/ssb/gto/attempts/${attemptId}/draft`).send({ payload: { prioritySelection: 'edit' } })).status).toBe(409);

    // Obstacle logs strictly user-scoped
    const logRes = await userA.post('/api/ssb/gto/obstacle-logs').send({
      obstacleId: '00000000-0000-4000-9000-000000000041',
      attemptDate: '2026-12-23',
      difficulty: 'basic',
      completionStatus: 'completed',
      performanceNotes: 'Smooth steady posture.',
      improvementTarget: 'Keep gaze ahead.',
    });
    expect(logRes.status).toBe(201);
    expect((await userA.get('/api/ssb/gto/obstacle-logs')).body.items).toHaveLength(1);
    expect((await userB.get('/api/ssb/gto/obstacle-logs')).body.items).toHaveLength(0);

    // Safe 503 DB error handling
    const err = new Error('postgres://secret:pw@localhost:5432/cdsima') as Error & { code: string };
    err.code = 'ECONNREFUSED';
    gtoRepo.nextError = err;
    const dbErr = await userA.get('/api/ssb/gto/overview');
    expect(dbErr.status).toBe(503);
    expect(dbErr.body.error.code).toBe('DATABASE_UNAVAILABLE');
    expect(JSON.stringify(dbErr.body)).not.toContain('pw@localhost');
  });

});
