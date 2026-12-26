import crypto from 'node:crypto';
import type {
  CaPersonalEntryDTO,
  CaPersonalMigrationResultDTO,
  CaPersonalOverviewDTO,
  CaQuizStatsDTO,
  CaQuizStatsInput,
  CaUserStateDTO,
  CaVerificationStatus,
  CreateCaPersonalEntryInput,
  CreateCurrentAffairsEntryInput,
  CurrentAffairsCategory,
  CurrentAffairsCoverageDTO,
  CurrentAffairsEntryDTO,
  CurrentAffairsFilterInput,
  MigrateCaPersonalInput,
  UpdateCaUserStateInput,
  UpdateCurrentAffairsEntryInput,
} from '@cdsima/shared';
import {
  CurrentAffairsBookmarkModel,
  CurrentAffairsEntryModel,
  CurrentAffairsNoteModel,
  CurrentAffairsPersonalEntryModel,
  CurrentAffairsQuizStatsModel,
  CurrentAffairsUserStateModel,
  type CurrentAffairsEntryDoc,
  type CurrentAffairsPersonalEntryDoc,
  type CurrentAffairsUserStateDoc,
} from '../../db/models.js';

export interface CurrentAffairsRepository {
  listEntries(
    filter: CurrentAffairsFilterInput,
    viewerUserId?: string,
  ): Promise<{
    items: CurrentAffairsEntryDTO[];
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  }>;
  getCoverage(): Promise<CurrentAffairsCoverageDTO>;
  listBookmarked(userId: string): Promise<CurrentAffairsEntryDTO[]>;
  setBookmark(userId: string, entryId: string, bookmarked: boolean): Promise<boolean>;
  saveNote(userId: string, entryId: string, noteText: string): Promise<boolean>;
  deleteNote(userId: string, entryId: string): Promise<boolean>;
  listAdminEntries(params: {
    category?: string;
    monthKey?: string;
    isPublished?: boolean;
    q?: string;
    page: number;
    limit: number;
  }): Promise<{
    items: CurrentAffairsEntryDTO[];
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  }>;
  createEntry(
    input: CreateCurrentAffairsEntryInput,
  ): Promise<{ entry: CurrentAffairsEntryDTO } | { conflict: 'DUPLICATE_ENTRY' }>;
  updateEntry(
    id: string,
    input: UpdateCurrentAffairsEntryInput,
  ): Promise<
    { entry: CurrentAffairsEntryDTO } | { conflict: 'NOT_FOUND' | 'UNVERIFIED_PUBLISH' | 'DUPLICATE_ENTRY' }
  >;
  deleteEntry(id: string): Promise<boolean>;
  bulkImportEntries(items: CreateCurrentAffairsEntryInput[]): Promise<{
    created: number;
    skippedDuplicates: number;
    errors: Array<{ index: number; message: string }>;
  }>;
  getPersonalOverview(userId: string): Promise<CaPersonalOverviewDTO>;
  upsertUserState(
    userId: string,
    entryKey: string,
    patch: UpdateCaUserStateInput,
  ): Promise<CaUserStateDTO>;
  createPersonalEntry(
    userId: string,
    input: CreateCaPersonalEntryInput,
  ): Promise<{ entry: CaPersonalEntryDTO } | { conflict: 'DUPLICATE_ENTRY' }>;
  deletePersonalEntry(userId: string, id: string): Promise<boolean>;
  saveQuizStats(userId: string, input: CaQuizStatsInput): Promise<CaQuizStatsDTO>;
  migratePersonalData(
    userId: string,
    payload: MigrateCaPersonalInput,
  ): Promise<CaPersonalMigrationResultDTO>;
}

function buildPersonalDedupeKey(eventDate: string, title: string): string {
  return `${eventDate.trim()}:${title.trim().toLowerCase().replace(/\s+/g, ' ')}`;
}

function mapPersonalState(doc: CurrentAffairsUserStateDoc): CaUserStateDTO {
  return {
    entryKey: doc.entryKey,
    isBookmarked: Boolean(doc.isBookmarked),
    revisionStatus: doc.revisionStatus,
    noteText: doc.noteText ?? null,
    scope: doc.scope,
    updatedAt: doc.updatedAt.toISOString(),
  };
}

function mapPersonalEntry(doc: CurrentAffairsPersonalEntryDoc): CaPersonalEntryDTO {
  return {
    id: doc._id,
    clientId: doc.clientId ?? null,
    title: doc.title,
    category: doc.category as CurrentAffairsCategory,
    eventDate: doc.eventDate,
    monthKey: doc.monthKey,
    locationOrInstitution: doc.locationOrInstitution,
    sourceName: doc.sourceName,
    sourceInstitution: doc.sourceInstitution,
    sourceUrl: doc.sourceUrl,
    verificationStatus: doc.verificationStatus,
    detailedExplanation: doc.detailedExplanation,
    background: doc.background,
    cdsImportanceReason: doc.cdsImportanceReason,
    scope: doc.scope,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function mapDto(
  doc: CurrentAffairsEntryDoc,
  extra?: { isBookmarked?: boolean; userNote?: string | null },
): CurrentAffairsEntryDTO {
  return {
    id: doc._id,
    title: doc.title,
    eventDate: doc.eventDate,
    publicationDate: doc.publicationDate,
    monthKey: doc.monthKey,
    category: doc.category as CurrentAffairsCategory,
    summary: doc.summary,
    examRelevance: doc.examRelevance,
    keyFacts: doc.keyFacts ?? [],
    sourceName: doc.sourceName,
    sourceUrl: doc.sourceUrl,
    verificationStatus: doc.verificationStatus as CaVerificationStatus,
    lastVerifiedAt: doc.lastVerifiedAt ? doc.lastVerifiedAt.toISOString() : null,
    isPublished: doc.isPublished,
    ...(extra?.isBookmarked !== undefined ? { isBookmarked: extra.isBookmarked } : {}),
    ...(extra?.userNote !== undefined ? { userNote: extra.userNote } : {}),
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

export class MongoCurrentAffairsRepository implements CurrentAffairsRepository {
  private async hasDuplicate(title: string, eventDate: string, excludeId?: string): Promise<boolean> {
    const normalizedTitle = title.trim().replace(/\s+/g, ' ');
    const query: Record<string, unknown> = {
      eventDate,
      title: new RegExp(`^${escapeRegex(normalizedTitle)}$`, 'i'),
    };
    if (excludeId) query._id = { $ne: excludeId };
    const exists = await CurrentAffairsEntryModel.exists(query).exec();
    return Boolean(exists);
  }

  private async attachUserData(
    docs: CurrentAffairsEntryDoc[],
    viewerUserId?: string,
  ): Promise<CurrentAffairsEntryDTO[]> {
    if (!viewerUserId || docs.length === 0) {
      return docs.map((d) => mapDto(d));
    }
    const ids = docs.map((d) => d._id);
    const [bms, notes] = await Promise.all([
      CurrentAffairsBookmarkModel.find({ userId: viewerUserId, entryId: { $in: ids } })
        .select('entryId')
        .lean()
        .exec(),
      CurrentAffairsNoteModel.find({ userId: viewerUserId, entryId: { $in: ids } })
        .select('entryId noteText')
        .lean()
        .exec(),
    ]);
    const bmSet = new Set(bms.map((b) => b.entryId));
    const noteMap = new Map(notes.map((n) => [n.entryId, n.noteText]));
    return docs.map((d) =>
      mapDto(d, {
        isBookmarked: bmSet.has(d._id),
        userNote: noteMap.get(d._id) ?? null,
      }),
    );
  }

  async listEntries(filter: CurrentAffairsFilterInput, viewerUserId?: string) {
    const query: Record<string, unknown> = { isPublished: true };
    if (filter.category) query.category = filter.category;
    if (filter.monthKey) query.monthKey = filter.monthKey;
    if (filter.date) query.eventDate = filter.date;
    if (filter.verificationStatus) query.verificationStatus = filter.verificationStatus;
    if (filter.q?.trim()) {
      const rx = new RegExp(escapeRegex(filter.q.trim()), 'i');
      query.$or = [{ title: rx }, { summary: rx }, { sourceName: rx }];
    }

    const total = await CurrentAffairsEntryModel.countDocuments(query).exec();
    const skip = (filter.page - 1) * filter.limit;
    const docs = await CurrentAffairsEntryModel.find(query)
      .sort({ eventDate: -1, createdAt: -1 })
      .skip(skip)
      .limit(filter.limit)
      .lean()
      .exec();

    return {
      items: await this.attachUserData(docs, viewerUserId),
      page: filter.page,
      limit: filter.limit,
      total,
      totalPages: total === 0 ? 0 : Math.ceil(total / filter.limit),
    };
  }

  async getCoverage(): Promise<CurrentAffairsCoverageDTO> {
    const docs = await CurrentAffairsEntryModel.find({})
      .select('category monthKey eventDate verificationStatus isPublished')
      .lean()
      .exec();

    const byCategory: Record<string, number> = {};
    const byMonth: Record<string, { total: number; verified: number }> = {};
    let published = 0;
    let verified = 0;
    let pendingVerification = 0;
    let earliest: string | null = null;
    let latest: string | null = null;

    for (const d of docs) {
      byCategory[d.category] = (byCategory[d.category] ?? 0) + 1;
      const monthBucket = byMonth[d.monthKey] ?? { total: 0, verified: 0 };
      monthBucket.total += 1;
      if (d.verificationStatus === 'verified') {
        verified += 1;
        monthBucket.verified += 1;
      } else {
        pendingVerification += 1;
      }
      byMonth[d.monthKey] = monthBucket;
      if (d.isPublished) published += 1;
      if (!earliest || d.eventDate < earliest) earliest = d.eventDate;
      if (!latest || d.eventDate > latest) latest = d.eventDate;
    }

    return {
      total: docs.length,
      published,
      verified,
      pendingVerification,
      byCategory,
      byMonth,
      dateRange: { earliest, latest },
    };
  }

  async listBookmarked(userId: string): Promise<CurrentAffairsEntryDTO[]> {
    const bms = await CurrentAffairsBookmarkModel.find({ userId })
      .sort({ createdAt: -1 })
      .lean()
      .exec();
    if (bms.length === 0) return [];
    const ids = bms.map((b) => b.entryId);
    const docs = await CurrentAffairsEntryModel.find({ _id: { $in: ids }, isPublished: true })
      .lean()
      .exec();
    const map = new Map(docs.map((d) => [d._id, d]));
    const ordered = ids
      .map((id) => map.get(id))
      .filter((d): d is NonNullable<typeof d> => Boolean(d));
    return this.attachUserData(ordered, userId);
  }

  async setBookmark(userId: string, entryId: string, bookmarked: boolean): Promise<boolean> {
    const exists = await CurrentAffairsEntryModel.exists({ _id: entryId, isPublished: true }).exec();
    if (!exists) return false;
    if (bookmarked) {
      await CurrentAffairsBookmarkModel.updateOne(
        { userId, entryId },
        { $setOnInsert: { userId, entryId, createdAt: new Date() } },
        { upsert: true },
      ).exec();
    } else {
      await CurrentAffairsBookmarkModel.deleteOne({ userId, entryId }).exec();
    }
    return true;
  }

  async saveNote(userId: string, entryId: string, noteText: string): Promise<boolean> {
    const exists = await CurrentAffairsEntryModel.exists({ _id: entryId, isPublished: true }).exec();
    if (!exists) return false;
    await CurrentAffairsNoteModel.findOneAndUpdate(
      { userId, entryId },
      { $set: { noteText: noteText.trim(), updatedAt: new Date() } },
      { upsert: true, returnDocument: 'after' },
    ).exec();
    return true;
  }

  async deleteNote(userId: string, entryId: string): Promise<boolean> {
    await CurrentAffairsNoteModel.deleteOne({ userId, entryId }).exec();
    return true;
  }

  async listAdminEntries(params: {
    category?: string;
    monthKey?: string;
    isPublished?: boolean;
    q?: string;
    page: number;
    limit: number;
  }) {
    const query: Record<string, unknown> = {};
    if (params.category) query.category = params.category;
    if (params.monthKey) query.monthKey = params.monthKey;
    if (params.isPublished !== undefined) query.isPublished = params.isPublished;
    if (params.q?.trim()) {
      const rx = new RegExp(escapeRegex(params.q.trim()), 'i');
      query.$or = [{ title: rx }, { summary: rx }, { sourceName: rx }];
    }

    const total = await CurrentAffairsEntryModel.countDocuments(query).exec();
    const skip = (params.page - 1) * params.limit;
    const docs = await CurrentAffairsEntryModel.find(query)
      .sort({ eventDate: -1, createdAt: -1 })
      .skip(skip)
      .limit(params.limit)
      .lean()
      .exec();

    return {
      items: docs.map((d) => mapDto(d)),
      page: params.page,
      limit: params.limit,
      total,
      totalPages: total === 0 ? 0 : Math.ceil(total / params.limit),
    };
  }

  async createEntry(
    input: CreateCurrentAffairsEntryInput,
  ): Promise<{ entry: CurrentAffairsEntryDTO } | { conflict: 'DUPLICATE_ENTRY' }> {
    const isDup = await this.hasDuplicate(input.title, input.eventDate);
    if (isDup) return { conflict: 'DUPLICATE_ENTRY' };

    const monthKey = input.eventDate.slice(0, 7);
    const created = await CurrentAffairsEntryModel.create({
      _id: crypto.randomUUID(),
      title: input.title.trim(),
      eventDate: input.eventDate,
      publicationDate: input.publicationDate,
      monthKey,
      category: input.category,
      summary: input.summary.trim(),
      examRelevance: input.examRelevance.trim(),
      keyFacts: input.keyFacts.map((f) => f.trim()),
      sourceName: input.sourceName.trim(),
      sourceUrl: input.sourceUrl.trim(),
      verificationStatus: input.verificationStatus,
      lastVerifiedAt: input.verificationStatus === 'verified' ? new Date() : null,
      isPublished: input.isPublished,
    });

    return { entry: mapDto(created.toObject()) };
  }

  async updateEntry(
    id: string,
    input: UpdateCurrentAffairsEntryInput,
  ): Promise<
    { entry: CurrentAffairsEntryDTO } | { conflict: 'NOT_FOUND' | 'UNVERIFIED_PUBLISH' | 'DUPLICATE_ENTRY' }
  > {
    const existing = await CurrentAffairsEntryModel.findById(id).lean().exec();
    if (!existing) return { conflict: 'NOT_FOUND' };

    const nextVerification = input.verificationStatus ?? existing.verificationStatus;
    const nextIsPublished = input.isPublished ?? existing.isPublished;
    if (nextIsPublished && nextVerification !== 'verified') {
      return { conflict: 'UNVERIFIED_PUBLISH' };
    }

    const nextTitle = input.title ?? existing.title;
    const nextEventDate = input.eventDate ?? existing.eventDate;
    if (nextTitle.trim() !== existing.title.trim() || nextEventDate !== existing.eventDate) {
      const isDup = await this.hasDuplicate(nextTitle, nextEventDate, id);
      if (isDup) return { conflict: 'DUPLICATE_ENTRY' };
    }

    const updates: Record<string, unknown> = {};
    if (input.title !== undefined) updates.title = input.title.trim();
    if (input.eventDate !== undefined) {
      updates.eventDate = input.eventDate;
      updates.monthKey = input.eventDate.slice(0, 7);
    }
    if (input.publicationDate !== undefined) updates.publicationDate = input.publicationDate;
    if (input.category !== undefined) updates.category = input.category;
    if (input.summary !== undefined) updates.summary = input.summary.trim();
    if (input.examRelevance !== undefined) updates.examRelevance = input.examRelevance.trim();
    if (input.keyFacts !== undefined) updates.keyFacts = input.keyFacts.map((f) => f.trim());
    if (input.sourceName !== undefined) updates.sourceName = input.sourceName.trim();
    if (input.sourceUrl !== undefined) updates.sourceUrl = input.sourceUrl.trim();
    if (input.verificationStatus !== undefined) {
      updates.verificationStatus = input.verificationStatus;
      if (input.verificationStatus === 'verified') {
        updates.lastVerifiedAt = new Date();
      }
    }
    if (input.isPublished !== undefined) updates.isPublished = input.isPublished;

    const updated = await CurrentAffairsEntryModel.findByIdAndUpdate(
      id,
      { $set: updates },
      { returnDocument: 'after' },
    )
      .lean()
      .exec();
    if (!updated) return { conflict: 'NOT_FOUND' };
    return { entry: mapDto(updated) };
  }

  async deleteEntry(id: string): Promise<boolean> {
    const res = await CurrentAffairsEntryModel.deleteOne({ _id: id }).exec();
    await Promise.all([
      CurrentAffairsBookmarkModel.deleteMany({ entryId: id }).exec(),
      CurrentAffairsNoteModel.deleteMany({ entryId: id }).exec(),
    ]);
    return (res.deletedCount ?? 0) > 0;
  }

  async bulkImportEntries(items: CreateCurrentAffairsEntryInput[]) {
    let created = 0;
    let skippedDuplicates = 0;
    const errors: Array<{ index: number; message: string }> = [];
    for (let i = 0; i < items.length; i++) {
      const item = items[i]!;
      try {
        const res = await this.createEntry(item);
        if ('conflict' in res) skippedDuplicates += 1;
        else created += 1;
      } catch (err) {
        errors.push({
          index: i,
          message: err instanceof Error ? err.message : 'Failed to import entry',
        });
      }
    }
    return { created, skippedDuplicates, errors };
  }

  async getPersonalOverview(userId: string): Promise<CaPersonalOverviewDTO> {
    const [stateDocs, entryDocs, statsDoc] = await Promise.all([
      CurrentAffairsUserStateModel.find({ userId }).sort({ updatedAt: -1 }).lean().exec(),
      CurrentAffairsPersonalEntryModel.find({ userId }).sort({ eventDate: -1, createdAt: -1 }).lean().exec(),
      CurrentAffairsQuizStatsModel.findOne({ userId }).lean().exec(),
    ]);

    return {
      states: stateDocs.map(mapPersonalState),
      personalEntries: entryDocs.map(mapPersonalEntry),
      quizStats: statsDoc
        ? {
            attempts: statsDoc.attempts,
            lastAccuracyPct: statsDoc.lastAccuracyPct,
            weakCategories: statsDoc.weakCategories ?? [],
            updatedAt: statsDoc.updatedAt.toISOString(),
          }
        : { attempts: 0, lastAccuracyPct: 0, weakCategories: [], updatedAt: null },
    };
  }

  async upsertUserState(
    userId: string,
    entryKey: string,
    patch: UpdateCaUserStateInput,
  ): Promise<CaUserStateDTO> {
    const now = new Date();
    const setFields: Record<string, unknown> = { updatedAt: now, scope: patch.scope ?? 'academy' };
    const setOnInsertFields: Record<string, unknown> = {
      _id: crypto.randomUUID(),
      userId,
      entryKey,
    };

    if (patch.isBookmarked !== undefined) {
      setFields.isBookmarked = patch.isBookmarked;
    } else {
      setOnInsertFields.isBookmarked = false;
    }

    if (patch.revisionStatus !== undefined) {
      setFields.revisionStatus = patch.revisionStatus;
    } else {
      setOnInsertFields.revisionStatus = 'new';
    }

    if (patch.noteText !== undefined) {
      setFields.noteText = patch.noteText && patch.noteText.trim().length > 0 ? patch.noteText.trim() : null;
    } else {
      setOnInsertFields.noteText = null;
    }

    const doc = await CurrentAffairsUserStateModel.findOneAndUpdate(
      { userId, entryKey },
      { $set: setFields, $setOnInsert: setOnInsertFields },
      { upsert: true, returnDocument: 'after' },
    )
      .lean()
      .exec();
    return mapPersonalState(doc!);
  }

  async createPersonalEntry(
    userId: string,
    input: CreateCaPersonalEntryInput,
  ): Promise<{ entry: CaPersonalEntryDTO } | { conflict: 'DUPLICATE_ENTRY' }> {
    const dedupeKey = buildPersonalDedupeKey(input.eventDate, input.title);
    const existing = await CurrentAffairsPersonalEntryModel.exists({ userId, dedupeKey }).exec();
    if (existing) return { conflict: 'DUPLICATE_ENTRY' };

    const created = await CurrentAffairsPersonalEntryModel.create({
      _id: crypto.randomUUID(),
      userId,
      dedupeKey,
      clientId: input.clientId ?? null,
      title: input.title.trim(),
      category: input.category,
      eventDate: input.eventDate,
      monthKey: input.eventDate.slice(0, 7),
      locationOrInstitution: input.locationOrInstitution.trim() || input.sourceInstitution.trim() || 'India',
      sourceName: input.sourceName.trim(),
      sourceInstitution: input.sourceInstitution.trim() || input.sourceName.trim(),
      sourceUrl: input.sourceUrl.trim(),
      verificationStatus: input.verificationStatus,
      detailedExplanation: input.detailedExplanation.trim(),
      background: input.background.trim(),
      cdsImportanceReason: input.cdsImportanceReason.trim(),
      scope: input.scope ?? 'academy',
    });

    return { entry: mapPersonalEntry(created.toObject()) };
  }

  async deletePersonalEntry(userId: string, id: string): Promise<boolean> {
    const res = await CurrentAffairsPersonalEntryModel.deleteOne({
      userId,
      $or: [{ _id: id }, { clientId: id }],
    }).exec();
    return (res.deletedCount ?? 0) > 0;
  }

  async saveQuizStats(userId: string, input: CaQuizStatsInput): Promise<CaQuizStatsDTO> {
    const now = new Date();
    const doc = await CurrentAffairsQuizStatsModel.findOneAndUpdate(
      { userId },
      {
        $set: {
          attempts: input.attempts,
          lastAccuracyPct: input.lastAccuracyPct,
          weakCategories: input.weakCategories,
          updatedAt: now,
        },
        $setOnInsert: { _id: crypto.randomUUID(), userId },
      },
      { upsert: true, returnDocument: 'after' },
    )
      .lean()
      .exec();
    return {
      attempts: doc!.attempts,
      lastAccuracyPct: doc!.lastAccuracyPct,
      weakCategories: doc!.weakCategories ?? [],
      updatedAt: doc!.updatedAt.toISOString(),
    };
  }

  async migratePersonalData(
    userId: string,
    payload: MigrateCaPersonalInput,
  ): Promise<CaPersonalMigrationResultDTO> {
    let migratedStates = 0;
    let skippedStates = 0;
    let migratedEntries = 0;
    let skippedEntries = 0;
    let migratedQuizStats = false;
    const now = new Date();

    // Non-overwriting migration for user states
    const existingStates = await CurrentAffairsUserStateModel.find({ userId })
      .select('entryKey')
      .lean()
      .exec();
    const existingStateSet = new Set(existingStates.map((s) => s.entryKey));

    for (const s of payload.states) {
      if (existingStateSet.has(s.entryKey)) {
        skippedStates += 1;
        continue;
      }
      await CurrentAffairsUserStateModel.create({
        _id: crypto.randomUUID(),
        userId,
        entryKey: s.entryKey,
        isBookmarked: Boolean(s.isBookmarked),
        revisionStatus: s.revisionStatus ?? 'new',
        noteText: s.noteText && s.noteText.trim().length > 0 ? s.noteText.trim() : null,
        scope: s.scope ?? 'academy',
        updatedAt: now,
      });
      existingStateSet.add(s.entryKey);
      migratedStates += 1;
    }

    // Non-overwriting, deduplicated migration for manual personal entries
    const existingEntries = await CurrentAffairsPersonalEntryModel.find({ userId })
      .select('dedupeKey')
      .lean()
      .exec();
    const existingEntrySet = new Set(existingEntries.map((e) => e.dedupeKey));

    for (const e of payload.personalEntries) {
      const dedupeKey = buildPersonalDedupeKey(e.eventDate, e.title);
      if (existingEntrySet.has(dedupeKey)) {
        skippedEntries += 1;
        continue;
      }
      await CurrentAffairsPersonalEntryModel.create({
        _id: crypto.randomUUID(),
        userId,
        dedupeKey,
        clientId: e.clientId ?? null,
        title: e.title.trim(),
        category: e.category,
        eventDate: e.eventDate,
        monthKey: e.eventDate.slice(0, 7),
        locationOrInstitution: e.locationOrInstitution.trim() || e.sourceInstitution.trim() || 'India',
        sourceName: e.sourceName.trim(),
        sourceInstitution: e.sourceInstitution.trim() || e.sourceName.trim(),
        sourceUrl: e.sourceUrl.trim(),
        verificationStatus: e.verificationStatus,
        detailedExplanation: e.detailedExplanation.trim(),
        background: e.background.trim(),
        cdsImportanceReason: e.cdsImportanceReason.trim(),
        scope: e.scope ?? 'academy',
      });
      existingEntrySet.add(dedupeKey);
      migratedEntries += 1;
    }

    // Only write quizStats if server has none yet
    if (payload.quizStats && payload.quizStats.attempts > 0) {
      const existingStats = await CurrentAffairsQuizStatsModel.exists({ userId }).exec();
      if (!existingStats) {
        await CurrentAffairsQuizStatsModel.create({
          _id: crypto.randomUUID(),
          userId,
          attempts: payload.quizStats.attempts,
          lastAccuracyPct: payload.quizStats.lastAccuracyPct,
          weakCategories: payload.quizStats.weakCategories,
          updatedAt: now,
        });
        migratedQuizStats = true;
      }
    }

    return {
      migratedStates,
      skippedStates,
      migratedEntries,
      skippedEntries,
      migratedQuizStats,
    };
  }
}
