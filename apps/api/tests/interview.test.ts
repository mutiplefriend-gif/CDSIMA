import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  computeConferenceCompletionPct,
  computeInterviewRemainingSeconds,
  computePiqCompletionPct,
  countInterviewWords,
  INTERVIEW_CATEGORIES,
  INTERVIEW_DISCLAIMER,
  INTERVIEW_PROVENANCE_LABEL,
  isInterviewAttemptExpired,
  PIQ_PRIVACY_NOTICE,
  type AuthenticatedUserDTO,
  type ConferenceProgressDTO,
  type FinalizePiqInput,
  type InterviewAttemptDTO,
  type InterviewAttemptSummaryDTO,
  type InterviewCategory,
  type InterviewFilterInput,
  type InterviewOverviewDTO,
  type InterviewResponseDTO,
  type InterviewReviewDTO,
  type InterviewSelfEvalDTO,
  type PiqProfileDTO,
  type PiqRevisionDTO,
  type SaveInterviewResponseInput,
  type SavePiqDraftInput,
  type StartInterviewAttemptInput,
  type UpdateConferenceProgressInput,
  type UpdateInterviewSelfEvalInput,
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
import { SEED_INTERVIEW_QUESTIONS } from '../src/modules/ssb/interviewData.js';
import {
  type InterviewConflict,
  type SsbInterviewRepository,
} from '../src/modules/ssb/interviewRepository.js';
import type { SsbRepository } from '../src/modules/ssb/ssbRepository.js';

const TEST_SECRET = 'phase16_interview_test_secret_at_least_32_chars_long';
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

class InMemoryInterviewRepo implements SsbInterviewRepository {
  private readonly piqs = new Map<string, PiqProfileDTO>();
  private readonly revs = new Map<string, PiqRevisionDTO[]>();
  private readonly confs = new Map<string, ConferenceProgressDTO>();
  private readonly attempts = new Map<string, InterviewAttemptDTO & { userId: string; rMap: Map<string, InterviewResponseDTO> }>();
  public nextError: Error | null = null;

  private maybeThrow() {
    if (this.nextError) {
      const e = this.nextError;
      this.nextError = null;
      throw e;
    }
  }

  public forceExpire(id: string) {
    const a = this.attempts.get(id);
    if (a) a.expiresAt = new Date(Date.now() - 5_000).toISOString();
  }

  async listQuestions(filter: InterviewFilterInput) {
    this.maybeThrow();
    return SEED_INTERVIEW_QUESTIONS.filter((q) => {
      if (filter.category && q.category !== filter.category) return false;
      if (filter.setSlug && q.setSlug !== filter.setSlug) return false;
      if (filter.difficulty && q.difficulty !== filter.difficulty) return false;
      return true;
    });
  }

  async getPiqProfile(userId: string) {
    this.maybeThrow();
    return this.piqs.get(userId) ?? null;
  }

  async savePiqDraft(userId: string, input: SavePiqDraftInput) {
    this.maybeThrow();
    const prev = this.piqs.get(userId);
    const merged = { ...(prev?.sections ?? {}), ...input.sections };
    const pct = computePiqCompletionPct(merged);
    let revCount = prev?.revisionCount ?? 0;
    const now = new Date().toISOString();
    if (input.createRevision) {
      revCount += 1;
      const list = this.revs.get(userId) ?? [];
      list.unshift({ id: crypto.randomUUID(), revisionNumber: revCount, completionPct: pct, note: input.revisionNote ?? 'Snapshot', sections: merged, createdAt: now });
      this.revs.set(userId, list);
    }
    const profile: PiqProfileDTO = {
      id: prev?.id ?? crypto.randomUUID(),
      status: prev?.status ?? 'draft',
      sections: merged,
      completionPct: pct,
      revisionCount: revCount,
      updatedAt: now,
      finalizedAt: prev?.finalizedAt ?? null,
    };
    this.piqs.set(userId, profile);
    return profile;
  }

  async finalizePiq(userId: string, input: FinalizePiqInput) {
    const saved = await this.savePiqDraft(userId, { sections: input.sections, createRevision: true, revisionNote: input.revisionNote });
    saved.status = 'finalized';
    saved.finalizedAt = new Date().toISOString();
    return saved;
  }

  async listPiqRevisions(userId: string) {
    this.maybeThrow();
    return this.revs.get(userId) ?? [];
  }

  async getConferenceProgress(userId: string): Promise<ConferenceProgressDTO> {
    this.maybeThrow();
    return this.confs.get(userId) ?? { checklist: {}, reflectionNotes: '', postConferenceNotes: '', completionPct: 0, updatedAt: null };
  }

  async updateConferenceProgress(userId: string, input: UpdateConferenceProgressInput) {
    this.maybeThrow();
    const dto: ConferenceProgressDTO = {
      checklist: input.checklist,
      reflectionNotes: input.reflectionNotes,
      postConferenceNotes: input.postConferenceNotes,
      completionPct: computeConferenceCompletionPct(input.checklist),
      updatedAt: new Date().toISOString(),
    };
    this.confs.set(userId, dto);
    return dto;
  }

  private toDto(rec: InterviewAttemptDTO & { userId: string; rMap: Map<string, InterviewResponseDTO> }): InterviewAttemptDTO {
    const nowMs = Date.now();
    const { userId: _u, rMap, ...pub } = rec;
    return {
      ...pub,
      serverNow: new Date(nowMs).toISOString(),
      remainingSeconds: rec.status === 'submitted' ? 0 : computeInterviewRemainingSeconds(rec.expiresAt, nowMs),
      isExpired: rec.status === 'expired' || (rec.status !== 'submitted' && isInterviewAttemptExpired(rec.expiresAt, nowMs)),
      responses: Array.from(rMap.values()),
    };
  }

  async getOverview(userId: string): Promise<InterviewOverviewDTO> {
    this.maybeThrow();
    const piq = this.piqs.get(userId) ?? null;
    const conf = await this.getConferenceProgress(userId);
    const counts = {} as Record<InterviewCategory, number>;
    for (const c of INTERVIEW_CATEGORIES) counts[c] = SEED_INTERVIEW_QUESTIONS.filter((q) => q.category === c).length;
    const userAtt = Array.from(this.attempts.values()).filter((a) => a.userId === userId);
    return {
      disclaimer: INTERVIEW_DISCLAIMER,
      privacyNotice: PIQ_PRIVACY_NOTICE,
      provenanceLabel: INTERVIEW_PROVENANCE_LABEL,
      piq: { status: !piq ? 'not_started' : piq.status === 'finalized' ? 'completed' : 'draft_available', completionPct: piq?.completionPct ?? 0, revisionCount: piq?.revisionCount ?? 0, updatedAt: piq?.updatedAt ?? null },
      conference: { status: conf.completionPct >= 100 ? 'completed' : conf.completionPct > 0 ? 'in_progress' : 'not_started', completionPct: conf.completionPct, updatedAt: conf.updatedAt },
      countsByCategory: counts,
      attemptsTotal: userAtt.length,
      attemptsCompleted: userAtt.filter((a) => a.status === 'submitted').length,
      activeAttemptId: null,
      activeAttemptType: null,
      recentAttempts: [],
    };
  }

  async listAttempts(userId: string): Promise<InterviewAttemptSummaryDTO[]> {
    this.maybeThrow();
    return Array.from(this.attempts.values())
      .filter((a) => a.userId === userId)
      .map((a) => this.toDto(a));
  }

  async startAttempt(userId: string, input: StartInterviewAttemptInput): Promise<{ attempt: InterviewAttemptDTO } | { conflict: InterviewConflict; existingAttemptId?: string }> {
    this.maybeThrow();
    const existing = Array.from(this.attempts.values()).find((a) => a.userId === userId && a.attemptType === input.attemptType && a.status === 'in_progress');
    if (existing) return { conflict: 'ACTIVE_ATTEMPT_EXISTS', existingAttemptId: existing.id };
    const qs = SEED_INTERVIEW_QUESTIONS.filter((q) => {
      if (input.attemptType === 'rapid_fire') return q.category === 'rapid_fire' && (!input.setSlug || q.setSlug === input.setSlug);
      if (input.attemptType === 'practice' && input.category) return q.category === input.category;
      return true;
    }).slice(0, input.questionCount);
    const id = crypto.randomUUID();
    const now = Date.now();
    const dur = input.durationSeconds ?? (input.attemptType === 'rapid_fire' ? 240 : input.attemptType === 'mock' ? 900 : null);
    const rec = {
      id, userId, attemptType: input.attemptType, category: input.category ?? null, setSlug: input.setSlug ?? null,
      status: 'in_progress' as const, title: `${input.attemptType} session`, totalQuestions: qs.length,
      answeredCount: 0, skippedCount: 0, totalWordCount: 0,
      startedAt: new Date(now).toISOString(),
      expiresAt: dur ? new Date(now + dur * 1000).toISOString() : null,
      submittedAt: null, updatedAt: new Date(now).toISOString(),
      serverNow: new Date(now).toISOString(), remainingSeconds: dur, isExpired: false,
      improvementNotes: '',
      selfEval: { clarity: false, honesty: false, specificity: false, consistency: false, relevance: false, communication: false, supportingExamples: false, improvementIdentified: false },
      questions: qs, responses: [], rMap: new Map<string, InterviewResponseDTO>(),
    };
    this.attempts.set(id, rec);
    return { attempt: this.toDto(rec) };
  }

  async getAttempt(userId: string, attemptId: string) {
    this.maybeThrow();
    const a = this.attempts.get(attemptId);
    return !a || a.userId !== userId ? null : this.toDto(a);
  }

  async resumeAttempt(userId: string, attemptId: string) {
    const a = await this.getAttempt(userId, attemptId);
    if (!a) return { conflict: 'NOT_FOUND' as const };
    if (a.status !== 'submitted' && a.isExpired) return { conflict: 'ATTEMPT_EXPIRED' as const };
    return { attempt: a };
  }

  async saveResponse(userId: string, attemptId: string, input: SaveInterviewResponseInput) {
    this.maybeThrow();
    const a = this.attempts.get(attemptId);
    if (!a || a.userId !== userId) return { conflict: 'NOT_FOUND' as const };
    if (a.status === 'submitted') return { conflict: 'ALREADY_SUBMITTED' as const };
    if (isInterviewAttemptExpired(a.expiresAt, Date.now())) {
      a.status = 'expired';
      return { conflict: 'ATTEMPT_EXPIRED' as const };
    }
    if (!a.questions.some((q) => q.id === input.questionId)) return { conflict: 'QUESTION_NOT_IN_ATTEMPT' as const };
    const resp: InterviewResponseDTO = {
      ...input,
      wordCount: countInterviewWords(`${input.responseText} ${input.reasoningText}`),
      savedAt: new Date().toISOString(),
    };
    a.rMap.set(input.questionId, resp);
    a.answeredCount = Array.from(a.rMap.values()).filter((r) => !r.isSkipped && r.wordCount > 0).length;
    a.skippedCount = Array.from(a.rMap.values()).filter((r) => r.isSkipped).length;
    a.totalWordCount = Array.from(a.rMap.values()).reduce((s, r) => s + r.wordCount, 0);
    return { response: resp, answeredCount: a.answeredCount, skippedCount: a.skippedCount, totalWordCount: a.totalWordCount };
  }

  async submitAttempt(userId: string, attemptId: string, improvementNotes?: string, selfEval?: InterviewSelfEvalDTO) {
    this.maybeThrow();
    const a = this.attempts.get(attemptId);
    if (!a || a.userId !== userId) return { conflict: 'NOT_FOUND' as const };
    if (a.status === 'submitted') return { attempt: this.toDto(a), alreadySubmitted: true };
    if (isInterviewAttemptExpired(a.expiresAt, Date.now())) {
      a.status = 'expired';
      return { conflict: 'ATTEMPT_EXPIRED' as const };
    }
    a.status = 'submitted';
    a.submittedAt = new Date().toISOString();
    if (improvementNotes !== undefined) a.improvementNotes = improvementNotes;
    if (selfEval) a.selfEval = selfEval;
    return { attempt: this.toDto(a), alreadySubmitted: false };
  }

  async getReview(userId: string, attemptId: string): Promise<InterviewReviewDTO | null> {
    const attempt = await this.getAttempt(userId, attemptId);
    if (!attempt) return null;
    const answered = new Set(attempt.responses.filter((r) => !r.isSkipped && r.wordCount > 0).map((r) => r.questionId));
    return { disclaimer: INTERVIEW_DISCLAIMER, attempt, unansweredQuestionIds: attempt.questions.map((q) => q.id).filter((id) => !answered.has(id)) };
  }

  async updateSelfEval(userId: string, attemptId: string, input: UpdateInterviewSelfEvalInput) {
    this.maybeThrow();
    const a = this.attempts.get(attemptId);
    if (!a || a.userId !== userId) return { conflict: 'NOT_FOUND' as const };
    a.improvementNotes = input.improvementNotes;
    a.selfEval = input.selfEval;
    return { attempt: this.toDto(a) };
  }
}

function buildApp() {
  const interviewRepo = new InMemoryInterviewRepo();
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
    interviewRepo,
  });
  return { app, interviewRepo };
}

describe('Phase 16 — SSB Personal Interview & Conference API', () => {
  it('verifies Migration 007 seed UUID consistency, preflight checks, and forward/down parity', () => {
    const fwdPath = path.resolve(process.cwd(), '../../database/migrations/007_ssb_personal_interview.sql');
    const downPath = path.resolve(process.cwd(), '../../database/migrations/007_ssb_personal_interview.down.sql');
    const sql = fs.readFileSync(fwdPath, 'utf8');
    const downSql = fs.readFileSync(downPath, 'utf8');

    expect(sql).toContain('Migration 007 aborted: ssb_interview_questions id');
    expect(sql).toContain('ON CONFLICT (id) DO NOTHING');
    expect(sql).toContain('idx_ssb_interview_active_unique');

    for (const q of SEED_INTERVIEW_QUESTIONS) {
      expect(q.id).toMatch(UUID_REGEX);
      expect(sql).toContain(q.id);
    }

    const createdTables = [...sql.matchAll(/CREATE TABLE IF NOT EXISTS (\w+)/g)].map((m) => m[1]!);
    const createdIndexes = [...sql.matchAll(/CREATE (?:UNIQUE )?INDEX IF NOT EXISTS (\w+)/g)].map((m) => m[1]!);
    for (const tbl of createdTables) expect(downSql).toContain(`DROP TABLE IF EXISTS ${tbl};`);
    for (const idx of createdIndexes) expect(downSql).toContain(`DROP INDEX IF EXISTS ${idx};`);
  });

  it('enforces strict PIQ privacy, user isolation, revisions, and conference progress', async () => {
    const { app } = buildApp();
    // Never public
    expect((await request(app).get('/api/ssb/interview/piq')).status).toBe(401);
    expect((await request(app).put('/api/ssb/interview/piq').send({ sections: {} })).status).toBe(401);
    expect((await request(app).get('/api/ssb/interview/piq/revisions')).status).toBe(401);

    const userA = request.agent(app);
    const userB = request.agent(app);
    expect((await userA.post('/api/auth/register').send({ fullName: 'Int Alpha', email: 'ia@ssb.test', password: 'StrongPassword1' })).status).toBe(201);
    expect((await userB.post('/api/auth/register').send({ fullName: 'Int Bravo', email: 'ib@ssb.test', password: 'StrongPassword1' })).status).toBe(201);

    const saved = await userA.put('/api/ssb/interview/piq').send({
      sections: { personal_details: 'Private Alpha Entry', defence_motivation: 'Service and responsibility' },
      createRevision: true,
      revisionNote: 'Initial draft',
    });
    expect(saved.status).toBe(200);
    expect(saved.body.profile.revisionCount).toBe(1);

    // User B sees null (zero leakage!)
    const bPiq = await userB.get('/api/ssb/interview/piq');
    expect(bPiq.status).toBe(200);
    expect(bPiq.body.profile).toBeNull();
    expect((await userB.get('/api/ssb/interview/piq/revisions')).body.items).toHaveLength(0);

    // Finalize creates revision #2
    const fin = await userA.post('/api/ssb/interview/piq/finalize').send({
      sections: { future_goals: 'Earn commission honestly' },
    });
    expect(fin.status).toBe(200);
    expect(fin.body.profile.status).toBe('finalized');
    expect(fin.body.profile.revisionCount).toBe(2);

    // Conference progress scoped per user
    const confA = await userA.put('/api/ssb/interview/conference/progress').send({
      checklist: { reviewedPiq: true, calmCommunication: true },
      reflectionNotes: 'Calm and honest.',
    });
    expect(confA.status).toBe(200);
    expect(confA.body.progress.completionPct).toBe(40);
    expect((await userB.get('/api/ssb/interview/conference/progress')).body.progress.completionPct).toBe(0);
  });

  it('runs timed rapid-fire & mock lifecycle with expiry, idempotent submit, ownership & 503 mapping', async () => {
    const { app, interviewRepo } = buildApp();
    const userA = request.agent(app);
    const userB = request.agent(app);
    expect((await userA.post('/api/auth/register').send({ fullName: 'Mock A', email: 'ma@ssb.test', password: 'StrongPassword1' })).status).toBe(201);
    expect((await userB.post('/api/auth/register').send({ fullName: 'Mock B', email: 'mb@ssb.test', password: 'StrongPassword1' })).status).toBe(201);

    const start = await userA.post('/api/ssb/interview/attempts').send({
      attemptType: 'rapid_fire',
      setSlug: 'ciq-education-set',
      questionCount: 3,
    });
    expect(start.status).toBe(201);
    const attId = start.body.attempt.id as string;
    const q1 = start.body.attempt.questions[0].id as string;

    // Cross-user isolation
    expect((await userB.get(`/api/ssb/interview/attempts/${attId}`)).status).toBe(404);
    expect((await userB.put(`/api/ssb/interview/attempts/${attId}/responses`).send({ questionId: q1, responseText: 'steal' })).status).toBe(404);

    // Save & idempotent submit
    expect((await userA.put(`/api/ssb/interview/attempts/${attId}/responses`).send({ questionId: q1, responseText: 'Maths and Physics.' })).status).toBe(200);
    const sub1 = await userA.post(`/api/ssb/interview/attempts/${attId}/submit`).send({});
    expect(sub1.status).toBe(200);
    expect(sub1.body.alreadySubmitted).toBe(false);
    const sub2 = await userA.post(`/api/ssb/interview/attempts/${attId}/submit`).send({});
    expect(sub2.status).toBe(200);
    expect(sub2.body.alreadySubmitted).toBe(true);
    expect((await userA.put(`/api/ssb/interview/attempts/${attId}/responses`).send({ questionId: q1, responseText: 'edit' })).status).toBe(409);

    // Timed mock expiry enforcement
    const mockStart = await userA.post('/api/ssb/interview/attempts').send({ attemptType: 'mock', questionCount: 2 });
    const mockId = mockStart.body.attempt.id as string;
    interviewRepo.forceExpire(mockId);
    expect((await userA.post(`/api/ssb/interview/attempts/${mockId}/submit`).send({})).status).toBe(409);

    // Safe 503 DB error mapping
    const err = new Error('postgres://secret:pw@localhost:5432/cdsima') as Error & { code: string };
    err.code = 'ECONNREFUSED';
    interviewRepo.nextError = err;
    const dbErr = await userA.get('/api/ssb/interview/overview');
    expect(dbErr.status).toBe(503);
    expect(dbErr.body.error.code).toBe('DATABASE_UNAVAILABLE');
    expect(JSON.stringify(dbErr.body)).not.toContain('pw@localhost');
  });

});
