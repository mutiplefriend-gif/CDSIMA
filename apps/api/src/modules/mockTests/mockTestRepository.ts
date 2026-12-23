import crypto from 'node:crypto';
import {
  computeRemainingSeconds,
  evaluateTestAttempt,
  type ActiveAttemptDTO,
  type ActiveAttemptQuestionDTO,
  type AttemptAnswerStateDTO,
  type AttemptHistoryItemDTO,
  type AttemptStatus,
  type MockTestDetailDTO,
  type MockTestFilterInput,
  type MockTestResultDTO,
  type MockTestReviewItemDTO,
  type MockTestSectionDTO,
  type MockTestSortOption,
  type MockTestSummaryDTO,
  type PaginatedMockTestsDTO,
  type SaveAttemptAnswerInput,
  type SubjectPerformanceDTO,
} from '@cdsima/shared';
import type { SortOrder } from 'mongoose';
import { isDuplicateKeyError, withMongoTransaction } from '../../config/db.js';
import {
  QuestionAnswerModel,
  QuestionModel,
  TestAttemptAnswerModel,
  TestAttemptModel,
  TestModel,
  TestResultModel,
  type TestDoc,
} from '../../db/models.js';

export interface MockTestRepository {
  listTests(filter: MockTestFilterInput, viewerUserId?: string): Promise<PaginatedMockTestsDTO>;
  getTestDetail(testId: string, viewerUserId?: string): Promise<MockTestDetailDTO | null>;
  startOrResumeAttempt(userId: string, testId: string): Promise<ActiveAttemptDTO | null>;
  getActiveAttempt(userId: string, attemptId: string): Promise<ActiveAttemptDTO | null>;
  saveAnswer(
    userId: string,
    attemptId: string,
    input: SaveAttemptAnswerInput,
  ): Promise<
    | { answer: AttemptAnswerStateDTO }
    | { conflict: 'NOT_FOUND' | 'ALREADY_SUBMITTED' | 'EXPIRED' | 'INVALID_QUESTION' }
  >;
  submitAttempt(
    userId: string,
    attemptId: string,
    reason: 'manual' | 'timeout',
  ): Promise<{ result: MockTestResultDTO; alreadySubmitted: boolean } | null>;
  getAttemptResult(userId: string, attemptId: string): Promise<MockTestResultDTO | null>;
  getAttemptReview(userId: string, attemptId: string): Promise<MockTestReviewItemDTO[] | null>;
  listAttemptHistory(userId: string, limit: number): Promise<AttemptHistoryItemDTO[]>;
}

const SORT_MAP: Record<MockTestSortOption, Record<string, SortOrder>> = {
  newest: { createdAt: -1, _id: 1 },
  duration_asc: { durationSeconds: 1, createdAt: -1 },
  questions_desc: { totalQuestions: -1, createdAt: -1 },
};

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function buildPerformanceBreakdown(
  rows: Array<{
    key: string;
    label: string;
    marks: number;
    outcome: 'correct' | 'incorrect' | 'unattempted';
    marksAwarded: number;
  }>,
): SubjectPerformanceDTO[] {
  const map = new Map<string, SubjectPerformanceDTO>();
  for (const r of rows) {
    const existing = map.get(r.key) ?? {
      key: r.key,
      label: r.label,
      totalQuestions: 0,
      attemptedCount: 0,
      correctCount: 0,
      incorrectCount: 0,
      unattemptedCount: 0,
      rawScore: 0,
      maxScore: 0,
      accuracyPct: 0,
    };
    existing.totalQuestions += 1;
    existing.maxScore += r.marks;
    existing.rawScore += r.marksAwarded;
    if (r.outcome === 'correct') {
      existing.attemptedCount += 1;
      existing.correctCount += 1;
    } else if (r.outcome === 'incorrect') {
      existing.attemptedCount += 1;
      existing.incorrectCount += 1;
    } else {
      existing.unattemptedCount += 1;
    }
    map.set(r.key, existing);
  }
  return Array.from(map.values()).map((entry) => ({
    ...entry,
    rawScore: round2(entry.rawScore),
    maxScore: round2(entry.maxScore),
    accuracyPct:
      entry.attemptedCount > 0 ? round2((entry.correctCount / entry.attemptedCount) * 100) : 0,
  }));
}

function mapSections(test: TestDoc): MockTestSectionDTO[] {
  const counts = new Map<string, number>();
  for (const tq of test.testQuestions ?? []) {
    if (tq.sectionId) {
      counts.set(tq.sectionId, (counts.get(tq.sectionId) ?? 0) + 1);
    }
  }
  return [...(test.sections ?? [])]
    .sort((a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name))
    .map((s) => ({
      id: s.id,
      name: s.name,
      subjectSlug: s.subjectSlug,
      displayOrder: s.displayOrder,
      questionCount: counts.get(s.id) ?? 0,
    }));
}

export class MongoMockTestRepository implements MockTestRepository {
  async listTests(filter: MockTestFilterInput, viewerUserId?: string): Promise<PaginatedMockTestsDTO> {
    const query: Record<string, unknown> = { isPublished: true };
    if (filter.category) query.category = filter.category;
    if (filter.academyTarget) query.academyTarget = filter.academyTarget;
    if (filter.q && filter.q.length > 0) {
      const rx = new RegExp(escapeRegex(filter.q), 'i');
      query.$or = [{ title: rx }, { description: rx }];
    }

    const total = await TestModel.countDocuments(query).exec();
    const skip = (filter.page - 1) * filter.limit;
    const docs = await TestModel.find(query)
      .sort(SORT_MAP[filter.sort])
      .skip(skip)
      .limit(filter.limit)
      .lean()
      .exec();

    const items: MockTestSummaryDTO[] = [];
    for (const r of docs) {
      let activeAttemptId: string | null = null;
      let lastAttemptStatus: AttemptStatus | null = null;
      if (viewerUserId) {
        const latest = await TestAttemptModel.findOne({ userId: viewerUserId, testId: r._id })
          .sort({ startedAt: -1 })
          .lean()
          .exec();
        if (latest) {
          lastAttemptStatus = latest.status;
          activeAttemptId = latest.status === 'in_progress' ? latest._id : null;
        }
      }
      items.push({
        id: r._id,
        slug: r.slug,
        title: r.title,
        description: r.description,
        category: r.category as MockTestSummaryDTO['category'],
        academyTarget: r.academyTarget as MockTestSummaryDTO['academyTarget'],
        durationSeconds: r.durationSeconds,
        totalMarks: r.totalMarks,
        negativeMarkingFactor: r.negativeMarkingFactor,
        totalQuestions: r.totalQuestions,
        isOfficialProvenance: r.isOfficialProvenance,
        sourceReference: r.sourceReference,
        sections: mapSections(r),
        activeAttemptId,
        lastAttemptStatus,
      });
    }

    return {
      items,
      page: filter.page,
      limit: filter.limit,
      total,
      totalPages: total === 0 ? 0 : Math.ceil(total / filter.limit),
    };
  }

  async getTestDetail(testId: string, viewerUserId?: string): Promise<MockTestDetailDTO | null> {
    const r = await TestModel.findOne({ _id: testId, isPublished: true }).lean().exec();
    if (!r) return null;

    let activeAttemptId: string | null = null;
    let lastAttemptStatus: AttemptStatus | null = null;
    if (viewerUserId) {
      const latest = await TestAttemptModel.findOne({ userId: viewerUserId, testId: r._id })
        .sort({ startedAt: -1 })
        .lean()
        .exec();
      if (latest) {
        lastAttemptStatus = latest.status;
        activeAttemptId = latest.status === 'in_progress' ? latest._id : null;
      }
    }

    return {
      id: r._id,
      slug: r.slug,
      title: r.title,
      description: r.description,
      category: r.category as MockTestSummaryDTO['category'],
      academyTarget: r.academyTarget as MockTestSummaryDTO['academyTarget'],
      durationSeconds: r.durationSeconds,
      totalMarks: r.totalMarks,
      negativeMarkingFactor: r.negativeMarkingFactor,
      totalQuestions: r.totalQuestions,
      isOfficialProvenance: r.isOfficialProvenance,
      sourceReference: r.sourceReference,
      sections: mapSections(r),
      activeAttemptId,
      lastAttemptStatus,
      instructions: (r.instructions ?? '')
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line.length > 0),
    };
  }

  async startOrResumeAttempt(userId: string, testId: string): Promise<ActiveAttemptDTO | null> {
    try {
      const attemptId = await withMongoTransaction(async (session) => {
        const test = await TestModel.findOne({ _id: testId, isPublished: true })
          .session(session)
          .lean()
          .exec();
        if (!test) return null;

        const existing = await TestAttemptModel.findOne({
          userId,
          testId,
          status: 'in_progress',
        })
          .session(session)
          .lean()
          .exec();
        if (existing) {
          return existing._id;
        }

        const id = crypto.randomUUID();
        const now = new Date();
        const expiresAt = new Date(now.getTime() + test.durationSeconds * 1000);
        await TestAttemptModel.create(
          [
            {
              _id: id,
              testId,
              userId,
              status: 'in_progress',
              startedAt: now,
              expiresAt,
              submittedAt: null,
              timeSpentSeconds: 0,
            },
          ],
          { session },
        );
        return id;
      });

      if (!attemptId) return null;
      return this.getActiveAttempt(userId, attemptId);
    } catch (err) {
      if (isDuplicateKeyError(err)) {
        const existing = await TestAttemptModel.findOne({
          userId,
          testId,
          status: 'in_progress',
        })
          .lean()
          .exec();
        if (existing) return this.getActiveAttempt(userId, existing._id);
      }
      throw err;
    }
  }

  async getActiveAttempt(userId: string, attemptId: string): Promise<ActiveAttemptDTO | null> {
    const att = await TestAttemptModel.findOne({ _id: attemptId, userId }).lean().exec();
    if (!att) return null;

    const test = await TestModel.findById(att.testId).lean().exec();
    if (!test) return null;

    const nowMs = Date.now();
    const serverNow = new Date(nowMs).toISOString();
    const expiresAt = att.expiresAt.toISOString();

    const orderedTqs = [...(test.testQuestions ?? [])].sort(
      (a, b) => a.questionOrder - b.questionOrder,
    );
    const qIds = orderedTqs.map((tq) => tq.questionId);
    const [qDocs, ansDocs] = await Promise.all([
      QuestionModel.find({ _id: { $in: qIds } }).lean().exec(),
      TestAttemptAnswerModel.find({ attemptId }).lean().exec(),
    ]);
    const qMap = new Map(qDocs.map((q) => [q._id, q]));
    const sectionMap = new Map((test.sections ?? []).map((s) => [s.id, s.name]));

    const questions: ActiveAttemptQuestionDTO[] = [];
    for (const tq of orderedTqs) {
      const q = qMap.get(tq.questionId);
      if (!q) continue;
      const sortedOpts = [...(q.options ?? [])].sort(
        (a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0),
      );
      questions.push({
        questionId: q._id,
        questionOrder: tq.questionOrder,
        sectionId: tq.sectionId,
        sectionName: (tq.sectionId && sectionMap.get(tq.sectionId)) || q.subjectSlug.toUpperCase(),
        subjectSlug: q.subjectSlug,
        topicName: q.topicName,
        sourceType: q.sourceType as ActiveAttemptQuestionDTO['sourceType'],
        stemMarkdown: q.stemMarkdown,
        marks: tq.marksOverride ?? q.marks,
        negativeMarkingFactor: test.negativeMarkingFactor,
        options: sortedOpts.map((o) => ({ label: o.label, text: o.text })),
      });
    }

    return {
      id: att._id,
      testId: att.testId,
      testTitle: test.title,
      status: att.status,
      startedAt: att.startedAt.toISOString(),
      expiresAt,
      serverNow,
      remainingSeconds: att.status === 'in_progress' ? computeRemainingSeconds(expiresAt, nowMs) : 0,
      durationSeconds: test.durationSeconds,
      totalMarks: test.totalMarks,
      negativeMarkingFactor: test.negativeMarkingFactor,
      sections: mapSections(test),
      questions,
      answers: ansDocs.map((a) => ({
        questionId: a.questionId,
        selectedOption: a.selectedOption,
        isMarkedForReview: a.isMarkedForReview,
        isVisited: a.isVisited,
        timeSpentSeconds: a.timeSpentSeconds,
      })),
    };
  }

  async saveAnswer(
    userId: string,
    attemptId: string,
    input: SaveAttemptAnswerInput,
  ): Promise<
    | { answer: AttemptAnswerStateDTO }
    | { conflict: 'NOT_FOUND' | 'ALREADY_SUBMITTED' | 'EXPIRED' | 'INVALID_QUESTION' }
  > {
    return withMongoTransaction(async (session) => {
      const att = await TestAttemptModel.findOne({ _id: attemptId, userId })
        .session(session)
        .lean()
        .exec();
      if (!att) return { conflict: 'NOT_FOUND' as const };
      if (att.status !== 'in_progress') return { conflict: 'ALREADY_SUBMITTED' as const };
      if (att.expiresAt.getTime() <= Date.now()) return { conflict: 'EXPIRED' as const };

      const test = await TestModel.findById(att.testId).session(session).lean().exec();
      if (!test || !(test.testQuestions ?? []).some((tq) => tq.questionId === input.questionId)) {
        return { conflict: 'INVALID_QUESTION' as const };
      }

      await TestAttemptAnswerModel.findOneAndUpdate(
        { attemptId, questionId: input.questionId },
        {
          $set: {
            selectedOption: input.selectedOption,
            isMarkedForReview: input.isMarkedForReview,
            isVisited: input.isVisited,
            timeSpentSeconds: input.timeSpentSeconds,
            updatedAt: new Date(),
          },
          $setOnInsert: {
            _id: crypto.randomUUID(),
            attemptId,
            questionId: input.questionId,
          },
        },
        { upsert: true, session },
      ).exec();

      return {
        answer: {
          questionId: input.questionId,
          selectedOption: input.selectedOption,
          isMarkedForReview: input.isMarkedForReview,
          isVisited: input.isVisited,
          timeSpentSeconds: input.timeSpentSeconds,
        },
      };
    });
  }

  async submitAttempt(
    userId: string,
    attemptId: string,
    reason: 'manual' | 'timeout',
  ): Promise<{ result: MockTestResultDTO; alreadySubmitted: boolean } | null> {
    const outcome = await withMongoTransaction(async (session) => {
      const att = await TestAttemptModel.findOne({ _id: attemptId, userId })
        .session(session)
        .lean()
        .exec();
      if (!att) return { missing: true as const };

      if (att.status !== 'in_progress') {
        return { missing: false as const, alreadySubmitted: true as const, result: null };
      }

      const test = await TestModel.findById(att.testId).session(session).lean().exec();
      if (!test) return { missing: true as const };

      const finalStatus: AttemptStatus =
        reason === 'timeout' || att.expiresAt.getTime() <= Date.now() ? 'expired' : 'submitted';
      const orderedTqs = [...(test.testQuestions ?? [])].sort(
        (a, b) => a.questionOrder - b.questionOrder,
      );
      const qIds = orderedTqs.map((tq) => tq.questionId);
      const [qDocs, qAnsDocs, userAnsDocs] = await Promise.all([
        QuestionModel.find({ _id: { $in: qIds } }).session(session).lean().exec(),
        QuestionAnswerModel.find({ _id: { $in: qIds } }).session(session).lean().exec(),
        TestAttemptAnswerModel.find({ attemptId }).session(session).lean().exec(),
      ]);
      const qMap = new Map(qDocs.map((q) => [q._id, q]));
      const qAnsMap = new Map(qAnsDocs.map((a) => [a._id, a]));
      const userAnsMap = new Map(userAnsDocs.map((a) => [a.questionId, a]));
      const sectionMap = new Map((test.sections ?? []).map((s) => [s.id, s.name]));

      const evalInputs = orderedTqs
        .map((tq) => {
          const q = qMap.get(tq.questionId);
          const qa = qAnsMap.get(tq.questionId);
          if (!q || !qa) return null;
          const ua = userAnsMap.get(tq.questionId);
          return {
            questionId: q._id,
            marks: tq.marksOverride ?? q.marks,
            negativeMarkingFactor: test.negativeMarkingFactor,
            correctOption: qa.correctOptionLabel,
            selectedOption: ua?.selectedOption ?? null,
            timeSpentSeconds: ua?.timeSpentSeconds ?? 0,
            subjectSlug: q.subjectSlug,
            subjectName: q.subjectName,
            sectionName: (tq.sectionId && sectionMap.get(tq.sectionId)) || q.subjectName,
          };
        })
        .filter((x): x is NonNullable<typeof x> => Boolean(x));

      const scoreSummary = evaluateTestAttempt(evalInputs);
      const outcomeMap = new Map(scoreSummary.perQuestion.map((p) => [p.questionId, p]));
      const now = new Date();

      for (const p of scoreSummary.perQuestion) {
        const isCorrect = p.outcome === 'unattempted' ? null : p.outcome === 'correct';
        await TestAttemptAnswerModel.findOneAndUpdate(
          { attemptId, questionId: p.questionId },
          {
            $set: { isCorrect, marksAwarded: p.marksAwarded, updatedAt: now },
            $setOnInsert: {
              _id: crypto.randomUUID(),
              attemptId,
              questionId: p.questionId,
              selectedOption: null,
              isMarkedForReview: false,
              isVisited: false,
              timeSpentSeconds: 0,
            },
          },
          { upsert: true, session },
        ).exec();
      }

      const subjectBreakdown = buildPerformanceBreakdown(
        evalInputs.map((item) => {
          const scored = outcomeMap.get(item.questionId)!;
          return {
            key: item.subjectSlug,
            label: item.subjectName,
            marks: item.marks,
            outcome: scored.outcome,
            marksAwarded: scored.marksAwarded,
          };
        }),
      );

      const sectionBreakdown = buildPerformanceBreakdown(
        evalInputs.map((item) => {
          const scored = outcomeMap.get(item.questionId)!;
          return {
            key: item.sectionName.toLowerCase().replace(/\s+/g, '-'),
            label: item.sectionName,
            marks: item.marks,
            outcome: scored.outcome,
            marksAwarded: scored.marksAwarded,
          };
        }),
      );

      await TestAttemptModel.updateOne(
        { _id: attemptId, userId, status: 'in_progress' },
        {
          $set: {
            status: finalStatus,
            submittedAt: now,
            timeSpentSeconds: Math.round(scoreSummary.totalTimeSeconds),
          },
        },
        { session },
      ).exec();

      await TestResultModel.create(
        [
          {
            _id: attemptId,
            userId,
            testId: att.testId,
            totalQuestions: scoreSummary.totalQuestions,
            attemptedCount: scoreSummary.attemptedCount,
            correctCount: scoreSummary.correctCount,
            incorrectCount: scoreSummary.incorrectCount,
            unattemptedCount: scoreSummary.unattemptedCount,
            rawScore: scoreSummary.rawScore,
            maxScore: scoreSummary.maxScore,
            accuracyPct: scoreSummary.accuracyPct,
            avgSecondsPerQuestion: scoreSummary.avgSecondsPerQuestion,
            subjectBreakdown: { subjects: subjectBreakdown, sections: sectionBreakdown },
            evaluatedAt: now,
          },
        ],
        { session },
      );

      return {
        missing: false as const,
        alreadySubmitted: false as const,
        result: {
          attemptId,
          testId: att.testId,
          testTitle: test.title,
          status: finalStatus,
          submittedAt: now.toISOString(),
          totalQuestions: scoreSummary.totalQuestions,
          attemptedCount: scoreSummary.attemptedCount,
          correctCount: scoreSummary.correctCount,
          incorrectCount: scoreSummary.incorrectCount,
          unattemptedCount: scoreSummary.unattemptedCount,
          rawScore: scoreSummary.rawScore,
          maxScore: scoreSummary.maxScore,
          accuracyPct: scoreSummary.accuracyPct,
          attemptPct:
            scoreSummary.totalQuestions > 0
              ? round2((scoreSummary.attemptedCount / scoreSummary.totalQuestions) * 100)
              : 0,
          totalTimeSeconds: scoreSummary.totalTimeSeconds,
          avgSecondsPerQuestion: scoreSummary.avgSecondsPerQuestion,
          subjectBreakdown,
          sectionBreakdown,
        } satisfies MockTestResultDTO,
      };
    });

    if (outcome.missing) return null;
    if (outcome.alreadySubmitted) {
      const existing = await this.getAttemptResult(userId, attemptId);
      return existing ? { result: existing, alreadySubmitted: true } : null;
    }
    return { result: outcome.result, alreadySubmitted: false };
  }

  async getAttemptResult(userId: string, attemptId: string): Promise<MockTestResultDTO | null> {
    const res = await TestResultModel.findOne({ _id: attemptId, userId }).lean().exec();
    if (!res) return null;
    const [att, test] = await Promise.all([
      TestAttemptModel.findOne({ _id: attemptId, userId }).lean().exec(),
      TestModel.findById(res.testId).lean().exec(),
    ]);
    if (!att || !test) return null;
    const breakdown = res.subjectBreakdown as {
      subjects?: SubjectPerformanceDTO[];
      sections?: SubjectPerformanceDTO[];
    };
    return {
      attemptId: res._id,
      testId: res.testId,
      testTitle: test.title,
      status: att.status,
      submittedAt: (att.submittedAt ?? res.evaluatedAt).toISOString(),
      totalQuestions: res.totalQuestions,
      attemptedCount: res.attemptedCount,
      correctCount: res.correctCount,
      incorrectCount: res.incorrectCount,
      unattemptedCount: res.unattemptedCount,
      rawScore: res.rawScore,
      maxScore: res.maxScore,
      accuracyPct: res.accuracyPct,
      attemptPct:
        res.totalQuestions > 0 ? round2((res.attemptedCount / res.totalQuestions) * 100) : 0,
      totalTimeSeconds: att.timeSpentSeconds,
      avgSecondsPerQuestion: res.avgSecondsPerQuestion,
      subjectBreakdown: breakdown?.subjects ?? [],
      sectionBreakdown: breakdown?.sections ?? [],
    };
  }

  async getAttemptReview(userId: string, attemptId: string): Promise<MockTestReviewItemDTO[] | null> {
    const att = await TestAttemptModel.findOne({ _id: attemptId, userId }).lean().exec();
    if (!att || att.status === 'in_progress') return null;
    const test = await TestModel.findById(att.testId).lean().exec();
    if (!test) return null;

    const orderedTqs = [...(test.testQuestions ?? [])].sort(
      (a, b) => a.questionOrder - b.questionOrder,
    );
    const qIds = orderedTqs.map((tq) => tq.questionId);
    const [qDocs, qAnsDocs, uAnsDocs] = await Promise.all([
      QuestionModel.find({ _id: { $in: qIds } }).lean().exec(),
      QuestionAnswerModel.find({ _id: { $in: qIds } }).lean().exec(),
      TestAttemptAnswerModel.find({ attemptId }).lean().exec(),
    ]);
    const qMap = new Map(qDocs.map((q) => [q._id, q]));
    const qaMap = new Map(qAnsDocs.map((a) => [a._id, a]));
    const uaMap = new Map(uAnsDocs.map((a) => [a.questionId, a]));
    const sectionMap = new Map((test.sections ?? []).map((s) => [s.id, s.name]));

    const items: MockTestReviewItemDTO[] = [];
    for (const tq of orderedTqs) {
      const q = qMap.get(tq.questionId);
      const qa = qaMap.get(tq.questionId);
      if (!q || !qa) continue;
      const ua = uaMap.get(tq.questionId);
      const selectedOption = ua?.selectedOption ?? null;
      const outcome: 'correct' | 'incorrect' | 'unattempted' =
        selectedOption === null ? 'unattempted' : ua?.isCorrect ? 'correct' : 'incorrect';
      items.push({
        questionId: q._id,
        questionOrder: tq.questionOrder,
        sectionName: (tq.sectionId && sectionMap.get(tq.sectionId)) || q.subjectSlug.toUpperCase(),
        subjectSlug: q.subjectSlug,
        topicName: q.topicName,
        stemMarkdown: q.stemMarkdown,
        options: [...(q.options ?? [])]
          .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))
          .map((o) => ({ label: o.label, text: o.text })),
        selectedOption,
        correctOption: qa.correctOptionLabel,
        outcome,
        marksAwarded: ua?.marksAwarded ?? 0,
        explanationMarkdown: qa.explanationMarkdown,
        shortcutMarkdown: qa.shortcutMarkdown,
        commonMistakeNote: qa.commonMistakeNote,
      });
    }
    return items;
  }

  async listAttemptHistory(userId: string, limit: number): Promise<AttemptHistoryItemDTO[]> {
    const safeLimit = Math.min(Math.max(1, limit), 50);
    const attempts = await TestAttemptModel.find({ userId })
      .sort({ startedAt: -1 })
      .limit(safeLimit)
      .lean()
      .exec();
    if (attempts.length === 0) return [];

    const testIds = Array.from(new Set(attempts.map((a) => a.testId)));
    const attIds = attempts.map((a) => a._id);
    const [tests, results] = await Promise.all([
      TestModel.find({ _id: { $in: testIds } }).lean().exec(),
      TestResultModel.find({ _id: { $in: attIds }, userId }).lean().exec(),
    ]);
    const tMap = new Map(tests.map((t) => [t._id, t]));
    const rMap = new Map(results.map((r) => [r._id, r]));

    return attempts.map((a) => {
      const t = tMap.get(a.testId);
      const r = rMap.get(a._id);
      return {
        attemptId: a._id,
        testId: a.testId,
        testTitle: t?.title ?? 'Mock Test',
        status: a.status,
        startedAt: a.startedAt.toISOString(),
        submittedAt: a.submittedAt ? a.submittedAt.toISOString() : null,
        rawScore: r ? r.rawScore : null,
        maxScore: t?.totalMarks ?? 0,
        accuracyPct: r ? r.accuracyPct : null,
      };
    });
  }
}
