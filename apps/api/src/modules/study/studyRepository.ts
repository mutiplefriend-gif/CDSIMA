import crypto from 'node:crypto';
import type {
  MigrateStudySubjectInput,
  StudyChapterStateDTO,
  StudyMigrationResultDTO,
  StudySubject,
  StudySubjectProgressDTO,
  StudyVocabItemDTO,
  UpdateStudyChapterInput,
  UpsertVocabItemInput,
} from '@cdsima/shared';
import {
  StudyChapterProgressModel,
  StudyVocabItemModel,
  StudyWeakBranchModel,
  type StudyChapterProgressDoc,
  type StudyVocabItemDoc,
} from '../../db/models.js';

export interface StudyRepository {
  getSubjectProgress(userId: string, subject: StudySubject): Promise<StudySubjectProgressDTO>;
  updateChapter(
    userId: string,
    subject: StudySubject,
    chapterSlug: string,
    patch: UpdateStudyChapterInput,
  ): Promise<StudyChapterStateDTO>;
  upsertVocabItem(userId: string, input: UpsertVocabItemInput): Promise<StudyVocabItemDTO>;
  deleteVocabItem(userId: string, entryId: string): Promise<boolean>;
  migrateSubject(
    userId: string,
    subject: StudySubject,
    payload: MigrateStudySubjectInput,
  ): Promise<StudyMigrationResultDTO>;
}

function mapChapter(doc: StudyChapterProgressDoc): StudyChapterStateDTO {
  return {
    subject: doc.subject,
    chapterSlug: doc.chapterSlug,
    isRevised: Boolean(doc.isRevised),
    isBookmarked: Boolean(doc.isBookmarked),
    noteText: doc.noteText ?? null,
    lastAccuracyPct: doc.lastAccuracyPct ?? null,
    bestAccuracyPct: doc.bestAccuracyPct ?? null,
    attemptCount: doc.attemptCount ?? 0,
    updatedAt: doc.updatedAt.toISOString(),
  };
}

function mapVocab(doc: StudyVocabItemDoc): StudyVocabItemDTO {
  return {
    entryId: doc.entryId,
    word: doc.word,
    partOfSpeech: doc.partOfSpeech,
    meaning: doc.meaning,
    hindiMeaning: doc.hindiMeaning ?? null,
    synonyms: doc.synonyms,
    antonyms: doc.antonyms,
    exampleSentence: doc.exampleSentence,
    difficulty: doc.difficulty,
    status: doc.status,
    nextReviewDate: doc.nextReviewDate ?? null,
    isCustom: Boolean(doc.isCustom),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

export class MongoStudyRepository implements StudyRepository {
  async getSubjectProgress(userId: string, subject: StudySubject): Promise<StudySubjectProgressDTO> {
    const [chapterDocs, weakDocs, vocabDocs] = await Promise.all([
      StudyChapterProgressModel.find({ userId, subject }).sort({ updatedAt: -1 }).lean().exec(),
      StudyWeakBranchModel.find({ userId, subject }).lean().exec(),
      subject === 'english'
        ? StudyVocabItemModel.find({ userId }).sort({ updatedAt: -1 }).lean().exec()
        : Promise.resolve([] as StudyVocabItemDoc[]),
    ]);

    return {
      subject,
      chapters: chapterDocs.map(mapChapter),
      weakBranches: weakDocs.map((d) => d.branchId),
      vocabItems: vocabDocs.map(mapVocab),
    };
  }

  async updateChapter(
    userId: string,
    subject: StudySubject,
    chapterSlug: string,
    patch: UpdateStudyChapterInput,
  ): Promise<StudyChapterStateDTO> {
    const now = new Date();
    const existing = await StudyChapterProgressModel.findOne({ userId, subject, chapterSlug })
      .lean()
      .exec();

    const setFields: Record<string, unknown> = { updatedAt: now };
    const setOnInsertFields: Record<string, unknown> = {
      _id: crypto.randomUUID(),
      userId,
      subject,
      chapterSlug,
    };
    const incFields: Record<string, number> = {};

    if (patch.isRevised !== undefined) {
      setFields.isRevised = patch.isRevised;
    } else {
      setOnInsertFields.isRevised = false;
    }

    if (patch.isBookmarked !== undefined) {
      setFields.isBookmarked = patch.isBookmarked;
    } else {
      setOnInsertFields.isBookmarked = false;
    }

    if (patch.noteText !== undefined) {
      const normalized =
        patch.noteText && patch.noteText.trim().length > 0 ? patch.noteText.trim() : null;
      setFields.noteText = normalized;
    } else {
      setOnInsertFields.noteText = null;
    }

    if (patch.lastAccuracyPct !== undefined) {
      setFields.lastAccuracyPct = patch.lastAccuracyPct;
      if (patch.lastAccuracyPct !== null) {
        const prevBest = existing?.bestAccuracyPct ?? -1;
        setFields.bestAccuracyPct = Math.max(prevBest, patch.lastAccuracyPct);
        incFields.attemptCount = 1;
      } else {
        setOnInsertFields.bestAccuracyPct = null;
        setOnInsertFields.attemptCount = 0;
      }
    } else {
      setOnInsertFields.lastAccuracyPct = null;
      setOnInsertFields.bestAccuracyPct = null;
      setOnInsertFields.attemptCount = 0;
    }

    const updateDoc: Record<string, unknown> = {
      $set: setFields,
      $setOnInsert: setOnInsertFields,
    };
    if (Object.keys(incFields).length > 0) {
      updateDoc.$inc = incFields;
    }

    const doc = await StudyChapterProgressModel.findOneAndUpdate(
      { userId, subject, chapterSlug },
      updateDoc,
      { upsert: true, returnDocument: 'after' },
    )
      .lean()
      .exec();

    if (patch.weakBranch && patch.weakBranch.trim().length > 0) {
      await StudyWeakBranchModel.findOneAndUpdate(
        { userId, subject, branchId: patch.weakBranch.trim() },
        {
          $set: { updatedAt: now },
          $setOnInsert: {
            _id: crypto.randomUUID(),
            userId,
            subject,
            branchId: patch.weakBranch.trim(),
          },
        },
        { upsert: true },
      ).exec();
    }

    return mapChapter(doc!);
  }

  async upsertVocabItem(userId: string, input: UpsertVocabItemInput): Promise<StudyVocabItemDTO> {
    const now = new Date();
    const doc = await StudyVocabItemModel.findOneAndUpdate(
      { userId, entryId: input.entryId },
      {
        $set: {
          word: input.word,
          partOfSpeech: input.partOfSpeech,
          meaning: input.meaning,
          hindiMeaning: input.hindiMeaning ?? null,
          synonyms: input.synonyms,
          antonyms: input.antonyms,
          exampleSentence: input.exampleSentence,
          difficulty: input.difficulty,
          status: input.status,
          nextReviewDate: input.nextReviewDate ?? null,
          isCustom: Boolean(input.isCustom),
          updatedAt: now,
        },
        $setOnInsert: {
          _id: crypto.randomUUID(),
          userId,
          entryId: input.entryId,
        },
      },
      { upsert: true, returnDocument: 'after' },
    )
      .lean()
      .exec();

    return mapVocab(doc!);
  }

  async deleteVocabItem(userId: string, entryId: string): Promise<boolean> {
    const result = await StudyVocabItemModel.deleteOne({ userId, entryId }).exec();
    return (result.deletedCount ?? 0) > 0;
  }

  async migrateSubject(
    userId: string,
    subject: StudySubject,
    payload: MigrateStudySubjectInput,
  ): Promise<StudyMigrationResultDTO> {
    const now = new Date();
    let migratedChapters = 0;
    let skippedChapters = 0;
    let migratedVocab = 0;
    let skippedVocab = 0;

    // Only insert chapters that do NOT already exist on the server (never overwrite existing server data).
    const existingChapters = await StudyChapterProgressModel.find({ userId, subject })
      .select({ chapterSlug: 1 })
      .lean()
      .exec();
    const existingSlugSet = new Set(existingChapters.map((c) => c.chapterSlug));

    for (const ch of payload.chapters) {
      if (existingSlugSet.has(ch.chapterSlug)) {
        skippedChapters += 1;
        continue;
      }
      const normalizedNote =
        ch.noteText && ch.noteText.trim().length > 0 ? ch.noteText.trim() : null;
      await StudyChapterProgressModel.create({
        _id: crypto.randomUUID(),
        userId,
        subject,
        chapterSlug: ch.chapterSlug,
        isRevised: Boolean(ch.isRevised),
        isBookmarked: Boolean(ch.isBookmarked),
        noteText: normalizedNote,
        lastAccuracyPct: ch.lastAccuracyPct ?? null,
        bestAccuracyPct: ch.lastAccuracyPct ?? null,
        attemptCount: ch.lastAccuracyPct !== undefined && ch.lastAccuracyPct !== null ? 1 : 0,
        updatedAt: now,
      });
      existingSlugSet.add(ch.chapterSlug);
      migratedChapters += 1;
    }

    for (const branchId of payload.weakBranches) {
      const trimmed = branchId.trim();
      if (!trimmed) continue;
      await StudyWeakBranchModel.findOneAndUpdate(
        { userId, subject, branchId: trimmed },
        {
          $setOnInsert: {
            _id: crypto.randomUUID(),
            userId,
            subject,
            branchId: trimmed,
            updatedAt: now,
          },
        },
        { upsert: true },
      ).exec();
    }

    if (subject === 'english' && payload.vocabItems.length > 0) {
      const existingVocab = await StudyVocabItemModel.find({ userId })
        .select({ entryId: 1 })
        .lean()
        .exec();
      const existingVocabSet = new Set(existingVocab.map((v) => v.entryId));

      for (const item of payload.vocabItems) {
        if (existingVocabSet.has(item.entryId)) {
          skippedVocab += 1;
          continue;
        }
        await StudyVocabItemModel.create({
          _id: crypto.randomUUID(),
          userId,
          entryId: item.entryId,
          word: item.word,
          partOfSpeech: item.partOfSpeech,
          meaning: item.meaning,
          hindiMeaning: item.hindiMeaning ?? null,
          synonyms: item.synonyms,
          antonyms: item.antonyms,
          exampleSentence: item.exampleSentence,
          difficulty: item.difficulty,
          status: item.status,
          nextReviewDate: item.nextReviewDate ?? null,
          isCustom: Boolean(item.isCustom),
          updatedAt: now,
        });
        existingVocabSet.add(item.entryId);
        migratedVocab += 1;
      }
    }

    return {
      subject,
      migratedChapters,
      skippedChapters,
      migratedVocab,
      skippedVocab,
    };
  }
}
