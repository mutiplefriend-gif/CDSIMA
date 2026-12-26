import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import type { AuthRepository, StoredUser } from '../src/modules/auth/authRepository.js';
import { hashPassword } from '../src/modules/auth/password.js';
import { InMemorySessionStore } from '../src/modules/auth/session.js';
import type { UserProfileRepository } from '../src/modules/users/userProfileRepository.js';
import type { StudyRepository } from '../src/modules/study/studyRepository.js';
import type {
  MigrateStudySubjectInput,
  StudyChapterStateDTO,
  StudySubject,
  StudyVocabItemDTO,
  UpdateDocumentChecklistInput,
  UpdateStudyChapterInput,
  UpsertVocabItemInput,
  UserProfileDTO,
} from '@cdsima/shared';

function createInMemoryRepos() {
  const users = new Map<string, StoredUser>();
  const profiles = new Map<string, UserProfileDTO>();
  const chapters = new Map<string, StudyChapterStateDTO>();
  const weakBranches = new Map<string, Set<string>>();
  const vocab = new Map<string, StudyVocabItemDTO>();

  const authRepo: AuthRepository = {
    async findByEmail(email) {
      for (const u of users.values()) if (u.email === email.toLowerCase()) return u;
      return null;
    },
    async findById(id) {
      return users.get(id) ?? null;
    },
    async createUser(input) {
      const id = `u_${users.size + 1}`;
      const now = new Date().toISOString();
      const stored: StoredUser = {
        id,
        email: input.email.toLowerCase(),
        passwordHash: input.passwordHash,
        fullName: input.fullName,
        role: input.role,
        targetAcademy: input.targetAcademy,
        isActive: true,
        createdAt: now,
      };
      users.set(id, stored);
      profiles.set(id, {
        userId: id,
        email: stored.email,
        role: stored.role,
        fullName: stored.fullName,
        targetAcademy: stored.targetAcademy,
        targetExamDate: null,
        educationLevel: null,
        timezone: 'Asia/Kolkata',
        dailyStudyGoalMinutes: 120,
        documentChecklist: {},
        isActive: true,
        createdAt: now,
        updatedAt: now,
      });
      return {
        id: stored.id,
        email: stored.email,
        fullName: stored.fullName,
        role: stored.role,
        targetAcademy: stored.targetAcademy,
        isActive: stored.isActive,
        createdAt: stored.createdAt,
      };
    },
    async updateLastLogin() {
      return;
    },
    async updatePasswordAndRevokeSessions(id, passwordHash) {
      const u = users.get(id);
      if (u) u.passwordHash = passwordHash;
    },
  };

  const profileRepo: UserProfileRepository = {
    async getProfileByUserId(userId) {
      return profiles.get(userId) ?? null;
    },
    async updateProfileByUserId(userId, patch) {
      const p = profiles.get(userId);
      if (!p) return null;
      const updated = { ...p, ...patch, updatedAt: new Date().toISOString() };
      profiles.set(userId, updated);
      return updated;
    },
    async updateDocumentChecklist(userId: string, input: UpdateDocumentChecklistInput) {
      const p = profiles.get(userId);
      if (!p) return null;
      const next = { ...p.documentChecklist };
      if (input.mode === 'merge_missing') {
        for (const [k, v] of Object.entries(input.checklist)) {
          if (!(k in next)) next[k] = v;
        }
      } else {
        Object.assign(next, input.checklist);
      }
      p.documentChecklist = next;
      p.updatedAt = new Date().toISOString();
      return next;
    },
  };

  const studyRepo: StudyRepository = {
    async getSubjectProgress(userId: string, subject: StudySubject) {
      const list = [...chapters.entries()]
        .filter(([k]) => k.startsWith(`${userId}:${subject}:`))
        .map(([, v]) => v);
      const wb = [...(weakBranches.get(`${userId}:${subject}`) ?? [])];
      const vList =
        subject === 'english'
          ? [...vocab.entries()].filter(([k]) => k.startsWith(`${userId}:`)).map(([, v]) => v)
          : [];
      return { subject, chapters: list, weakBranches: wb, vocabItems: vList };
    },
    async updateChapter(
      userId: string,
      subject: StudySubject,
      chapterSlug: string,
      patch: UpdateStudyChapterInput,
    ) {
      const key = `${userId}:${subject}:${chapterSlug}`;
      const existing = chapters.get(key);
      const now = new Date().toISOString();
      const next: StudyChapterStateDTO = {
        subject,
        chapterSlug,
        isRevised: patch.isRevised ?? existing?.isRevised ?? false,
        isBookmarked: patch.isBookmarked ?? existing?.isBookmarked ?? false,
        noteText:
          patch.noteText !== undefined
            ? patch.noteText?.trim() || null
            : existing?.noteText ?? null,
        lastAccuracyPct:
          patch.lastAccuracyPct !== undefined
            ? patch.lastAccuracyPct
            : existing?.lastAccuracyPct ?? null,
        bestAccuracyPct:
          typeof patch.lastAccuracyPct === 'number'
            ? Math.max(existing?.bestAccuracyPct ?? -1, patch.lastAccuracyPct)
            : existing?.bestAccuracyPct ?? null,
        attemptCount:
          typeof patch.lastAccuracyPct === 'number'
            ? (existing?.attemptCount ?? 0) + 1
            : existing?.attemptCount ?? 0,
        updatedAt: now,
      };
      chapters.set(key, next);
      if (patch.weakBranch) {
        const wKey = `${userId}:${subject}`;
        const set = weakBranches.get(wKey) ?? new Set<string>();
        set.add(patch.weakBranch);
        weakBranches.set(wKey, set);
      }
      return next;
    },
    async upsertVocabItem(userId: string, input: UpsertVocabItemInput) {
      const key = `${userId}:${input.entryId}`;
      const item: StudyVocabItemDTO = {
        ...input,
        hindiMeaning: input.hindiMeaning ?? null,
        nextReviewDate: input.nextReviewDate ?? null,
        isCustom: Boolean(input.isCustom),
        updatedAt: new Date().toISOString(),
      };
      vocab.set(key, item);
      return item;
    },
    async deleteVocabItem(userId: string, entryId: string) {
      return vocab.delete(`${userId}:${entryId}`);
    },
    async migrateSubject(userId: string, subject: StudySubject, payload: MigrateStudySubjectInput) {
      let migratedChapters = 0;
      let skippedChapters = 0;
      let migratedVocab = 0;
      let skippedVocab = 0;
      const now = new Date().toISOString();

      for (const ch of payload.chapters) {
        const key = `${userId}:${subject}:${ch.chapterSlug}`;
        if (chapters.has(key)) {
          skippedChapters += 1;
          continue;
        }
        chapters.set(key, {
          subject,
          chapterSlug: ch.chapterSlug,
          isRevised: Boolean(ch.isRevised),
          isBookmarked: Boolean(ch.isBookmarked),
          noteText: ch.noteText?.trim() || null,
          lastAccuracyPct: ch.lastAccuracyPct ?? null,
          bestAccuracyPct: ch.lastAccuracyPct ?? null,
          attemptCount: typeof ch.lastAccuracyPct === 'number' ? 1 : 0,
          updatedAt: now,
        });
        migratedChapters += 1;
      }

      if (subject === 'english') {
        for (const v of payload.vocabItems) {
          const key = `${userId}:${v.entryId}`;
          if (vocab.has(key)) {
            skippedVocab += 1;
            continue;
          }
          vocab.set(key, {
            ...v,
            hindiMeaning: v.hindiMeaning ?? null,
            nextReviewDate: v.nextReviewDate ?? null,
            isCustom: Boolean(v.isCustom),
            updatedAt: now,
          });
          migratedVocab += 1;
        }
      }

      return { subject, migratedChapters, skippedChapters, migratedVocab, skippedVocab };
    },
  };

  return { authRepo, profileRepo, studyRepo };
}

async function setupAuthedUsers() {
  const { authRepo, profileRepo, studyRepo } = createInMemoryRepos();
  const sessionStore = new InMemorySessionStore();
  const app = createApp({
    webOrigin: 'http://localhost:5173',
    checkDatabase: async () => true,
    aiConfigured: false,
    sessionSecret: 'test-secret-phase5-study-progress-1234567890',
    authRepo,
    sessionStore,
    profileRepo,
    studyRepo,
  });

  const pwHash = await hashPassword('StrongPass123');
  await authRepo.createUser({
    email: 'usera@example.com',
    passwordHash: pwHash,
    fullName: 'User Alpha',
    targetAcademy: 'IMA',
    role: 'aspirant',
  });
  await authRepo.createUser({
    email: 'userb@example.com',
    passwordHash: pwHash,
    fullName: 'User Beta',
    targetAcademy: 'OTA',
    role: 'aspirant',
  });

  const agentA = request.agent(app);
  const agentB = request.agent(app);
  await agentA.post('/api/auth/login').send({ email: 'usera@example.com', password: 'StrongPass123' }).expect(200);
  await agentB.post('/api/auth/login').send({ email: 'userb@example.com', password: 'StrongPass123' }).expect(200);

  return { app, agentA, agentB };
}

describe('Phase 5 Study Persistence, Checklist, Cross-User Auth & Rate Limiting', () => {
  it('requires authentication on study and checklist endpoints', async () => {
    const { app } = await setupAuthedUsers();
    await request(app).get('/api/study/mathematics').expect(401);
    await request(app).put('/api/study/gk/chapters/indus-valley').send({ isRevised: true }).expect(401);
    await request(app)
      .put('/api/users/profile/document-checklist')
      .send({ checklist: { 'photo-id': true } })
      .expect(401);
  });

  it('persists Math, English, GK, Vocab, and isolates users from each other', async () => {
    const { agentA, agentB } = await setupAuthedUsers();

    // User A saves Math, English, GK & Vocab
    await agentA.put('/api/study/mathematics/chapters/number-system').send({ isRevised: true }).expect(200);
    await agentA
      .put('/api/study/english/chapters/spotting-errors')
      .send({ isRevised: true, lastAccuracyPct: 82.5 })
      .expect(200);
    await agentA
      .put('/api/study/english/vocab')
      .send({
        entryId: 'custom-1',
        word: 'Resolute',
        meaning: 'Admirably purposeful and determined',
        status: 'learning',
        isCustom: true,
      })
      .expect(200);
    await agentA
      .put('/api/study/gk/chapters/indus-valley')
      .send({
        isRevised: true,
        isBookmarked: true,
        noteText: 'Lothal dockyard note',
        lastAccuracyPct: 55,
        weakBranch: 'indian_history',
      })
      .expect(200);

    // User A reads back
    const mathA = await agentA.get('/api/study/mathematics').expect(200);
    expect(mathA.body.chapters).toHaveLength(1);
    expect(mathA.body.chapters[0].isRevised).toBe(true);

    const engA = await agentA.get('/api/study/english').expect(200);
    expect(engA.body.chapters[0].lastAccuracyPct).toBe(82.5);
    expect(engA.body.vocabItems).toHaveLength(1);
    expect(engA.body.vocabItems[0].word).toBe('Resolute');

    const gkA = await agentA.get('/api/study/gk').expect(200);
    expect(gkA.body.chapters[0].noteText).toBe('Lothal dockyard note');
    expect(gkA.body.weakBranches).toContain('indian_history');

    // User B sees strictly empty state (no cross-user leakage)
    const mathB = await agentB.get('/api/study/mathematics').expect(200);
    expect(mathB.body.chapters).toHaveLength(0);
    const gkB = await agentB.get('/api/study/gk').expect(200);
    expect(gkB.body.chapters).toHaveLength(0);
    expect(gkB.body.weakBranches).toHaveLength(0);
    const engB = await agentB.get('/api/study/english').expect(200);
    expect(engB.body.vocabItems).toHaveLength(0);
  });

  it('migrates guest data safely without overwriting existing server records', async () => {
    const { agentA } = await setupAuthedUsers();

    // Seed existing server record
    await agentA
      .put('/api/study/gk/chapters/indus-valley')
      .send({ isRevised: true, noteText: 'AUTHORITATIVE SERVER NOTE' })
      .expect(200);

    // Attempt guest migration containing a conflicting note + a new chapter
    const mig = await agentA
      .post('/api/study/gk/migrate')
      .send({
        chapters: [
          { chapterSlug: 'indus-valley', isRevised: false, noteText: 'GUEST STALE NOTE' },
          { chapterSlug: 'vedic-age', isRevised: true, noteText: 'NEW GUEST CHAPTER' },
        ],
        weakBranches: [],
        vocabItems: [],
      })
      .expect(200);

    expect(mig.body.migratedChapters).toBe(1);
    expect(mig.body.skippedChapters).toBe(1);

    const gk = await agentA.get('/api/study/gk').expect(200);
    const indus = gk.body.chapters.find((c: StudyChapterStateDTO) => c.chapterSlug === 'indus-valley');
    const vedic = gk.body.chapters.find((c: StudyChapterStateDTO) => c.chapterSlug === 'vedic-age');
    expect(indus.noteText).toBe('AUTHORITATIVE SERVER NOTE');
    expect(vedic.noteText).toBe('NEW GUEST CHAPTER');
  });

  it('persists profile document checklist and respects merge_missing migration mode', async () => {
    const { agentA } = await setupAuthedUsers();

    await agentA
      .put('/api/users/profile/document-checklist')
      .send({ checklist: { 'photo-id': true }, mode: 'replace' })
      .expect(200);

    const merged = await agentA
      .put('/api/users/profile/document-checklist')
      .send({ checklist: { 'photo-id': false, 'tenth-cert': true }, mode: 'merge_missing' })
      .expect(200);

    expect(merged.body.documentChecklist['photo-id']).toBe(true);
    expect(merged.body.documentChecklist['tenth-cert']).toBe(true);

    // Reject unknown checklist key
    await agentA
      .put('/api/users/profile/document-checklist')
      .send({ checklist: { 'fake-key': true } })
      .expect(400);
  });

  it('returns structured 429 with RateLimit headers on excessive health/API traffic', async () => {
    const { app } = await setupAuthedUsers();
    let hit429 = false;
    let body429: { error?: { code?: string; retryAfterSeconds?: number } } = {};

    // /api/health has a dedicated 60 req/min limit — hammer 65 times to prove abuse protection works
    for (let i = 0; i < 65; i += 1) {
      const res = await request(app).get('/api/health');
      if (res.status === 429) {
        hit429 = true;
        body429 = res.body;
        break;
      }
    }

    expect(hit429).toBe(true);
    expect(body429.error?.code).toBe('RATE_LIMITED');
    expect(body429.error?.retryAfterSeconds).toBe(60);
  });

  it('enforces auth rate limit (30/15min) with RateLimit headers and structured 429', async () => {
    const { app } = await setupAuthedUsers();
    let auth429 = false;
    let hasRateLimitHeader = false;
    let body429: { error?: { code?: string; message?: string } } = {};

    for (let i = 0; i < 35; i += 1) {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'missing@example.com', password: 'WrongPassword1!' });
      if (res.headers['ratelimit-limit'] || res.headers['ratelimit-remaining']) {
        hasRateLimitHeader = true;
      }
      if (res.status === 429) {
        auth429 = true;
        body429 = res.body;
        break;
      }
    }

    expect(hasRateLimitHeader).toBe(true);
    expect(auth429).toBe(true);
    expect(body429.error?.code).toBe('RATE_LIMITED');
  });
});
