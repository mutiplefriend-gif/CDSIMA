import crypto from 'node:crypto';
import {
  countGtoPayloadWords,
  GTO_DISCLAIMER,
  GTO_MODULE_METADATA,
  GTO_MODULE_SLUGS,
  GTO_PROVENANCE_LABEL,
  type CreateObstacleLogInput,
  type GtoAttemptDTO,
  type GtoAttemptSummaryDTO,
  type GtoCardStatus,
  type GtoContentItemDTO,
  type GtoFilterInput,
  type GtoModuleOverviewDTO,
  type GtoModuleSlug,
  type GtoOverviewDTO,
  type GtoProgressDTO,
  type GtoReviewDTO,
  type GtoSelfEvalDTO,
  type ObstacleCompletionStatus,
  type ObstacleLogDTO,
  type OirDifficulty,
  type StartGtoAttemptInput,
  type UpdateGtoReflectionInput,
} from '@cdsima/shared';
import type { ClientSession } from 'mongoose';
import { isDuplicateKeyError, withMongoTransaction } from '../../config/db.js';
import {
  GtoAttemptModel,
  GtoContentModel,
  GtoObstacleLogModel,
  type GtoAttemptDoc,
  type GtoContentDoc,
} from '../../db/models.js';

export type GtoConflict =
  | 'NOT_FOUND'
  | 'ALREADY_SUBMITTED'
  | 'ACTIVE_ATTEMPT_EXISTS'
  | 'CONTENT_NOT_FOUND';

export interface SsbGtoRepository {
  listContent(filter: GtoFilterInput): Promise<GtoContentItemDTO[]>;
  getContentById(id: string): Promise<GtoContentItemDTO | null>;
  getOverview(userId: string): Promise<GtoOverviewDTO>;
  getProgress(userId: string): Promise<GtoProgressDTO>;
  listAttempts(userId: string, moduleSlug?: GtoModuleSlug): Promise<GtoAttemptSummaryDTO[]>;
  startAttempt(
    userId: string,
    input: StartGtoAttemptInput,
  ): Promise<{ attempt: GtoAttemptDTO } | { conflict: GtoConflict; existingAttemptId?: string }>;
  getAttempt(userId: string, attemptId: string): Promise<GtoAttemptDTO | null>;
  resumeAttempt(
    userId: string,
    attemptId: string,
  ): Promise<{ attempt: GtoAttemptDTO } | { conflict: GtoConflict }>;
  saveDraft(
    userId: string,
    attemptId: string,
    payload: Record<string, unknown>,
    reflectionNotes?: string,
    selfEval?: GtoSelfEvalDTO,
  ): Promise<{ attempt: GtoAttemptDTO } | { conflict: GtoConflict }>;
  submitAttempt(
    userId: string,
    attemptId: string,
    payload?: Record<string, unknown>,
    reflectionNotes?: string,
    selfEval?: GtoSelfEvalDTO,
  ): Promise<{ attempt: GtoAttemptDTO; alreadySubmitted: boolean } | { conflict: GtoConflict }>;
  getReview(userId: string, attemptId: string): Promise<GtoReviewDTO | null>;
  updateReflection(
    userId: string,
    attemptId: string,
    input: UpdateGtoReflectionInput,
  ): Promise<{ attempt: GtoAttemptDTO } | { conflict: GtoConflict }>;
  listObstacleLogs(userId: string): Promise<ObstacleLogDTO[]>;
  createObstacleLog(
    userId: string,
    input: CreateObstacleLogInput,
  ): Promise<{ log: ObstacleLogDTO } | { conflict: GtoConflict }>;
}

const DEFAULT_SELF_EVAL: GtoSelfEvalDTO = {
  clarity: false,
  teamwork: false,
  safetyAwareness: false,
  timeManagement: false,
  practicalApproach: false,
};

function mapContent(r: GtoContentDoc): GtoContentItemDTO {
  return {
    id: r._id,
    moduleSlug: r.moduleSlug as GtoModuleSlug,
    slug: r.slug,
    title: r.title,
    category: r.category,
    difficulty: r.difficulty as OirDifficulty,
    summary: r.summary,
    details: r.details ?? {},
    requiresVerification: r.requiresVerification,
    isOriginalPractice: r.isOriginalPractice,
    provenance: r.provenance,
    displayOrder: r.displayOrder,
  };
}

function mapSummary(r: GtoAttemptDoc): GtoAttemptSummaryDTO {
  return {
    id: r._id,
    moduleSlug: r.moduleSlug as GtoModuleSlug,
    contentId: r.contentId,
    status: r.status,
    title: r.title,
    wordCount: r.wordCount,
    startedAt: r.startedAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
    submittedAt: r.submittedAt ? r.submittedAt.toISOString() : null,
  };
}

function computeCardStatus(counts: {
  inProgressCount: number;
  draftCount: number;
  completedCount: number;
}): GtoCardStatus {
  if (counts.inProgressCount > 0) return 'in_progress';
  if (counts.draftCount > 0) return 'draft_available';
  if (counts.completedCount > 0) return 'submitted';
  return 'not_started';
}

export class MongoSsbGtoRepository implements SsbGtoRepository {
  async listContent(filter: GtoFilterInput): Promise<GtoContentItemDTO[]> {
    const query: Record<string, unknown> = { isPublished: true };
    if (filter.moduleSlug) query.moduleSlug = filter.moduleSlug;
    if (filter.category) query.category = filter.category;
    if (filter.difficulty) query.difficulty = filter.difficulty;
    const docs = await GtoContentModel.find(query).sort({ moduleSlug: 1, displayOrder: 1, _id: 1 }).lean().exec();
    return docs.map(mapContent);
  }

  async getContentById(id: string): Promise<GtoContentItemDTO | null> {
    const doc = await GtoContentModel.findOne({ _id: id, isPublished: true }).lean().exec();
    return doc ? mapContent(doc) : null;
  }

  private async hydrateAttempt(row: GtoAttemptDoc, session?: ClientSession): Promise<GtoAttemptDTO> {
    let content: GtoContentItemDTO | null = null;
    if (row.contentId) {
      const q = GtoContentModel.findById(row.contentId);
      if (session) q.session(session);
      const cDoc = await q.lean().exec();
      if (cDoc) content = mapContent(cDoc);
    }
    return {
      ...mapSummary(row),
      payload: row.payload ?? {},
      reflectionNotes: row.reflectionNotes ?? '',
      selfEval: (row.selfEval as unknown as GtoSelfEvalDTO) ?? DEFAULT_SELF_EVAL,
      content,
    };
  }

  async getOverview(userId: string): Promise<GtoOverviewDTO> {
    const [attempts, contentDocs, obstacleLogCount] = await Promise.all([
      GtoAttemptModel.find({ userId }).sort({ updatedAt: -1 }).lean().exec(),
      GtoContentModel.find({ isPublished: true }).select('moduleSlug').lean().exec(),
      GtoObstacleLogModel.countDocuments({ userId }).exec(),
    ]);

    const contentCounts = new Map<GtoModuleSlug, number>();
    for (const c of contentDocs) {
      const slug = c.moduleSlug as GtoModuleSlug;
      contentCounts.set(slug, (contentCounts.get(slug) ?? 0) + 1);
    }

    const modules: GtoModuleOverviewDTO[] = GTO_MODULE_SLUGS.map((slug) => {
      const meta = GTO_MODULE_METADATA[slug];
      if (slug === 'individual-obstacles') {
        return {
          ...meta,
          status: obstacleLogCount > 0 ? 'completed' : 'not_started',
          completedCount: obstacleLogCount,
          draftCount: 0,
          inProgressCount: 0,
          activeAttemptId: null,
          latestAttempt: null,
          contentCount: contentCounts.get(slug) ?? 0,
        };
      }
      const rows = attempts.filter((r) => r.moduleSlug === slug);
      const active = rows.find((r) => r.status === 'in_progress') ?? null;
      const completedCount = rows.filter((r) => r.status === 'submitted').length;
      const draftCount = rows.filter((r) => r.status === 'draft').length;
      const inProgressCount = active ? 1 : 0;
      return {
        ...meta,
        status: computeCardStatus({ inProgressCount, draftCount, completedCount }),
        completedCount,
        draftCount,
        inProgressCount,
        activeAttemptId: active ? active._id : null,
        latestAttempt: rows[0] ? mapSummary(rows[0]) : null,
        contentCount: contentCounts.get(slug) ?? 0,
      };
    });

    const completedAttempts = attempts.filter((r) => r.status === 'submitted').length;
    return {
      disclaimer: GTO_DISCLAIMER,
      provenanceLabel: GTO_PROVENANCE_LABEL,
      modules,
      totalAttempts: attempts.length + obstacleLogCount,
      completedAttempts: completedAttempts + obstacleLogCount,
      obstacleLogCount,
    };
  }

  async getProgress(userId: string): Promise<GtoProgressDTO> {
    const [attempts, obsDocs] = await Promise.all([
      GtoAttemptModel.find({ userId }).select('moduleSlug status updatedAt').lean().exec(),
      GtoObstacleLogModel.find({ userId }).sort({ createdAt: -1 }).select('createdAt').lean().exec(),
    ]);

    const byModule = {} as GtoProgressDTO['byModule'];
    for (const slug of GTO_MODULE_SLUGS) {
      byModule[slug] = { completed: 0, drafts: 0, inProgress: 0, lastPracticeAt: null };
    }

    let lastPracticeAt: string | null = null;
    let completedAttempts = 0;
    let draftAttempts = 0;

    for (const r of attempts) {
      const b = byModule[r.moduleSlug as GtoModuleSlug];
      if (!b) continue;
      const ts = r.updatedAt.toISOString();
      if (!b.lastPracticeAt || ts > b.lastPracticeAt) b.lastPracticeAt = ts;
      if (!lastPracticeAt || ts > lastPracticeAt) lastPracticeAt = ts;
      if (r.status === 'submitted') {
        b.completed += 1;
        completedAttempts += 1;
      } else if (r.status === 'draft') {
        b.drafts += 1;
        draftAttempts += 1;
      } else {
        b.inProgress += 1;
      }
    }

    if (obsDocs.length > 0) {
      const latestObsTs = obsDocs[0]!.createdAt.toISOString();
      byModule['individual-obstacles'].completed = obsDocs.length;
      byModule['individual-obstacles'].lastPracticeAt = latestObsTs;
      if (!lastPracticeAt || latestObsTs > lastPracticeAt) lastPracticeAt = latestObsTs;
    }

    const modulesStarted = GTO_MODULE_SLUGS.filter((slug) => {
      const b = byModule[slug];
      return b.completed + b.drafts + b.inProgress > 0;
    }).length;
    const modulesCompleted = GTO_MODULE_SLUGS.filter((slug) => byModule[slug].completed > 0).length;

    return {
      modulesStarted,
      modulesCompleted,
      totalAttempts: attempts.length + obsDocs.length,
      completedAttempts: completedAttempts + obsDocs.length,
      draftAttempts,
      obstacleLogsCount: obsDocs.length,
      lastPracticeAt,
      byModule,
    };
  }

  async listAttempts(userId: string, moduleSlug?: GtoModuleSlug): Promise<GtoAttemptSummaryDTO[]> {
    const query: Record<string, unknown> = { userId };
    if (moduleSlug) query.moduleSlug = moduleSlug;
    const docs = await GtoAttemptModel.find(query).sort({ updatedAt: -1 }).limit(100).lean().exec();
    return docs.map(mapSummary);
  }

  async startAttempt(
    userId: string,
    input: StartGtoAttemptInput,
  ): Promise<{ attempt: GtoAttemptDTO } | { conflict: GtoConflict; existingAttemptId?: string }> {
    try {
      return await withMongoTransaction(async (session) => {
        const existing = await GtoAttemptModel.findOne({
          userId,
          moduleSlug: input.moduleSlug,
          status: 'in_progress',
        })
          .session(session)
          .lean()
          .exec();
        if (existing) {
          return { conflict: 'ACTIVE_ATTEMPT_EXISTS' as const, existingAttemptId: existing._id };
        }

        let title = input.title ?? `${GTO_MODULE_METADATA[input.moduleSlug].title} Practice`;
        if (input.contentId) {
          const content = await GtoContentModel.findOne({
            _id: input.contentId,
            moduleSlug: input.moduleSlug,
            isPublished: true,
          })
            .session(session)
            .lean()
            .exec();
          if (!content) return { conflict: 'CONTENT_NOT_FOUND' as const };
          if (!input.title) title = content.title;
        }

        const [created] = await GtoAttemptModel.create(
          [
            {
              _id: crypto.randomUUID(),
              userId,
              moduleSlug: input.moduleSlug,
              contentId: input.contentId ?? null,
              status: 'in_progress',
              title,
              payload: {},
              reflectionNotes: '',
              selfEval: DEFAULT_SELF_EVAL,
              wordCount: 0,
              startedAt: new Date(),
              submittedAt: null,
            },
          ],
          { session },
        );
        return { attempt: await this.hydrateAttempt(created!.toObject(), session) };
      });
    } catch (err) {
      if (isDuplicateKeyError(err)) return { conflict: 'ACTIVE_ATTEMPT_EXISTS' };
      throw err;
    }
  }

  async getAttempt(userId: string, attemptId: string): Promise<GtoAttemptDTO | null> {
    const doc = await GtoAttemptModel.findOne({ _id: attemptId, userId }).lean().exec();
    return doc ? this.hydrateAttempt(doc) : null;
  }

  async resumeAttempt(
    userId: string,
    attemptId: string,
  ): Promise<{ attempt: GtoAttemptDTO } | { conflict: GtoConflict }> {
    const attempt = await this.getAttempt(userId, attemptId);
    if (!attempt) return { conflict: 'NOT_FOUND' };
    return { attempt };
  }

  async saveDraft(
    userId: string,
    attemptId: string,
    payload: Record<string, unknown>,
    reflectionNotes?: string,
    selfEval?: GtoSelfEvalDTO,
  ): Promise<{ attempt: GtoAttemptDTO } | { conflict: GtoConflict }> {
    return withMongoTransaction(async (session) => {
      const existing = await GtoAttemptModel.findOne({ _id: attemptId, userId }).session(session).lean().exec();
      if (!existing) return { conflict: 'NOT_FOUND' as const };
      if (existing.status === 'submitted') return { conflict: 'ALREADY_SUBMITTED' as const };

      const updated = await GtoAttemptModel.findOneAndUpdate(
        { _id: attemptId, userId },
        {
          $set: {
            payload,
            reflectionNotes: reflectionNotes ?? existing.reflectionNotes,
            selfEval: selfEval ?? existing.selfEval ?? DEFAULT_SELF_EVAL,
            wordCount: countGtoPayloadWords(payload),
            updatedAt: new Date(),
          },
        },
        { new: true, session },
      )
        .lean()
        .exec();
      return { attempt: await this.hydrateAttempt(updated!, session) };
    });
  }

  async submitAttempt(
    userId: string,
    attemptId: string,
    payload?: Record<string, unknown>,
    reflectionNotes?: string,
    selfEval?: GtoSelfEvalDTO,
  ): Promise<{ attempt: GtoAttemptDTO; alreadySubmitted: boolean } | { conflict: GtoConflict }> {
    return withMongoTransaction(async (session) => {
      const existing = await GtoAttemptModel.findOne({ _id: attemptId, userId }).session(session).lean().exec();
      if (!existing) return { conflict: 'NOT_FOUND' as const };
      if (existing.status === 'submitted') {
        return { attempt: await this.hydrateAttempt(existing, session), alreadySubmitted: true };
      }
      const nextPayload = payload ?? existing.payload ?? {};
      const now = new Date();
      const updated = await GtoAttemptModel.findOneAndUpdate(
        { _id: attemptId, userId },
        {
          $set: {
            status: 'submitted',
            payload: nextPayload,
            reflectionNotes: reflectionNotes ?? existing.reflectionNotes,
            selfEval: selfEval ?? existing.selfEval ?? DEFAULT_SELF_EVAL,
            wordCount: countGtoPayloadWords(nextPayload),
            submittedAt: now,
            updatedAt: now,
          },
        },
        { new: true, session },
      )
        .lean()
        .exec();
      return { attempt: await this.hydrateAttempt(updated!, session), alreadySubmitted: false };
    });
  }

  async getReview(userId: string, attemptId: string): Promise<GtoReviewDTO | null> {
    const attempt = await this.getAttempt(userId, attemptId);
    if (!attempt) return null;
    return {
      disclaimer: GTO_DISCLAIMER,
      attempt,
      moduleMeta: GTO_MODULE_METADATA[attempt.moduleSlug],
    };
  }

  async updateReflection(
    userId: string,
    attemptId: string,
    input: UpdateGtoReflectionInput,
  ): Promise<{ attempt: GtoAttemptDTO } | { conflict: GtoConflict }> {
    return withMongoTransaction(async (session) => {
      const updated = await GtoAttemptModel.findOneAndUpdate(
        { _id: attemptId, userId },
        {
          $set: {
            reflectionNotes: input.reflectionNotes,
            selfEval: input.selfEval,
            updatedAt: new Date(),
          },
        },
        { new: true, session },
      )
        .lean()
        .exec();
      if (!updated) return { conflict: 'NOT_FOUND' as const };
      return { attempt: await this.hydrateAttempt(updated, session) };
    });
  }

  async listObstacleLogs(userId: string): Promise<ObstacleLogDTO[]> {
    const docs = await GtoObstacleLogModel.find({ userId })
      .sort({ attemptDate: -1, createdAt: -1 })
      .limit(100)
      .lean()
      .exec();
    if (docs.length === 0) return [];
    const ids = Array.from(new Set(docs.map((d) => d.obstacleId)));
    const obsDocs = await GtoContentModel.find({ _id: { $in: ids } }).select('title').lean().exec();
    const titleMap = new Map(obsDocs.map((o) => [o._id, o.title]));
    return docs.map((r) => ({
      id: r._id,
      obstacleId: r.obstacleId,
      obstacleTitle: titleMap.get(r.obstacleId) ?? 'Obstacle',
      attemptDate: r.attemptDate,
      difficulty: r.difficulty as OirDifficulty,
      completionStatus: r.completionStatus as ObstacleCompletionStatus,
      performanceNotes: r.performanceNotes,
      improvementTarget: r.improvementTarget,
      createdAt: r.createdAt.toISOString(),
    }));
  }

  async createObstacleLog(
    userId: string,
    input: CreateObstacleLogInput,
  ): Promise<{ log: ObstacleLogDTO } | { conflict: GtoConflict }> {
    const obs = await GtoContentModel.findOne({
      _id: input.obstacleId,
      moduleSlug: 'individual-obstacles',
      isPublished: true,
    })
      .lean()
      .exec();
    if (!obs) return { conflict: 'CONTENT_NOT_FOUND' };

    const created = await GtoObstacleLogModel.create({
      _id: crypto.randomUUID(),
      userId,
      obstacleId: input.obstacleId,
      attemptDate: input.attemptDate,
      difficulty: input.difficulty,
      completionStatus: input.completionStatus,
      performanceNotes: input.performanceNotes,
      improvementTarget: input.improvementTarget,
      createdAt: new Date(),
    });
    return {
      log: {
        id: created._id,
        obstacleId: created.obstacleId,
        obstacleTitle: obs.title,
        attemptDate: created.attemptDate,
        difficulty: created.difficulty as OirDifficulty,
        completionStatus: created.completionStatus as ObstacleCompletionStatus,
        performanceNotes: created.performanceNotes,
        improvementTarget: created.improvementTarget,
        createdAt: created.createdAt.toISOString(),
      },
    };
  }
}
