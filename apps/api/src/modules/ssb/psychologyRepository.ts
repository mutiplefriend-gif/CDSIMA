import crypto from 'node:crypto';
import {
  computePsychologyRemainingSeconds,
  countPsychologyWords,
  isAttemptExpired,
  PSYCHOLOGY_DISCLAIMER,
  PSYCHOLOGY_PROVENANCE_LABEL,
  PSYCHOLOGY_TEST_METADATA,
  PSYCHOLOGY_TEST_TYPES,
  type OirDifficulty,
  type PsychologyAttemptConfigDTO,
  type PsychologyAttemptDTO,
  type PsychologyAttemptItemDTO,
  type PsychologyAttemptStatus,
  type PsychologyAttemptSummaryDTO,
  type PsychologyCardStatus,
  type PsychologyOverviewDTO,
  type PsychologyProgressDTO,
  type PsychologyResponseItemInput,
  type PsychologyResponseRecordDTO,
  type PsychologyReviewDTO,
  type PsychologyTestOverviewDTO,
  type PsychologyTestType,
  type ReflectionChecklistDTO,
  type SdtSectionDTO,
  type SdtSectionKey,
  type SrtSituationDTO,
  type StartPsychologyAttemptInput,
  type TatExerciseDTO,
  type UpdatePsychologyReflectionInput,
  type WatWordDTO,
  type WatWordSetDTO,
} from '@cdsima/shared';
import type { ClientSession } from 'mongoose';
import { isDuplicateKeyError, withMongoTransaction } from '../../config/db.js';
import {
  PsychologyAttemptModel,
  PsychologyResponseModel,
  SdtSectionModel,
  SrtSituationModel,
  TatExerciseModel,
  WatWordModel,
  type PsychologyAttemptDoc,
  type PsychologyResponseDoc,
  type SdtSectionDoc,
  type SrtSituationDoc,
  type TatExerciseDoc,
  type WatWordDoc,
} from '../../db/models.js';
import { groupWatWordsIntoSets } from './psychologyData.js';

export type PsychConflict =
  | 'NOT_FOUND'
  | 'ALREADY_SUBMITTED'
  | 'ATTEMPT_EXPIRED'
  | 'ACTIVE_ATTEMPT_EXISTS'
  | 'ITEM_NOT_IN_ATTEMPT'
  | 'CONTENT_UNAVAILABLE'
  | 'NOT_COMPLETED';

export interface SsbPsychologyRepository {
  listTatExercises(): Promise<TatExerciseDTO[]>;
  listWatSets(): Promise<WatWordSetDTO[]>;
  listSrtSituations(): Promise<SrtSituationDTO[]>;
  listSdtSections(): Promise<SdtSectionDTO[]>;

  getOverview(userId: string): Promise<PsychologyOverviewDTO>;
  getProgress(userId: string): Promise<PsychologyProgressDTO>;

  listAttempts(userId: string, testType?: PsychologyTestType): Promise<PsychologyAttemptSummaryDTO[]>;
  startAttempt(
    userId: string,
    input: StartPsychologyAttemptInput,
  ): Promise<{ attempt: PsychologyAttemptDTO } | { conflict: PsychConflict; existingAttemptId?: string }>;
  getAttempt(userId: string, attemptId: string): Promise<PsychologyAttemptDTO | null>;
  resumeAttempt(
    userId: string,
    attemptId: string,
  ): Promise<{ attempt: PsychologyAttemptDTO } | { conflict: PsychConflict }>;
  saveDraft(
    userId: string,
    attemptId: string,
    responses: PsychologyResponseItemInput[],
    reflectionNotes?: string,
  ): Promise<{ attempt: PsychologyAttemptDTO } | { conflict: PsychConflict }>;
  saveResponse(
    userId: string,
    attemptId: string,
    item: PsychologyResponseItemInput,
  ): Promise<{ response: PsychologyResponseRecordDTO; answeredItems: number; unansweredItems: number; totalWordCount: number } | { conflict: PsychConflict }>;
  submitAttempt(
    userId: string,
    attemptId: string,
    responses?: PsychologyResponseItemInput[],
    reflectionNotes?: string,
  ): Promise<{ attempt: PsychologyAttemptDTO; alreadySubmitted: boolean } | { conflict: PsychConflict }>;
  getReview(userId: string, attemptId: string): Promise<PsychologyReviewDTO | null>;
  updateReflection(
    userId: string,
    attemptId: string,
    input: UpdatePsychologyReflectionInput,
  ): Promise<{ attempt: PsychologyAttemptDTO } | { conflict: PsychConflict }>;
}

const DEFAULT_REFLECTION_CHECKLIST: ReflectionChecklistDTO = {
  clearExpression: false,
  realisticResponse: false,
  completeAttempt: false,
  originalThought: false,
};

function mapTat(r: TatExerciseDoc): TatExerciseDTO {
  return {
    id: r._id,
    slug: r.slug,
    title: r.title,
    difficulty: r.difficulty as OirDifficulty,
    sceneDescription: r.sceneDescription,
    observationPrompts: r.observationPrompts ?? [],
    isOriginalPractice: r.isOriginalPractice,
    provenance: r.provenance,
    recommendedViewingSeconds: r.recommendedViewingSeconds,
    recommendedWritingSeconds: r.recommendedWritingSeconds,
  };
}

function mapWat(r: WatWordDoc): WatWordDTO {
  return {
    id: r._id,
    setSlug: r.setSlug,
    word: r.word,
    displayOrder: r.displayOrder,
    difficulty: r.difficulty as OirDifficulty,
    isOriginalPractice: r.isOriginalPractice,
    provenance: r.provenance,
  };
}

function mapSrt(r: SrtSituationDoc): SrtSituationDTO {
  return {
    id: r._id,
    slug: r.slug,
    title: r.title,
    category: r.category,
    difficulty: r.difficulty as OirDifficulty,
    situationText: r.situationText,
    displayOrder: r.displayOrder,
    isOriginalPractice: r.isOriginalPractice,
    provenance: r.provenance,
  };
}

function mapSdt(r: SdtSectionDoc): SdtSectionDTO {
  return {
    id: r._id,
    sectionKey: r.sectionKey as SdtSectionKey,
    title: r.title,
    prompt: r.prompt,
    guidance: r.guidance,
    displayOrder: r.displayOrder,
    maxChars: r.maxChars,
  };
}

function mapSummary(r: PsychologyAttemptDoc): PsychologyAttemptSummaryDTO {
  return {
    id: r._id,
    testType: r.testType,
    status: r.status,
    title: r.title,
    startedAt: r.startedAt.toISOString(),
    expiresAt: r.expiresAt.toISOString(),
    submittedAt: r.submittedAt ? r.submittedAt.toISOString() : null,
    updatedAt: r.updatedAt.toISOString(),
    totalItems: r.totalItems,
    answeredItems: r.answeredItems,
    unansweredItems: r.unansweredItems,
    totalWordCount: r.totalWordCount,
  };
}

function mapResponse(r: PsychologyResponseDoc): PsychologyResponseRecordDTO {
  return {
    itemKey: r.itemKey,
    itemOrder: r.itemOrder,
    responseText: r.responseText,
    structuredPayload: r.structuredPayload ?? {},
    wordCount: r.wordCount,
    isSkipped: r.isSkipped,
    savedAt: r.savedAt.toISOString(),
  };
}

function computeAggregateCounts(
  itemKeys: string[],
  responses: Array<{ itemKey: string; responseText: string; isSkipped: boolean }>,
): { answeredItems: number; unansweredItems: number; totalWordCount: number } {
  const byKey = new Map(responses.map((r) => [r.itemKey, r]));
  let answeredItems = 0;
  let totalWordCount = 0;
  for (const key of itemKeys) {
    const r = byKey.get(key);
    if (!r) continue;
    const words = countPsychologyWords(r.responseText);
    totalWordCount += words;
    if (!r.isSkipped && words > 0) {
      answeredItems += 1;
    }
  }
  return { answeredItems, unansweredItems: Math.max(0, itemKeys.length - answeredItems), totalWordCount };
}

function computeCardStatus(counts: {
  inProgressCount: number;
  draftCount: number;
  submittedCount: number;
  expiredCount: number;
}): PsychologyCardStatus {
  if (counts.inProgressCount > 0) return 'in_progress';
  if (counts.draftCount > 0) return 'draft_available';
  if (counts.submittedCount > 0) return 'submitted';
  if (counts.expiredCount > 0) return 'completed';
  return 'not_started';
}

export class MongoSsbPsychologyRepository implements SsbPsychologyRepository {
  async listTatExercises(): Promise<TatExerciseDTO[]> {
    const docs = await TatExerciseModel.find({ isPublished: true }).sort({ displayOrder: 1, _id: 1 }).lean().exec();
    return docs.map(mapTat);
  }

  async listWatSets(): Promise<WatWordSetDTO[]> {
    const docs = await WatWordModel.find({ isPublished: true }).sort({ setSlug: 1, displayOrder: 1, _id: 1 }).lean().exec();
    return groupWatWordsIntoSets(docs.map(mapWat));
  }

  async listSrtSituations(): Promise<SrtSituationDTO[]> {
    const docs = await SrtSituationModel.find({ isPublished: true }).sort({ displayOrder: 1, _id: 1 }).lean().exec();
    return docs.map(mapSrt);
  }

  async listSdtSections(): Promise<SdtSectionDTO[]> {
    const docs = await SdtSectionModel.find({}).sort({ displayOrder: 1, _id: 1 }).lean().exec();
    return docs.map(mapSdt);
  }

  private async loadItemsForAttempt(
    testType: PsychologyTestType,
    itemKeys: string[],
    session?: ClientSession,
  ): Promise<PsychologyAttemptItemDTO[]> {
    if (itemKeys.length === 0) return [];
    const applySession = <T>(q: T & { session: (s: ClientSession) => T }): T =>
      session ? q.session(session) : q;

    if (testType === 'tat') {
      const docs = await applySession(TatExerciseModel.find({ _id: { $in: itemKeys } })).lean().exec();
      const map = new Map(docs.map((r) => [r._id, mapTat(r)]));
      return itemKeys.map((k) => map.get(k)).filter((x): x is TatExerciseDTO => Boolean(x)).map((data) => ({ kind: 'tat' as const, itemKey: data.id, data }));
    }
    if (testType === 'wat') {
      const docs = await applySession(WatWordModel.find({ _id: { $in: itemKeys } })).lean().exec();
      const map = new Map(docs.map((r) => [r._id, mapWat(r)]));
      return itemKeys.map((k) => map.get(k)).filter((x): x is WatWordDTO => Boolean(x)).map((data) => ({ kind: 'wat' as const, itemKey: data.id, data }));
    }
    if (testType === 'srt') {
      const docs = await applySession(SrtSituationModel.find({ _id: { $in: itemKeys } })).lean().exec();
      const map = new Map(docs.map((r) => [r._id, mapSrt(r)]));
      return itemKeys.map((k) => map.get(k)).filter((x): x is SrtSituationDTO => Boolean(x)).map((data) => ({ kind: 'srt' as const, itemKey: data.id, data }));
    }
    const docs = await applySession(SdtSectionModel.find({ sectionKey: { $in: itemKeys } })).lean().exec();
    const map = new Map(docs.map((r) => [r.sectionKey, mapSdt(r)]));
    return itemKeys.map((k) => map.get(k)).filter((x): x is SdtSectionDTO => Boolean(x)).map((data) => ({ kind: 'sdt' as const, itemKey: data.sectionKey, data }));
  }

  private async hydrateAttempt(
    row: PsychologyAttemptDoc,
    serverNowMs: number,
    session?: ClientSession,
  ): Promise<PsychologyAttemptDTO> {
    const respQuery = PsychologyResponseModel.find({ attemptId: row._id }).sort({ itemOrder: 1, itemKey: 1 });
    if (session) respQuery.session(session);
    const [items, respDocs] = await Promise.all([
      this.loadItemsForAttempt(row.testType, row.itemKeys ?? [], session),
      respQuery.lean().exec(),
    ]);
    const expiresAtIso = row.expiresAt.toISOString();
    const expired = row.status === 'expired' || (row.status !== 'submitted' && isAttemptExpired(expiresAtIso, serverNowMs));
    const effectiveConfig: PsychologyAttemptConfigDTO = (row.config as unknown as PsychologyAttemptConfigDTO) ?? {
      setSlug: null,
      exerciseId: null,
      durationSeconds: PSYCHOLOGY_TEST_METADATA[row.testType].defaultDurationSeconds,
      perItemSeconds: PSYCHOLOGY_TEST_METADATA[row.testType].defaultPerItemSeconds,
      timingIsConfigurableDefault: true,
    };
    return {
      ...mapSummary(row),
      serverNow: new Date(serverNowMs).toISOString(),
      remainingSeconds: row.status === 'submitted' ? 0 : computePsychologyRemainingSeconds(expiresAtIso, serverNowMs),
      isExpired: expired,
      config: effectiveConfig,
      reflectionNotes: row.reflectionNotes ?? '',
      reflectionChecklist: (row.reflectionChecklist as unknown as ReflectionChecklistDTO) ?? DEFAULT_REFLECTION_CHECKLIST,
      items,
      responses: respDocs.map(mapResponse),
    };
  }

  async getOverview(userId: string): Promise<PsychologyOverviewDTO> {
    const [attempts, tatCount, watSetSlugs, srtCount, sdtCount] = await Promise.all([
      PsychologyAttemptModel.find({ userId }).sort({ updatedAt: -1 }).lean().exec(),
      TatExerciseModel.countDocuments({ isPublished: true }).exec(),
      WatWordModel.distinct('setSlug', { isPublished: true }).exec(),
      SrtSituationModel.countDocuments({ isPublished: true }).exec(),
      SdtSectionModel.countDocuments({}).exec(),
    ]);

    const contentCounts: Record<PsychologyTestType, number> = {
      tat: tatCount,
      wat: watSetSlugs.length,
      srt: srtCount,
      sdt: sdtCount,
    };

    const serverNow = Date.now();
    const tests: PsychologyTestOverviewDTO[] = PSYCHOLOGY_TEST_TYPES.map((testType) => {
      const meta = PSYCHOLOGY_TEST_METADATA[testType];
      const rows = attempts.filter((r) => r.testType === testType);
      const active = rows.find((r) => r.status === 'in_progress' && !isAttemptExpired(r.expiresAt.toISOString(), serverNow)) ?? null;
      const draft = rows.find((r) => r.status === 'draft') ?? null;
      const submittedCount = rows.filter((r) => r.status === 'submitted').length;
      const expiredCount = rows.filter((r) => r.status === 'expired' || (r.status === 'in_progress' && isAttemptExpired(r.expiresAt.toISOString(), serverNow))).length;
      const inProgressCount = active ? 1 : 0;
      const draftCount = rows.filter((r) => r.status === 'draft').length;
      return {
        testType,
        shortName: meta.shortName,
        label: meta.label,
        description: meta.description,
        status: computeCardStatus({ inProgressCount, draftCount, submittedCount, expiredCount }),
        completedCount: submittedCount + expiredCount,
        submittedCount,
        expiredCount,
        draftCount,
        inProgressCount,
        activeAttemptId: active ? active._id : null,
        draftAttemptId: draft ? draft._id : null,
        latestAttempt: rows[0] ? mapSummary(rows[0]) : null,
        defaultDurationSeconds: meta.defaultDurationSeconds,
        defaultPerItemSeconds: meta.defaultPerItemSeconds,
        timingNote: meta.timingNote,
        instructions: meta.instructions,
        availableContentCount: contentCounts[testType],
      };
    });

    return {
      disclaimer: PSYCHOLOGY_DISCLAIMER,
      provenanceLabel: PSYCHOLOGY_PROVENANCE_LABEL,
      serverNow: new Date(serverNow).toISOString(),
      tests,
    };
  }

  async getProgress(userId: string): Promise<PsychologyProgressDTO> {
    const rows = await PsychologyAttemptModel.find({ userId })
      .select('testType status updatedAt expiresAt')
      .lean()
      .exec();
    const nowMs = Date.now();
    const byTest: PsychologyProgressDTO['byTest'] = {
      tat: { completed: 0, inProgress: 0, drafts: 0, expired: 0, lastAttemptAt: null },
      wat: { completed: 0, inProgress: 0, drafts: 0, expired: 0, lastAttemptAt: null },
      srt: { completed: 0, inProgress: 0, drafts: 0, expired: 0, lastAttemptAt: null },
      sdt: { completed: 0, inProgress: 0, drafts: 0, expired: 0, lastAttemptAt: null },
    };

    let completedAttempts = 0;
    let inProgressAttempts = 0;
    let draftAttempts = 0;

    for (const r of rows) {
      const bucket = byTest[r.testType];
      const ts = r.updatedAt.toISOString();
      if (!bucket.lastAttemptAt || ts > bucket.lastAttemptAt) bucket.lastAttemptAt = ts;
      if (r.status === 'submitted') {
        bucket.completed += 1;
        completedAttempts += 1;
      } else if (r.status === 'expired' || (r.status === 'in_progress' && isAttemptExpired(r.expiresAt.toISOString(), nowMs))) {
        bucket.expired += 1;
      } else if (r.status === 'in_progress') {
        bucket.inProgress += 1;
        inProgressAttempts += 1;
      } else if (r.status === 'draft') {
        bucket.drafts += 1;
        draftAttempts += 1;
      }
    }

    return { totalAttempts: rows.length, completedAttempts, inProgressAttempts, draftAttempts, byTest };
  }

  async listAttempts(userId: string, testType?: PsychologyTestType): Promise<PsychologyAttemptSummaryDTO[]> {
    const query: Record<string, unknown> = { userId };
    if (testType) query.testType = testType;
    const docs = await PsychologyAttemptModel.find(query).sort({ updatedAt: -1 }).limit(100).lean().exec();
    return docs.map(mapSummary);
  }

  async startAttempt(
    userId: string,
    input: StartPsychologyAttemptInput,
  ): Promise<{ attempt: PsychologyAttemptDTO } | { conflict: PsychConflict; existingAttemptId?: string }> {
    const meta = PSYCHOLOGY_TEST_METADATA[input.testType];
    try {
      return await withMongoTransaction(async (session) => {
        const existing = await PsychologyAttemptModel.findOne({
          userId,
          testType: input.testType,
          status: 'in_progress',
        })
          .session(session)
          .lean()
          .exec();

        if (existing) {
          if (isAttemptExpired(existing.expiresAt.toISOString(), Date.now())) {
            await PsychologyAttemptModel.updateOne(
              { _id: existing._id, userId },
              { $set: { status: 'expired', updatedAt: new Date() } },
              { session },
            ).exec();
          } else {
            return { conflict: 'ACTIVE_ATTEMPT_EXISTS' as const, existingAttemptId: existing._id };
          }
        }

        let itemKeys: string[] = [];
        let title = `${meta.shortName} Practice Session`;
        let setSlug: string | null = input.setSlug ?? null;
        let exerciseId: string | null = input.exerciseId ?? null;
        const perItemSeconds = input.perItemSeconds ?? meta.defaultPerItemSeconds;
        let durationSeconds = input.durationSeconds ?? meta.defaultDurationSeconds;

        if (input.testType === 'tat') {
          if (input.exerciseId) {
            const ex = await TatExerciseModel.findOne({ _id: input.exerciseId, isPublished: true }).session(session).lean().exec();
            if (!ex) return { conflict: 'CONTENT_UNAVAILABLE' as const };
            itemKeys = [ex._id];
            title = `TAT — ${ex.title}`;
            if (!input.durationSeconds) durationSeconds = 270;
          } else {
            const exs = await TatExerciseModel.find({ isPublished: true }).sort({ displayOrder: 1, _id: 1 }).select('_id').session(session).lean().exec();
            itemKeys = exs.map((r) => r._id);
            title = `TAT — Original Practice Set (${itemKeys.length} scenarios)`;
            if (!input.durationSeconds && itemKeys.length > 0) durationSeconds = itemKeys.length * 270;
          }
        } else if (input.testType === 'wat') {
          const chosenSet = setSlug ?? 'foundation-set';
          setSlug = chosenSet;
          const ws = await WatWordModel.find({ setSlug: chosenSet, isPublished: true }).sort({ displayOrder: 1, _id: 1 }).select('_id').session(session).lean().exec();
          itemKeys = ws.map((r) => r._id);
          title = `WAT — ${chosenSet} (${itemKeys.length} words)`;
          if (!input.durationSeconds && itemKeys.length > 0) durationSeconds = itemKeys.length * (perItemSeconds ?? 15);
        } else if (input.testType === 'srt') {
          const ss = await SrtSituationModel.find({ isPublished: true }).sort({ displayOrder: 1, _id: 1 }).select('_id').session(session).lean().exec();
          itemKeys = ss.map((r) => r._id);
          title = `SRT — Original Practice Set (${itemKeys.length} situations)`;
          if (!input.durationSeconds && itemKeys.length > 0) durationSeconds = itemKeys.length * (perItemSeconds ?? 30);
        } else {
          const ds = await SdtSectionModel.find({}).sort({ displayOrder: 1, _id: 1 }).select('sectionKey').session(session).lean().exec();
          itemKeys = ds.map((r) => r.sectionKey);
          title = `SDT — Structured Self Description (${itemKeys.length} sections)`;
          exerciseId = null;
          setSlug = null;
        }

        if (itemKeys.length === 0) return { conflict: 'CONTENT_UNAVAILABLE' as const };

        const now = new Date();
        const expiresAt = new Date(now.getTime() + durationSeconds * 1000);
        const config: PsychologyAttemptConfigDTO = {
          setSlug,
          exerciseId,
          durationSeconds,
          perItemSeconds,
          timingIsConfigurableDefault: true,
        };

        const [created] = await PsychologyAttemptModel.create(
          [
            {
              _id: crypto.randomUUID(),
              userId,
              testType: input.testType,
              status: 'in_progress',
              title,
              config: config as unknown as Record<string, unknown>,
              itemKeys,
              totalItems: itemKeys.length,
              answeredItems: 0,
              unansweredItems: itemKeys.length,
              totalWordCount: 0,
              reflectionNotes: '',
              reflectionChecklist: DEFAULT_REFLECTION_CHECKLIST as unknown as Record<string, boolean>,
              startedAt: now,
              expiresAt,
              submittedAt: null,
            },
          ],
          { session },
        );

        const attempt = await this.hydrateAttempt(created!.toObject(), Date.now(), session);
        return { attempt };
      });
    } catch (err) {
      if (isDuplicateKeyError(err)) return { conflict: 'ACTIVE_ATTEMPT_EXISTS' };
      throw err;
    }
  }

  async getAttempt(userId: string, attemptId: string): Promise<PsychologyAttemptDTO | null> {
    const row = await PsychologyAttemptModel.findOne({ _id: attemptId, userId }).lean().exec();
    if (!row) return null;
    return this.hydrateAttempt(row, Date.now());
  }

  async resumeAttempt(
    userId: string,
    attemptId: string,
  ): Promise<{ attempt: PsychologyAttemptDTO } | { conflict: PsychConflict }> {
    return withMongoTransaction(async (session) => {
      const row = await PsychologyAttemptModel.findOne({ _id: attemptId, userId }).session(session).lean().exec();
      if (!row) return { conflict: 'NOT_FOUND' as const };
      const nowMs = Date.now();
      if (row.status === 'submitted') {
        return { attempt: await this.hydrateAttempt(row, nowMs, session) };
      }
      if (row.status === 'expired' || isAttemptExpired(row.expiresAt.toISOString(), nowMs)) {
        if (row.status !== 'expired') {
          await PsychologyAttemptModel.updateOne(
            { _id: attemptId, userId },
            { $set: { status: 'expired', updatedAt: new Date() } },
            { session },
          ).exec();
        }
        return { conflict: 'ATTEMPT_EXPIRED' as const };
      }
      return { attempt: await this.hydrateAttempt(row, nowMs, session) };
    });
  }

  async saveResponse(
    userId: string,
    attemptId: string,
    item: PsychologyResponseItemInput,
  ): Promise<{ response: PsychologyResponseRecordDTO; answeredItems: number; unansweredItems: number; totalWordCount: number } | { conflict: PsychConflict }> {
    return withMongoTransaction(async (session) => {
      const att = await PsychologyAttemptModel.findOne({ _id: attemptId, userId }).session(session).lean().exec();
      if (!att) return { conflict: 'NOT_FOUND' as const };
      if (att.status === 'submitted') return { conflict: 'ALREADY_SUBMITTED' as const };
      if (att.status === 'expired' || isAttemptExpired(att.expiresAt.toISOString(), Date.now())) {
        await PsychologyAttemptModel.updateOne({ _id: attemptId, userId }, { $set: { status: 'expired', updatedAt: new Date() } }, { session }).exec();
        return { conflict: 'ATTEMPT_EXPIRED' as const };
      }
      const itemOrder = att.itemKeys.indexOf(item.itemKey);
      if (itemOrder === -1) return { conflict: 'ITEM_NOT_IN_ATTEMPT' as const };

      const words = countPsychologyWords(item.responseText);
      const saved = await PsychologyResponseModel.findOneAndUpdate(
        { attemptId, itemKey: item.itemKey },
        {
          $set: {
            itemOrder,
            responseText: item.responseText,
            structuredPayload: item.structuredPayload ?? {},
            wordCount: words,
            isSkipped: item.isSkipped,
            savedAt: new Date(),
          },
          $setOnInsert: { _id: crypto.randomUUID(), attemptId, itemKey: item.itemKey },
        },
        { upsert: true, new: true, session },
      )
        .lean()
        .exec();

      const allResp = await PsychologyResponseModel.find({ attemptId }).session(session).lean().exec();
      const counts = computeAggregateCounts(att.itemKeys, allResp);
      await PsychologyAttemptModel.updateOne(
        { _id: attemptId, userId },
        { $set: { ...counts, updatedAt: new Date() } },
        { session },
      ).exec();

      return { response: mapResponse(saved!), ...counts };
    });
  }

  async saveDraft(
    userId: string,
    attemptId: string,
    responses: PsychologyResponseItemInput[],
    reflectionNotes?: string,
  ): Promise<{ attempt: PsychologyAttemptDTO } | { conflict: PsychConflict }> {
    return withMongoTransaction(async (session) => {
      const att = await PsychologyAttemptModel.findOne({ _id: attemptId, userId }).session(session).lean().exec();
      if (!att) return { conflict: 'NOT_FOUND' as const };
      if (att.status === 'submitted') return { conflict: 'ALREADY_SUBMITTED' as const };
      if (att.status === 'expired' || isAttemptExpired(att.expiresAt.toISOString(), Date.now())) {
        await PsychologyAttemptModel.updateOne({ _id: attemptId, userId }, { $set: { status: 'expired', updatedAt: new Date() } }, { session }).exec();
        return { conflict: 'ATTEMPT_EXPIRED' as const };
      }

      for (const item of responses) {
        const itemOrder = att.itemKeys.indexOf(item.itemKey);
        if (itemOrder === -1) return { conflict: 'ITEM_NOT_IN_ATTEMPT' as const };
        await PsychologyResponseModel.findOneAndUpdate(
          { attemptId, itemKey: item.itemKey },
          {
            $set: {
              itemOrder,
              responseText: item.responseText,
              structuredPayload: item.structuredPayload ?? {},
              wordCount: countPsychologyWords(item.responseText),
              isSkipped: item.isSkipped,
              savedAt: new Date(),
            },
            $setOnInsert: { _id: crypto.randomUUID(), attemptId, itemKey: item.itemKey },
          },
          { upsert: true, session },
        ).exec();
      }

      const allResp = await PsychologyResponseModel.find({ attemptId }).session(session).lean().exec();
      const counts = computeAggregateCounts(att.itemKeys, allResp);
      const updated = await PsychologyAttemptModel.findOneAndUpdate(
        { _id: attemptId, userId },
        {
          $set: {
            ...counts,
            reflectionNotes: reflectionNotes !== undefined ? reflectionNotes : att.reflectionNotes,
            updatedAt: new Date(),
          },
        },
        { new: true, session },
      )
        .lean()
        .exec();

      return { attempt: await this.hydrateAttempt(updated!, Date.now(), session) };
    });
  }

  async submitAttempt(
    userId: string,
    attemptId: string,
    responses?: PsychologyResponseItemInput[],
    reflectionNotes?: string,
  ): Promise<{ attempt: PsychologyAttemptDTO; alreadySubmitted: boolean } | { conflict: PsychConflict }> {
    return withMongoTransaction(async (session) => {
      const att = await PsychologyAttemptModel.findOne({ _id: attemptId, userId }).session(session).lean().exec();
      if (!att) return { conflict: 'NOT_FOUND' as const };

      const nowMs = Date.now();
      if (att.status === 'submitted') {
        return { attempt: await this.hydrateAttempt(att, nowMs, session), alreadySubmitted: true };
      }
      if (att.status === 'expired' || isAttemptExpired(att.expiresAt.toISOString(), nowMs)) {
        await PsychologyAttemptModel.updateOne({ _id: attemptId, userId }, { $set: { status: 'expired', updatedAt: new Date() } }, { session }).exec();
        return { conflict: 'ATTEMPT_EXPIRED' as const };
      }

      if (responses && responses.length > 0) {
        for (const item of responses) {
          const itemOrder = att.itemKeys.indexOf(item.itemKey);
          if (itemOrder === -1) return { conflict: 'ITEM_NOT_IN_ATTEMPT' as const };
          await PsychologyResponseModel.findOneAndUpdate(
            { attemptId, itemKey: item.itemKey },
            {
              $set: {
                itemOrder,
                responseText: item.responseText,
                structuredPayload: item.structuredPayload ?? {},
                wordCount: countPsychologyWords(item.responseText),
                isSkipped: item.isSkipped,
                savedAt: new Date(),
              },
              $setOnInsert: { _id: crypto.randomUUID(), attemptId, itemKey: item.itemKey },
            },
            { upsert: true, session },
          ).exec();
        }
      }

      const allResp = await PsychologyResponseModel.find({ attemptId }).session(session).lean().exec();
      const counts = computeAggregateCounts(att.itemKeys, allResp);
      const now = new Date();
      const updated = await PsychologyAttemptModel.findOneAndUpdate(
        { _id: attemptId, userId },
        {
          $set: {
            status: 'submitted' as PsychologyAttemptStatus,
            ...counts,
            reflectionNotes: reflectionNotes !== undefined ? reflectionNotes : att.reflectionNotes,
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

  async getReview(userId: string, attemptId: string): Promise<PsychologyReviewDTO | null> {
    const row = await PsychologyAttemptModel.findOne({ _id: attemptId, userId }).lean().exec();
    if (!row) return null;
    const attempt = await this.hydrateAttempt(row, Date.now());
    const prev = await PsychologyAttemptModel.findOne({
      userId,
      testType: row.testType,
      _id: { $ne: row._id },
      status: { $in: ['submitted', 'expired'] },
    })
      .sort({ startedAt: -1 })
      .lean()
      .exec();

    const answeredSet = new Set(
      attempt.responses.filter((r) => !r.isSkipped && r.wordCount > 0).map((r) => r.itemKey),
    );
    return {
      disclaimer: PSYCHOLOGY_DISCLAIMER,
      attempt,
      previousAttemptSummary: prev ? mapSummary(prev) : null,
      unansweredItemKeys: row.itemKeys.filter((k) => !answeredSet.has(k)),
      reflectionPrompts: PSYCHOLOGY_TEST_METADATA[row.testType].reflectionPrompts,
    };
  }

  async updateReflection(
    userId: string,
    attemptId: string,
    input: UpdatePsychologyReflectionInput,
  ): Promise<{ attempt: PsychologyAttemptDTO } | { conflict: PsychConflict }> {
    return withMongoTransaction(async (session) => {
      const updated = await PsychologyAttemptModel.findOneAndUpdate(
        { _id: attemptId, userId },
        {
          $set: {
            reflectionNotes: input.reflectionNotes,
            reflectionChecklist: input.checklist,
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
