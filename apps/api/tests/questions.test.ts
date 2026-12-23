import crypto from 'node:crypto';
import {
  evaluateQuestionAnswer,
  type AuthenticatedUserDTO,
  type OptionLabel,
  type PaginatedQuestionsDTO,
  type QuestionAnswerReviewDTO,
  type QuestionAttemptDTO,
  type QuestionDetailDTO,
  type QuestionFilterInput,
  type QuestionSummaryDTO,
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
import type { QuestionRepository } from '../src/modules/questions/questionRepository.js';

const TEST_SECRET = 'phase11_questions_test_secret_at_least_32_characters';

interface SeedQuestion extends QuestionDetailDTO {
  correctOption: OptionLabel;
  explanationMarkdown: string;
  shortcutMarkdown: string | null;
  commonMistakeNote: string | null;
}

class InMemoryQuestionHarness implements AuthRepository, QuestionRepository {
  private readonly users = new Map<string, StoredUserRecord>();
  private readonly byEmail = new Map<string, string>();
  public readonly questions: SeedQuestion[] = [];
  private readonly bookmarks = new Map<string, Set<string>>();
  private readonly attempts = new Map<string, QuestionAttemptDTO[]>();
  public nextError: Error | null = null;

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

  private maybeThrow() {
    if (this.nextError) {
      const e = this.nextError;
      this.nextError = null;
      throw e;
    }
  }

  async listQuestions(filter: QuestionFilterInput, viewerUserId?: string): Promise<PaginatedQuestionsDTO> {
    this.maybeThrow();
    const bmSet = viewerUserId ? this.bookmarks.get(viewerUserId) : undefined;
    let filtered = this.questions.filter((q) => {
      if (filter.subject && q.subjectSlug !== filter.subject) return false;
      if (filter.topic && q.topicSlug !== filter.topic) return false;
      if (filter.sourceType && q.sourceType !== filter.sourceType) return false;
      if (filter.examYear !== undefined && q.examYear !== filter.examYear) return false;
      if (filter.examSession && q.examSession !== filter.examSession) return false;
      if (filter.academyScope && q.academyScope !== filter.academyScope) return false;
      if (filter.difficulty && q.difficulty !== filter.difficulty) return false;
      if (filter.q) {
        const needle = filter.q.toLowerCase();
        if (!q.stemMarkdown.toLowerCase().includes(needle) && !q.topicName.toLowerCase().includes(needle)) {
          return false;
        }
      }
      return true;
    });

    if (filter.sort === 'year_desc') {
      filtered = [...filtered].sort((a, b) => (b.examYear ?? 0) - (a.examYear ?? 0));
    } else if (filter.sort === 'year_asc') {
      filtered = [...filtered].sort((a, b) => (a.examYear ?? 9999) - (b.examYear ?? 9999));
    }

    const total = filtered.length;
    const start = (filter.page - 1) * filter.limit;
    const pageItems: QuestionSummaryDTO[] = filtered.slice(start, start + filter.limit).map((q) => ({
      id: q.id,
      subjectSlug: q.subjectSlug,
      subjectName: q.subjectName,
      topicSlug: q.topicSlug,
      topicName: q.topicName,
      sourceType: q.sourceType,
      examYear: q.examYear,
      examSession: q.examSession,
      academyScope: q.academyScope,
      difficulty: q.difficulty,
      stemMarkdown: q.stemMarkdown,
      marks: q.marks,
      negativeMarks: q.negativeMarks,
      estimatedSeconds: q.estimatedSeconds,
      verificationStatus: q.verificationStatus,
      sourceReference: q.sourceReference,
      isBookmarked: bmSet ? bmSet.has(q.id) : false,
    }));

    return {
      items: pageItems,
      page: filter.page,
      limit: filter.limit,
      total,
      totalPages: total === 0 ? 0 : Math.ceil(total / filter.limit),
    };
  }

  async getQuestionDetail(questionId: string, viewerUserId?: string): Promise<QuestionDetailDTO | null> {
    this.maybeThrow();
    const q = this.questions.find((item) => item.id === questionId);
    if (!q) return null;
    const bmSet = viewerUserId ? this.bookmarks.get(viewerUserId) : undefined;
    return {
      id: q.id,
      subjectSlug: q.subjectSlug,
      subjectName: q.subjectName,
      topicSlug: q.topicSlug,
      topicName: q.topicName,
      sourceType: q.sourceType,
      examYear: q.examYear,
      examSession: q.examSession,
      academyScope: q.academyScope,
      difficulty: q.difficulty,
      stemMarkdown: q.stemMarkdown,
      marks: q.marks,
      negativeMarks: q.negativeMarks,
      estimatedSeconds: q.estimatedSeconds,
      verificationStatus: q.verificationStatus,
      sourceReference: q.sourceReference,
      isBookmarked: bmSet ? bmSet.has(q.id) : false,
      options: q.options,
    };
  }

  async evaluateAndRecordAttempt(params: {
    questionId: string;
    selectedOption: OptionLabel | null;
    timeSpentSeconds: number;
    userId?: string;
  }): Promise<QuestionAnswerReviewDTO | null> {
    this.maybeThrow();
    const q = this.questions.find((item) => item.id === params.questionId);
    if (!q) return null;
    const ev = evaluateQuestionAnswer({
      selectedOption: params.selectedOption,
      correctOption: q.correctOption,
      marks: q.marks,
      negativeMarks: q.negativeMarks,
    });
    let attemptId: string | undefined;
    let attemptedAt: string | undefined;
    if (params.userId) {
      attemptId = crypto.randomUUID();
      attemptedAt = new Date().toISOString();
      const list = this.attempts.get(params.userId) ?? [];
      list.unshift({
        id: attemptId,
        questionId: q.id,
        subjectSlug: q.subjectSlug,
        topicName: q.topicName,
        sourceType: q.sourceType,
        examYear: q.examYear,
        examSession: q.examSession,
        stemPreview: q.stemMarkdown,
        selectedOption: params.selectedOption,
        correctOption: q.correctOption,
        isCorrect: ev.isCorrect,
        marksAwarded: ev.marksAwarded,
        timeSpentSeconds: params.timeSpentSeconds,
        attemptedAt,
      });
      this.attempts.set(params.userId, list);
    }
    return {
      questionId: q.id,
      selectedOption: params.selectedOption,
      correctOption: q.correctOption,
      isCorrect: ev.isCorrect,
      marksAwarded: ev.marksAwarded,
      explanationMarkdown: q.explanationMarkdown,
      shortcutMarkdown: q.shortcutMarkdown,
      commonMistakeNote: q.commonMistakeNote,
      ...(attemptId ? { attemptId } : {}),
      ...(attemptedAt ? { attemptedAt } : {}),
    };
  }

  async listBookmarkedQuestions(userId: string): Promise<QuestionSummaryDTO[]> {
    this.maybeThrow();
    const set = this.bookmarks.get(userId);
    if (!set) return [];
    const list = await this.listQuestions({ page: 1, limit: 50, sort: 'year_desc' }, userId);
    return list.items.filter((item) => set.has(item.id));
  }

  async setBookmark(userId: string, questionId: string, bookmarked: boolean): Promise<boolean> {
    this.maybeThrow();
    if (!this.questions.some((q) => q.id === questionId)) return false;
    const set = this.bookmarks.get(userId) ?? new Set<string>();
    if (bookmarked) set.add(questionId);
    else set.delete(questionId);
    this.bookmarks.set(userId, set);
    return true;
  }

  async listUserAttempts(userId: string, limit: number): Promise<QuestionAttemptDTO[]> {
    this.maybeThrow();
    return (this.attempts.get(userId) ?? []).slice(0, limit);
  }
}

function makeSeedQuestions(): SeedQuestion[] {
  return [
    {
      id: 'q-math-1',
      subjectSlug: 'mathematics',
      subjectName: 'Elementary Mathematics',
      topicSlug: 'trigonometry',
      topicName: 'Trigonometry',
      sourceType: 'official_pyq',
      examYear: 2024,
      examSession: 'I',
      academyScope: 'IMA',
      difficulty: 'cds_level',
      stemMarkdown: 'Sample verified PYQ record for trigonometry test.',
      marks: 1,
      negativeMarks: 0.3333,
      estimatedSeconds: 60,
      verificationStatus: 'verified',
      sourceReference: 'Unit Test Fixture (CDS I 2024)',
      options: [
        { label: 'A', text: '0' },
        { label: 'B', text: '1' },
        { label: 'C', text: '2' },
        { label: 'D', text: '3' },
      ],
      correctOption: 'B',
      explanationMarkdown: 'sin^2 + cos^2 = 1.',
      shortcutMarkdown: 'Use fundamental identity.',
      commonMistakeNote: 'Do not confuse with tan^2.',
    },
    {
      id: 'q-eng-1',
      subjectSlug: 'english',
      subjectName: 'English',
      topicSlug: 'spotting-errors',
      topicName: 'Spotting Errors',
      sourceType: 'practice',
      examYear: null,
      examSession: null,
      academyScope: 'ALL',
      difficulty: 'intermediate',
      stemMarkdown: 'Practice grammar question on subject-verb agreement.',
      marks: 0.8333,
      negativeMarks: 0.2778,
      estimatedSeconds: 45,
      verificationStatus: 'content_completed',
      sourceReference: 'CDSIMA Original Practice Fixture',
      options: [
        { label: 'A', text: 'is' },
        { label: 'B', text: 'are' },
        { label: 'C', text: 'were' },
        { label: 'D', text: 'have' },
      ],
      correctOption: 'A',
      explanationMarkdown: 'Singular subject takes singular verb.',
      shortcutMarkdown: null,
      commonMistakeNote: null,
    },
    {
      id: 'q-gk-1',
      subjectSlug: 'gk',
      subjectName: 'General Knowledge',
      topicSlug: 'indian-polity',
      topicName: 'Indian Polity',
      sourceType: 'official_pyq',
      examYear: 2023,
      examSession: 'II',
      academyScope: 'OTA',
      difficulty: 'basic',
      stemMarkdown: 'Sample verified PYQ record on constitutional articles.',
      marks: 0.8333,
      negativeMarks: 0.2778,
      estimatedSeconds: 40,
      verificationStatus: 'verified',
      sourceReference: 'Unit Test Fixture (CDS II 2023)',
      options: [
        { label: 'A', text: 'Article 14' },
        { label: 'B', text: 'Article 19' },
        { label: 'C', text: 'Article 21' },
        { label: 'D', text: 'Article 32' },
      ],
      correctOption: 'D',
      explanationMarkdown: 'Article 32 covers constitutional remedies.',
      shortcutMarkdown: null,
      commonMistakeNote: null,
    },
  ];
}

function buildHarness(withSeed = true) {
  const repo = new InMemoryQuestionHarness();
  if (withSeed) repo.questions.push(...makeSeedQuestions());
  const sessionStore = new InMemorySessionStore();
  const app = createApp({
    webOrigin: 'http://localhost:5173',
    checkDatabase: async () => true,
    aiConfigured: false,
    sessionSecret: TEST_SECRET,
    isProduction: false,
    authRepo: repo,
    sessionStore,
    questionRepo: repo,
  });
  return { app, repo, sessionStore };
}

describe('Phase 11 — PYQ & Question Bank API', () => {
  it('filters by subject, topic, sourceType, examYear, session, and supports pagination', async () => {
    const { app } = buildHarness();

    const pyqOnly = await request(app).get('/api/questions?sourceType=official_pyq');
    expect(pyqOnly.status).toBe(200);
    expect(pyqOnly.body.total).toBe(2);
    expect(pyqOnly.body.items[0].examYear).toBe(2024);

    const practiceOnly = await request(app).get('/api/questions?sourceType=practice');
    expect(practiceOnly.status).toBe(200);
    expect(practiceOnly.body.total).toBe(1);
    expect(practiceOnly.body.items[0].subjectSlug).toBe('english');

    const math2024 = await request(app).get(
      '/api/questions?subject=mathematics&topic=trigonometry&examYear=2024&examSession=I',
    );
    expect(math2024.status).toBe(200);
    expect(math2024.body.total).toBe(1);
    expect(math2024.body.items[0].id).toBe('q-math-1');

    const paged = await request(app).get('/api/questions?limit=1&page=2&sort=year_desc');
    expect(paged.status).toBe(200);
    expect(paged.body.items).toHaveLength(1);
    expect(paged.body.totalPages).toBe(3);
  });

  it('returns empty dataset cleanly and rejects invalid query inputs', async () => {
    const empty = buildHarness(false);
    const res = await request(empty.app).get('/api/questions');
    expect(res.status).toBe(200);
    expect(res.body.items).toEqual([]);
    expect(res.body.total).toBe(0);
    expect(res.body.totalPages).toBe(0);

    const { app } = buildHarness();
    expect((await request(app).get('/api/questions?limit=99')).status).toBe(400);
    expect((await request(app).get('/api/questions?sort=hacked')).status).toBe(400);
    expect((await request(app).get('/api/questions?subject=history')).status).toBe(400);
    expect((await request(app).get('/api/questions/%20%20')).status).toBe(400);
  });

  it('hides correct answers on detail GET and evaluates answers with explanations', async () => {
    const { app } = buildHarness();

    const detail = await request(app).get('/api/questions/q-math-1');
    expect(detail.status).toBe(200);
    expect(detail.body.question.options).toHaveLength(4);
    expect(detail.body.question.correctOption).toBeUndefined();

    const correct = await request(app)
      .post('/api/questions/q-math-1/evaluate')
      .send({ selectedOption: 'B', timeSpentSeconds: 30 });
    expect(correct.status).toBe(200);
    expect(correct.body.review.isCorrect).toBe(true);
    expect(correct.body.review.marksAwarded).toBe(1);
    expect(correct.body.review.explanationMarkdown).toContain('sin^2');

    const wrong = await request(app)
      .post('/api/questions/q-math-1/evaluate')
      .send({ selectedOption: 'A', timeSpentSeconds: 20 });
    expect(wrong.status).toBe(200);
    expect(wrong.body.review.isCorrect).toBe(false);
    expect(wrong.body.review.marksAwarded).toBe(-0.3333);

    const badPayload = await request(app)
      .post('/api/questions/q-math-1/evaluate')
      .send({ selectedOption: 'Z' });
    expect(badPayload.status).toBe(400);
  });

  it('requires auth for bookmarks and attempt history and enforces strict user isolation', async () => {
    const { app } = buildHarness();

    expect((await request(app).get('/api/questions/me/bookmarks')).status).toBe(401);
    expect((await request(app).get('/api/questions/me/attempts')).status).toBe(401);
    expect((await request(app).post('/api/questions/q-math-1/bookmark')).status).toBe(401);

    const userA = request.agent(app);
    const userB = request.agent(app);
    const regA = await userA
      .post('/api/auth/register')
      .send({ fullName: 'User Alpha', email: 'a@test.com', password: 'Password123' });
    const regB = await userB
      .post('/api/auth/register')
      .send({ fullName: 'User Bravo', email: 'b@test.com', password: 'Password123' });
    expect(regA.status).toBe(201);
    expect(regB.status).toBe(201);

    // CSRF protection remains enforced on authenticated state-changing bookmark route
    const csrfBlocked = await userA
      .post('/api/questions/q-math-1/bookmark')
      .set('Origin', 'https://evil.example.com');
    expect(csrfBlocked.status).toBe(403);
    expect(csrfBlocked.body.error.code).toBe('CSRF_ORIGIN_MISMATCH');

    expect((await userA.post('/api/questions/q-math-1/bookmark')).status).toBe(200);
    expect((await userA.get('/api/questions/me/bookmarks')).body.items).toHaveLength(1);
    expect((await userB.get('/api/questions/me/bookmarks')).body.items).toHaveLength(0);

    await userA.post('/api/questions/q-math-1/evaluate').send({ selectedOption: 'B', timeSpentSeconds: 18 });
    expect((await userA.get('/api/questions/me/attempts')).body.items).toHaveLength(1);
    expect((await userB.get('/api/questions/me/attempts')).body.items).toHaveLength(0);

    expect((await userA.delete('/api/questions/q-math-1/bookmark')).status).toBe(200);
    expect((await userA.get('/api/questions/me/bookmarks')).body.items).toHaveLength(0);
  });

  it('maps database unavailability errors to 503 DATABASE_UNAVAILABLE safely', async () => {
    const { app, repo } = buildHarness();
    const err = new Error('postgres://secret:pass@localhost:5432/cdsima') as Error & { code: string };
    err.code = 'ECONNREFUSED';
    repo.nextError = err;

    const res = await request(app).get('/api/questions');
    expect(res.status).toBe(503);
    expect(res.body.error.code).toBe('DATABASE_UNAVAILABLE');
    expect(JSON.stringify(res.body)).not.toContain('pass@localhost');
  });
});
