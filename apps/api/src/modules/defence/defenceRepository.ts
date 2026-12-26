import crypto from 'node:crypto';
import type {
  CreateDefenceAttemptInput,
  DefenceAttemptDTO,
  DefenceChapterStateDTO,
  DefenceStudentProgressDTO,
} from '@cdsima/shared';
import { withMongoTransaction } from '../../config/db.js';
import {
  DefenceAttemptModel,
  DefenceChapterProgressModel,
  type DefenceAttemptDoc,
  type DefenceChapterProgressDoc,
} from '../../db/models.js';

export interface DefenceRepository {
  getProgress(userId: string): Promise<DefenceStudentProgressDTO>;
  setChapterCompletion(userId: string, chapterSlug: string, isRevised: boolean): Promise<DefenceChapterStateDTO>;
  setChapterBookmark(userId: string, chapterSlug: string, isBookmarked: boolean): Promise<DefenceChapterStateDTO>;
  saveChapterNote(userId: string, chapterSlug: string, noteText: string | null): Promise<DefenceChapterStateDTO>;
  recordAttempt(userId: string, input: CreateDefenceAttemptInput): Promise<{
    attempt: DefenceAttemptDTO;
    chapter: DefenceChapterStateDTO;
  }>;
  listAttempts(userId: string, chapterSlug?: string, limit?: number): Promise<DefenceAttemptDTO[]>;
  migrateGuestProgress(
    userId: string,
    chapters: Array<{
      chapterSlug: string;
      isRevised?: boolean;
      isBookmarked?: boolean;
      noteText?: string | null;
      lastAccuracyPct?: number | null;
    }>,
  ): Promise<{ migratedChapters: number; skippedChapters: number }>;
}

function mapChapter(doc: DefenceChapterProgressDoc): DefenceChapterStateDTO {
  return {
    chapterSlug: doc.chapterSlug,
    isRevised: Boolean(doc.isRevised),
    isBookmarked: Boolean(doc.isBookmarked),
    noteText: doc.noteText ?? null,
    bestAccuracyPct: doc.bestAccuracyPct ?? null,
    lastAccuracyPct: doc.lastAccuracyPct ?? null,
    attemptCount: doc.attemptCount ?? 0,
    updatedAt: doc.updatedAt.toISOString(),
  };
}

function mapAttempt(doc: DefenceAttemptDoc): DefenceAttemptDTO {
  return {
    id: doc._id,
    chapterSlug: doc.chapterSlug,
    totalQuestions: doc.totalQuestions,
    attemptedCount: doc.attemptedCount,
    correctCount: doc.correctCount,
    incorrectCount: doc.incorrectCount,
    unattemptedCount: doc.unattemptedCount,
    rawScore: doc.rawScore,
    maxScore: doc.maxScore,
    accuracyPct: doc.accuracyPct,
    submittedAt: doc.submittedAt.toISOString(),
  };
}

export class MongoDefenceRepository implements DefenceRepository {
  async getProgress(userId: string): Promise<DefenceStudentProgressDTO> {
    const [chapterDocs, attemptDocs, totalAttempts] = await Promise.all([
      DefenceChapterProgressModel.find({ userId }).sort({ updatedAt: -1 }).lean().exec(),
      DefenceAttemptModel.find({ userId }).sort({ submittedAt: -1 }).limit(30).lean().exec(),
      DefenceAttemptModel.countDocuments({ userId }).exec(),
    ]);

    const chapters = chapterDocs.map(mapChapter);
    const recentAttempts = attemptDocs.map(mapAttempt);

    return {
      chapters,
      recentAttempts,
      stats: {
        revisedCount: chapters.filter((c) => c.isRevised).length,
        bookmarkedCount: chapters.filter((c) => c.isBookmarked).length,
        notesCount: chapters.filter((c) => Boolean(c.noteText && c.noteText.trim().length > 0)).length,
        totalAttempts,
      },
    };
  }

  async setChapterCompletion(
    userId: string,
    chapterSlug: string,
    isRevised: boolean,
  ): Promise<DefenceChapterStateDTO> {
    const now = new Date();
    const doc = await DefenceChapterProgressModel.findOneAndUpdate(
      { userId, chapterSlug },
      {
        $set: { isRevised, updatedAt: now },
        $setOnInsert: {
          _id: crypto.randomUUID(),
          userId,
          chapterSlug,
          isBookmarked: false,
          noteText: null,
          bestAccuracyPct: null,
          lastAccuracyPct: null,
          attemptCount: 0,
        },
      },
      { upsert: true, returnDocument: 'after' },
    )
      .lean()
      .exec();
    return mapChapter(doc!);
  }

  async setChapterBookmark(
    userId: string,
    chapterSlug: string,
    isBookmarked: boolean,
  ): Promise<DefenceChapterStateDTO> {
    const now = new Date();
    const doc = await DefenceChapterProgressModel.findOneAndUpdate(
      { userId, chapterSlug },
      {
        $set: { isBookmarked, updatedAt: now },
        $setOnInsert: {
          _id: crypto.randomUUID(),
          userId,
          chapterSlug,
          isRevised: false,
          noteText: null,
          bestAccuracyPct: null,
          lastAccuracyPct: null,
          attemptCount: 0,
        },
      },
      { upsert: true, returnDocument: 'after' },
    )
      .lean()
      .exec();
    return mapChapter(doc!);
  }

  async saveChapterNote(
    userId: string,
    chapterSlug: string,
    noteText: string | null,
  ): Promise<DefenceChapterStateDTO> {
    const now = new Date();
    const normalized = noteText && noteText.trim().length > 0 ? noteText.trim() : null;
    const doc = await DefenceChapterProgressModel.findOneAndUpdate(
      { userId, chapterSlug },
      {
        $set: { noteText: normalized, updatedAt: now },
        $setOnInsert: {
          _id: crypto.randomUUID(),
          userId,
          chapterSlug,
          isRevised: false,
          isBookmarked: false,
          bestAccuracyPct: null,
          lastAccuracyPct: null,
          attemptCount: 0,
        },
      },
      { upsert: true, returnDocument: 'after' },
    )
      .lean()
      .exec();
    return mapChapter(doc!);
  }

  async recordAttempt(
    userId: string,
    input: CreateDefenceAttemptInput,
  ): Promise<{ attempt: DefenceAttemptDTO; chapter: DefenceChapterStateDTO }> {
    return withMongoTransaction(async (session) => {
      const now = new Date();
      const [created] = await DefenceAttemptModel.create(
        [
          {
            _id: crypto.randomUUID(),
            userId,
            chapterSlug: input.chapterSlug,
            totalQuestions: input.totalQuestions,
            attemptedCount: input.attemptedCount,
            correctCount: input.correctCount,
            incorrectCount: input.incorrectCount,
            unattemptedCount: input.unattemptedCount,
            rawScore: input.rawScore,
            maxScore: input.maxScore,
            accuracyPct: input.accuracyPct,
            answers: input.answers ?? [],
            submittedAt: now,
          },
        ],
        { session },
      );

      const existing = await DefenceChapterProgressModel.findOne({
        userId,
        chapterSlug: input.chapterSlug,
      })
        .session(session)
        .lean()
        .exec();
      const prevBest = existing?.bestAccuracyPct ?? -1;
      const nextBest = Math.max(prevBest, input.accuracyPct);

      const chapterDoc = await DefenceChapterProgressModel.findOneAndUpdate(
        { userId, chapterSlug: input.chapterSlug },
        {
          $set: {
            lastAccuracyPct: input.accuracyPct,
            bestAccuracyPct: nextBest,
            updatedAt: now,
          },
          $inc: { attemptCount: 1 },
          $setOnInsert: {
            _id: crypto.randomUUID(),
            userId,
            chapterSlug: input.chapterSlug,
            isRevised: false,
            isBookmarked: false,
            noteText: null,
          },
        },
        { upsert: true, returnDocument: 'after', session },
      )
        .lean()
        .exec();

      return {
        attempt: mapAttempt(created!.toObject()),
        chapter: mapChapter(chapterDoc!),
      };
    });
  }

  async listAttempts(
    userId: string,
    chapterSlug?: string,
    limit = 30,
  ): Promise<DefenceAttemptDTO[]> {
    const safeLimit = Math.min(Math.max(1, limit), 100);
    const query: Record<string, unknown> = { userId };
    if (chapterSlug) query.chapterSlug = chapterSlug;
    const docs = await DefenceAttemptModel.find(query)
      .sort({ submittedAt: -1 })
      .limit(safeLimit)
      .lean()
      .exec();
    return docs.map(mapAttempt);
  }

  async migrateGuestProgress(
    userId: string,
    chapters: Array<{
      chapterSlug: string;
      isRevised?: boolean;
      isBookmarked?: boolean;
      noteText?: string | null;
      lastAccuracyPct?: number | null;
    }>,
  ): Promise<{ migratedChapters: number; skippedChapters: number }> {
    const now = new Date();
    const existing = await DefenceChapterProgressModel.find({ userId })
      .select('chapterSlug')
      .lean()
      .exec();
    const existingSet = new Set(existing.map((c) => c.chapterSlug));
    let migratedChapters = 0;
    let skippedChapters = 0;

    for (const ch of chapters) {
      if (existingSet.has(ch.chapterSlug)) {
        skippedChapters += 1;
        continue;
      }
      const note = ch.noteText && ch.noteText.trim().length > 0 ? ch.noteText.trim() : null;
      const acc = typeof ch.lastAccuracyPct === 'number' ? ch.lastAccuracyPct : null;
      await DefenceChapterProgressModel.create({
        _id: crypto.randomUUID(),
        userId,
        chapterSlug: ch.chapterSlug,
        isRevised: Boolean(ch.isRevised),
        isBookmarked: Boolean(ch.isBookmarked),
        noteText: note,
        lastAccuracyPct: acc,
        bestAccuracyPct: acc,
        attemptCount: acc !== null ? 1 : 0,
        updatedAt: now,
      });
      existingSet.add(ch.chapterSlug);
      migratedChapters += 1;
    }

    return { migratedChapters, skippedChapters };
  }
}
