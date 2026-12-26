import crypto from 'node:crypto';
import {
  evaluateQuestionAnswer,
  type AdminCreateQuestionInput,
  type AdminQuestionItemDTO,
  type AdminUpdateQuestionInput,
  type OptionLabel,
  type PaginatedQuestionsDTO,
  type QuestionAnswerReviewDTO,
  type QuestionAttemptDTO,
  type QuestionCoverageDTO,
  type QuestionDetailDTO,
  type QuestionFilterInput,
  type QuestionSortOption,
  type QuestionSourceType,
  type QuestionSubjectSlug,
  type QuestionSummaryDTO,
} from '@cdsima/shared';
import type { SortOrder } from 'mongoose';
import { withMongoTransaction } from '../../config/db.js';
import {
  BookmarkModel,
  QuestionAnswerModel,
  QuestionAttemptModel,
  QuestionModel,
  SubjectModel,
  TestModel,
  TopicModel,
  type QuestionDoc,
} from '../../db/models.js';

export interface QuestionRepository {
  listQuestions(
    filter: QuestionFilterInput,
    viewerUserId?: string,
  ): Promise<PaginatedQuestionsDTO>;
  getQuestionDetail(
    questionId: string,
    viewerUserId?: string,
  ): Promise<QuestionDetailDTO | null>;
  evaluateAndRecordAttempt(params: {
    questionId: string;
    selectedOption: OptionLabel | null;
    timeSpentSeconds: number;
    userId?: string;
  }): Promise<QuestionAnswerReviewDTO | null>;
  listBookmarkedQuestions(userId: string): Promise<QuestionSummaryDTO[]>;
  setBookmark(userId: string, questionId: string, bookmarked: boolean): Promise<boolean>;
  listUserAttempts(userId: string, limit: number): Promise<QuestionAttemptDTO[]>;
  getQuestionCoverage?(): Promise<QuestionCoverageDTO>;
  listAdminQuestions?(params: {
    subject?: QuestionSubjectSlug;
    sourceType?: QuestionSourceType;
    isPublished?: boolean;
    q?: string;
    page: number;
    limit: number;
  }): Promise<{ items: AdminQuestionItemDTO[]; page: number; limit: number; total: number; totalPages: number }>;
  createAdminQuestion?(
    input: AdminCreateQuestionInput,
  ): Promise<{ question: AdminQuestionItemDTO } | { conflict: 'DUPLICATE_QUESTION' }>;
  updateAdminQuestion?(
    id: string,
    input: AdminUpdateQuestionInput,
  ): Promise<{ question: AdminQuestionItemDTO } | { conflict: 'NOT_FOUND' | 'UNVERIFIED_OFFICIAL_PYQ' | 'DUPLICATE_QUESTION' }>;
  deleteAdminQuestion?(id: string): Promise<boolean | { conflict: 'REFERENCED_BY_TEST' }>;
  bulkImportQuestions?(items: AdminCreateQuestionInput[]): Promise<{
    created: number;
    skippedDuplicates: number;
    errors: Array<{ index: number; message: string }>;
  }>;
}

const SORT_MAP: Record<QuestionSortOption, Record<string, SortOrder>> = {
  newest: { createdAt: -1, _id: 1 },
  year_desc: { examYear: -1, examSession: -1, createdAt: -1, _id: 1 },
  year_asc: { examYear: 1, examSession: 1, createdAt: 1, _id: 1 },
  difficulty_asc: { difficultyRank: 1, createdAt: -1, _id: 1 },
};

function mapSummary(doc: QuestionDoc, isBookmarked?: boolean): QuestionSummaryDTO {
  return {
    id: doc._id,
    subjectSlug: doc.subjectSlug,
    subjectName: doc.subjectName,
    topicSlug: doc.topicSlug,
    topicName: doc.topicName,
    sourceType: doc.sourceType as QuestionSummaryDTO['sourceType'],
    examYear: doc.examYear,
    examSession: doc.examSession as QuestionSummaryDTO['examSession'],
    academyScope: doc.academyScope as QuestionSummaryDTO['academyScope'],
    difficulty: doc.difficulty as QuestionSummaryDTO['difficulty'],
    stemMarkdown: doc.stemMarkdown,
    marks: doc.marks,
    negativeMarks: doc.negativeMarks,
    estimatedSeconds: doc.estimatedSeconds,
    verificationStatus: doc.verificationStatus as QuestionSummaryDTO['verificationStatus'],
    sourceReference: doc.sourceReference,
    ...(isBookmarked !== undefined ? { isBookmarked } : {}),
  };
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export class MongoQuestionRepository implements QuestionRepository {
  async listQuestions(
    filter: QuestionFilterInput,
    viewerUserId?: string,
  ): Promise<PaginatedQuestionsDTO> {
    const query: Record<string, unknown> = { isPublished: true };
    if (filter.subject) query.subjectSlug = filter.subject;
    if (filter.topic) query.topicSlug = filter.topic;
    if (filter.sourceType) query.sourceType = filter.sourceType;
    if (filter.examYear !== undefined) query.examYear = filter.examYear;
    if (filter.examSession) query.examSession = filter.examSession;
    if (filter.academyScope) query.academyScope = filter.academyScope;
    if (filter.difficulty) query.difficulty = filter.difficulty;
    if (filter.q && filter.q.length > 0) {
      const rx = new RegExp(escapeRegex(filter.q), 'i');
      query.$or = [{ stemMarkdown: rx }, { topicName: rx }];
    }

    const total = await QuestionModel.countDocuments(query).exec();
    const skip = (filter.page - 1) * filter.limit;

    let docs: QuestionDoc[];
    if (filter.sort === 'difficulty_asc') {
      docs = await QuestionModel.aggregate<QuestionDoc>([
        { $match: query },
        {
          $addFields: {
            difficultyRank: {
              $switch: {
                branches: [
                  { case: { $eq: ['$difficulty', 'basic'] }, then: 1 },
                  { case: { $eq: ['$difficulty', 'intermediate'] }, then: 2 },
                  { case: { $eq: ['$difficulty', 'advanced'] }, then: 3 },
                  { case: { $eq: ['$difficulty', 'cds_level'] }, then: 4 },
                ],
                default: 5,
              },
            },
          },
        },
        { $sort: { difficultyRank: 1, createdAt: -1, _id: 1 } },
        { $skip: skip },
        { $limit: filter.limit },
      ]).exec();
    } else {
      docs = await QuestionModel.find(query)
        .sort(SORT_MAP[filter.sort])
        .skip(skip)
        .limit(filter.limit)
        .lean()
        .exec();
    }

    let bookmarkedIds = new Set<string>();
    if (viewerUserId && docs.length > 0) {
      const bDocs = await BookmarkModel.find({
        userId: viewerUserId,
        entityType: 'question',
        entityId: { $in: docs.map((d) => d._id) },
      })
        .select('entityId')
        .lean()
        .exec();
      bookmarkedIds = new Set(bDocs.map((b) => b.entityId));
    }

    return {
      items: docs.map((doc) => mapSummary(doc, bookmarkedIds.has(doc._id))),
      page: filter.page,
      limit: filter.limit,
      total,
      totalPages: total === 0 ? 0 : Math.ceil(total / filter.limit),
    };
  }

  async getQuestionDetail(
    questionId: string,
    viewerUserId?: string,
  ): Promise<QuestionDetailDTO | null> {
    const doc = await QuestionModel.findOne({ _id: questionId, isPublished: true }).lean().exec();
    if (!doc) return null;

    let isBookmarked = false;
    if (viewerUserId) {
      const exists = await BookmarkModel.exists({
        userId: viewerUserId,
        entityType: 'question',
        entityId: questionId,
      }).exec();
      isBookmarked = Boolean(exists);
    }

    const sortedOptions = [...(doc.options ?? [])].sort(
      (a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0) || a.label.localeCompare(b.label),
    );

    return {
      ...mapSummary(doc, isBookmarked),
      options: sortedOptions.map((o) => ({ label: o.label, text: o.text })),
    };
  }

  async evaluateAndRecordAttempt(params: {
    questionId: string;
    selectedOption: OptionLabel | null;
    timeSpentSeconds: number;
    userId?: string;
  }): Promise<QuestionAnswerReviewDTO | null> {
    const [question, answer] = await Promise.all([
      QuestionModel.findOne({ _id: params.questionId, isPublished: true }).lean().exec(),
      QuestionAnswerModel.findById(params.questionId).lean().exec(),
    ]);
    if (!question || !answer) return null;

    const evaluated = evaluateQuestionAnswer({
      selectedOption: params.selectedOption,
      correctOption: answer.correctOptionLabel,
      marks: question.marks,
      negativeMarks: question.negativeMarks,
    });

    let attemptId: string | undefined;
    let attemptedAt: string | undefined;
    if (params.userId) {
      const now = new Date();
      const created = await QuestionAttemptModel.create({
        userId: params.userId,
        questionId: params.questionId,
        selectedOption: params.selectedOption,
        isCorrect: evaluated.isCorrect,
        marksAwarded: evaluated.marksAwarded,
        timeSpentSeconds: params.timeSpentSeconds,
        attemptedAt: now,
      });
      attemptId = created._id;
      attemptedAt = now.toISOString();
    }

    return {
      questionId: params.questionId,
      selectedOption: params.selectedOption,
      correctOption: answer.correctOptionLabel,
      isCorrect: evaluated.isCorrect,
      marksAwarded: evaluated.marksAwarded,
      explanationMarkdown: answer.explanationMarkdown,
      shortcutMarkdown: answer.shortcutMarkdown,
      commonMistakeNote: answer.commonMistakeNote,
      ...(attemptId ? { attemptId } : {}),
      ...(attemptedAt ? { attemptedAt } : {}),
    };
  }

  async listBookmarkedQuestions(userId: string): Promise<QuestionSummaryDTO[]> {
    const bookmarks = await BookmarkModel.find({
      userId,
      entityType: 'question',
    })
      .sort({ createdAt: -1 })
      .lean()
      .exec();
    if (bookmarks.length === 0) return [];

    const qIds = bookmarks.map((b) => b.entityId);
    const questions = await QuestionModel.find({ _id: { $in: qIds }, isPublished: true })
      .lean()
      .exec();
    const qMap = new Map(questions.map((q) => [q._id, q]));
    return qIds
      .map((id) => qMap.get(id))
      .filter((q): q is NonNullable<typeof q> => Boolean(q))
      .map((q) => mapSummary(q, true));
  }

  async setBookmark(userId: string, questionId: string, bookmarked: boolean): Promise<boolean> {
    const exists = await QuestionModel.exists({ _id: questionId, isPublished: true }).exec();
    if (!exists) return false;

    if (bookmarked) {
      await BookmarkModel.updateOne(
        { userId, entityType: 'question', entityId: questionId },
        { $setOnInsert: { userId, entityType: 'question', entityId: questionId, createdAt: new Date() } },
        { upsert: true },
      ).exec();
    } else {
      await BookmarkModel.deleteOne({
        userId,
        entityType: 'question',
        entityId: questionId,
      }).exec();
    }
    return true;
  }

  async listUserAttempts(userId: string, limit: number): Promise<QuestionAttemptDTO[]> {
    const safeLimit = Math.min(Math.max(1, limit), 50);
    const attempts = await QuestionAttemptModel.find({ userId })
      .sort({ attemptedAt: -1 })
      .limit(safeLimit)
      .lean()
      .exec();
    if (attempts.length === 0) return [];

    const qIds = Array.from(new Set(attempts.map((a) => a.questionId)));
    const [questions, answers] = await Promise.all([
      QuestionModel.find({ _id: { $in: qIds } }).lean().exec(),
      QuestionAnswerModel.find({ _id: { $in: qIds } }).lean().exec(),
    ]);
    const qMap = new Map(questions.map((q) => [q._id, q]));
    const aMap = new Map(answers.map((a) => [a._id, a]));

    const items: QuestionAttemptDTO[] = [];
    for (const att of attempts) {
      const q = qMap.get(att.questionId);
      const a = aMap.get(att.questionId);
      if (!q || !a) continue;
      items.push({
        id: att._id,
        questionId: att.questionId,
        subjectSlug: q.subjectSlug,
        topicName: q.topicName,
        sourceType: q.sourceType as QuestionSummaryDTO['sourceType'],
        examYear: q.examYear,
        examSession: q.examSession as QuestionSummaryDTO['examSession'],
        stemPreview:
          q.stemMarkdown.length > 140 ? `${q.stemMarkdown.slice(0, 137)}...` : q.stemMarkdown,
        selectedOption: att.selectedOption,
        correctOption: a.correctOptionLabel,
        isCorrect: att.isCorrect,
        marksAwarded: att.marksAwarded,
        timeSpentSeconds: att.timeSpentSeconds,
        attemptedAt: att.attemptedAt.toISOString(),
      });
    }
    return items;
  }

  private async ensureSubjectAndTopic(
    subjectSlug: QuestionSubjectSlug,
    topicSlug: string,
    topicName: string,
  ): Promise<{ subjectId: string; subjectName: string; topicId: string }> {
    const subjectNames: Record<QuestionSubjectSlug, string> = {
      mathematics: 'Elementary Mathematics',
      english: 'English',
      gk: 'General Knowledge',
    };
    const subjectName = subjectNames[subjectSlug];
    let subject = await SubjectModel.findOne({ slug: subjectSlug }).lean().exec();
    if (!subject) {
      const created = await SubjectModel.create({
        _id: crypto.randomUUID(),
        slug: subjectSlug,
        name: subjectName,
        category: 'written',
        displayOrder: subjectSlug === 'mathematics' ? 1 : subjectSlug === 'english' ? 2 : 3,
        isPublished: true,
      });
      subject = created.toObject();
    }

    const normalizedSlug = topicSlug.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-');
    let topic = await TopicModel.findOne({ subjectId: subject._id, slug: normalizedSlug }).lean().exec();
    if (!topic) {
      const syllabusCode = `${subjectSlug.slice(0, 3).toUpperCase()}-${normalizedSlug.slice(0, 24).toUpperCase()}`;
      const created = await TopicModel.create({
        _id: crypto.randomUUID(),
        subjectId: subject._id,
        slug: normalizedSlug,
        name: topicName.trim(),
        syllabusCode: `${syllabusCode}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
        isPublished: true,
      });
      topic = created.toObject();
    }

    return { subjectId: subject._id, subjectName: subject.name, topicId: topic._id };
  }

  private async hasDuplicateStem(
    subjectSlug: QuestionSubjectSlug,
    stemMarkdown: string,
    excludeId?: string,
  ): Promise<boolean> {
    const tokens = stemMarkdown
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map(escapeRegex);
    if (tokens.length === 0) return false;
    const query: Record<string, unknown> = {
      subjectSlug,
      stemMarkdown: new RegExp(`^\\s*${tokens.join('\\s+')}\\s*$`, 'i'),
    };
    if (excludeId) {
      query._id = { $ne: excludeId };
    }
    const existing = await QuestionModel.exists(query).exec();
    return Boolean(existing);
  }

  async getQuestionCoverage(): Promise<QuestionCoverageDTO> {
    const docs = await QuestionModel.find({})
      .select('sourceType subjectSlug verificationStatus isPublished')
      .lean()
      .exec();

    const bySource: Record<QuestionSourceType, number> = {
      official_pyq: 0,
      adapted_pyq: 0,
      practice: 0,
    };
    const publishedBySource: Record<QuestionSourceType, number> = {
      official_pyq: 0,
      adapted_pyq: 0,
      practice: 0,
    };
    const bySubject: Record<QuestionSubjectSlug, number> = {
      mathematics: 0,
      english: 0,
      gk: 0,
    };
    let published = 0;
    let unpublished = 0;
    let pendingVerification = 0;

    for (const d of docs) {
      const src = (d.sourceType as QuestionSourceType) in bySource
        ? (d.sourceType as QuestionSourceType)
        : 'practice';
      bySource[src] += 1;
      bySubject[d.subjectSlug] += 1;
      if (d.isPublished) {
        published += 1;
        publishedBySource[src] += 1;
      } else {
        unpublished += 1;
      }
      if (d.verificationStatus !== 'verified' && d.verificationStatus !== 'published') {
        pendingVerification += 1;
      }
    }

    return {
      total: docs.length,
      published,
      unpublished,
      bySource,
      publishedBySource,
      bySubject,
      pendingVerification,
    };
  }

  async listAdminQuestions(params: {
    subject?: QuestionSubjectSlug;
    sourceType?: QuestionSourceType;
    isPublished?: boolean;
    q?: string;
    page: number;
    limit: number;
  }): Promise<{
    items: AdminQuestionItemDTO[];
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  }> {
    const query: Record<string, unknown> = {};
    if (params.subject) query.subjectSlug = params.subject;
    if (params.sourceType) query.sourceType = params.sourceType;
    if (params.isPublished !== undefined) query.isPublished = params.isPublished;
    if (params.q?.trim()) {
      const rx = new RegExp(escapeRegex(params.q.trim()), 'i');
      query.$or = [{ stemMarkdown: rx }, { topicName: rx }, { sourceReference: rx }];
    }

    const total = await QuestionModel.countDocuments(query).exec();
    const skip = (params.page - 1) * params.limit;
    const docs = await QuestionModel.find(query)
      .sort({ createdAt: -1, _id: 1 })
      .skip(skip)
      .limit(params.limit)
      .lean()
      .exec();

    const answers = await QuestionAnswerModel.find({
      _id: { $in: docs.map((d) => d._id) },
    })
      .lean()
      .exec();
    const answerMap = new Map(answers.map((a) => [a._id, a]));

    const items: AdminQuestionItemDTO[] = docs.map((doc) => {
      const ans = answerMap.get(doc._id);
      const sortedOptions = [...(doc.options ?? [])].sort(
        (a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0) || a.label.localeCompare(b.label),
      );
      return {
        ...mapSummary(doc),
        options: sortedOptions.map((o) => ({ label: o.label, text: o.text })),
        correctOption: ans?.correctOptionLabel ?? 'A',
        explanationMarkdown: ans?.explanationMarkdown ?? '',
        shortcutMarkdown: ans?.shortcutMarkdown ?? null,
        commonMistakeNote: ans?.commonMistakeNote ?? null,
        isPublished: doc.isPublished,
      };
    });

    return {
      items,
      page: params.page,
      limit: params.limit,
      total,
      totalPages: total === 0 ? 0 : Math.ceil(total / params.limit),
    };
  }

  async createAdminQuestion(
    input: AdminCreateQuestionInput,
  ): Promise<{ question: AdminQuestionItemDTO } | { conflict: 'DUPLICATE_QUESTION' }> {
    const isDup = await this.hasDuplicateStem(input.subjectSlug, input.stemMarkdown);
    if (isDup) {
      return { conflict: 'DUPLICATE_QUESTION' };
    }

    const { subjectId, subjectName, topicId } = await this.ensureSubjectAndTopic(
      input.subjectSlug,
      input.topicSlug,
      input.topicName,
    );

    const id = crypto.randomUUID();
    const normalizedTopicSlug = input.topicSlug.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-');
    const doc = await withMongoTransaction(async (session) => {
      const [created] = await QuestionModel.create(
        [
          {
            _id: id,
            subjectId,
            subjectSlug: input.subjectSlug,
            subjectName,
            topicId,
            topicSlug: normalizedTopicSlug,
            topicName: input.topicName.trim(),
            sourceType: input.sourceType,
            examYear: input.examYear ?? null,
            examSession: input.examSession ?? null,
            academyScope: input.academyScope,
            difficulty: input.difficulty,
            stemMarkdown: input.stemMarkdown.trim(),
            options: input.options.map((opt, idx) => ({
              label: opt.label,
              text: opt.text.trim(),
              displayOrder: idx,
            })),
            marks: input.marks,
            negativeMarks: input.negativeMarks,
            estimatedSeconds: input.estimatedSeconds,
            verificationStatus: input.verificationStatus,
            sourceReference: input.sourceReference?.trim() || null,
            isPublished: input.isPublished,
          },
        ],
        { session },
      );

      await QuestionAnswerModel.create(
        [
          {
            _id: id,
            correctOptionLabel: input.correctOption,
            explanationMarkdown: input.explanationMarkdown.trim(),
            shortcutMarkdown: input.shortcutMarkdown?.trim() || null,
            commonMistakeNote: input.commonMistakeNote?.trim() || null,
          },
        ],
        { session },
      );

      return created!.toObject();
    });
    return {
      question: {
        ...mapSummary(doc),
        options: input.options.map((o) => ({ label: o.label, text: o.text.trim() })),
        correctOption: input.correctOption,
        explanationMarkdown: input.explanationMarkdown.trim(),
        shortcutMarkdown: input.shortcutMarkdown?.trim() || null,
        commonMistakeNote: input.commonMistakeNote?.trim() || null,
        isPublished: doc.isPublished,
      },
    };
  }

  async updateAdminQuestion(
    id: string,
    input: AdminUpdateQuestionInput,
  ): Promise<
    | { question: AdminQuestionItemDTO }
    | { conflict: 'NOT_FOUND' | 'UNVERIFIED_OFFICIAL_PYQ' | 'DUPLICATE_QUESTION' }
  > {
    const existing = await QuestionModel.findById(id).lean().exec();
    if (!existing) return { conflict: 'NOT_FOUND' };

    const nextSourceType = input.sourceType ?? existing.sourceType;
    const nextVerification = input.verificationStatus ?? existing.verificationStatus;
    const nextIsPublished = input.isPublished ?? existing.isPublished;
    const nextExamYear = input.examYear !== undefined ? input.examYear : existing.examYear;
    const nextExamSession = input.examSession !== undefined ? input.examSession : existing.examSession;
    const nextSourceRef =
      input.sourceReference !== undefined ? input.sourceReference : existing.sourceReference;

    if (nextSourceType === 'official_pyq' && nextIsPublished) {
      if (nextVerification !== 'verified' && nextVerification !== 'published') {
        return { conflict: 'UNVERIFIED_OFFICIAL_PYQ' };
      }
      if (!nextExamYear || !nextExamSession || !nextSourceRef || nextSourceRef.trim().length < 5) {
        return { conflict: 'UNVERIFIED_OFFICIAL_PYQ' };
      }
    }

    if (input.stemMarkdown && input.stemMarkdown.trim() !== existing.stemMarkdown.trim()) {
      const isDup = await this.hasDuplicateStem(existing.subjectSlug, input.stemMarkdown, id);
      if (isDup) return { conflict: 'DUPLICATE_QUESTION' };
    }

    const questionUpdates: Record<string, unknown> = {};
    if (input.topicSlug !== undefined) {
      questionUpdates.topicSlug = input.topicSlug.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-');
    }
    if (input.topicName !== undefined) questionUpdates.topicName = input.topicName.trim();
    if (input.sourceType !== undefined) questionUpdates.sourceType = input.sourceType;
    if (input.examYear !== undefined) questionUpdates.examYear = input.examYear;
    if (input.examSession !== undefined) questionUpdates.examSession = input.examSession;
    if (input.academyScope !== undefined) questionUpdates.academyScope = input.academyScope;
    if (input.difficulty !== undefined) questionUpdates.difficulty = input.difficulty;
    if (input.stemMarkdown !== undefined) questionUpdates.stemMarkdown = input.stemMarkdown.trim();
    if (input.options !== undefined) {
      questionUpdates.options = input.options.map((opt, idx) => ({
        label: opt.label,
        text: opt.text.trim(),
        displayOrder: idx,
      }));
    }
    if (input.marks !== undefined) questionUpdates.marks = input.marks;
    if (input.negativeMarks !== undefined) questionUpdates.negativeMarks = input.negativeMarks;
    if (input.estimatedSeconds !== undefined) questionUpdates.estimatedSeconds = input.estimatedSeconds;
    if (input.verificationStatus !== undefined) questionUpdates.verificationStatus = input.verificationStatus;
    if (input.sourceReference !== undefined) questionUpdates.sourceReference = input.sourceReference?.trim() || null;
    if (input.isPublished !== undefined) questionUpdates.isPublished = input.isPublished;

    const updated =
      Object.keys(questionUpdates).length > 0
        ? await QuestionModel.findByIdAndUpdate(
            id,
            { $set: questionUpdates },
            { returnDocument: 'after' },
          )
            .lean()
            .exec()
        : existing;

    if (!updated) return { conflict: 'NOT_FOUND' };

    const answerUpdates: Record<string, unknown> = {};
    if (input.correctOption !== undefined) answerUpdates.correctOptionLabel = input.correctOption;
    if (input.explanationMarkdown !== undefined) {
      answerUpdates.explanationMarkdown = input.explanationMarkdown.trim();
    }
    if (input.shortcutMarkdown !== undefined) {
      answerUpdates.shortcutMarkdown = input.shortcutMarkdown?.trim() || null;
    }
    if (input.commonMistakeNote !== undefined) {
      answerUpdates.commonMistakeNote = input.commonMistakeNote?.trim() || null;
    }

    const ans =
      Object.keys(answerUpdates).length > 0
        ? await QuestionAnswerModel.findByIdAndUpdate(
            id,
            { $set: answerUpdates },
            { returnDocument: 'after', upsert: false },
          )
            .lean()
            .exec()
        : await QuestionAnswerModel.findById(id).lean().exec();

    const sortedOptions = [...(updated.options ?? [])].sort(
      (a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0) || a.label.localeCompare(b.label),
    );

    return {
      question: {
        ...mapSummary(updated),
        options: sortedOptions.map((o) => ({ label: o.label, text: o.text })),
        correctOption: ans?.correctOptionLabel ?? 'A',
        explanationMarkdown: ans?.explanationMarkdown ?? '',
        shortcutMarkdown: ans?.shortcutMarkdown ?? null,
        commonMistakeNote: ans?.commonMistakeNote ?? null,
        isPublished: updated.isPublished,
      },
    };
  }

  async deleteAdminQuestion(id: string): Promise<boolean | { conflict: 'REFERENCED_BY_TEST' }> {
    const referenced = await TestModel.exists({ 'testQuestions.questionId': id }).exec();
    if (referenced) {
      return { conflict: 'REFERENCED_BY_TEST' };
    }
    return withMongoTransaction(async (session) => {
      const deleted = await QuestionModel.deleteOne({ _id: id }, { session }).exec();
      await QuestionAnswerModel.deleteOne({ _id: id }, { session }).exec();
      await BookmarkModel.deleteMany({ entityType: 'question', entityId: id }, { session }).exec();
      return (deleted.deletedCount ?? 0) > 0;
    });
  }

  async bulkImportQuestions(items: AdminCreateQuestionInput[]): Promise<{
    created: number;
    skippedDuplicates: number;
    errors: Array<{ index: number; message: string }>;
  }> {
    let created = 0;
    let skippedDuplicates = 0;
    const errors: Array<{ index: number; message: string }> = [];

    for (let i = 0; i < items.length; i++) {
      const item = items[i]!;
      try {
        const result = await this.createAdminQuestion(item);
        if ('conflict' in result) {
          skippedDuplicates += 1;
        } else {
          created += 1;
        }
      } catch (err) {
        errors.push({
          index: i,
          message: err instanceof Error ? err.message : 'Failed to import question',
        });
      }
    }

    return { created, skippedDuplicates, errors };
  }
}
