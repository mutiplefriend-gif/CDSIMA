import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  computePsychologyRemainingSeconds,
  countPsychologyWords,
  isAttemptExpired,
  PSYCHOLOGY_DISCLAIMER,
  PSYCHOLOGY_PROVENANCE_LABEL,
  PSYCHOLOGY_TEST_METADATA,
  PSYCHOLOGY_TEST_TYPES,
  type AuthenticatedUserDTO,
  type PsychologyAttemptDTO,
  type PsychologyAttemptSummaryDTO,
  type PsychologyOverviewDTO,
  type PsychologyProgressDTO,
  type PsychologyResponseItemInput,
  type PsychologyResponseRecordDTO,
  type PsychologyReviewDTO,
  type PsychologyTestType,
  type ReflectionChecklistDTO,
  type StartPsychologyAttemptInput,
  type UpdatePsychologyReflectionInput,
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
import {
  groupWatWordsIntoSets,
  SEED_SDT_SECTIONS,
  SEED_SRT_SITUATIONS,
  SEED_TAT_EXERCISES,
  SEED_WAT_WORDS,
} from '../src/modules/ssb/psychologyData.js';
import {
  type PsychConflict,
  type SsbPsychologyRepository,
} from '../src/modules/ssb/psychologyRepository.js';
import type { SsbRepository } from '../src/modules/ssb/ssbRepository.js';

const TEST_SECRET = 'phase14_psych_test_secret_at_least_32_characters_long';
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

class InMemoryPsychologyRepo implements SsbPsychologyRepository {
  private readonly attempts = new Map<
    string,
    PsychologyAttemptDTO & {
      userId: string;
      itemKeys: string[];
      responseMap: Map<string, PsychologyResponseRecordDTO>;
    }
  >();
  public nextError: Error | null = null;

  private maybeThrow() {
    if (this.nextError) {
      const e = this.nextError;
      this.nextError = null;
      throw e;
    }
  }

  public forceExpireAttempt(attemptId: string) {
    const a = this.attempts.get(attemptId);
    if (a) a.expiresAt = new Date(Date.now() - 5_000).toISOString();
  }

  async listTatExercises() {
    this.maybeThrow();
    return [...SEED_TAT_EXERCISES];
  }
  async listWatSets() {
    this.maybeThrow();
    return groupWatWordsIntoSets(SEED_WAT_WORDS);
  }
  async listSrtSituations() {
    this.maybeThrow();
    return [...SEED_SRT_SITUATIONS];
  }
  async listSdtSections() {
    this.maybeThrow();
    return [...SEED_SDT_SECTIONS];
  }

  private toDto(rec: (typeof this.attempts extends Map<string, infer V> ? V : never)): PsychologyAttemptDTO {
    const nowMs = Date.now();
    const responses = Array.from(rec.responseMap.values()).sort((a, b) => a.itemOrder - b.itemOrder);
    const expired = rec.status === 'expired' || (rec.status !== 'submitted' && isAttemptExpired(rec.expiresAt, nowMs));
    const { userId: _u, itemKeys: _k, responseMap: _m, ...pub } = rec;
    return {
      ...pub,
      serverNow: new Date(nowMs).toISOString(),
      remainingSeconds: rec.status === 'submitted' ? 0 : computePsychologyRemainingSeconds(rec.expiresAt, nowMs),
      isExpired: expired,
      responses,
    };
  }

  private toSummary(rec: (typeof this.attempts extends Map<string, infer V> ? V : never)): PsychologyAttemptSummaryDTO {
    const d = this.toDto(rec);
    return {
      id: d.id, testType: d.testType, status: d.status, title: d.title,
      startedAt: d.startedAt, expiresAt: d.expiresAt, submittedAt: d.submittedAt, updatedAt: d.updatedAt,
      totalItems: d.totalItems, answeredItems: d.answeredItems, unansweredItems: d.unansweredItems,
      totalWordCount: d.totalWordCount,
    };
  }

  private recalc(rec: (typeof this.attempts extends Map<string, infer V> ? V : never)) {
    let answered = 0;
    let words = 0;
    for (const k of rec.itemKeys) {
      const r = rec.responseMap.get(k);
      if (!r) continue;
      words += r.wordCount;
      if (!r.isSkipped && r.wordCount > 0) answered += 1;
    }
    rec.answeredItems = answered;
    rec.unansweredItems = Math.max(0, rec.itemKeys.length - answered);
    rec.totalWordCount = words;
    rec.updatedAt = new Date().toISOString();
  }

  async getOverview(userId: string): Promise<PsychologyOverviewDTO> {
    this.maybeThrow();
    const userRows = Array.from(this.attempts.values()).filter((a) => a.userId === userId);
    const nowMs = Date.now();
    const tests = PSYCHOLOGY_TEST_TYPES.map((testType) => {
      const meta = PSYCHOLOGY_TEST_METADATA[testType];
      const rows = userRows.filter((r) => r.testType === testType);
      const active = rows.find((r) => r.status === 'in_progress' && !isAttemptExpired(r.expiresAt, nowMs)) ?? null;
      const submittedCount = rows.filter((r) => r.status === 'submitted').length;
      const expiredCount = rows.filter((r) => r.status === 'expired').length;
      return {
        testType,
        shortName: meta.shortName,
        label: meta.label,
        description: meta.description,
        status: active ? ('in_progress' as const) : submittedCount > 0 ? ('submitted' as const) : ('not_started' as const),
        completedCount: submittedCount + expiredCount,
        submittedCount,
        expiredCount,
        draftCount: 0,
        inProgressCount: active ? 1 : 0,
        activeAttemptId: active?.id ?? null,
        draftAttemptId: null,
        latestAttempt: rows[0] ? this.toSummary(rows[0]) : null,
        defaultDurationSeconds: meta.defaultDurationSeconds,
        defaultPerItemSeconds: meta.defaultPerItemSeconds,
        timingNote: meta.timingNote,
        instructions: meta.instructions,
        availableContentCount: 1,
      };
    });
    return { disclaimer: PSYCHOLOGY_DISCLAIMER, provenanceLabel: PSYCHOLOGY_PROVENANCE_LABEL, serverNow: new Date(nowMs).toISOString(), tests };
  }

  async getProgress(userId: string): Promise<PsychologyProgressDTO> {
    this.maybeThrow();
    const rows = Array.from(this.attempts.values()).filter((a) => a.userId === userId);
    const byTest: PsychologyProgressDTO['byTest'] = {
      tat: { completed: 0, inProgress: 0, drafts: 0, expired: 0, lastAttemptAt: null },
      wat: { completed: 0, inProgress: 0, drafts: 0, expired: 0, lastAttemptAt: null },
      srt: { completed: 0, inProgress: 0, drafts: 0, expired: 0, lastAttemptAt: null },
      sdt: { completed: 0, inProgress: 0, drafts: 0, expired: 0, lastAttemptAt: null },
    };
    for (const r of rows) {
      if (r.status === 'submitted') byTest[r.testType].completed += 1;
      if (r.status === 'in_progress') byTest[r.testType].inProgress += 1;
      if (r.status === 'expired') byTest[r.testType].expired += 1;
      byTest[r.testType].lastAttemptAt = r.updatedAt;
    }
    return {
      totalAttempts: rows.length,
      completedAttempts: rows.filter((r) => r.status === 'submitted').length,
      inProgressAttempts: rows.filter((r) => r.status === 'in_progress').length,
      draftAttempts: 0,
      byTest,
    };
  }

  async listAttempts(userId: string, testType?: PsychologyTestType) {
    this.maybeThrow();
    return Array.from(this.attempts.values())
      .filter((a) => a.userId === userId && (!testType || a.testType === testType))
      .map((a) => this.toSummary(a));
  }

  async startAttempt(userId: string, input: StartPsychologyAttemptInput): Promise<{ attempt: PsychologyAttemptDTO } | { conflict: PsychConflict; existingAttemptId?: string }> {
    this.maybeThrow();
    const nowMs = Date.now();
    const existing = Array.from(this.attempts.values()).find(
      (a) => a.userId === userId && a.testType === input.testType && a.status === 'in_progress' && !isAttemptExpired(a.expiresAt, nowMs),
    );
    if (existing) {
      return { conflict: 'ACTIVE_ATTEMPT_EXISTS', existingAttemptId: existing.id };
    }
    const id = crypto.randomUUID();
    const meta = PSYCHOLOGY_TEST_METADATA[input.testType];
    const items =
      input.testType === 'tat'
        ? SEED_TAT_EXERCISES.slice(0, 2).map((d) => ({ kind: 'tat' as const, itemKey: d.id, data: d }))
        : input.testType === 'wat'
          ? SEED_WAT_WORDS.filter((w) => w.setSlug === (input.setSlug ?? 'foundation-set')).map((d) => ({ kind: 'wat' as const, itemKey: d.id, data: d }))
          : input.testType === 'srt'
            ? SEED_SRT_SITUATIONS.slice(0, 3).map((d) => ({ kind: 'srt' as const, itemKey: d.id, data: d }))
            : SEED_SDT_SECTIONS.map((d) => ({ kind: 'sdt' as const, itemKey: d.sectionKey, data: d }));
    const itemKeys = items.map((i) => i.itemKey);
    const dur = input.durationSeconds ?? meta.defaultDurationSeconds;
    const rec = {
      id,
      userId,
      testType: input.testType,
      status: 'in_progress' as const,
      title: `${meta.shortName} Test Session`,
      startedAt: new Date(nowMs).toISOString(),
      expiresAt: new Date(nowMs + dur * 1000).toISOString(),
      submittedAt: null,
      updatedAt: new Date(nowMs).toISOString(),
      totalItems: itemKeys.length,
      answeredItems: 0,
      unansweredItems: itemKeys.length,
      totalWordCount: 0,
      serverNow: new Date(nowMs).toISOString(),
      remainingSeconds: dur,
      isExpired: false,
      config: { setSlug: input.setSlug ?? null, exerciseId: null, durationSeconds: dur, perItemSeconds: meta.defaultPerItemSeconds, timingIsConfigurableDefault: true as const },
      reflectionNotes: '',
      reflectionChecklist: { clearExpression: false, realisticResponse: false, completeAttempt: false, originalThought: false } as ReflectionChecklistDTO,
      items,
      responses: [],
      itemKeys,
      responseMap: new Map<string, PsychologyResponseRecordDTO>(),
    };
    this.attempts.set(id, rec);
    return { attempt: this.toDto(rec) };
  }

  async getAttempt(userId: string, attemptId: string) {
    this.maybeThrow();
    const a = this.attempts.get(attemptId);
    return !a || a.userId !== userId ? null : this.toDto(a);
  }

  async resumeAttempt(userId: string, attemptId: string): Promise<{ attempt: PsychologyAttemptDTO } | { conflict: PsychConflict }> {
    this.maybeThrow();
    const a = this.attempts.get(attemptId);
    if (!a || a.userId !== userId) return { conflict: 'NOT_FOUND' };
    if (a.status !== 'submitted' && isAttemptExpired(a.expiresAt, Date.now())) {
      a.status = 'expired';
      return { conflict: 'ATTEMPT_EXPIRED' };
    }
    return { attempt: this.toDto(a) };
  }

  async saveDraft(userId: string, attemptId: string, responses: PsychologyResponseItemInput[], reflectionNotes?: string): Promise<{ attempt: PsychologyAttemptDTO } | { conflict: PsychConflict }> {
    this.maybeThrow();
    const a = this.attempts.get(attemptId);
    if (!a || a.userId !== userId) return { conflict: 'NOT_FOUND' };
    if (a.status === 'submitted') return { conflict: 'ALREADY_SUBMITTED' };
    if (a.status === 'expired' || isAttemptExpired(a.expiresAt, Date.now())) {
      a.status = 'expired';
      return { conflict: 'ATTEMPT_EXPIRED' };
    }
    for (const item of responses) {
      const idx = a.itemKeys.indexOf(item.itemKey);
      if (idx === -1) return { conflict: 'ITEM_NOT_IN_ATTEMPT' };
      a.responseMap.set(item.itemKey, {
        itemKey: item.itemKey,
        itemOrder: idx,
        responseText: item.responseText,
        structuredPayload: item.structuredPayload ?? {},
        wordCount: countPsychologyWords(item.responseText),
        isSkipped: item.isSkipped,
        savedAt: new Date().toISOString(),
      });
    }
    if (reflectionNotes !== undefined) a.reflectionNotes = reflectionNotes;
    this.recalc(a);
    return { attempt: this.toDto(a) };
  }

  async saveResponse(userId: string, attemptId: string, item: PsychologyResponseItemInput) {
    const out = await this.saveDraft(userId, attemptId, [item]);
    if ('conflict' in out) return out;
    const saved = out.attempt.responses.find((r) => r.itemKey === item.itemKey)!;
    return {
      response: saved,
      answeredItems: out.attempt.answeredItems,
      unansweredItems: out.attempt.unansweredItems,
      totalWordCount: out.attempt.totalWordCount,
    };
  }

  async submitAttempt(userId: string, attemptId: string, responses?: PsychologyResponseItemInput[], reflectionNotes?: string) {
    this.maybeThrow();
    const a = this.attempts.get(attemptId);
    if (!a || a.userId !== userId) return { conflict: 'NOT_FOUND' as const };
    if (a.status === 'submitted') return { attempt: this.toDto(a), alreadySubmitted: true };
    if (a.status === 'expired' || isAttemptExpired(a.expiresAt, Date.now())) {
      a.status = 'expired';
      return { conflict: 'ATTEMPT_EXPIRED' as const };
    }
    if (responses && responses.length > 0) {
      const draftRes = await this.saveDraft(userId, attemptId, responses, reflectionNotes);
      if ('conflict' in draftRes) return draftRes;
    }
    a.status = 'submitted';
    a.submittedAt = new Date().toISOString();
    a.updatedAt = a.submittedAt;
    return { attempt: this.toDto(a), alreadySubmitted: false };
  }

  async getReview(userId: string, attemptId: string): Promise<PsychologyReviewDTO | null> {
    this.maybeThrow();
    const a = this.attempts.get(attemptId);
    if (!a || a.userId !== userId) return null;
    const attempt = this.toDto(a);
    const answered = new Set(attempt.responses.filter((r) => !r.isSkipped && r.wordCount > 0).map((r) => r.itemKey));
    return {
      disclaimer: PSYCHOLOGY_DISCLAIMER,
      attempt,
      previousAttemptSummary: null,
      unansweredItemKeys: a.itemKeys.filter((k) => !answered.has(k)),
      reflectionPrompts: PSYCHOLOGY_TEST_METADATA[a.testType].reflectionPrompts,
    };
  }

  async updateReflection(userId: string, attemptId: string, input: UpdatePsychologyReflectionInput) {
    this.maybeThrow();
    const a = this.attempts.get(attemptId);
    if (!a || a.userId !== userId) return { conflict: 'NOT_FOUND' as const };
    a.reflectionNotes = input.reflectionNotes;
    a.reflectionChecklist = input.checklist;
    a.updatedAt = new Date().toISOString();
    return { attempt: this.toDto(a) };
  }
}

function buildApp() {
  const psychRepo = new InMemoryPsychologyRepo();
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
    psychRepo,
  });
  return { app, psychRepo };
}

describe('Phase 14 — SSB Psychology Tests (TAT, WAT, SRT, SDT)', () => {
  it('verifies Migration 005 seed UUID consistency, preflight conflict checks, and forward/down parity', () => {
    const fwdPath = path.resolve(process.cwd(), '../../database/migrations/005_ssb_psychology_tests.sql');
    const downPath = path.resolve(process.cwd(), '../../database/migrations/005_ssb_psychology_tests.down.sql');
    const sql = fs.readFileSync(fwdPath, 'utf8');
    const downSql = fs.readFileSync(downPath, 'utf8');

    expect(sql).toContain('Migration 005 aborted: ssb_tat_exercises slug');
    expect(sql).toContain('Migration 005 aborted: ssb_wat_words');
    expect(sql).toContain('Migration 005 aborted: ssb_srt_situations slug');
    expect(sql).toContain('Migration 005 aborted: ssb_sdt_sections section_key');
    expect(sql).toContain('ON CONFLICT (id) DO NOTHING');
    expect(sql).toContain('idx_ssb_psych_active_attempt_unique');

    for (const ex of SEED_TAT_EXERCISES) {
      expect(ex.id).toMatch(UUID_REGEX);
      expect(sql).toContain(ex.id);
      expect(sql).toContain(`'${ex.slug}'`);
    }
    for (const w of SEED_WAT_WORDS) {
      expect(w.id).toMatch(UUID_REGEX);
      expect(sql).toContain(w.id);
      expect(sql).toContain(`'${w.word}'`);
    }
    for (const s of SEED_SRT_SITUATIONS) {
      expect(s.id).toMatch(UUID_REGEX);
      expect(sql).toContain(s.id);
      expect(sql).toContain(`'${s.slug}'`);
    }
    for (const d of SEED_SDT_SECTIONS) {
      expect(d.id).toMatch(UUID_REGEX);
      expect(sql).toContain(d.id);
      expect(sql).toContain(`'${d.sectionKey}'`);
    }

    const createdTables = [...sql.matchAll(/CREATE TABLE IF NOT EXISTS (\w+)/g)].map((m) => m[1]!);
    const createdIndexes = [...sql.matchAll(/CREATE (?:UNIQUE )?INDEX IF NOT EXISTS (\w+)/g)].map((m) => m[1]!);
    for (const tbl of createdTables) expect(downSql).toContain(`DROP TABLE IF EXISTS ${tbl};`);
    for (const idx of createdIndexes) expect(downSql).toContain(`DROP INDEX IF EXISTS ${idx};`);
  });

  it('serves public psychology instructions and original practice content endpoints', async () => {
    const { app } = buildApp();
    const inst = await request(app).get('/api/ssb/psychology/instructions');
    expect(inst.status).toBe(200);
    expect(inst.body.items).toHaveLength(4);
    expect(inst.body.provenanceLabel).toBe('ORIGINAL PRACTICE');

    expect((await request(app).get('/api/ssb/psychology/instructions?testType=bad')).status).toBe(400);
    expect((await request(app).get('/api/ssb/psychology/tat/exercises')).body.items).toHaveLength(4);
    expect((await request(app).get('/api/ssb/psychology/wat/sets')).body.items).toHaveLength(2);
    expect((await request(app).get('/api/ssb/psychology/srt/situations')).body.items).toHaveLength(10);
    expect((await request(app).get('/api/ssb/psychology/sdt/sections')).body.items).toHaveLength(5);
  });

  it('enforces auth, user ownership, single active attempt, draft save, idempotent submit & no cross-user leakage', async () => {
    const { app } = buildApp();
    expect((await request(app).get('/api/ssb/psychology/overview')).status).toBe(401);
    expect((await request(app).post('/api/ssb/psychology/attempts').send({ testType: 'sdt' })).status).toBe(401);

    const userA = request.agent(app);
    const userB = request.agent(app);
    expect((await userA.post('/api/auth/register').send({ fullName: 'Psy Alpha', email: 'pa@ssb.test', password: 'StrongPassword1' })).status).toBe(201);
    expect((await userB.post('/api/auth/register').send({ fullName: 'Psy Bravo', email: 'pb@ssb.test', password: 'StrongPassword1' })).status).toBe(201);

    // Reject client-supplied userId mass-assignment
    expect((await userA.post('/api/ssb/psychology/attempts').send({ testType: 'sdt', userId: crypto.randomUUID() })).status).toBe(400);

    const started = await userA.post('/api/ssb/psychology/attempts').send({ testType: 'sdt' });
    expect(started.status).toBe(201);
    const attemptId = started.body.attempt.id as string;
    expect(started.body.attempt.remainingSeconds).toBeGreaterThan(0);

    // Concurrent second active attempt blocked with 409
    const dupStart = await userA.post('/api/ssb/psychology/attempts').send({ testType: 'sdt' });
    expect(dupStart.status).toBe(409);
    expect(dupStart.body.error.code).toBe('ACTIVE_ATTEMPT_EXISTS');

    // Cross-user isolation
    expect((await userB.get(`/api/ssb/psychology/attempts/${attemptId}`)).status).toBe(404);
    expect((await userB.get(`/api/ssb/psychology/attempts/${attemptId}/review`)).status).toBe(404);
    expect((await userB.put(`/api/ssb/psychology/attempts/${attemptId}/draft`).send({ responses: [{ itemKey: 'parents', responseText: 'hijack' }] })).status).toBe(404);
    expect((await userB.get('/api/ssb/psychology/attempts')).body.items).toHaveLength(0);

    // Save draft & individual response
    const draft = await userA.put(`/api/ssb/psychology/attempts/${attemptId}/draft`).send({
      responses: [{ itemKey: 'parents', responseText: 'My parents value consistency and honesty.' }],
    });
    expect(draft.status).toBe(200);
    expect(draft.body.attempt.answeredItems).toBe(1);

    const single = await userA.put(`/api/ssb/psychology/attempts/${attemptId}/responses`).send({
      itemKey: 'self',
      responseText: 'I stay calm and organised during deadlines.',
    });
    expect(single.status).toBe(200);
    expect(single.body.answeredItems).toBe(2);

    // Resume returns updated server state
    const resumed = await userA.post(`/api/ssb/psychology/attempts/${attemptId}/resume`);
    expect(resumed.status).toBe(200);
    expect(resumed.body.attempt.responses).toHaveLength(2);

    // Submit & idempotent re-submit
    const sub1 = await userA.post(`/api/ssb/psychology/attempts/${attemptId}/submit`).send({ confirmSubmission: true });
    expect(sub1.status).toBe(200);
    expect(sub1.body.alreadySubmitted).toBe(false);
    expect(sub1.body.attempt.status).toBe('submitted');

    const sub2 = await userA.post(`/api/ssb/psychology/attempts/${attemptId}/submit`).send({ confirmSubmission: true });
    expect(sub2.status).toBe(200);
    expect(sub2.body.alreadySubmitted).toBe(true);

    // Edits after submit rejected with 409
    expect((await userA.put(`/api/ssb/psychology/attempts/${attemptId}/draft`).send({ responses: [{ itemKey: 'parents', responseText: 'edit' }] })).status).toBe(409);

    // Reflection notes & review work
    const refl = await userA.put(`/api/ssb/psychology/attempts/${attemptId}/reflection`).send({
      reflectionNotes: 'Complete remaining 3 sections next time.',
      checklist: { clearExpression: true },
    });
    expect(refl.status).toBe(200);
    const review = await userA.get(`/api/ssb/psychology/attempts/${attemptId}/review`);
    expect(review.status).toBe(200);
    expect(review.body.review.unansweredItemKeys).toHaveLength(3);
  });

  it('enforces server-authoritative deadlines and maps DB failures to safe 503', async () => {
    const { app, psychRepo } = buildApp();
    const userA = request.agent(app);
    expect((await userA.post('/api/auth/register').send({ fullName: 'Timer User', email: 't@ssb.test', password: 'StrongPassword1' })).status).toBe(201);

    const started = await userA.post('/api/ssb/psychology/attempts').send({ testType: 'wat', setSlug: 'foundation-set' });
    const id = started.body.attempt.id as string;
    psychRepo.forceExpireAttempt(id);

    const saveExpired = await userA.put(`/api/ssb/psychology/attempts/${id}/responses`).send({
      itemKey: SEED_WAT_WORDS[0]!.id,
      responseText: 'Late answer',
    });
    expect(saveExpired.status).toBe(409);
    expect(saveExpired.body.error.code).toBe('ATTEMPT_EXPIRED');

    const submitExpired = await userA.post(`/api/ssb/psychology/attempts/${id}/submit`).send({});
    expect(submitExpired.status).toBe(409);
    expect(submitExpired.body.error.code).toBe('ATTEMPT_EXPIRED');

    // Simulate PostgreSQL ECONNREFUSED
    const err = new Error('postgres://secret:pw@localhost:5432/cdsima') as Error & { code: string };
    err.code = 'ECONNREFUSED';
    psychRepo.nextError = err;
    const dbRes = await userA.get('/api/ssb/psychology/overview');
    expect(dbRes.status).toBe(503);
    expect(dbRes.body.error.code).toBe('DATABASE_UNAVAILABLE');
    expect(JSON.stringify(dbRes.body)).not.toContain('pw@localhost');
  });

});
