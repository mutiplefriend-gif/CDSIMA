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
  CurrentAffairsPersonalEntryModel,
  CurrentAffairsQuizStatsModel,
  CurrentAffairsUserStateModel,
  PlatformResourceModel,
  QuestionAnswerModel,
  QuestionModel,
  SessionModel,
  StudyChapterProgressModel,
  StudyVocabItemModel,
  StudyWeakBranchModel,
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
import { MongoCurrentAffairsRepository } from '../../src/modules/currentAffairs/currentAffairsRepository.js';
import { MongoDefenceRepository } from '../../src/modules/defence/defenceRepository.js';
import { MongoStudyRepository } from '../../src/modules/study/studyRepository.js';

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
    expect(sub1?.result.topicBreakdown).toHaveLength(1);
    expect(sub1?.result.topicBreakdown?.[0]?.label).toBe('Vocabulary');
    expect(sub1?.result.weakTopics).toEqual([]);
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

    // Performance analytics aggregates live mock test results strictly per user
    const analyticsA = await platformRepo.getAnalyticsSummary(userA.id);
    expect(analyticsA.writtenMockAttempts).toBe(1);
    expect(analyticsA.writtenMockAccuracyPct).toBe(100);
    const analyticsB = await platformRepo.getAnalyticsSummary(userB.id);
    expect(analyticsB.writtenMockAttempts).toBe(0);
    expect(analyticsB.writtenMockAccuracyPct).toBeNull();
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

  it('supports Question Admin CRUD, duplicate detection, bulk import, and official PYQ publish guardrails', async () => {
    const baseInput = {
      subjectSlug: 'gk' as const,
      topicSlug: 'indian-polity',
      topicName: 'Indian Polity',
      sourceType: 'practice' as const,
      academyScope: 'ALL' as const,
      difficulty: 'cds_level' as const,
      stemMarkdown: 'Which Schedule of the Constitution contains anti-defection provisions?',
      options: [
        { label: 'A' as const, text: 'Eighth Schedule' },
        { label: 'B' as const, text: 'Ninth Schedule' },
        { label: 'C' as const, text: 'Tenth Schedule' },
        { label: 'D' as const, text: 'Eleventh Schedule' },
      ],
      correctOption: 'C' as const,
      explanationMarkdown: 'The Tenth Schedule was inserted by the 52nd Amendment Act, 1985.',
      marks: 0.8333,
      negativeMarks: 0.2778,
      estimatedSeconds: 40,
      verificationStatus: 'published' as const,
      sourceReference: 'CDSIMA Original Practice',
      isPublished: true,
    };

    const created = await questionRepo.createAdminQuestion(baseInput);
    expect('question' in created).toBe(true);
    if (!('question' in created)) return;

    // Duplicate detection
    const dup = await questionRepo.createAdminQuestion(baseInput);
    expect('conflict' in dup && dup.conflict === 'DUPLICATE_QUESTION').toBe(true);

    // Reject publishing as unverified official_pyq
    const blockedPyq = await questionRepo.updateAdminQuestion(created.question.id, {
      sourceType: 'official_pyq',
      verificationStatus: 'under_review',
      isPublished: true,
    });
    expect('conflict' in blockedPyq && blockedPyq.conflict === 'UNVERIFIED_OFFICIAL_PYQ').toBe(true);

    // Bulk import skips duplicate and imports new item
    const bulkRes = await questionRepo.bulkImportQuestions([
      baseInput,
      {
        ...baseInput,
        stemMarkdown: 'Which Article defines Money Bills in the Indian Constitution?',
        correctOption: 'A',
        explanationMarkdown: 'Article 110 defines Money Bills.',
      },
    ]);
    expect(bulkRes.created).toBe(1);
    expect(bulkRes.skippedDuplicates).toBe(1);

    const cov = await questionRepo.getQuestionCoverage();
    expect(cov.total).toBe(2);
    expect(cov.bySource.practice).toBe(2);
    expect(cov.bySource.official_pyq).toBe(0);

    // Update & delete
    const updated = await questionRepo.updateAdminQuestion(created.question.id, {
      isPublished: false,
    });
    expect('question' in updated && updated.question.isPublished === false).toBe(true);
    expect(await questionRepo.deleteAdminQuestion(created.question.id)).toBe(true);
  });

  it('supports Current Affairs CRUD, duplicate prevention, bookmarks, notes, and publish guardrails', async () => {
    const caRepo = new MongoCurrentAffairsRepository();
    const user = await authRepo.createUser({
      email: 'causer@example.com',
      passwordHash: await hashPassword('StrongPass1!'),
      fullName: 'CA Aspirant',
      targetAcademy: 'IMA',
      role: 'aspirant',
    });

    const entryInput = {
      title: 'UPSC Official Notice Verification Test',
      eventDate: '2026-05-20',
      publicationDate: '2026-05-20',
      category: 'National Affairs' as const,
      summary: 'Verified test summary referencing an official government portal.',
      examRelevance: 'High relevance for CDS awareness.',
      keyFacts: ['Official PDF verified'],
      sourceName: 'UPSC',
      sourceUrl: 'https://upsc.gov.in/',
      verificationStatus: 'verified' as const,
      isPublished: true,
    };

    const created = await caRepo.createEntry(entryInput);
    expect('entry' in created).toBe(true);
    if (!('entry' in created)) return;

    // Duplicate prevention
    const dup = await caRepo.createEntry(entryInput);
    expect('conflict' in dup && dup.conflict === 'DUPLICATE_ENTRY').toBe(true);

    // Unverified publish blocked
    const blocked = await caRepo.updateEntry(created.entry.id, {
      verificationStatus: 'needs_review',
      isPublished: true,
    });
    expect('conflict' in blocked && blocked.conflict === 'UNVERIFIED_PUBLISH').toBe(true);

    // Bookmark & note persistence per user
    expect(await caRepo.setBookmark(user.id, created.entry.id, true)).toBe(true);
    expect(await caRepo.saveNote(user.id, created.entry.id, 'Revise before mock test')).toBe(true);

    const bms = await caRepo.listBookmarked(user.id);
    expect(bms).toHaveLength(1);
    expect(bms[0]!.isBookmarked).toBe(true);
    expect(bms[0]!.userNote).toBe('Revise before mock test');

    const coverage = await caRepo.getCoverage();
    expect(coverage.total).toBe(1);
    expect(coverage.verified).toBe(1);
    expect(coverage.published).toBe(1);

    expect(await caRepo.deleteEntry(created.entry.id)).toBe(true);
  });

  it('supports Mock Test Admin CRUD, empty/official publish guardrails, and question assignment', async () => {
    const qRes = await questionRepo.createAdminQuestion({
      subjectSlug: 'mathematics',
      topicSlug: 'algebra',
      topicName: 'Algebra',
      sourceType: 'practice',
      academyScope: 'IMA',
      difficulty: 'basic',
      stemMarkdown: 'If x + 2 = 5, what is the value of x?',
      options: [
        { label: 'A', text: '1' },
        { label: 'B', text: '2' },
        { label: 'C', text: '3' },
        { label: 'D', text: '4' },
      ],
      correctOption: 'C',
      explanationMarkdown: 'Subtract 2 from both sides: x = 3.',
      marks: 1,
      negativeMarks: 0.3333,
      estimatedSeconds: 30,
      verificationStatus: 'published',
      sourceReference: 'CDSIMA Original Practice',
      isPublished: true,
    });
    expect('question' in qRes).toBe(true);
    if (!('question' in qRes)) return;

    const draft = await mockTestRepo.createAdminTest({
      title: 'Algebra Mini Mock',
      description: 'Original practice mini mock',
      instructions: 'Select one option.',
      category: 'chapter',
      academyTarget: 'IMA',
      durationSeconds: 300,
      negativeMarkingFactor: 0.3333,
      questionIds: [],
      isOfficialProvenance: false,
      isPublished: false,
    });
    expect('test' in draft).toBe(true);
    if (!('test' in draft)) return;

    // Cannot publish empty mock test
    const emptyPub = await mockTestRepo.updateAdminTest(draft.test.id, { isPublished: true });
    expect('conflict' in emptyPub && emptyPub.conflict === 'EMPTY_PUBLISH').toBe(true);

    // Assign question & publish
    const published = await mockTestRepo.updateAdminTest(draft.test.id, {
      questionIds: [qRes.question.id],
      isPublished: true,
    });
    expect('test' in published && published.test.totalQuestions === 1).toBe(true);
    expect('test' in published && published.test.isPublished === true).toBe(true);

    // Official provenance without sourceReference blocked
    const officialBlocked = await mockTestRepo.updateAdminTest(draft.test.id, {
      isOfficialProvenance: true,
      sourceReference: null,
    });
    expect('conflict' in officialBlocked && officialBlocked.conflict === 'MISSING_SOURCE').toBe(true);

    // Deleting a question referenced by a mock test is blocked
    const blockedDel = await questionRepo.deleteAdminQuestion(qRes.question.id);
    expect(typeof blockedDel === 'object' && blockedDel.conflict === 'REFERENCED_BY_TEST').toBe(true);

    // Publishing a mock test containing an unpublished draft question is blocked
    const draftQ = await questionRepo.createAdminQuestion({
      subjectSlug: 'mathematics',
      topicSlug: 'geometry',
      topicName: 'Geometry',
      sourceType: 'practice',
      academyScope: 'IMA',
      difficulty: 'basic',
      stemMarkdown: 'What is the sum of interior angles of a triangle in degrees?',
      options: [
        { label: 'A', text: '90' },
        { label: 'B', text: '180' },
        { label: 'C', text: '270' },
        { label: 'D', text: '360' },
      ],
      correctOption: 'B',
      explanationMarkdown: 'The interior angles of any Euclidean triangle sum to 180 degrees.',
      marks: 1,
      negativeMarks: 0.3333,
      estimatedSeconds: 30,
      verificationStatus: 'under_review',
      sourceReference: 'CDSIMA Original Practice',
      isPublished: false,
    });
    expect('question' in draftQ).toBe(true);
    if ('question' in draftQ) {
      const unpublishedRef = await mockTestRepo.createAdminTest({
        title: 'Should Reject Draft Q',
        description: 'Blocked test',
        instructions: 'N/A',
        category: 'chapter',
        academyTarget: 'IMA',
        durationSeconds: 300,
        negativeMarkingFactor: 0.3333,
        questionIds: [draftQ.question.id],
        isOfficialProvenance: false,
        isPublished: true,
      });
      expect('conflict' in unpublishedRef && unpublishedRef.conflict === 'UNPUBLISHED_QUESTIONS').toBe(true);
    }

    expect(await mockTestRepo.deleteAdminTest(draft.test.id)).toBe(true);
  });

  it('persists Defence progress (completion, bookmarks, notes, attempts) with cross-user isolation', async () => {
    const defenceRepo = new MongoDefenceRepository();
    const userA = await authRepo.createUser({
      email: 'defa@example.com',
      passwordHash: await hashPassword('StrongPass1!'),
      fullName: 'Defence User A',
      targetAcademy: 'IMA',
      role: 'aspirant',
    });
    const userB = await authRepo.createUser({
      email: 'defb@example.com',
      passwordHash: await hashPassword('StrongPass1!'),
      fullName: 'Defence User B',
      targetAcademy: 'OTA',
      role: 'aspirant',
    });

    await defenceRepo.setChapterCompletion(userA.id, 'indian-army-deep-dive', true);
    await defenceRepo.setChapterBookmark(userA.id, 'indian-army-deep-dive', true);
    await defenceRepo.saveChapterNote(userA.id, 'indian-army-deep-dive', 'Key regiments note');
    await defenceRepo.recordAttempt(userA.id, {
      chapterSlug: 'indian-army-deep-dive',
      totalQuestions: 5,
      attemptedCount: 5,
      correctCount: 4,
      incorrectCount: 1,
      unattemptedCount: 0,
      rawScore: 3,
      maxScore: 4.17,
      accuracyPct: 80,
      answers: [
        { questionId: 'q1', selectedOption: 'A', isCorrect: true },
        { questionId: 'q2', selectedOption: 'B', isCorrect: false },
      ],
    });

    const progA = await defenceRepo.getProgress(userA.id);
    expect(progA.stats.revisedCount).toBe(1);
    expect(progA.stats.bookmarkedCount).toBe(1);
    expect(progA.stats.notesCount).toBe(1);
    expect(progA.stats.totalAttempts).toBe(1);
    expect(progA.chapters[0]?.noteText).toBe('Key regiments note');
    expect(progA.chapters[0]?.bestAccuracyPct).toBe(80);
    expect(progA.recentAttempts).toHaveLength(1);

    // Cross-user isolation
    const progB = await defenceRepo.getProgress(userB.id);
    expect(progB.stats.revisedCount).toBe(0);
    expect(progB.stats.bookmarkedCount).toBe(0);
    expect(progB.stats.notesCount).toBe(0);
    expect(progB.stats.totalAttempts).toBe(0);
    expect(progB.chapters).toHaveLength(0);
    expect(progB.recentAttempts).toHaveLength(0);
  });

  it('persists Math/English/GK/Vocab/Checklist/CA personal data with indexes, non-overwriting migration, idempotency, concurrency & reconnect', async () => {
    const studyRepo = new MongoStudyRepository();
    const caRepo = new MongoCurrentAffairsRepository();
    const defenceRepo = new MongoDefenceRepository();

    // Verify new unique indexes live on MongoDB
    const studyIdx = await StudyChapterProgressModel.collection.indexes();
    expect(
      studyIdx.some(
        (i) => i.key.userId === 1 && i.key.subject === 1 && i.key.chapterSlug === 1 && i.unique === true,
      ),
    ).toBe(true);
    const weakIdx = await StudyWeakBranchModel.collection.indexes();
    expect(
      weakIdx.some((i) => i.key.userId === 1 && i.key.subject === 1 && i.key.branchId === 1 && i.unique === true),
    ).toBe(true);
    const vocabIdx = await StudyVocabItemModel.collection.indexes();
    expect(vocabIdx.some((i) => i.key.userId === 1 && i.key.entryId === 1 && i.unique === true)).toBe(true);
    const caStateIdx = await CurrentAffairsUserStateModel.collection.indexes();
    expect(caStateIdx.some((i) => i.key.userId === 1 && i.key.entryKey === 1 && i.unique === true)).toBe(true);
    const caPersonalIdx = await CurrentAffairsPersonalEntryModel.collection.indexes();
    expect(caPersonalIdx.some((i) => i.key.userId === 1 && i.key.dedupeKey === 1 && i.unique === true)).toBe(true);
    const caStatsIdx = await CurrentAffairsQuizStatsModel.collection.indexes();
    expect(caStatsIdx.some((i) => i.key.userId === 1 && i.unique === true)).toBe(true);

    const pwHash = await hashPassword('StrongPass1!');
    const userA = await authRepo.createUser({
      email: 'phase5a@example.com',
      passwordHash: pwHash,
      fullName: 'Phase 5 User A',
      targetAcademy: 'IMA',
      role: 'aspirant',
    });
    const userB = await authRepo.createUser({
      email: 'phase5b@example.com',
      passwordHash: pwHash,
      fullName: 'Phase 5 User B',
      targetAcademy: 'OTA',
      role: 'aspirant',
    });

    // Math, English, GK, Vocab persistence
    await studyRepo.updateChapter(userA.id, 'mathematics', 'number-system', { isRevised: true });
    await studyRepo.updateChapter(userA.id, 'english', 'spotting-errors', {
      isRevised: true,
      lastAccuracyPct: 84,
    });
    await studyRepo.upsertVocabItem(userA.id, {
      entryId: 'custom-1',
      word: 'Steadfast',
      partOfSpeech: 'Adjective',
      meaning: 'Resolutely firm and unwavering',
      synonyms: 'Firm, resolute',
      antonyms: 'Wavering',
      exampleSentence: 'A steadfast officer leads calmly.',
      difficulty: 'cds_level',
      status: 'learning',
      nextReviewDate: '2026-12-27',
      isCustom: true,
    });
    await studyRepo.updateChapter(userA.id, 'gk', 'indus-valley', {
      isRevised: true,
      isBookmarked: true,
      noteText: 'Server authoritative note',
      lastAccuracyPct: 52,
      weakBranch: 'indian_history',
    });

    // Non-overwriting guest migration + idempotency
    const mig1 = await studyRepo.migrateSubject(userA.id, 'gk', {
      chapters: [
        { chapterSlug: 'indus-valley', isRevised: false, noteText: 'Stale guest note' },
        { chapterSlug: 'vedic-age', isRevised: true, noteText: 'Migrated guest note' },
      ],
      weakBranches: ['indian_history', 'indian_polity'],
      vocabItems: [],
    });
    expect(mig1.migratedChapters).toBe(1);
    expect(mig1.skippedChapters).toBe(1);

    const mig2 = await studyRepo.migrateSubject(userA.id, 'gk', {
      chapters: [{ chapterSlug: 'vedic-age', isRevised: true, noteText: 'Duplicate attempt' }],
      weakBranches: ['indian_polity'],
      vocabItems: [],
    });
    expect(mig2.migratedChapters).toBe(0);
    expect(mig2.skippedChapters).toBe(1);

    const gkA = await studyRepo.getSubjectProgress(userA.id, 'gk');
    expect(gkA.chapters.find((c) => c.chapterSlug === 'indus-valley')?.noteText).toBe('Server authoritative note');
    expect(gkA.chapters.find((c) => c.chapterSlug === 'vedic-age')?.noteText).toBe('Migrated guest note');
    expect(gkA.weakBranches.sort()).toEqual(['indian_history', 'indian_polity']);

    // Concurrent updates on distinct chapters stay consistent
    await Promise.all([
      studyRepo.updateChapter(userA.id, 'mathematics', 'algebra', { isRevised: true }),
      studyRepo.updateChapter(userA.id, 'mathematics', 'geometry', { isRevised: true }),
      studyRepo.updateChapter(userA.id, 'mathematics', 'trigonometry', { isRevised: true }),
    ]);
    expect((await studyRepo.getSubjectProgress(userA.id, 'mathematics')).chapters).toHaveLength(4);

    // Invalid accuracy rejected by Mongoose validator
    await expect(
      StudyChapterProgressModel.create({
        _id: crypto.randomUUID(),
        userId: userA.id,
        subject: 'mathematics',
        chapterSlug: 'invalid-score',
        lastAccuracyPct: 150,
      }),
    ).rejects.toThrow();

    // Profile document checklist persistence & merge_missing
    await profileRepo.updateDocumentChecklist(userA.id, {
      checklist: { 'photo-id': true },
      mode: 'replace',
    });
    const mergedChecklist = await profileRepo.updateDocumentChecklist(userA.id, {
      checklist: { 'photo-id': false, 'tenth-cert': true },
      mode: 'merge_missing',
    });
    expect(mergedChecklist?.['photo-id']).toBe(true);
    expect(mergedChecklist?.['tenth-cert']).toBe(true);

    // Current Affairs personal persistence, dedupe & non-overwriting migration
    const caCreated = await caRepo.createPersonalEntry(userA.id, {
      title: 'Live RS0 Verified Update',
      category: 'Defence News',
      eventDate: '2026-12-20',
      locationOrInstitution: 'New Delhi',
      sourceName: 'PIB',
      sourceInstitution: 'Press Information Bureau',
      sourceUrl: 'https://pib.gov.in/',
      verificationStatus: 'verified',
      detailedExplanation: 'Verified PIB test entry stored in MongoDB.',
      background: 'Test background',
      cdsImportanceReason: 'Defence CA relevance',
      scope: 'academy',
    });
    expect('entry' in caCreated).toBe(true);

    const caDup = await caRepo.createPersonalEntry(userA.id, {
      title: 'Live RS0 Verified Update',
      category: 'Defence News',
      eventDate: '2026-12-20',
      locationOrInstitution: 'New Delhi',
      sourceName: 'PIB',
      sourceInstitution: 'Press Information Bureau',
      sourceUrl: 'https://pib.gov.in/',
      verificationStatus: 'verified',
      detailedExplanation: 'Duplicate should be rejected.',
      background: '',
      cdsImportanceReason: '',
      scope: 'academy',
    });
    expect(caDup).toEqual({ conflict: 'DUPLICATE_ENTRY' });

    await caRepo.upsertUserState(userA.id, 'seed-1', {
      isBookmarked: true,
      revisionStatus: 'mastered',
      noteText: 'Server CA note',
      scope: 'academy',
    });

    const caMig = await caRepo.migratePersonalData(userA.id, {
      states: [
        { entryKey: 'seed-1', isBookmarked: false, revisionStatus: 'new', noteText: 'Guest stale', scope: 'academy' },
        { entryKey: 'hub-1', isBookmarked: true, revisionStatus: 'revised', noteText: 'Hub note', scope: 'gk_hub' },
      ],
      personalEntries: [
        {
          title: 'Live RS0 Verified Update',
          category: 'Defence News',
          eventDate: '2026-12-20',
          locationOrInstitution: 'New Delhi',
          sourceName: 'PIB',
          sourceInstitution: 'PIB',
          sourceUrl: 'https://pib.gov.in/',
          verificationStatus: 'verified',
          detailedExplanation: 'Should be skipped as duplicate.',
          background: '',
          cdsImportanceReason: '',
          scope: 'academy',
        },
        {
          title: 'GK Hub Migrated Update',
          category: 'National Affairs',
          eventDate: '2026-12-21',
          locationOrInstitution: 'India',
          sourceName: 'UPSC',
          sourceInstitution: 'UPSC',
          sourceUrl: 'https://upsc.gov.in/',
          verificationStatus: 'verified',
          detailedExplanation: 'Migrated safely into MongoDB.',
          background: '',
          cdsImportanceReason: '',
          scope: 'gk_hub',
        },
      ],
      quizStats: { attempts: 2, lastAccuracyPct: 75, weakCategories: ['Economy & Banking'] },
    });
    expect(caMig.migratedStates).toBe(1);
    expect(caMig.skippedStates).toBe(1);
    expect(caMig.migratedEntries).toBe(1);
    expect(caMig.skippedEntries).toBe(1);
    expect(caMig.migratedQuizStats).toBe(true);

    // Defence guest migration (non-overwriting)
    await defenceRepo.setChapterCompletion(userA.id, 'indian-army-deep-dive', true);
    const defMig = await defenceRepo.migrateGuestProgress(userA.id, [
      { chapterSlug: 'indian-army-deep-dive', isRevised: false, noteText: 'Stale' },
      { chapterSlug: 'indian-navy-deep-dive', isRevised: true, isBookmarked: true, noteText: 'Navy note' },
    ]);
    expect(defMig).toEqual({ migratedChapters: 1, skippedChapters: 1 });

    // Cross-user isolation
    expect((await studyRepo.getSubjectProgress(userB.id, 'mathematics')).chapters).toHaveLength(0);
    expect((await studyRepo.getSubjectProgress(userB.id, 'gk')).chapters).toHaveLength(0);
    expect((await caRepo.getPersonalOverview(userB.id)).personalEntries).toHaveLength(0);
    expect((await caRepo.getPersonalOverview(userB.id)).states).toHaveLength(0);
    expect((await defenceRepo.getProgress(userB.id)).chapters).toHaveLength(0);
    expect((await profileRepo.getProfileByUserId(userB.id))?.documentChecklist).toEqual({});

    // Persistence across disconnect/reconnect
    await disconnectMongo();
    await connectMongo(TEST_URI, { autoIndex: false });
    const caAfter = await caRepo.getPersonalOverview(userA.id);
    expect(caAfter.states.find((s) => s.entryKey === 'seed-1')?.noteText).toBe('Server CA note');
    expect(caAfter.personalEntries).toHaveLength(2);
    expect(caAfter.quizStats.attempts).toBe(2);
  });
});
