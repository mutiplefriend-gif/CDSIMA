import crypto from 'node:crypto';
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
  type ConferenceProgressDTO,
  type FinalizePiqInput,
  type InterviewAttemptDTO,
  type InterviewAttemptSummaryDTO,
  type InterviewCategory,
  type InterviewFilterInput,
  type InterviewOverviewDTO,
  type InterviewQuestionDTO,
  type InterviewResponseDTO,
  type InterviewReviewDTO,
  type InterviewSelfEvalDTO,
  type OirDifficulty,
  type PiqProfileDTO,
  type PiqRevisionDTO,
  type SaveInterviewResponseInput,
  type SavePiqDraftInput,
  type StartInterviewAttemptInput,
  type UpdateConferenceProgressInput,
  type UpdateInterviewSelfEvalInput,
} from '@cdsima/shared';
import type { ClientSession } from 'mongoose';
import { isDuplicateKeyError, withMongoTransaction } from '../../config/db.js';
import {
  ConferenceProgressModel,
  InterviewAttemptModel,
  InterviewQuestionModel,
  InterviewResponseModel,
  PiqProfileModel,
  PiqRevisionModel,
  type InterviewAttemptDoc,
  type InterviewQuestionDoc,
  type InterviewResponseDoc,
  type PiqProfileDoc,
  type PiqRevisionDoc,
} from '../../db/models.js';

export type InterviewConflict =
  | 'NOT_FOUND'
  | 'ALREADY_SUBMITTED'
  | 'ATTEMPT_EXPIRED'
  | 'ACTIVE_ATTEMPT_EXISTS'
  | 'QUESTION_NOT_IN_ATTEMPT'
  | 'NO_QUESTIONS';

export interface SsbInterviewRepository {
  listQuestions(filter: InterviewFilterInput): Promise<InterviewQuestionDTO[]>;
  getPiqProfile(userId: string): Promise<PiqProfileDTO | null>;
  savePiqDraft(userId: string, input: SavePiqDraftInput): Promise<PiqProfileDTO>;
  finalizePiq(userId: string, input: FinalizePiqInput): Promise<PiqProfileDTO>;
  listPiqRevisions(userId: string): Promise<PiqRevisionDTO[]>;
  getOverview(userId: string): Promise<InterviewOverviewDTO>;
  getConferenceProgress(userId: string): Promise<ConferenceProgressDTO>;
  updateConferenceProgress(userId: string, input: UpdateConferenceProgressInput): Promise<ConferenceProgressDTO>;
  listAttempts(userId: string): Promise<InterviewAttemptSummaryDTO[]>;
  startAttempt(
    userId: string,
    input: StartInterviewAttemptInput,
  ): Promise<{ attempt: InterviewAttemptDTO } | { conflict: InterviewConflict; existingAttemptId?: string }>;
  getAttempt(userId: string, attemptId: string): Promise<InterviewAttemptDTO | null>;
  resumeAttempt(userId: string, attemptId: string): Promise<{ attempt: InterviewAttemptDTO } | { conflict: InterviewConflict }>;
  saveResponse(
    userId: string,
    attemptId: string,
    input: SaveInterviewResponseInput,
  ): Promise<
    | { response: InterviewResponseDTO; answeredCount: number; skippedCount: number; totalWordCount: number }
    | { conflict: InterviewConflict }
  >;
  submitAttempt(
    userId: string,
    attemptId: string,
    improvementNotes?: string,
    selfEval?: InterviewSelfEvalDTO,
  ): Promise<{ attempt: InterviewAttemptDTO; alreadySubmitted: boolean } | { conflict: InterviewConflict }>;
  getReview(userId: string, attemptId: string): Promise<InterviewReviewDTO | null>;
  updateSelfEval(
    userId: string,
    attemptId: string,
    input: UpdateInterviewSelfEvalInput,
  ): Promise<{ attempt: InterviewAttemptDTO } | { conflict: InterviewConflict }>;
}

const DEFAULT_SELF_EVAL: InterviewSelfEvalDTO = {
  clarity: false,
  honesty: false,
  specificity: false,
  consistency: false,
  relevance: false,
  communication: false,
  supportingExamples: false,
  improvementIdentified: false,
};

function mapPiq(r: PiqProfileDoc): PiqProfileDTO {
  return {
    id: r._id,
    status: r.status,
    sections: r.sections ?? {},
    completionPct: r.completionPct,
    revisionCount: r.revisionCount,
    updatedAt: r.updatedAt.toISOString(),
    finalizedAt: r.finalizedAt ? r.finalizedAt.toISOString() : null,
  };
}

function mapPiqRev(r: PiqRevisionDoc): PiqRevisionDTO {
  return {
    id: r._id,
    revisionNumber: r.revisionNumber,
    completionPct: r.completionPct,
    note: r.note,
    sections: r.sections ?? {},
    createdAt: r.createdAt.toISOString(),
  };
}

function mapQuestion(r: InterviewQuestionDoc): InterviewQuestionDTO {
  return {
    id: r._id,
    category: r.category as InterviewCategory,
    subCategory: r.subCategory,
    setSlug: r.setSlug,
    difficulty: r.difficulty as OirDifficulty,
    questionText: r.questionText,
    guidanceNote: r.guidanceNote,
    requiresVerification: r.requiresVerification,
    verificationNote: r.verificationNote,
    isOriginalPractice: r.isOriginalPractice,
    provenance: r.provenance,
    displayOrder: r.displayOrder,
  };
}

function mapSummary(r: InterviewAttemptDoc): InterviewAttemptSummaryDTO {
  return {
    id: r._id,
    attemptType: r.attemptType,
    category: r.category as InterviewCategory | null,
    setSlug: r.setSlug,
    status: r.status,
    title: r.title,
    totalQuestions: r.totalQuestions,
    answeredCount: r.answeredCount,
    skippedCount: r.skippedCount,
    totalWordCount: r.totalWordCount,
    startedAt: r.startedAt.toISOString(),
    expiresAt: r.expiresAt ? r.expiresAt.toISOString() : null,
    submittedAt: r.submittedAt ? r.submittedAt.toISOString() : null,
    updatedAt: r.updatedAt.toISOString(),
  };
}

function mapResponse(r: InterviewResponseDoc): InterviewResponseDTO {
  return {
    questionId: r.questionId,
    responseText: r.responseText,
    reasoningText: r.reasoningText,
    speakingNotes: r.speakingNotes,
    isSkipped: r.isSkipped,
    wordCount: r.wordCount,
    savedAt: r.savedAt.toISOString(),
  };
}

export class MongoSsbInterviewRepository implements SsbInterviewRepository {
  async listQuestions(filter: InterviewFilterInput): Promise<InterviewQuestionDTO[]> {
    const query: Record<string, unknown> = { isPublished: true };
    if (filter.category) query.category = filter.category;
    if (filter.subCategory) query.subCategory = filter.subCategory;
    if (filter.difficulty) query.difficulty = filter.difficulty;
    if (filter.setSlug) query.setSlug = filter.setSlug;
    const docs = await InterviewQuestionModel.find(query)
      .sort({ category: 1, displayOrder: 1, _id: 1 })
      .lean()
      .exec();
    return docs.map(mapQuestion);
  }

  async getPiqProfile(userId: string): Promise<PiqProfileDTO | null> {
    const doc = await PiqProfileModel.findOne({ userId }).lean().exec();
    return doc ? mapPiq(doc) : null;
  }

  async savePiqDraft(userId: string, input: SavePiqDraftInput): Promise<PiqProfileDTO> {
    return withMongoTransaction(async (session) => {
      const existing = await PiqProfileModel.findOne({ userId }).session(session).lean().exec();
      const mergedSections: Record<string, string> = {
        ...(existing?.sections ?? {}),
        ...input.sections,
      };
      const pct = computePiqCompletionPct(mergedSections);
      const now = new Date();

      let profile: PiqProfileDoc;
      if (!existing) {
        const [created] = await PiqProfileModel.create(
          [
            {
              _id: crypto.randomUUID(),
              userId,
              status: 'draft',
              sections: mergedSections,
              completionPct: pct,
              revisionCount: 0,
              finalizedAt: null,
            },
          ],
          { session },
        );
        profile = created!.toObject();
      } else {
        const updated = await PiqProfileModel.findOneAndUpdate(
          { userId },
          { $set: { sections: mergedSections, completionPct: pct, updatedAt: now } },
          { new: true, session },
        )
          .lean()
          .exec();
        profile = updated!;
      }

      if (input.createRevision) {
        const nextRev = profile.revisionCount + 1;
        await PiqRevisionModel.create(
          [
            {
              _id: crypto.randomUUID(),
              piqProfileId: profile._id,
              userId,
              revisionNumber: nextRev,
              completionPct: pct,
              note: input.revisionNote ?? 'Saved draft revision',
              sections: mergedSections,
              createdAt: now,
            },
          ],
          { session },
        );
        const revUpdated = await PiqProfileModel.findByIdAndUpdate(
          profile._id,
          { $set: { revisionCount: nextRev, updatedAt: now } },
          { new: true, session },
        )
          .lean()
          .exec();
        profile = revUpdated!;
      }

      return mapPiq(profile);
    });
  }

  async finalizePiq(userId: string, input: FinalizePiqInput): Promise<PiqProfileDTO> {
    return withMongoTransaction(async (session) => {
      const existing = await PiqProfileModel.findOne({ userId }).session(session).lean().exec();
      const mergedSections: Record<string, string> = {
        ...(existing?.sections ?? {}),
        ...input.sections,
      };
      const pct = computePiqCompletionPct(mergedSections);
      const nextRev = (existing?.revisionCount ?? 0) + 1;
      const now = new Date();

      let profile: PiqProfileDoc;
      if (!existing) {
        const [created] = await PiqProfileModel.create(
          [
            {
              _id: crypto.randomUUID(),
              userId,
              status: 'finalized',
              sections: mergedSections,
              completionPct: pct,
              revisionCount: nextRev,
              finalizedAt: now,
            },
          ],
          { session },
        );
        profile = created!.toObject();
      } else {
        const updated = await PiqProfileModel.findOneAndUpdate(
          { userId },
          {
            $set: {
              status: 'finalized',
              sections: mergedSections,
              completionPct: pct,
              revisionCount: nextRev,
              finalizedAt: now,
              updatedAt: now,
            },
          },
          { new: true, session },
        )
          .lean()
          .exec();
        profile = updated!;
      }

      await PiqRevisionModel.create(
        [
          {
            _id: crypto.randomUUID(),
            piqProfileId: profile._id,
            userId,
            revisionNumber: nextRev,
            completionPct: pct,
            note: input.revisionNote,
            sections: mergedSections,
            createdAt: now,
          },
        ],
        { session },
      );

      return mapPiq(profile);
    });
  }

  async listPiqRevisions(userId: string): Promise<PiqRevisionDTO[]> {
    const docs = await PiqRevisionModel.find({ userId })
      .sort({ revisionNumber: -1 })
      .limit(25)
      .lean()
      .exec();
    return docs.map(mapPiqRev);
  }

  async getConferenceProgress(userId: string): Promise<ConferenceProgressDTO> {
    const r = await ConferenceProgressModel.findOne({ userId }).lean().exec();
    if (!r) {
      return { checklist: {}, reflectionNotes: '', postConferenceNotes: '', completionPct: 0, updatedAt: null };
    }
    return {
      checklist: r.checklist ?? {},
      reflectionNotes: r.reflectionNotes,
      postConferenceNotes: r.postConferenceNotes,
      completionPct: r.completionPct,
      updatedAt: r.updatedAt.toISOString(),
    };
  }

  async updateConferenceProgress(
    userId: string,
    input: UpdateConferenceProgressInput,
  ): Promise<ConferenceProgressDTO> {
    const pct = computeConferenceCompletionPct(input.checklist);
    const now = new Date();
    const r = await ConferenceProgressModel.findOneAndUpdate(
      { userId },
      {
        $set: {
          checklist: input.checklist,
          reflectionNotes: input.reflectionNotes,
          postConferenceNotes: input.postConferenceNotes,
          completionPct: pct,
          updatedAt: now,
        },
        $setOnInsert: { _id: crypto.randomUUID(), userId },
      },
      { upsert: true, new: true, runValidators: true },
    )
      .lean()
      .exec();
    return {
      checklist: r!.checklist ?? {},
      reflectionNotes: r!.reflectionNotes,
      postConferenceNotes: r!.postConferenceNotes,
      completionPct: r!.completionPct,
      updatedAt: r!.updatedAt.toISOString(),
    };
  }

  private async hydrateAttempt(
    row: InterviewAttemptDoc,
    serverNowMs: number,
    session?: ClientSession,
  ): Promise<InterviewAttemptDTO> {
    const qIds = row.questionIds ?? [];
    const qQuery = qIds.length > 0 ? InterviewQuestionModel.find({ _id: { $in: qIds } }) : null;
    const rQuery = InterviewResponseModel.find({ attemptId: row._id });
    if (session) {
      qQuery?.session(session);
      rQuery.session(session);
    }
    const [qDocs, rDocs] = await Promise.all([
      qQuery ? qQuery.lean().exec() : Promise.resolve([] as InterviewQuestionDoc[]),
      rQuery.lean().exec(),
    ]);
    const qMap = new Map(qDocs.map((r) => [r._id, mapQuestion(r)]));
    const questions = qIds.map((id) => qMap.get(id)).filter((q): q is InterviewQuestionDTO => Boolean(q));
    const expiresIso = row.expiresAt ? row.expiresAt.toISOString() : null;
    const expired = row.status === 'expired' || (row.status !== 'submitted' && isInterviewAttemptExpired(expiresIso, serverNowMs));
    return {
      ...mapSummary(row),
      serverNow: new Date(serverNowMs).toISOString(),
      remainingSeconds: row.status === 'submitted' ? 0 : computeInterviewRemainingSeconds(expiresIso, serverNowMs),
      isExpired: expired,
      improvementNotes: row.improvementNotes ?? '',
      selfEval: (row.selfEval as unknown as InterviewSelfEvalDTO) ?? DEFAULT_SELF_EVAL,
      questions,
      responses: rDocs.map(mapResponse),
    };
  }

  async getOverview(userId: string): Promise<InterviewOverviewDTO> {
    const [piq, conf, qDocs, attempts] = await Promise.all([
      this.getPiqProfile(userId),
      this.getConferenceProgress(userId),
      InterviewQuestionModel.find({ isPublished: true }).select('category').lean().exec(),
      InterviewAttemptModel.find({ userId }).sort({ updatedAt: -1 }).limit(20).lean().exec(),
    ]);

    const countsByCategory = {} as Record<InterviewCategory, number>;
    for (const c of INTERVIEW_CATEGORIES) countsByCategory[c] = 0;
    for (const q of qDocs) {
      const cat = q.category as InterviewCategory;
      if (cat in countsByCategory) countsByCategory[cat] += 1;
    }

    const active = attempts.find((a) => a.status === 'in_progress') ?? null;
    return {
      disclaimer: INTERVIEW_DISCLAIMER,
      privacyNotice: PIQ_PRIVACY_NOTICE,
      provenanceLabel: INTERVIEW_PROVENANCE_LABEL,
      piq: {
        status: !piq ? 'not_started' : piq.status === 'finalized' ? 'completed' : 'draft_available',
        completionPct: piq?.completionPct ?? 0,
        revisionCount: piq?.revisionCount ?? 0,
        updatedAt: piq?.updatedAt ?? null,
      },
      conference: {
        status: conf.completionPct >= 100 ? 'completed' : conf.completionPct > 0 ? 'in_progress' : 'not_started',
        completionPct: conf.completionPct,
        updatedAt: conf.updatedAt,
      },
      countsByCategory,
      attemptsTotal: attempts.length,
      attemptsCompleted: attempts.filter((a) => a.status === 'submitted').length,
      activeAttemptId: active?._id ?? null,
      activeAttemptType: active?.attemptType ?? null,
      recentAttempts: attempts.slice(0, 8).map(mapSummary),
    };
  }

  async listAttempts(userId: string): Promise<InterviewAttemptSummaryDTO[]> {
    const docs = await InterviewAttemptModel.find({ userId }).sort({ updatedAt: -1 }).limit(100).lean().exec();
    return docs.map(mapSummary);
  }

  async startAttempt(
    userId: string,
    input: StartInterviewAttemptInput,
  ): Promise<{ attempt: InterviewAttemptDTO } | { conflict: InterviewConflict; existingAttemptId?: string }> {
    try {
      return await withMongoTransaction(async (session) => {
        const existing = await InterviewAttemptModel.findOne({
          userId,
          attemptType: input.attemptType,
          status: 'in_progress',
        })
          .session(session)
          .lean()
          .exec();

        if (existing) {
          const exp = existing.expiresAt?.toISOString() ?? null;
          if (isInterviewAttemptExpired(exp, Date.now())) {
            await InterviewAttemptModel.updateOne(
              { _id: existing._id },
              { $set: { status: 'expired', updatedAt: new Date() } },
              { session },
            ).exec();
          } else {
            return { conflict: 'ACTIVE_ATTEMPT_EXISTS' as const, existingAttemptId: existing._id };
          }
        }

        const qQuery: Record<string, unknown> = { isPublished: true };
        if (input.attemptType === 'rapid_fire') {
          qQuery.category = 'rapid_fire';
          if (input.setSlug) qQuery.setSlug = input.setSlug;
        } else if (input.attemptType === 'practice' && input.category) {
          qQuery.category = input.category;
        } else if (input.attemptType === 'mock') {
          qQuery.category = { $in: ['personal', 'defence_awareness', 'current_affairs', 'situational', 'mock'] };
        }

        const qDocs = await InterviewQuestionModel.find(qQuery)
          .sort({ displayOrder: 1, _id: 1 })
          .limit(input.questionCount)
          .select('_id')
          .session(session)
          .lean()
          .exec();
        const qIds = qDocs.map((r) => r._id);
        if (qIds.length === 0) return { conflict: 'NO_QUESTIONS' as const };

        const durationSeconds =
          input.durationSeconds ?? (input.attemptType === 'rapid_fire' ? 240 : input.attemptType === 'mock' ? 900 : null);
        const title =
          input.attemptType === 'rapid_fire'
            ? `Rapid-Fire Practice (${input.setSlug ?? 'mixed'})`
            : input.attemptType === 'mock'
              ? `Mock Personal Interview (${qIds.length} questions)`
              : `Interview Practice — ${input.category ?? 'mixed'}`;

        const now = new Date();
        const expiresAt = durationSeconds ? new Date(now.getTime() + durationSeconds * 1000) : null;

        const [created] = await InterviewAttemptModel.create(
          [
            {
              _id: crypto.randomUUID(),
              userId,
              attemptType: input.attemptType,
              category: input.category ?? null,
              setSlug: input.setSlug ?? null,
              status: 'in_progress',
              title,
              questionIds: qIds,
              totalQuestions: qIds.length,
              answeredCount: 0,
              skippedCount: 0,
              totalWordCount: 0,
              improvementNotes: '',
              selfEval: DEFAULT_SELF_EVAL,
              startedAt: now,
              expiresAt,
              submittedAt: null,
            },
          ],
          { session },
        );

        return { attempt: await this.hydrateAttempt(created!.toObject(), Date.now(), session) };
      });
    } catch (err) {
      if (isDuplicateKeyError(err)) return { conflict: 'ACTIVE_ATTEMPT_EXISTS' };
      throw err;
    }
  }

  async getAttempt(userId: string, attemptId: string): Promise<InterviewAttemptDTO | null> {
    const doc = await InterviewAttemptModel.findOne({ _id: attemptId, userId }).lean().exec();
    return doc ? this.hydrateAttempt(doc, Date.now()) : null;
  }

  async resumeAttempt(userId: string, attemptId: string): Promise<{ attempt: InterviewAttemptDTO } | { conflict: InterviewConflict }> {
    const attempt = await this.getAttempt(userId, attemptId);
    if (!attempt) return { conflict: 'NOT_FOUND' };
    if (attempt.status !== 'submitted' && attempt.isExpired) return { conflict: 'ATTEMPT_EXPIRED' };
    return { attempt };
  }

  async saveResponse(
    userId: string,
    attemptId: string,
    input: SaveInterviewResponseInput,
  ): Promise<
    | { response: InterviewResponseDTO; answeredCount: number; skippedCount: number; totalWordCount: number }
    | { conflict: InterviewConflict }
  > {
    return withMongoTransaction(async (session) => {
      const att = await InterviewAttemptModel.findOne({ _id: attemptId, userId }).session(session).lean().exec();
      if (!att) return { conflict: 'NOT_FOUND' as const };
      if (att.status === 'submitted') return { conflict: 'ALREADY_SUBMITTED' as const };
      if (isInterviewAttemptExpired(att.expiresAt?.toISOString() ?? null, Date.now())) {
        await InterviewAttemptModel.updateOne({ _id: attemptId }, { $set: { status: 'expired', updatedAt: new Date() } }, { session }).exec();
        return { conflict: 'ATTEMPT_EXPIRED' as const };
      }
      if (!att.questionIds.includes(input.questionId)) {
        return { conflict: 'QUESTION_NOT_IN_ATTEMPT' as const };
      }

      const words = countInterviewWords(`${input.responseText} ${input.reasoningText}`);
      const saved = await InterviewResponseModel.findOneAndUpdate(
        { attemptId, questionId: input.questionId },
        {
          $set: {
            responseText: input.responseText,
            reasoningText: input.reasoningText,
            speakingNotes: input.speakingNotes,
            isSkipped: input.isSkipped,
            wordCount: words,
            savedAt: new Date(),
          },
          $setOnInsert: { _id: crypto.randomUUID(), attemptId, questionId: input.questionId },
        },
        { upsert: true, new: true, session },
      )
        .lean()
        .exec();

      const allResp = await InterviewResponseModel.find({ attemptId }).session(session).lean().exec();
      const answeredCount = allResp.filter((r) => !r.isSkipped && r.wordCount > 0).length;
      const skippedCount = allResp.filter((r) => r.isSkipped).length;
      const totalWordCount = allResp.reduce((sum, r) => sum + r.wordCount, 0);

      await InterviewAttemptModel.updateOne(
        { _id: attemptId, userId },
        { $set: { answeredCount, skippedCount, totalWordCount, updatedAt: new Date() } },
        { session },
      ).exec();

      return { response: mapResponse(saved!), answeredCount, skippedCount, totalWordCount };
    });
  }

  async submitAttempt(
    userId: string,
    attemptId: string,
    improvementNotes?: string,
    selfEval?: InterviewSelfEvalDTO,
  ): Promise<{ attempt: InterviewAttemptDTO; alreadySubmitted: boolean } | { conflict: InterviewConflict }> {
    return withMongoTransaction(async (session) => {
      const att = await InterviewAttemptModel.findOne({ _id: attemptId, userId }).session(session).lean().exec();
      if (!att) return { conflict: 'NOT_FOUND' as const };
      if (att.status === 'submitted') {
        return { attempt: await this.hydrateAttempt(att, Date.now(), session), alreadySubmitted: true };
      }
      if (isInterviewAttemptExpired(att.expiresAt?.toISOString() ?? null, Date.now())) {
        await InterviewAttemptModel.updateOne({ _id: attemptId }, { $set: { status: 'expired', updatedAt: new Date() } }, { session }).exec();
        return { conflict: 'ATTEMPT_EXPIRED' as const };
      }

      const now = new Date();
      const updated = await InterviewAttemptModel.findOneAndUpdate(
        { _id: attemptId, userId },
        {
          $set: {
            status: 'submitted',
            improvementNotes: improvementNotes ?? att.improvementNotes,
            selfEval: selfEval ?? att.selfEval ?? DEFAULT_SELF_EVAL,
            submittedAt: now,
            updatedAt: now,
          },
        },
        { new: true, session },
      )
        .lean()
        .exec();

      return { attempt: await this.hydrateAttempt(updated!, Date.now(), session), alreadySubmitted: false };
    });
  }

  async getReview(userId: string, attemptId: string): Promise<InterviewReviewDTO | null> {
    const attempt = await this.getAttempt(userId, attemptId);
    if (!attempt) return null;
    const answered = new Set(
      attempt.responses.filter((r) => !r.isSkipped && r.wordCount > 0).map((r) => r.questionId),
    );
    return {
      disclaimer: INTERVIEW_DISCLAIMER,
      attempt,
      unansweredQuestionIds: attempt.questions.map((q) => q.id).filter((id) => !answered.has(id)),
    };
  }

  async updateSelfEval(
    userId: string,
    attemptId: string,
    input: UpdateInterviewSelfEvalInput,
  ): Promise<{ attempt: InterviewAttemptDTO } | { conflict: InterviewConflict }> {
    return withMongoTransaction(async (session) => {
      const updated = await InterviewAttemptModel.findOneAndUpdate(
        { _id: attemptId, userId },
        {
          $set: {
            improvementNotes: input.improvementNotes,
            selfEval: input.selfEval,
            updatedAt: new Date(),
          },
        },
        { new: true, session },
      )
        .lean()
        .exec();
      if (!updated) return { conflict: 'NOT_FOUND' as const };
      return { attempt: await this.hydrateAttempt(updated, Date.now(), session) };
    });
  }
}
