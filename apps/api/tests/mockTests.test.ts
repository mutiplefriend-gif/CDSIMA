import crypto from 'node:crypto';
import {
  computeRemainingSeconds,
  evaluateTestAttempt,
  mockTestFilterSchema,
  saveAttemptAnswerSchema,
  submitAttemptSchema,
  type ActiveAttemptDTO,
  type AttemptAnswerStateDTO,
  type AttemptHistoryItemDTO,
  type AuthenticatedUserDTO,
  type MockTestDetailDTO,
  type MockTestFilterInput,
  type MockTestResultDTO,
  type MockTestReviewItemDTO,
  type OptionLabel,
  type PaginatedMockTestsDTO,
  type SaveAttemptAnswerInput,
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
  buildPerformanceBreakdown,
  type MockTestRepository,
} from '../src/modules/mockTests/mockTestRepository.js';

const TEST_SECRET = 'phase12_mock_tests_secret_at_least_32_characters_long';

interface SeedAttempt {
  id: string;
  userId: string;
  testId: string;
  status: 'in_progress' | 'submitted' | 'expired';
  startedAt: string;
  expiresAt: string;
  submittedAt: string | null;
  answers: Map<string, AttemptAnswerStateDTO>;
  result: MockTestResultDTO | null;
}

class InMemoryMockTestHarness implements AuthRepository, MockTestRepository {
  private readonly users = new Map<string, StoredUserRecord>();
  private readonly byEmail = new Map<string, string>();
  public readonly attempts = new Map<string, SeedAttempt>();
  public nextError: Error | null = null;

  public readonly testDef: MockTestDetailDTO = {
    id: 'test-mini-1',
    slug: 'cds-mini-demo',
    title: 'CDS Mini Practice Test (Demo)',
    description: 'Short practice test using original demo items.',
    category: 'sectional',
    academyTarget: 'IMA',
    durationSeconds: 300,
    totalMarks: 2,
    negativeMarkingFactor: 1 / 3,
    totalQuestions: 2,
    isOfficialProvenance: false,
    sourceReference: 'CDSIMA Demo Fixture',
    sections: [
      { id: 'sec-math', name: 'Mathematics', subjectSlug: 'mathematics', questionCount: 1, displayOrder: 1 },
      { id: 'sec-eng', name: 'English', subjectSlug: 'english', questionCount: 1, displayOrder: 2 },
    ],
    instructions: ['Each correct answer awards +1 mark.', 'Each incorrect answer deducts 1/3 mark.'],
  };

  public readonly questions = [
    {
      questionId: 'q1',
      questionOrder: 1,
      sectionId: 'sec-math',
      sectionName: 'Mathematics',
      subjectSlug: 'mathematics' as const,
      subjectName: 'Elementary Mathematics',
      topicName: 'Trigonometry',
      sourceType: 'practice' as const,
      stemMarkdown: 'sin^2 + cos^2 = ?',
      marks: 1,
      negativeMarkingFactor: 1 / 3,
      options: [
        { label: 'A' as OptionLabel, text: '0' },
        { label: 'B' as OptionLabel, text: '1' },
        { label: 'C' as OptionLabel, text: '2' },
        { label: 'D' as OptionLabel, text: '3' },
      ],
      correctOption: 'B' as OptionLabel,
      explanationMarkdown: 'Fundamental identity equals 1.',
      shortcutMarkdown: null,
      commonMistakeNote: null,
    },
    {
      questionId: 'q2',
      questionOrder: 2,
      sectionId: 'sec-eng',
      sectionName: 'English',
      subjectSlug: 'english' as const,
      subjectName: 'English',
      topicName: 'Grammar',
      sourceType: 'practice' as const,
      stemMarkdown: 'Neither the officer nor the cadets ___ ready.',
      marks: 1,
      negativeMarkingFactor: 1 / 3,
      options: [
        { label: 'A' as OptionLabel, text: 'is' },
        { label: 'B' as OptionLabel, text: 'are' },
        { label: 'C' as OptionLabel, text: 'was' },
        { label: 'D' as OptionLabel, text: 'has' },
      ],
      correctOption: 'B' as OptionLabel,
      explanationMarkdown: 'Rule of proximity uses plural verb.',
      shortcutMarkdown: null,
      commonMistakeNote: null,
    },
  ];

  private maybeThrow() {
    if (this.nextError) {
      const e = this.nextError;
      this.nextError = null;
      throw e;
    }
  }

  async findByEmail(email: string): Promise<StoredUserRecord | null> {
    const id = this.byEmail.get(email.toLowerCase());
    return id ? this.users.get(id) ?? null : null;
  }
  async findById(id: string): Promise<StoredUserRecord | null> {
    return this.users.get(id) ?? null;
  }
  async createUser(params: CreateUserParams): Promise<AuthenticatedUserDTO> {
    const id = crypto.randomUUID();
    const createdAt = new Date().toISOString();
    const email = params.email.toLowerCase();
    const rec: StoredUserRecord = {
      id,
      email,
      passwordHash: params.passwordHash,
      fullName: params.fullName,
      role: params.role,
      targetAcademy: params.targetAcademy,
      isActive: true,
      createdAt,
    };
    this.users.set(id, rec);
    this.byEmail.set(email, id);
    return { id, email, fullName: rec.fullName, role: rec.role, targetAcademy: rec.targetAcademy, isActive: true, createdAt };
  }
  async updatePassword(userId: string, hash: string): Promise<void> {
    const u = this.users.get(userId);
    if (u) u.passwordHash = hash;
  }
  async updatePasswordAndRevokeSessions(userId: string, hash: string): Promise<void> {
    await this.updatePassword(userId, hash);
  }
  async updateLastLogin(): Promise<void> {}

  async listTests(_filter: MockTestFilterInput): Promise<PaginatedMockTestsDTO> {
    this.maybeThrow();
    return { items: [this.testDef], page: 1, limit: 10, total: 1, totalPages: 1 };
  }
  async getTestDetail(testId: string): Promise<MockTestDetailDTO | null> {
    this.maybeThrow();
    return testId === this.testDef.id ? this.testDef : null;
  }
  async startOrResumeAttempt(userId: string, testId: string): Promise<ActiveAttemptDTO | null> {
    this.maybeThrow();
    if (testId !== this.testDef.id) return null;
    for (const a of this.attempts.values()) {
      if (a.userId === userId && a.testId === testId && a.status === 'in_progress') {
        return this.getActiveAttempt(userId, a.id);
      }
    }
    const id = crypto.randomUUID();
    const now = Date.now();
    this.attempts.set(id, {
      id,
      userId,
      testId,
      status: 'in_progress',
      startedAt: new Date(now).toISOString(),
      expiresAt: new Date(now + this.testDef.durationSeconds * 1000).toISOString(),
      submittedAt: null,
      answers: new Map(),
      result: null,
    });
    return this.getActiveAttempt(userId, id);
  }
  async getActiveAttempt(userId: string, attemptId: string): Promise<ActiveAttemptDTO | null> {
    this.maybeThrow();
    const a = this.attempts.get(attemptId);
    if (!a || a.userId !== userId) return null;
    const nowMs = Date.now();
    return {
      id: a.id,
      testId: a.testId,
      testTitle: this.testDef.title,
      status: a.status,
      startedAt: a.startedAt,
      expiresAt: a.expiresAt,
      serverNow: new Date(nowMs).toISOString(),
      remainingSeconds: a.status === 'in_progress' ? computeRemainingSeconds(a.expiresAt, nowMs) : 0,
      durationSeconds: this.testDef.durationSeconds,
      totalMarks: this.testDef.totalMarks,
      negativeMarkingFactor: this.testDef.negativeMarkingFactor,
      sections: this.testDef.sections,
      questions: this.questions.map((q) => ({
        questionId: q.questionId,
        questionOrder: q.questionOrder,
        sectionId: q.sectionId,
        sectionName: q.sectionName,
        subjectSlug: q.subjectSlug,
        topicName: q.topicName,
        sourceType: q.sourceType,
        stemMarkdown: q.stemMarkdown,
        marks: q.marks,
        negativeMarkingFactor: q.negativeMarkingFactor,
        options: q.options,
      })),
      answers: Array.from(a.answers.values()),
    };
  }
  async saveAnswer(userId: string, attemptId: string, input: SaveAttemptAnswerInput) {
    this.maybeThrow();
    const a = this.attempts.get(attemptId);
    if (!a || a.userId !== userId) return { conflict: 'NOT_FOUND' as const };
    if (a.status !== 'in_progress') return { conflict: 'ALREADY_SUBMITTED' as const };
    if (Date.parse(a.expiresAt) <= Date.now()) return { conflict: 'EXPIRED' as const };
    if (!this.questions.some((q) => q.questionId === input.questionId)) {
      return { conflict: 'INVALID_QUESTION' as const };
    }
    const saved: AttemptAnswerStateDTO = { ...input };
    a.answers.set(input.questionId, saved);
    return { answer: saved };
  }
  async submitAttempt(userId: string, attemptId: string, reason: 'manual' | 'timeout') {
    this.maybeThrow();
    const a = this.attempts.get(attemptId);
    if (!a || a.userId !== userId) return null;
    if (a.status !== 'in_progress' && a.result) {
      return { result: a.result, alreadySubmitted: true };
    }
    const status =
      reason === 'timeout' || Date.parse(a.expiresAt) <= Date.now() ? 'expired' : 'submitted';
    const scored = evaluateTestAttempt(
      this.questions.map((q) => ({
        questionId: q.questionId,
        marks: q.marks,
        negativeMarkingFactor: q.negativeMarkingFactor,
        correctOption: q.correctOption,
        selectedOption: a.answers.get(q.questionId)?.selectedOption ?? null,
        timeSpentSeconds: a.answers.get(q.questionId)?.timeSpentSeconds ?? 0,
      })),
    );
    const outMap = new Map(scored.perQuestion.map((p) => [p.questionId, p]));
    const subjectBreakdown = buildPerformanceBreakdown(
      this.questions.map((q) => ({
        key: q.subjectSlug,
        label: q.subjectName,
        marks: q.marks,
        outcome: outMap.get(q.questionId)!.outcome,
        marksAwarded: outMap.get(q.questionId)!.marksAwarded,
      })),
    );
    const submittedAt = new Date().toISOString();
    a.status = status;
    a.submittedAt = submittedAt;
    a.result = {
      attemptId: a.id,
      testId: a.testId,
      testTitle: this.testDef.title,
      status,
      submittedAt,
      totalQuestions: scored.totalQuestions,
      attemptedCount: scored.attemptedCount,
      correctCount: scored.correctCount,
      incorrectCount: scored.incorrectCount,
      unattemptedCount: scored.unattemptedCount,
      rawScore: scored.rawScore,
      maxScore: scored.maxScore,
      accuracyPct: scored.accuracyPct,
      attemptPct: scored.totalQuestions > 0 ? Math.round((scored.attemptedCount / scored.totalQuestions) * 10000) / 100 : 0,
      totalTimeSeconds: scored.totalTimeSeconds,
      avgSecondsPerQuestion: scored.avgSecondsPerQuestion,
      subjectBreakdown,
      sectionBreakdown: subjectBreakdown,
    };
    return { result: a.result, alreadySubmitted: false };
  }
  async getAttemptResult(userId: string, attemptId: string): Promise<MockTestResultDTO | null> {
    this.maybeThrow();
    const a = this.attempts.get(attemptId);
    if (!a || a.userId !== userId) return null;
    return a.result;
  }
  async getAttemptReview(userId: string, attemptId: string): Promise<MockTestReviewItemDTO[] | null> {
    this.maybeThrow();
    const a = this.attempts.get(attemptId);
    if (!a || a.userId !== userId || a.status === 'in_progress') return null;
    return this.questions.map((q) => {
      const sel = a.answers.get(q.questionId)?.selectedOption ?? null;
      const outcome = sel === null ? 'unattempted' : sel === q.correctOption ? 'correct' : 'incorrect';
      return {
        questionId: q.questionId,
        questionOrder: q.questionOrder,
        sectionName: q.sectionName,
        subjectSlug: q.subjectSlug,
        topicName: q.topicName,
        stemMarkdown: q.stemMarkdown,
        options: q.options,
        selectedOption: sel,
        correctOption: q.correctOption,
        outcome,
        marksAwarded: outcome === 'correct' ? 1 : outcome === 'incorrect' ? -0.33 : 0,
        explanationMarkdown: q.explanationMarkdown,
        shortcutMarkdown: q.shortcutMarkdown,
        commonMistakeNote: q.commonMistakeNote,
      };
    });
  }
  async listAttemptHistory(userId: string, limit: number): Promise<AttemptHistoryItemDTO[]> {
    this.maybeThrow();
    return Array.from(this.attempts.values())
      .filter((a) => a.userId === userId)
      .slice(0, limit)
      .map((a) => ({
        attemptId: a.id,
        testId: a.testId,
        testTitle: this.testDef.title,
        status: a.status,
        startedAt: a.startedAt,
        submittedAt: a.submittedAt,
        rawScore: a.result?.rawScore ?? null,
        maxScore: this.testDef.totalMarks,
        accuracyPct: a.result?.accuracyPct ?? null,
      }));
  }
}

function buildApp() {
  const repo = new InMemoryMockTestHarness();
  const sessionStore = new InMemorySessionStore();
  const app = createApp({
    webOrigin: 'http://localhost:5173',
    checkDatabase: async () => true,
    aiConfigured: false,
    sessionSecret: TEST_SECRET,
    isProduction: false,
    authRepo: repo,
    sessionStore,
    mockTestRepo: repo,
  });
  return { app, repo };
}

describe('Phase 12 — Mock Test Engine API', () => {
  it('verifies @cdsima/shared exports all required mock test schemas and timer helper', () => {
    expect(typeof mockTestFilterSchema?.safeParse).toBe('function');
    expect(typeof saveAttemptAnswerSchema?.safeParse).toBe('function');
    expect(typeof submitAttemptSchema?.safeParse).toBe('function');
    expect(typeof computeRemainingSeconds).toBe('function');
    const now = Date.now();
    expect(computeRemainingSeconds(new Date(now + 60_000).toISOString(), now)).toBe(60);
    expect(computeRemainingSeconds(new Date(now - 5_000).toISOString(), now)).toBe(0);
  });

  it('supports catalogue, instructions, full attempt lifecycle, scoring, review, and duplicate submit protection', async () => {
    const { app } = buildApp();
    const userA = request.agent(app);
    const regA = await userA
      .post('/api/auth/register')
      .send({ fullName: 'Cadet Alpha', email: 'alpha@mock.test', password: 'StrongPassword1' });
    expect(regA.status).toBe(201);

    // Public catalogue & detail
    expect((await request(app).get('/api/mock-tests')).status).toBe(200);
    expect((await request(app).get('/api/mock-tests/test-mini-1')).status).toBe(200);

    // Start attempt — active payload must NOT leak correctOption
    const started = await userA.post('/api/mock-tests/test-mini-1/attempts');
    expect(started.status).toBe(201);
    const attemptId = started.body.attempt.id as string;
    expect(started.body.attempt.questions[0].correctOption).toBeUndefined();

    // Review blocked while in_progress
    expect((await userA.get(`/api/mock-tests/attempts/${attemptId}/review`)).status).toBe(403);

    // Save correct answer on q1, wrong on q2 marked for review
    expect(
      (
        await userA.put(`/api/mock-tests/attempts/${attemptId}/answers`).send({
          questionId: 'q1',
          selectedOption: 'B',
          isMarkedForReview: false,
          isVisited: true,
          timeSpentSeconds: 20,
        })
      ).status,
    ).toBe(200);
    expect(
      (
        await userA.put(`/api/mock-tests/attempts/${attemptId}/answers`).send({
          questionId: 'q2',
          selectedOption: 'A',
          isMarkedForReview: true,
          isVisited: true,
          timeSpentSeconds: 30,
        })
      ).status,
    ).toBe(200);

    // Manual submit
    const submit1 = await userA
      .post(`/api/mock-tests/attempts/${attemptId}/submit`)
      .send({ reason: 'manual' });
    expect(submit1.status).toBe(200);
    expect(submit1.body.alreadySubmitted).toBe(false);
    expect(submit1.body.result.correctCount).toBe(1);
    expect(submit1.body.result.incorrectCount).toBe(1);
    expect(submit1.body.result.rawScore).toBe(0.67);
    expect(submit1.body.result.subjectBreakdown).toHaveLength(2);

    // Duplicate submit is idempotent and does not re-score
    const submit2 = await userA
      .post(`/api/mock-tests/attempts/${attemptId}/submit`)
      .send({ reason: 'manual' });
    expect(submit2.status).toBe(200);
    expect(submit2.body.alreadySubmitted).toBe(true);

    // Cannot modify submitted attempt
    const afterSubmit = await userA.put(`/api/mock-tests/attempts/${attemptId}/answers`).send({
      questionId: 'q1',
      selectedOption: 'A',
      isMarkedForReview: false,
      isVisited: true,
      timeSpentSeconds: 5,
    });
    expect(afterSubmit.status).toBe(409);

    // Review available after submission
    const review = await userA.get(`/api/mock-tests/attempts/${attemptId}/review`);
    expect(review.status).toBe(200);
    expect(review.body.items).toHaveLength(2);
    expect(review.body.items[0].correctOption).toBe('B');
  });

  it('enforces auth, strict user isolation, server timeout auto-submit, and 503 DB error mapping', async () => {
    const { app, repo } = buildApp();
    expect((await request(app).post('/api/mock-tests/test-mini-1/attempts')).status).toBe(401);
    expect((await request(app).get('/api/mock-tests/attempts/me')).status).toBe(401);

    const userA = request.agent(app);
    const userB = request.agent(app);
    expect(
      (await userA.post('/api/auth/register').send({ fullName: 'Alpha One', email: 'a1@mock.test', password: 'StrongPassword1' })).status,
    ).toBe(201);
    expect(
      (await userB.post('/api/auth/register').send({ fullName: 'Bravo Two', email: 'b2@mock.test', password: 'StrongPassword1' })).status,
    ).toBe(201);

    const startA = await userA.post('/api/mock-tests/test-mini-1/attempts');
    expect(startA.status).toBe(201);
    const attemptAId = startA.body.attempt.id as string;
    expect(typeof attemptAId).toBe('string');

    // User B cannot access, modify, or submit User A's attempt
    expect((await userB.get(`/api/mock-tests/attempts/${attemptAId}`)).status).toBe(404);
    expect(
      (
        await userB.put(`/api/mock-tests/attempts/${attemptAId}/answers`).send({
          questionId: 'q1',
          selectedOption: 'A',
          isMarkedForReview: false,
          isVisited: true,
          timeSpentSeconds: 1,
        })
      ).status,
    ).toBe(404);
    expect((await userB.post(`/api/mock-tests/attempts/${attemptAId}/submit`).send({})).status).toBe(404);
    expect((await userB.get('/api/mock-tests/attempts/me')).body.items).toHaveLength(0);

    // Expire attempt server-side -> GET auto-submits as expired
    repo.attempts.get(attemptAId)!.expiresAt = new Date(Date.now() - 5000).toISOString();
    const expiredRes = await userA.get(`/api/mock-tests/attempts/${attemptAId}`);
    expect(expiredRes.status).toBe(200);
    expect(expiredRes.body.autoSubmitted).toBe(true);
    expect(expiredRes.body.attempt.status).toBe('expired');

    // DB connectivity error returns 503 DATABASE_UNAVAILABLE
    const err = new Error('postgres://secret:pass@localhost:5432/cdsima') as Error & { code: string };
    err.code = 'ECONNREFUSED';
    repo.nextError = err;
    const dbRes = await request(app).get('/api/mock-tests');
    expect(dbRes.status).toBe(503);
    expect(dbRes.body.error.code).toBe('DATABASE_UNAVAILABLE');
    expect(JSON.stringify(dbRes.body)).not.toContain('pass@localhost');
  });
});
