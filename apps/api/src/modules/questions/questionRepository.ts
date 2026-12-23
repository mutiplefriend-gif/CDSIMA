import {
  evaluateQuestionAnswer,
  type OptionLabel,
  type PaginatedQuestionsDTO,
  type QuestionAnswerReviewDTO,
  type QuestionAttemptDTO,
  type QuestionDetailDTO,
  type QuestionFilterInput,
  type QuestionSortOption,
  type QuestionSummaryDTO,
} from '@cdsima/shared';
import type { SortOrder } from 'mongoose';
import {
  BookmarkModel,
  QuestionAnswerModel,
  QuestionAttemptModel,
  QuestionModel,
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
}
