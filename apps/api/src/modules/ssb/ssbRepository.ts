import crypto from 'node:crypto';
import {
  countStoryWords,
  evaluateOirAttempt,
  type OirAttemptDTO,
  type OirDifficulty,
  type OirFilterInput,
  type OirQuestionDTO,
  type OirResultDTO,
  type OirTopicDTO,
  type OptionLabel,
  type PpdtAttemptDTO,
  type PpdtChecklistDTO,
  type PpdtExerciseDTO,
  type SsbModuleProgressDTO,
  type SsbModuleSlug,
  type UpdatePpdtAttemptInput,
} from '@cdsima/shared';
import { withMongoTransaction } from '../../config/db.js';
import {
  OirAttemptAnswerModel,
  OirAttemptModel,
  OirQuestionModel,
  OirTopicModel,
  PpdtAttemptModel,
  PpdtExerciseModel,
  SsbModuleProgressModel,
  type OirAttemptDoc,
  type OirQuestionDoc,
  type PpdtAttemptDoc,
  type PpdtExerciseDoc,
  type SsbModuleProgressDoc,
} from '../../db/models.js';

export interface SsbRepository {
  listOirTopics(): Promise<OirTopicDTO[]>;
  listOirQuestions(filter: OirFilterInput): Promise<{ items: OirQuestionDTO[]; total: number }>;
  getOirQuestionById(id: string): Promise<OirQuestionDTO | null>;
  selectOirQuestionIds(params: {
    topic?: string;
    difficulty?: OirDifficulty;
    limit: number;
  }): Promise<string[]>;
  listPpdtExercises(): Promise<PpdtExerciseDTO[]>;
  getPpdtExerciseById(id: string): Promise<PpdtExerciseDTO | null>;

  createOirAttempt(params: {
    userId: string;
    topicSlug: string | null;
    difficulty: OirDifficulty | null;
    questionIds: string[];
    durationSeconds: number;
  }): Promise<OirAttemptDTO>;
  listOirAttempts(userId: string): Promise<OirAttemptDTO[]>;
  getOirAttempt(userId: string, attemptId: string): Promise<OirAttemptDTO | null>;
  saveOirAnswer(
    userId: string,
    attemptId: string,
    questionId: string,
    selectedOption: OptionLabel | null,
  ): Promise<
    { saved: true } | { conflict: 'NOT_FOUND' | 'ALREADY_SUBMITTED' | 'QUESTION_NOT_IN_ATTEMPT' }
  >;
  submitOirAttempt(
    userId: string,
    attemptId: string,
    answers: Array<{ questionId: string; selectedOption: OptionLabel | null }>,
  ): Promise<{ result: OirResultDTO } | { conflict: 'NOT_FOUND' | 'ALREADY_SUBMITTED' }>;
  getOirResult(userId: string, attemptId: string): Promise<OirResultDTO | null>;

  createPpdtAttempt(userId: string, exerciseId: string): Promise<PpdtAttemptDTO | null>;
  listPpdtAttempts(userId: string): Promise<PpdtAttemptDTO[]>;
  getPpdtAttempt(userId: string, attemptId: string): Promise<PpdtAttemptDTO | null>;
  updatePpdtAttempt(
    userId: string,
    attemptId: string,
    input: UpdatePpdtAttemptInput,
  ): Promise<{ attempt: PpdtAttemptDTO } | { conflict: 'NOT_FOUND' | 'ALREADY_SUBMITTED' }>;
  submitPpdtAttempt(
    userId: string,
    attemptId: string,
  ): Promise<{ attempt: PpdtAttemptDTO } | { conflict: 'NOT_FOUND' | 'ALREADY_SUBMITTED' }>;

  getProgress(userId: string): Promise<SsbModuleProgressDTO[]>;
  upsertProgress(
    userId: string,
    moduleSlug: SsbModuleSlug,
    completionPct: number,
  ): Promise<SsbModuleProgressDTO>;
}

const DEFAULT_CHECKLIST: PpdtChecklistDTO = {
  clearCharacters: false,
  realisticAction: false,
  positiveOutcome: false,
  noMemorizedCliché: false,
  fitsTimeLimit: false,
};

function mapPublicOirQuestion(doc: Omit<OirQuestionDoc, 'correctOption' | 'explanation'>): OirQuestionDTO {
  return {
    id: doc._id,
    topicSlug: doc.topicSlug,
    topicName: doc.topicName,
    category: doc.category,
    difficulty: doc.difficulty as OirDifficulty,
    stem: doc.stem,
    options: [
      { label: 'A', text: doc.optionA },
      { label: 'B', text: doc.optionB },
      { label: 'C', text: doc.optionC },
      { label: 'D', text: doc.optionD },
    ],
    isOriginalPractice: doc.isOriginalPractice,
    sourceReference: doc.sourceReference,
  };
}

function mapOirAttempt(
  doc: OirAttemptDoc,
  questions: OirQuestionDTO[],
  savedAnswers?: Record<string, OptionLabel | null>,
): OirAttemptDTO {
  return {
    id: doc._id,
    status: doc.status,
    topicSlug: doc.topicSlug,
    difficulty: doc.difficulty as OirDifficulty | null,
    totalQuestions: doc.totalQuestions,
    startedAt: doc.startedAt.toISOString(),
    expiresAt: doc.expiresAt.toISOString(),
    submittedAt: doc.submittedAt ? doc.submittedAt.toISOString() : null,
    correctCount: doc.correctCount,
    incorrectCount: doc.incorrectCount,
    unattemptedCount: doc.unattemptedCount,
    accuracyPct: doc.accuracyPct,
    questions,
    ...(savedAnswers !== undefined ? { savedAnswers } : {}),
  };
}

function mapPpdtExercise(doc: PpdtExerciseDoc): PpdtExerciseDTO {
  return {
    id: doc._id,
    slug: doc.slug,
    title: doc.title,
    difficulty: doc.difficulty as OirDifficulty,
    sceneDescription: doc.sceneDescription,
    observationPrompts: doc.observationPrompts ?? [],
    isOriginalExercise: doc.isOriginalExercise,
    recommendedViewingSeconds: 30,
    recommendedWritingMinutes: 4,
  };
}

function mapPpdtAttempt(doc: PpdtAttemptDoc, exerciseTitle: string): PpdtAttemptDTO {
  return {
    id: doc._id,
    exerciseId: doc.exerciseId,
    exerciseTitle,
    status: doc.status,
    charactersSummary: doc.charactersSummary,
    mainCharacterAge: doc.mainCharacterAge,
    mainCharacterGender: doc.mainCharacterGender,
    mainCharacterMood: doc.mainCharacterMood,
    situationSummary: doc.situationSummary,
    storyText: doc.storyText,
    selfEvalChecklist: (doc.selfEvalChecklist as unknown as PpdtChecklistDTO) ?? DEFAULT_CHECKLIST,
    wordCount: doc.wordCount,
    updatedAt: doc.updatedAt.toISOString(),
    submittedAt: doc.submittedAt ? doc.submittedAt.toISOString() : null,
  };
}

function mapProgress(doc: SsbModuleProgressDoc): SsbModuleProgressDTO {
  return {
    moduleSlug: doc.moduleSlug as SsbModuleSlug,
    completionPct: doc.completionPct,
    lastAccessedAt: doc.lastAccessedAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

export class MongoSsbRepository implements SsbRepository {
  async listOirTopics(): Promise<OirTopicDTO[]> {
    const docs = await OirTopicModel.find({})
      .sort({ displayOrder: 1, name: 1 })
      .lean()
      .exec();
    return docs.map((d) => ({
      slug: d.slug,
      name: d.name,
      category: d.category,
      description: d.description,
    }));
  }

  async listOirQuestions(filter: OirFilterInput): Promise<{ items: OirQuestionDTO[]; total: number }> {
    const query: Record<string, unknown> = { isPublished: true };
    if (filter.topic) query.topicSlug = filter.topic;
    if (filter.category) query.category = filter.category;
    if (filter.difficulty) query.difficulty = filter.difficulty;

    const total = await OirQuestionModel.countDocuments(query).exec();
    const skip = (filter.page - 1) * filter.limit;
    const docs = await OirQuestionModel.find(query)
      .select('-correctOption -explanation')
      .sort({ createdAt: 1, _id: 1 })
      .skip(skip)
      .limit(filter.limit)
      .lean()
      .exec();

    return { items: docs.map(mapPublicOirQuestion), total };
  }

  async getOirQuestionById(id: string): Promise<OirQuestionDTO | null> {
    const doc = await OirQuestionModel.findOne({ _id: id, isPublished: true })
      .select('-correctOption -explanation')
      .lean()
      .exec();
    return doc ? mapPublicOirQuestion(doc) : null;
  }

  async selectOirQuestionIds(params: {
    topic?: string;
    difficulty?: OirDifficulty;
    limit: number;
  }): Promise<string[]> {
    const query: Record<string, unknown> = { isPublished: true };
    if (params.topic) query.topicSlug = params.topic;
    if (params.difficulty) query.difficulty = params.difficulty;
    const docs = await OirQuestionModel.find(query)
      .select('_id')
      .sort({ createdAt: 1, _id: 1 })
      .limit(params.limit)
      .lean()
      .exec();
    return docs.map((d) => d._id);
  }

  async listPpdtExercises(): Promise<PpdtExerciseDTO[]> {
    const docs = await PpdtExerciseModel.find({ isPublished: true })
      .sort({ createdAt: 1, _id: 1 })
      .lean()
      .exec();
    return docs.map(mapPpdtExercise);
  }

  async getPpdtExerciseById(id: string): Promise<PpdtExerciseDTO | null> {
    const doc = await PpdtExerciseModel.findOne({ _id: id, isPublished: true }).lean().exec();
    return doc ? mapPpdtExercise(doc) : null;
  }

  async createOirAttempt(params: {
    userId: string;
    topicSlug: string | null;
    difficulty: OirDifficulty | null;
    questionIds: string[];
    durationSeconds: number;
  }): Promise<OirAttemptDTO> {
    return withMongoTransaction(async (session) => {
      const attemptId = crypto.randomUUID();
      const startedAt = new Date();
      const expiresAt = new Date(startedAt.getTime() + params.durationSeconds * 1000);

      const [created] = await OirAttemptModel.create(
        [
          {
            _id: attemptId,
            userId: params.userId,
            status: 'in_progress',
            topicSlug: params.topicSlug,
            difficulty: params.difficulty,
            totalQuestions: params.questionIds.length,
            startedAt,
            expiresAt,
            submittedAt: null,
            correctCount: 0,
            incorrectCount: 0,
            unattemptedCount: 0,
            accuracyPct: 0,
          },
        ],
        { session },
      );

      if (params.questionIds.length > 0) {
        await OirAttemptAnswerModel.insertMany(
          params.questionIds.map((qid) => ({
            _id: crypto.randomUUID(),
            attemptId,
            questionId: qid,
            selectedOption: null,
            isCorrect: null,
          })),
          { session },
        );
      }

      const qDocs = await OirQuestionModel.find({ _id: { $in: params.questionIds } })
        .select('-correctOption -explanation')
        .sort({ createdAt: 1, _id: 1 })
        .session(session)
        .lean()
        .exec();

      return mapOirAttempt(created!.toObject(), qDocs.map(mapPublicOirQuestion), {});
    });
  }

  async listOirAttempts(userId: string): Promise<OirAttemptDTO[]> {
    const docs = await OirAttemptModel.find({ userId })
      .sort({ startedAt: -1 })
      .limit(50)
      .lean()
      .exec();
    return docs.map((d) => mapOirAttempt(d, []));
  }

  async getOirAttempt(userId: string, attemptId: string): Promise<OirAttemptDTO | null> {
    const doc = await OirAttemptModel.findOne({ _id: attemptId, userId }).lean().exec();
    if (!doc) return null;

    const ansDocs = await OirAttemptAnswerModel.find({ attemptId }).lean().exec();
    const qIds = ansDocs.map((a) => a.questionId);
    const qDocs = await OirQuestionModel.find({ _id: { $in: qIds } })
      .select('-correctOption -explanation')
      .sort({ createdAt: 1, _id: 1 })
      .lean()
      .exec();

    const savedAnswers: Record<string, OptionLabel | null> = {};
    for (const a of ansDocs) {
      if (a.selectedOption !== null && a.selectedOption !== undefined) {
        savedAnswers[a.questionId] = a.selectedOption;
      }
    }
    return mapOirAttempt(doc, qDocs.map(mapPublicOirQuestion), savedAnswers);
  }

  async saveOirAnswer(
    userId: string,
    attemptId: string,
    questionId: string,
    selectedOption: OptionLabel | null,
  ): Promise<
    { saved: true } | { conflict: 'NOT_FOUND' | 'ALREADY_SUBMITTED' | 'QUESTION_NOT_IN_ATTEMPT' }
  > {
    return withMongoTransaction(async (session) => {
      const att = await OirAttemptModel.findOne({ _id: attemptId, userId })
        .session(session)
        .lean()
        .exec();
      if (!att) return { conflict: 'NOT_FOUND' as const };
      if (att.status !== 'in_progress') return { conflict: 'ALREADY_SUBMITTED' as const };

      const upd = await OirAttemptAnswerModel.updateOne(
        { attemptId, questionId },
        { $set: { selectedOption } },
        { session },
      ).exec();
      if (upd.matchedCount === 0) return { conflict: 'QUESTION_NOT_IN_ATTEMPT' as const };
      return { saved: true as const };
    });
  }

  async submitOirAttempt(
    userId: string,
    attemptId: string,
    answers: Array<{ questionId: string; selectedOption: OptionLabel | null }>,
  ): Promise<{ result: OirResultDTO } | { conflict: 'NOT_FOUND' | 'ALREADY_SUBMITTED' }> {
    return withMongoTransaction(async (session) => {
      const att = await OirAttemptModel.findOne({ _id: attemptId, userId })
        .session(session)
        .lean()
        .exec();
      if (!att) return { conflict: 'NOT_FOUND' as const };
      if (att.status !== 'in_progress') return { conflict: 'ALREADY_SUBMITTED' as const };

      const ansDocs = await OirAttemptAnswerModel.find({ attemptId }).session(session).lean().exec();
      const qIds = ansDocs.map((a) => a.questionId);
      const qDocs = await OirQuestionModel.find({ _id: { $in: qIds } }).session(session).lean().exec();
      const qMap = new Map(qDocs.map((q) => [q._id, q]));

      const answerMap = new Map<string, OptionLabel | null>();
      for (const a of ansDocs) answerMap.set(a.questionId, a.selectedOption);
      for (const a of answers) answerMap.set(a.questionId, a.selectedOption);

      const evalInputs = ansDocs
        .map((a) => {
          const q = qMap.get(a.questionId);
          if (!q) return null;
          return {
            questionId: q._id,
            topicSlug: q.topicSlug,
            topicName: q.topicName,
            correctOption: q.correctOption,
            selectedOption: answerMap.get(q._id) ?? null,
            explanation: q.explanation,
          };
        })
        .filter((x): x is NonNullable<typeof x> => Boolean(x));

      const scored = evaluateOirAttempt(evalInputs);
      for (const item of scored.items) {
        await OirAttemptAnswerModel.updateOne(
          { attemptId, questionId: item.questionId },
          { $set: { selectedOption: item.selectedOption, isCorrect: item.isCorrect } },
          { session },
        ).exec();
      }

      const finalStatus: 'submitted' | 'expired' =
        att.expiresAt.getTime() <= Date.now() ? 'expired' : 'submitted';
      await OirAttemptModel.updateOne(
        { _id: attemptId, userId },
        {
          $set: {
            status: finalStatus,
            submittedAt: new Date(),
            correctCount: scored.correctCount,
            incorrectCount: scored.incorrectCount,
            unattemptedCount: scored.unattemptedCount,
            accuracyPct: scored.accuracyPct,
          },
        },
        { session },
      ).exec();

      return { result: { attemptId, status: finalStatus, ...scored } };
    });
  }

  async getOirResult(userId: string, attemptId: string): Promise<OirResultDTO | null> {
    const att = await OirAttemptModel.findOne({ _id: attemptId, userId }).lean().exec();
    if (!att || att.status === 'in_progress') return null;

    const ansDocs = await OirAttemptAnswerModel.find({ attemptId }).lean().exec();
    const qIds = ansDocs.map((a) => a.questionId);
    const qDocs = await OirQuestionModel.find({ _id: { $in: qIds } }).lean().exec();
    const qMap = new Map(qDocs.map((q) => [q._id, q]));

    const scored = evaluateOirAttempt(
      ansDocs
        .map((a) => {
          const q = qMap.get(a.questionId);
          if (!q) return null;
          return {
            questionId: q._id,
            topicSlug: q.topicSlug,
            topicName: q.topicName,
            selectedOption: a.selectedOption,
            correctOption: q.correctOption,
            explanation: q.explanation,
          };
        })
        .filter((x): x is NonNullable<typeof x> => Boolean(x)),
    );
    return { attemptId, status: att.status, ...scored };
  }

  async createPpdtAttempt(userId: string, exerciseId: string): Promise<PpdtAttemptDTO | null> {
    const ex = await PpdtExerciseModel.findOne({ _id: exerciseId, isPublished: true }).lean().exec();
    if (!ex) return null;

    const created = await PpdtAttemptModel.create({
      _id: crypto.randomUUID(),
      userId,
      exerciseId: ex._id,
      status: 'draft',
      selfEvalChecklist: DEFAULT_CHECKLIST,
    });
    return mapPpdtAttempt(created.toObject(), ex.title);
  }

  async listPpdtAttempts(userId: string): Promise<PpdtAttemptDTO[]> {
    const docs = await PpdtAttemptModel.find({ userId })
      .sort({ updatedAt: -1 })
      .limit(50)
      .lean()
      .exec();
    if (docs.length === 0) return [];
    const exIds = Array.from(new Set(docs.map((d) => d.exerciseId)));
    const exDocs = await PpdtExerciseModel.find({ _id: { $in: exIds } }).lean().exec();
    const exMap = new Map(exDocs.map((e) => [e._id, e.title]));
    return docs.map((d) => mapPpdtAttempt(d, exMap.get(d.exerciseId) ?? 'PPDT Exercise'));
  }

  async getPpdtAttempt(userId: string, attemptId: string): Promise<PpdtAttemptDTO | null> {
    const doc = await PpdtAttemptModel.findOne({ _id: attemptId, userId }).lean().exec();
    if (!doc) return null;
    const ex = await PpdtExerciseModel.findById(doc.exerciseId).lean().exec();
    return mapPpdtAttempt(doc, ex?.title ?? 'PPDT Exercise');
  }

  async updatePpdtAttempt(
    userId: string,
    attemptId: string,
    input: UpdatePpdtAttemptInput,
  ): Promise<{ attempt: PpdtAttemptDTO } | { conflict: 'NOT_FOUND' | 'ALREADY_SUBMITTED' }> {
    return withMongoTransaction(async (session) => {
      const existing = await PpdtAttemptModel.findOne({ _id: attemptId, userId })
        .session(session)
        .lean()
        .exec();
      if (!existing) return { conflict: 'NOT_FOUND' as const };
      if (existing.status === 'submitted') return { conflict: 'ALREADY_SUBMITTED' as const };

      const updated = await PpdtAttemptModel.findOneAndUpdate(
        { _id: attemptId, userId, status: 'draft' },
        {
          $set: {
            charactersSummary: input.charactersSummary,
            mainCharacterAge: input.mainCharacterAge,
            mainCharacterGender: input.mainCharacterGender,
            mainCharacterMood: input.mainCharacterMood,
            situationSummary: input.situationSummary,
            storyText: input.storyText,
            selfEvalChecklist: input.selfEvalChecklist,
            wordCount: countStoryWords(input.storyText),
            updatedAt: new Date(),
          },
        },
        { new: true, session },
      )
        .lean()
        .exec();
      if (!updated) return { conflict: 'ALREADY_SUBMITTED' as const };
      const ex = await PpdtExerciseModel.findById(updated.exerciseId).session(session).lean().exec();
      return { attempt: mapPpdtAttempt(updated, ex?.title ?? 'PPDT Exercise') };
    });
  }

  async submitPpdtAttempt(
    userId: string,
    attemptId: string,
  ): Promise<{ attempt: PpdtAttemptDTO } | { conflict: 'NOT_FOUND' | 'ALREADY_SUBMITTED' }> {
    return withMongoTransaction(async (session) => {
      const existing = await PpdtAttemptModel.findOne({ _id: attemptId, userId })
        .session(session)
        .lean()
        .exec();
      if (!existing) return { conflict: 'NOT_FOUND' as const };
      if (existing.status === 'submitted') return { conflict: 'ALREADY_SUBMITTED' as const };

      const now = new Date();
      const updated = await PpdtAttemptModel.findOneAndUpdate(
        { _id: attemptId, userId, status: 'draft' },
        { $set: { status: 'submitted', submittedAt: now, updatedAt: now } },
        { new: true, session },
      )
        .lean()
        .exec();
      if (!updated) return { conflict: 'ALREADY_SUBMITTED' as const };
      const ex = await PpdtExerciseModel.findById(updated.exerciseId).session(session).lean().exec();
      return { attempt: mapPpdtAttempt(updated, ex?.title ?? 'PPDT Exercise') };
    });
  }

  async getProgress(userId: string): Promise<SsbModuleProgressDTO[]> {
    const docs = await SsbModuleProgressModel.find({ userId })
      .sort({ updatedAt: -1 })
      .lean()
      .exec();
    return docs.map(mapProgress);
  }

  async upsertProgress(
    userId: string,
    moduleSlug: SsbModuleSlug,
    completionPct: number,
  ): Promise<SsbModuleProgressDTO> {
    const now = new Date();
    const doc = await SsbModuleProgressModel.findOneAndUpdate(
      { userId, moduleSlug },
      {
        $set: { completionPct, lastAccessedAt: now, updatedAt: now },
        $setOnInsert: { _id: crypto.randomUUID(), userId, moduleSlug },
      },
      { upsert: true, new: true, runValidators: true },
    )
      .lean()
      .exec();
    return mapProgress(doc!);
  }
}
