import crypto from 'node:crypto';
import mongoose from 'mongoose';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import {
  checkDbConnection,
  connectMongo,
  disconnectMongo,
  isDuplicateKeyError,
  withMongoTransaction,
} from '../../src/config/db.js';
import { assertTestDatabaseUrl, extractMongoDatabaseName } from '../../src/config/env.js';
import { initializeMongoIndexes } from '../../src/db/initIndexes.js';
import {
  AdminContentAuditModel,
  ALL_MODELS,
  PlatformResourceModel,
  QuestionAnswerModel,
  QuestionModel,
  SessionModel,
  TestModel,
  UserModel,
  UserProfileModel,
} from '../../src/db/models.js';
import { MongoAuthRepository } from '../../src/modules/auth/authRepository.js';
import { hashPassword, verifyPassword } from '../../src/modules/auth/password.js';
import { MongoSessionStore } from '../../src/modules/auth/session.js';
import { MongoUserProfileRepository } from '../../src/modules/users/userProfileRepository.js';
import { MongoQuestionRepository } from '../../src/modules/questions/questionRepository.js';
import { MongoMockTestRepository } from '../../src/modules/mockTests/mockTestRepository.js';
import { MongoPlatformRepository } from '../../src/modules/platform/platformRepository.js';
import { MongoSsbInterviewRepository } from '../../src/modules/ssb/interviewRepository.js';

const TEST_URI =
  process.env.TEST_MONGODB_URI ?? 'mongodb://127.0.0.1:27017/cdsima_test?replicaSet=rs0';

function assertStrictDisposableTestDb(uri: string): void {
  assertTestDatabaseUrl(uri);
  const dbName = extractMongoDatabaseName(uri);
  if (dbName !== 'cdsima_test') {
    throw new Error(
      `SAFETY ABORT: Integration tests must target exact database "cdsima_test", got "${dbName}".`,
    );
  }
}

describe('Live MongoDB Replica Set Integration Suite (cdsima_test)', () => {
  const authRepo = new MongoAuthRepository();
  const sessionStore = new MongoSessionStore();
  const profileRepo = new MongoUserProfileRepository();
  const questionRepo = new MongoQuestionRepository();
  const mockTestRepo = new MongoMockTestRepository();
  const platformRepo = new MongoPlatformRepository();
  const interviewRepo = new MongoSsbInterviewRepository();

  beforeAll(async () => {
    assertStrictDisposableTestDb(TEST_URI);
    await connectMongo(TEST_URI, { autoIndex: false });
    await initializeMongoIndexes();
  });

  beforeEach(async () => {
    assertStrictDisposableTestDb(TEST_URI);
    const conn = mongoose.connection;
    if (!conn.db) throw new Error('MongoDB connection missing db handle');
    for (const model of ALL_MODELS) {
      await model.deleteMany({}).exec();
    }
  });

  afterAll(async () => {
    assertStrictDisposableTestDb(TEST_URI);
    await disconnectMongo();
  });

  it('connects to rs0 PRIMARY, pings, persists CRUD, and reconnects cleanly', async () => {
    expect(await checkDbConnection()).toBe(true);
    const hello = await mongoose.connection.db!.admin().command({ hello: 1 });
    expect(hello.setName).toBe('rs0');
    expect(hello.isWritablePrimary).toBe(true);

    const created = await UserModel.create({
      _id: crypto.randomUUID(),
      email: 'persist@example.com',
      passwordHash: await hashPassword('StrongPassword1!'),
      role: 'aspirant',
    });
    expect(await UserModel.findById(created._id).lean()).toBeTruthy();

    await UserModel.updateOne({ _id: created._id }, { $set: { isActive: false } });
    expect((await UserModel.findById(created._id).lean())?.isActive).toBe(false);

    await disconnectMongo();
    expect(await checkDbConnection()).toBe(false);

    await connectMongo(TEST_URI, { autoIndex: false });
    expect(await checkDbConnection()).toBe(true);
    expect((await UserModel.findById(created._id).lean())?.isActive).toBe(false);

    await UserModel.deleteOne({ _id: created._id });
    expect(await UserModel.findById(created._id).lean()).toBeNull();
  });

  it('verifies unique, partial-unique, TTL, and text indexes live on MongoDB', async () => {
    const userIndexes = await UserModel.collection.indexes();
    expect(userIndexes.some((idx) => idx.key.email === 1 && idx.unique === true)).toBe(true);

    const sessionIndexes = await SessionModel.collection.indexes();
    expect(
      sessionIndexes.some((idx) => idx.key.expireDate === 1 && idx.expireAfterSeconds === 0),
    ).toBe(true);

    const qIndexes = await QuestionModel.collection.indexes();
    expect(qIndexes.some((idx) => idx.key._fts === 'text')).toBe(true);

    // Idempotent re-run must succeed with zero errors
    await expect(initializeMongoIndexes()).resolves.toBeUndefined();
  });

  it('persists auth registration, enforces unique email, revokes sessions atomically on password change, and isolates users', async () => {
    const pwHash = await hashPassword('InitialPassword1!');
    const userA = await authRepo.createUser({
      email: 'UserA@Example.com',
      passwordHash: pwHash,
      fullName: 'Cadet A',
      targetAcademy: 'IMA',
      role: 'aspirant',
    });
    expect(userA.email).toBe('usera@example.com');
    expect(await verifyPassword('InitialPassword1!', (await authRepo.findById(userA.id))!.passwordHash)).toBe(true);

    // Duplicate email must fail with MongoDB 11000
    let dupErr: unknown;
    try {
      await authRepo.createUser({
        email: 'usera@example.com',
        passwordHash: pwHash,
        fullName: 'Duplicate',
        targetAcademy: 'OTA',
        role: 'aspirant',
      });
    } catch (err) {
      dupErr = err;
    }
    expect(isDuplicateKeyError(dupErr)).toBe(true);
    expect(await UserProfileModel.countDocuments({ fullName: 'Duplicate' })).toBe(0);

    // Sessions created & atomically revoked on password change
    const sid1 = crypto.randomBytes(16).toString('hex');
    const sid2 = crypto.randomBytes(16).toString('hex');
    const expiresAt = new Date(Date.now() + 60_000).toISOString();
    await sessionStore.create(sid1, { userId: userA.id, createdAt: new Date().toISOString(), expiresAt });
    await sessionStore.create(sid2, { userId: userA.id, createdAt: new Date().toISOString(), expiresAt });
    expect(await sessionStore.get(sid1)).not.toBeNull();

    const nextHash = await hashPassword('RotatedPassword2!');
    await authRepo.updatePasswordAndRevokeSessions(userA.id, nextHash);
    expect(await sessionStore.get(sid1)).toBeNull();
    expect(await sessionStore.get(sid2)).toBeNull();
    expect(await verifyPassword('RotatedPassword2!', (await authRepo.findById(userA.id))!.passwordHash)).toBe(true);

    // Profile update persistence
    const updatedProfile = await profileRepo.updateProfileByUserId(userA.id, {
      dailyStudyGoalMinutes: 180,
      targetAcademy: 'AFA',
    });
    expect(updatedProfile?.dailyStudyGoalMinutes).toBe(180);
    expect(updatedProfile?.targetAcademy).toBe('AFA');
  });

  it('rolls back multi-document transactions on intentional failure', async () => {
    const resourceId = crypto.randomUUID();
    await expect(
      withMongoTransaction(async (session) => {
        await PlatformResourceModel.create(
          [
            {
              _id: resourceId,
              slug: 'rollback-test-resource',
              title: 'Should Roll Back',
              description: 'desc',
              category: 'cds',
              resourceType: 'guide',
              source: 'demo',
              classification: 'demo',
              isPublished: false,
            },
          ],
          { session },
        );
        await AdminContentAuditModel.create(
          [
            {
              _id: crypto.randomUUID(),
              actorUserId: 'admin-1',
              entityType: 'platform_resource',
              entityId: resourceId,
              action: 'create',
              note: 'rollback test',
            },
          ],
          { session },
        );
        throw new Error('Intentional mid-transaction failure');
      }),
    ).rejects.toThrow('Intentional mid-transaction failure');

    expect(await PlatformResourceModel.findById(resourceId).lean()).toBeNull();
    expect(await AdminContentAuditModel.countDocuments({ entityId: resourceId })).toBe(0);

    // Successful transaction persists both
    const created = await platformRepo.createResource('admin-1', {
      title: 'Committed Resource',
      description: 'Valid demo resource',
      category: 'cds',
      resourceType: 'guide',
      source: 'CDSIMA Demo',
      classification: 'demo',
      isPublished: true,
    });
    expect(await PlatformResourceModel.findById(created.id).lean()).not.toBeNull();
    expect(await AdminContentAuditModel.countDocuments({ entityId: created.id })).toBe(1);
  });

  it('hides question answers before evaluation and sorts difficulty_asc across pages accurately', async () => {
    const diffs = ['cds_level', 'basic', 'advanced', 'intermediate'] as const;
    const ids: string[] = [];
    for (const diff of diffs) {
      const id = crypto.randomUUID();
      ids.push(id);
      await QuestionModel.create({
        _id: id,
        subjectId: 'subj-math',
        subjectSlug: 'mathematics',
        subjectName: 'Mathematics',
        topicId: 'top-alg',
        topicSlug: 'algebra',
        topicName: 'Algebra',
        sourceType: 'demo',
        examYear: 2026,
        examSession: 'I',
        academyScope: 'IMA',
        difficulty: diff,
        stemMarkdown: `Demo ${diff} question`,
        options: [
          { label: 'A', text: '1', displayOrder: 1 },
          { label: 'B', text: '2', displayOrder: 2 },
          { label: 'C', text: '3', displayOrder: 3 },
          { label: 'D', text: '4', displayOrder: 4 },
        ],
        marks: 1,
        negativeMarks: 0.33,
        estimatedSeconds: 60,
        verificationStatus: 'verified',
        isPublished: true,
      });
      await QuestionAnswerModel.create({
        _id: id,
        correctOptionLabel: 'B',
        explanationMarkdown: 'Because 2 is correct.',
      });
    }

    const page1 = await questionRepo.listQuestions({
      page: 1,
      limit: 2,
      sort: 'difficulty_asc',
    });
    const page2 = await questionRepo.listQuestions({
      page: 2,
      limit: 2,
      sort: 'difficulty_asc',
    });
    expect(page1.items.map((q) => q.difficulty)).toEqual(['basic', 'intermediate']);
    expect(page2.items.map((q) => q.difficulty)).toEqual(['advanced', 'cds_level']);

    // Answer key must NEVER appear on detail before evaluation
    const detail = await questionRepo.getQuestionDetail(ids[1]!);
    expect(detail).not.toBeNull();
    expect(JSON.stringify(detail)).not.toContain('correctOption');
    expect(JSON.stringify(detail)).not.toContain('explanationMarkdown');

    const review = await questionRepo.evaluateAndRecordAttempt({
      questionId: ids[1]!,
      selectedOption: 'B',
      timeSpentSeconds: 12,
    });
    expect(review?.isCorrect).toBe(true);
    expect(review?.correctOption).toBe('B');
  });

  it('enforces single active mock-test attempt, user isolation, and idempotent submission', async () => {
    const userA = await authRepo.createUser({
      email: 'mocka@example.com',
      passwordHash: await hashPassword('StrongPass1!'),
      fullName: 'Mock User A',
      targetAcademy: 'IMA',
      role: 'aspirant',
    });
    const userB = await authRepo.createUser({
      email: 'mockb@example.com',
      passwordHash: await hashPassword('StrongPass1!'),
      fullName: 'Mock User B',
      targetAcademy: 'OTA',
      role: 'aspirant',
    });

    const qId = crypto.randomUUID();
    await QuestionModel.create({
      _id: qId,
      subjectId: 'subj-eng',
      subjectSlug: 'english',
      subjectName: 'English',
      topicId: 'top-vocab',
      topicSlug: 'vocab',
      topicName: 'Vocabulary',
      sourceType: 'demo',
      academyScope: 'all',
      difficulty: 'basic',
      stemMarkdown: 'Choose the correct synonym.',
      options: [
        { label: 'A', text: 'One', displayOrder: 1 },
        { label: 'B', text: 'Two', displayOrder: 2 },
        { label: 'C', text: 'Three', displayOrder: 3 },
        { label: 'D', text: 'Four', displayOrder: 4 },
      ],
      marks: 1,
      negativeMarks: 0.33,
      verificationStatus: 'verified',
      isPublished: true,
    });
    await QuestionAnswerModel.create({
      _id: qId,
      correctOptionLabel: 'A',
      explanationMarkdown: 'Option A is correct.',
    });

    const testId = crypto.randomUUID();
    await TestModel.create({
      _id: testId,
      slug: 'live-demo-mock-1',
      title: 'Live Demo Mock',
      description: 'Integration test mock',
      instructions: 'Answer carefully.',
      category: 'sectional',
      academyTarget: 'all',
      durationSeconds: 600,
      totalMarks: 1,
      negativeMarkingFactor: 0.33,
      totalQuestions: 1,
      isOfficialProvenance: false,
      sections: [{ id: 'sec-1', name: 'English', subjectSlug: 'english', displayOrder: 1 }],
      testQuestions: [{ questionId: qId, questionOrder: 1, sectionId: 'sec-1', marksOverride: 1 }],
      isPublished: true,
    });

    const att1 = await mockTestRepo.startOrResumeAttempt(userA.id, testId);
    const att2 = await mockTestRepo.startOrResumeAttempt(userA.id, testId);
    expect(att1).not.toBeNull();
    expect(att2?.id).toBe(att1!.id);

    // Cross-user isolation
    expect(await mockTestRepo.getActiveAttempt(userB.id, att1!.id)).toBeNull();

    const saved = await mockTestRepo.saveAnswer(userA.id, att1!.id, {
      questionId: qId,
      selectedOption: 'A',
      isMarkedForReview: false,
      isVisited: true,
      timeSpentSeconds: 10,
    });
    expect('answer' in saved).toBe(true);

    const sub1 = await mockTestRepo.submitAttempt(userA.id, att1!.id, 'manual');
    const sub2 = await mockTestRepo.submitAttempt(userA.id, att1!.id, 'manual');
    expect(sub1?.alreadySubmitted).toBe(false);
    expect(sub1?.result.rawScore).toBe(1);
    expect(sub2?.alreadySubmitted).toBe(true);
    expect(sub2?.result.rawScore).toBe(1);

    // Post-submit mutation must be blocked
    const afterSub = await mockTestRepo.saveAnswer(userA.id, att1!.id, {
      questionId: qId,
      selectedOption: 'B',
      isMarkedForReview: false,
      isVisited: true,
      timeSpentSeconds: 20,
    });
    expect(afterSub).toEqual({ conflict: 'ALREADY_SUBMITTED' });
  });

  it('persists PIQ drafts, immutable revisions, and user isolation', async () => {
    const userA = await authRepo.createUser({
      email: 'piqa@example.com',
      passwordHash: await hashPassword('StrongPass1!'),
      fullName: 'PIQ User A',
      targetAcademy: 'INA',
      role: 'aspirant',
    });
    const userB = await authRepo.createUser({
      email: 'piqb@example.com',
      passwordHash: await hashPassword('StrongPass1!'),
      fullName: 'PIQ User B',
      targetAcademy: 'IMA',
      role: 'aspirant',
    });

    await interviewRepo.savePiqDraft(userA.id, {
      sections: { personal_details: 'Draft 1' },
      createRevision: true,
      revisionNote: 'Initial draft',
    });
    const finalized = await interviewRepo.finalizePiq(userA.id, {
      sections: { personal_details: 'Finalized v2' },
      revisionNote: 'Final review',
    });
    expect(finalized.status).toBe('finalized');
    expect(finalized.revisionCount).toBe(2);

    const revsA = await interviewRepo.listPiqRevisions(userA.id);
    expect(revsA).toHaveLength(2);
    expect(revsA[0]!.sections.personal_details).toBe('Finalized v2');
    expect(revsA[1]!.sections.personal_details).toBe('Draft 1');

    // Cross-user isolation
    expect(await interviewRepo.getPiqProfile(userB.id)).toBeNull();
    expect(await interviewRepo.listPiqRevisions(userB.id)).toHaveLength(0);
  });
});
