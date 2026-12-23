import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  countStoryWords,
  evaluateOirAttempt,
  type AuthenticatedUserDTO,
  type OirAttemptDTO,
  type OirDifficulty,
  type OirFilterInput,
  type OirResultDTO,
  type OptionLabel,
  type PpdtAttemptDTO,
  type SsbModuleProgressDTO,
  type SsbModuleSlug,
  type UpdatePpdtAttemptInput,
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
import { OIR_TOPICS, SEED_OIR_QUESTIONS, SEED_PPDT_EXERCISES } from '../src/modules/ssb/ssbData.js';
import { type SsbRepository } from '../src/modules/ssb/ssbRepository.js';

const TEST_SECRET = 'phase13_ssb_test_secret_at_least_32_characters_long';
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

class InMemorySsbRepo implements SsbRepository {
  private readonly oir = new Map<
    string,
    OirAttemptDTO & {
      userId: string;
      questionIds: string[];
      savedAnswerMap: Map<string, OptionLabel | null>;
      result: OirResultDTO | null;
    }
  >();
  private readonly ppdt = new Map<string, PpdtAttemptDTO & { userId: string }>();
  private readonly progress = new Map<string, Map<SsbModuleSlug, SsbModuleProgressDTO>>();
  public nextError: Error | null = null;

  private maybeThrow() {
    if (this.nextError) {
      const e = this.nextError;
      this.nextError = null;
      throw e;
    }
  }

  async listOirTopics() {
    this.maybeThrow();
    return [...OIR_TOPICS];
  }

  async listOirQuestions(filter: OirFilterInput) {
    this.maybeThrow();
    const filtered = SEED_OIR_QUESTIONS.filter((q) => {
      if (filter.topic && q.topicSlug !== filter.topic) return false;
      if (filter.category && q.category !== filter.category) return false;
      if (filter.difficulty && q.difficulty !== filter.difficulty) return false;
      return true;
    }).map(({ correctOption: _c, explanation: _e, ...pub }) => pub);
    const start = (filter.page - 1) * filter.limit;
    return { items: filtered.slice(start, start + filter.limit), total: filtered.length };
  }

  async getOirQuestionById(id: string) {
    this.maybeThrow();
    const found = SEED_OIR_QUESTIONS.find((q) => q.id === id);
    if (!found) return null;
    const { correctOption: _c, explanation: _e, ...pub } = found;
    return pub;
  }

  async selectOirQuestionIds(params: { topic?: string; difficulty?: OirDifficulty; limit: number }) {
    this.maybeThrow();
    return SEED_OIR_QUESTIONS.filter((q) => {
      if (params.topic && q.topicSlug !== params.topic) return false;
      if (params.difficulty && q.difficulty !== params.difficulty) return false;
      return true;
    })
      .slice(0, params.limit)
      .map((q) => q.id);
  }

  async listPpdtExercises() {
    this.maybeThrow();
    return [...SEED_PPDT_EXERCISES];
  }

  async getPpdtExerciseById(id: string) {
    this.maybeThrow();
    return SEED_PPDT_EXERCISES.find((e) => e.id === id) ?? null;
  }

  async createOirAttempt(params: {
    userId: string;
    topicSlug: string | null;
    difficulty: OirDifficulty | null;
    questionIds: string[];
    durationSeconds: number;
  }): Promise<OirAttemptDTO> {
    this.maybeThrow();
    const id = crypto.randomUUID();
    const now = Date.now();
    const rec = {
      id,
      userId: params.userId,
      status: 'in_progress' as const,
      topicSlug: params.topicSlug,
      difficulty: params.difficulty,
      totalQuestions: params.questionIds.length,
      startedAt: new Date(now).toISOString(),
      expiresAt: new Date(now + params.durationSeconds * 1000).toISOString(),
      submittedAt: null,
      correctCount: 0,
      incorrectCount: 0,
      unattemptedCount: 0,
      accuracyPct: 0,
      questionIds: params.questionIds,
      savedAnswerMap: new Map<string, OptionLabel | null>(),
      questions: params.questionIds
        .map((qid) => SEED_OIR_QUESTIONS.find((q) => q.id === qid)!)
        .map(({ correctOption: _c, explanation: _e, ...pub }) => pub),
      result: null,
    };
    this.oir.set(id, rec);
    const { userId: _u, questionIds: _q, savedAnswerMap: _m, result: _r, ...pub } = rec;
    return { ...pub, savedAnswers: {} };
  }

  async listOirAttempts(userId: string): Promise<OirAttemptDTO[]> {
    this.maybeThrow();
    return Array.from(this.oir.values())
      .filter((a) => a.userId === userId)
      .map(({ userId: _u, questionIds: _q, savedAnswerMap: _m, result: _r, ...pub }) => pub);
  }

  async getOirAttempt(userId: string, attemptId: string): Promise<OirAttemptDTO | null> {
    this.maybeThrow();
    const a = this.oir.get(attemptId);
    if (!a || a.userId !== userId) return null;
    const savedAnswers: Record<string, OptionLabel | null> = {};
    for (const [k, v] of a.savedAnswerMap.entries()) {
      if (v !== null) savedAnswers[k] = v;
    }
    const { userId: _u, questionIds: _q, savedAnswerMap: _m, result: _r, ...pub } = a;
    return { ...pub, savedAnswers };
  }

  async saveOirAnswer(
    userId: string,
    attemptId: string,
    questionId: string,
    selectedOption: OptionLabel | null,
  ) {
    this.maybeThrow();
    const a = this.oir.get(attemptId);
    if (!a || a.userId !== userId) return { conflict: 'NOT_FOUND' as const };
    if (a.status !== 'in_progress') return { conflict: 'ALREADY_SUBMITTED' as const };
    if (!a.questionIds.includes(questionId)) return { conflict: 'QUESTION_NOT_IN_ATTEMPT' as const };
    a.savedAnswerMap.set(questionId, selectedOption);
    return { saved: true as const };
  }

  async submitOirAttempt(
    userId: string,
    attemptId: string,
    answers: Array<{ questionId: string; selectedOption: OptionLabel | null }>,
  ) {
    this.maybeThrow();
    const a = this.oir.get(attemptId);
    if (!a || a.userId !== userId) return { conflict: 'NOT_FOUND' as const };
    if (a.status !== 'in_progress') return { conflict: 'ALREADY_SUBMITTED' as const };
    const map = new Map<string, OptionLabel | null>(a.savedAnswerMap);
    for (const x of answers) map.set(x.questionId, x.selectedOption);
    const scored = evaluateOirAttempt(
      a.questionIds.map((qid) => {
        const q = SEED_OIR_QUESTIONS.find((item) => item.id === qid)!;
        return {
          questionId: q.id,
          topicSlug: q.topicSlug,
          topicName: q.topicName,
          correctOption: q.correctOption,
          selectedOption: map.get(q.id) ?? null,
          explanation: q.explanation,
        };
      }),
    );
    const finalStatus = Date.parse(a.expiresAt) <= Date.now() ? ('expired' as const) : ('submitted' as const);
    a.status = finalStatus;
    a.submittedAt = new Date().toISOString();
    a.correctCount = scored.correctCount;
    a.incorrectCount = scored.incorrectCount;
    a.unattemptedCount = scored.unattemptedCount;
    a.accuracyPct = scored.accuracyPct;
    a.result = { attemptId: a.id, status: finalStatus, ...scored };
    return { result: a.result };
  }

  async getOirResult(userId: string, attemptId: string): Promise<OirResultDTO | null> {
    this.maybeThrow();
    const a = this.oir.get(attemptId);
    return !a || a.userId !== userId ? null : a.result;
  }

  async createPpdtAttempt(userId: string, exerciseId: string): Promise<PpdtAttemptDTO | null> {
    this.maybeThrow();
    const ex = SEED_PPDT_EXERCISES.find((e) => e.id === exerciseId);
    if (!ex) return null;
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const rec = {
      id, userId, exerciseId: ex.id, exerciseTitle: ex.title, status: 'draft' as const,
      charactersSummary: '', mainCharacterAge: '', mainCharacterGender: '', mainCharacterMood: '',
      situationSummary: '', storyText: '',
      selfEvalChecklist: { clearCharacters: false, realisticAction: false, positiveOutcome: false, noMemorizedCliché: false, fitsTimeLimit: false },
      wordCount: 0, updatedAt: now, submittedAt: null,
    };
    this.ppdt.set(id, rec);
    const { userId: _u, ...pub } = rec;
    return pub;
  }

  async listPpdtAttempts(userId: string): Promise<PpdtAttemptDTO[]> {
    this.maybeThrow();
    return Array.from(this.ppdt.values())
      .filter((a) => a.userId === userId)
      .map(({ userId: _u, ...pub }) => pub);
  }

  async getPpdtAttempt(userId: string, attemptId: string): Promise<PpdtAttemptDTO | null> {
    this.maybeThrow();
    const a = this.ppdt.get(attemptId);
    if (!a || a.userId !== userId) return null;
    const { userId: _u, ...pub } = a;
    return pub;
  }

  async updatePpdtAttempt(userId: string, attemptId: string, input: UpdatePpdtAttemptInput) {
    this.maybeThrow();
    const a = this.ppdt.get(attemptId);
    if (!a || a.userId !== userId) return { conflict: 'NOT_FOUND' as const };
    if (a.status === 'submitted') return { conflict: 'ALREADY_SUBMITTED' as const };
    Object.assign(a, input, { wordCount: countStoryWords(input.storyText), updatedAt: new Date().toISOString() });
    const { userId: _u, ...pub } = a;
    return { attempt: pub };
  }

  async submitPpdtAttempt(userId: string, attemptId: string) {
    this.maybeThrow();
    const a = this.ppdt.get(attemptId);
    if (!a || a.userId !== userId) return { conflict: 'NOT_FOUND' as const };
    if (a.status === 'submitted') return { conflict: 'ALREADY_SUBMITTED' as const };
    a.status = 'submitted';
    a.submittedAt = new Date().toISOString();
    a.updatedAt = a.submittedAt;
    const { userId: _u, ...pub } = a;
    return { attempt: pub };
  }

  async getProgress(userId: string): Promise<SsbModuleProgressDTO[]> {
    this.maybeThrow();
    const userMap = this.progress.get(userId);
    return userMap ? Array.from(userMap.values()) : [];
  }

  async upsertProgress(
    userId: string,
    moduleSlug: SsbModuleSlug,
    completionPct: number,
  ): Promise<SsbModuleProgressDTO> {
    this.maybeThrow();
    const now = new Date().toISOString();
    let userMap = this.progress.get(userId);
    if (!userMap) {
      userMap = new Map();
      this.progress.set(userId, userMap);
    }
    const dto: SsbModuleProgressDTO = {
      moduleSlug,
      completionPct,
      lastAccessedAt: now,
      updatedAt: now,
    };
    userMap.set(moduleSlug, dto);
    return dto;
  }
}

function buildApp() {
  const ssbRepo = new InMemorySsbRepo();
  const app = createApp({
    webOrigin: 'http://localhost:5173',
    checkDatabase: async () => true,
    aiConfigured: false,
    sessionSecret: TEST_SECRET,
    isProduction: false,
    authRepo: new SimpleAuthRepo(),
    sessionStore: new InMemorySessionStore(),
    ssbRepo,
  });
  return { app, ssbRepo };
}

describe('Phase 13 — SSB Foundation, OIR, PPDT & Progress API (Repository-Backed)', () => {
  it('maintains stable UUID seed identifier consistency and preflight conflict checks in migration 004', () => {
    const migrationPath = path.resolve(
      process.cwd(),
      '../../database/migrations/004_ssb_foundation_oir_ppdt.sql',
    );
    const downMigrationPath = path.resolve(
      process.cwd(),
      '../../database/migrations/004_ssb_foundation_oir_ppdt.down.sql',
    );
    const sql = fs.readFileSync(migrationPath, 'utf8');
    const downSql = fs.readFileSync(downMigrationPath, 'utf8');

    // Explicit preflight conflict checks guard against mismatched slug/UUID or question/topic_id
    expect(sql).toContain('Migration 004 aborted: oir_topics slug');
    expect(sql).toContain('Migration 004 aborted: ppdt_exercises slug');
    expect(sql).toContain('Migration 004 aborted: oir_questions id');

    for (const topic of OIR_TOPICS) {
      expect(sql).toContain(`'${topic.slug}'`);
    }
    for (const q of SEED_OIR_QUESTIONS) {
      expect(q.id).toMatch(UUID_REGEX);
      expect(sql).toContain(q.id);
      expect(q.isOriginalPractice).toBe(true);
    }
    for (const ex of SEED_PPDT_EXERCISES) {
      expect(ex.id).toMatch(UUID_REGEX);
      expect(sql).toContain(ex.id);
      expect(sql).toContain(`'${ex.slug}'`);
      expect(ex.isOriginalExercise).toBe(true);
    }
    expect(sql).toContain('ON CONFLICT (id) DO NOTHING');

    // Forward/down parity check for every created table and index
    const createdTables = [...sql.matchAll(/CREATE TABLE IF NOT EXISTS (\w+)/g)].map((m) => m[1]!);
    const createdIndexes = [...sql.matchAll(/CREATE INDEX IF NOT EXISTS (\w+)/g)].map((m) => m[1]!);
    for (const tbl of createdTables) {
      expect(downSql).toContain(`DROP TABLE IF EXISTS ${tbl};`);
    }
    for (const idx of createdIndexes) {
      expect(downSql).toContain(`DROP INDEX IF EXISTS ${idx};`);
    }
  });

  it('serves public SSB overview, 15 OLQs, resources, OIR topics, and hides answers on OIR questions', async () => {
    const { app } = buildApp();
    expect((await request(app).get('/api/ssb/overview')).status).toBe(200);
    expect((await request(app).get('/api/ssb/olqs')).body.total).toBe(15);
    expect((await request(app).get('/api/ssb/oir/topics')).body.items).toHaveLength(12);
    const qs = await request(app).get('/api/ssb/oir/questions?difficulty=basic');
    expect(qs.status).toBe(200);
    expect(qs.body.items[0].correctOption).toBeUndefined();
    expect(qs.body.items[0].explanation).toBeUndefined();

    // Invalid UUID parameter returns 400 VALIDATION_ERROR
    expect((await request(app).get('/api/ssb/oir/questions/not-a-uuid')).status).toBe(400);
    expect((await request(app).get('/api/ssb/ppdt/exercises/not-a-uuid')).status).toBe(400);
  });

  it('runs authenticated OIR lifecycle with answer persistence, restore, scoring, duplicate submit protection & cross-user isolation', async () => {
    const { app } = buildApp();
    expect((await request(app).post('/api/ssb/oir/attempts')).status).toBe(401);

    const userA = request.agent(app);
    const userB = request.agent(app);
    expect((await userA.post('/api/auth/register').send({ fullName: 'Cadet Alpha', email: 'a@ssb.test', password: 'StrongPassword1' })).status).toBe(201);
    expect((await userB.post('/api/auth/register').send({ fullName: 'Cadet Bravo', email: 'b@ssb.test', password: 'StrongPassword1' })).status).toBe(201);

    const start = await userA.post('/api/ssb/oir/attempts').send({ questionCount: 2, durationSeconds: 300 });
    expect(start.status).toBe(201);
    const attemptId = start.body.attempt.id as string;
    const q1 = start.body.attempt.questions[0].id as string;

    // Cross-user isolation
    expect((await userB.get(`/api/ssb/oir/attempts/${attemptId}`)).status).toBe(404);
    expect(
      (await userB.put(`/api/ssb/oir/attempts/${attemptId}/answers`).send({ questionId: q1, selectedOption: 'A' })).status,
    ).toBe(404);
    expect((await userB.get('/api/ssb/oir/attempts/me')).body.items).toHaveLength(0);
    expect((await userA.get('/api/ssb/oir/attempts/me')).body.items).toHaveLength(1);

    // Save answer incrementally and restore
    const saveRes = await userA
      .put(`/api/ssb/oir/attempts/${attemptId}/answers`)
      .send({ questionId: q1, selectedOption: 'C' });
    expect(saveRes.status).toBe(200);
    expect(saveRes.body.saved).toBe(true);

    const restored = await userA.get(`/api/ssb/oir/attempts/${attemptId}`);
    expect(restored.status).toBe(200);
    expect(restored.body.attempt.savedAnswers[q1]).toBe('C');
    expect(restored.body.attempt.questions[0].correctOption).toBeUndefined();
    expect(restored.body.attempt.questions[0].explanation).toBeUndefined();

    // Reject answer for question not belonging to this attempt
    expect(
      (
        await userA
          .put(`/api/ssb/oir/attempts/${attemptId}/answers`)
          .send({ questionId: '00000000-0000-4000-8200-000000000008', selectedOption: 'A' })
      ).status,
    ).toBe(404);

    // Submit with empty array preserves previously persisted answer
    const submit = await userA.post(`/api/ssb/oir/attempts/${attemptId}/submit`).send({ answers: [] });
    expect(submit.status).toBe(200);
    expect(submit.body.result.correctCount).toBe(1);

    // Duplicate submit and post-submit edits rejected with 409
    expect((await userA.post(`/api/ssb/oir/attempts/${attemptId}/submit`).send({ answers: [] })).status).toBe(409);
    expect(
      (await userA.put(`/api/ssb/oir/attempts/${attemptId}/answers`).send({ questionId: q1, selectedOption: 'A' })).status,
    ).toBe(409);
  });

  it('runs authenticated PPDT draft save, submit, immutability, history & 503 DB error mapping', async () => {
    const { app, ssbRepo } = buildApp();
    const userA = request.agent(app);
    const userB = request.agent(app);
    expect((await userA.post('/api/auth/register').send({ fullName: 'Cadet One', email: 'p1@ssb.test', password: 'StrongPassword1' })).status).toBe(201);
    expect((await userB.post('/api/auth/register').send({ fullName: 'Cadet Two', email: 'p2@ssb.test', password: 'StrongPassword1' })).status).toBe(201);

    const exId = SEED_PPDT_EXERCISES[0]!.id;
    const created = await userA.post('/api/ssb/ppdt/attempts').send({ exerciseId: exId });
    expect(created.status).toBe(201);
    const id = created.body.attempt.id as string;

    // Invalid exerciseId rejected with 400
    expect((await userA.post('/api/ssb/ppdt/attempts').send({ exerciseId: 'ppdt-ex-01' })).status).toBe(400);

    const updated = await userA.put(`/api/ssb/ppdt/attempts/${id}`).send({
      charactersSummary: 'Two young adults and an elderly cyclist',
      mainCharacterAge: '22',
      mainCharacterGender: 'M',
      mainCharacterMood: 'Positive',
      situationSummary: 'Rising water near footbridge',
      storyText: 'Aman guided the cyclist across safely and alerted local volunteers.',
      selfEvalChecklist: { clearCharacters: true, realisticAction: true, positiveOutcome: true, noMemorizedCliché: true, fitsTimeLimit: true },
    });
    expect(updated.status).toBe(200);
    expect(updated.body.attempt.wordCount).toBe(10);
    expect((await userB.get('/api/ssb/ppdt/attempts/me')).body.items).toHaveLength(0);
    expect((await userA.get('/api/ssb/ppdt/attempts/me')).body.items).toHaveLength(1);
    expect((await userB.get(`/api/ssb/ppdt/attempts/${id}`)).status).toBe(404);

    expect((await userA.post(`/api/ssb/ppdt/attempts/${id}/submit`)).status).toBe(200);
    expect((await userA.put(`/api/ssb/ppdt/attempts/${id}`).send({ storyText: 'after submit' })).status).toBe(409);

    // DB connectivity error maps cleanly to 503 DATABASE_UNAVAILABLE
    const err = new Error('postgres://secret:pass@localhost:5432/cdsima') as Error & { code: string };
    err.code = 'ECONNREFUSED';
    ssbRepo.nextError = err;
    const dbRes = await userA.get('/api/ssb/ppdt/attempts/me');
    expect(dbRes.status).toBe(503);
    expect(dbRes.body.error.code).toBe('DATABASE_UNAVAILABLE');
    expect(JSON.stringify(dbRes.body)).not.toContain('pass@localhost');
  });

  it('enforces auth, validation, user ownership, and 503 handling on SSB Progress API', async () => {
    const { app, ssbRepo } = buildApp();
    expect((await request(app).get('/api/ssb/progress/me')).status).toBe(401);
    expect((await request(app).put('/api/ssb/progress/me').send({ moduleSlug: 'oir', completionPct: 50 })).status).toBe(401);

    const userA = request.agent(app);
    const userB = request.agent(app);
    expect((await userA.post('/api/auth/register').send({ fullName: 'Prog A', email: 'prog-a@ssb.test', password: 'StrongPassword1' })).status).toBe(201);
    expect((await userB.post('/api/auth/register').send({ fullName: 'Prog B', email: 'prog-b@ssb.test', password: 'StrongPassword1' })).status).toBe(201);

    // Validation errors
    expect((await userA.put('/api/ssb/progress/me').send({ moduleSlug: 'bad', completionPct: 50 })).status).toBe(400);
    expect((await userA.put('/api/ssb/progress/me').send({ moduleSlug: 'oir', completionPct: 120 })).status).toBe(400);

    // Save progress for User A
    const putRes = await userA.put('/api/ssb/progress/me').send({ moduleSlug: 'oir', completionPct: 100 });
    expect(putRes.status).toBe(200);
    expect(putRes.body.progress.moduleSlug).toBe('oir');
    expect(putRes.body.progress.completionPct).toBe(100);

    // User A sees it; User B sees empty list
    expect((await userA.get('/api/ssb/progress/me')).body.items).toHaveLength(1);
    expect((await userB.get('/api/ssb/progress/me')).body.items).toHaveLength(0);

    // 503 DB error mapping
    const err = new Error('connection refused') as Error & { code: string };
    err.code = 'ECONNREFUSED';
    ssbRepo.nextError = err;
    const dbErrRes = await userA.get('/api/ssb/progress/me');
    expect(dbErrRes.status).toBe(503);
    expect(dbErrRes.body.error.code).toBe('DATABASE_UNAVAILABLE');
  });

});
