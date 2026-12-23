import crypto from 'node:crypto';
import { connectMongo, disconnectMongo, redactMongoUri } from '../config/db.js';
import { parseEnv } from '../config/env.js';
import {
  FitnessExerciseModel,
  GtoContentModel,
  InterviewQuestionModel,
  OirQuestionModel,
  OirTopicModel,
  PlatformResourceModel,
  PpdtExerciseModel,
  SdtSectionModel,
  SrtSituationModel,
  SubjectModel,
  TatExerciseModel,
  WatWordModel,
} from './models.js';
import { initializeMongoIndexes } from './initIndexes.js';
import { SEED_FITNESS_EXERCISES, SEED_PLATFORM_RESOURCES } from '../modules/platform/platformData.js';
import { OIR_TOPICS, SEED_OIR_QUESTIONS, SEED_PPDT_EXERCISES } from '../modules/ssb/ssbData.js';
import {
  SEED_SDT_SECTIONS,
  SEED_SRT_SITUATIONS,
  SEED_TAT_EXERCISES,
  SEED_WAT_WORDS,
} from '../modules/ssb/psychologyData.js';
import { SEED_GTO_CONTENT } from '../modules/ssb/gtoData.js';
import { SEED_INTERVIEW_QUESTIONS } from '../modules/ssb/interviewData.js';

function deterministicUuid(namespace: string, key: string): string {
  const hash = crypto.createHash('sha256').update(`${namespace}:${key}`).digest('hex');
  return `${hash.slice(0, 8)}-${hash.slice(8, 12)}-4${hash.slice(13, 16)}-a${hash.slice(17, 20)}-${hash.slice(20, 32)}`;
}

/**
 * Idempotent CDSIMA authored content seeder for local MongoDB.
 * - Upserts ONLY genuine CDSIMA-authored practice/guide/reference records.
 * - NEVER fabricates user accounts, official PYQs, fake news, or test results.
 * - Safe to execute repeatedly without duplicating or deleting user data.
 */
async function seedDemoContent(): Promise<void> {
  const env = parseEnv();
  console.info(`Connecting to MongoDB: ${redactMongoUri(env.MONGODB_URI)}`);
  await connectMongo(env.MONGODB_URI, { autoIndex: false });

  try {
    await initializeMongoIndexes();

    // 1. Core Subjects
    const subjects = [
      { _id: deterministicUuid('subject', 'mathematics'), slug: 'mathematics', name: 'Elementary Mathematics', category: 'written', displayOrder: 1, isPublished: true },
      { _id: deterministicUuid('subject', 'english'), slug: 'english', name: 'English', category: 'written', displayOrder: 2, isPublished: true },
      { _id: deterministicUuid('subject', 'gk'), slug: 'gk', name: 'General Knowledge', category: 'written', displayOrder: 3, isPublished: true },
    ];
    for (const s of subjects) {
      await SubjectModel.updateOne({ slug: s.slug }, { $setOnInsert: s }, { upsert: true }).exec();
    }

    // 2. OIR Topics & Questions (original practice only)
    const oirTopicIdBySlug = new Map<string, string>();
    for (let i = 0; i < OIR_TOPICS.length; i++) {
      const t = OIR_TOPICS[i]!;
      const id = deterministicUuid('oir_topic', t.slug);
      oirTopicIdBySlug.set(t.slug, id);
      await OirTopicModel.updateOne(
        { slug: t.slug },
        {
          $setOnInsert: {
            _id: id,
            slug: t.slug,
            name: t.name,
            category: t.category,
            description: t.description,
            displayOrder: i + 1,
          },
        },
        { upsert: true },
      ).exec();
    }

    for (const q of SEED_OIR_QUESTIONS) {
      const topicId = oirTopicIdBySlug.get(q.topicSlug) ?? deterministicUuid('oir_topic', q.topicSlug);
      const optMap = new Map(q.options.map((o) => [o.label, o.text]));
      await OirQuestionModel.updateOne(
        { _id: q.id },
        {
          $setOnInsert: {
            _id: q.id,
            topicId,
            topicSlug: q.topicSlug,
            topicName: q.topicName,
            category: q.category,
            difficulty: q.difficulty,
            stem: q.stem,
            optionA: optMap.get('A') ?? '',
            optionB: optMap.get('B') ?? '',
            optionC: optMap.get('C') ?? '',
            optionD: optMap.get('D') ?? '',
            correctOption: q.correctOption,
            explanation: q.explanation,
            isOriginalPractice: q.isOriginalPractice,
            sourceReference: q.sourceReference,
            isPublished: true,
          },
        },
        { upsert: true },
      ).exec();
    }

    // 3. PPDT Exercises
    for (const ex of SEED_PPDT_EXERCISES) {
      await PpdtExerciseModel.updateOne(
        { slug: ex.slug },
        {
          $setOnInsert: {
            _id: ex.id,
            slug: ex.slug,
            title: ex.title,
            difficulty: ex.difficulty,
            sceneDescription: ex.sceneDescription,
            observationPrompts: ex.observationPrompts,
            isOriginalExercise: ex.isOriginalExercise,
            isPublished: true,
          },
        },
        { upsert: true },
      ).exec();
    }

    // 4. Psychology (TAT, WAT, SRT, SDT)
    for (let i = 0; i < SEED_TAT_EXERCISES.length; i++) {
      const ex = SEED_TAT_EXERCISES[i]!;
      await TatExerciseModel.updateOne(
        { slug: ex.slug },
        {
          $setOnInsert: {
            _id: ex.id,
            slug: ex.slug,
            title: ex.title,
            difficulty: ex.difficulty,
            sceneDescription: ex.sceneDescription,
            observationPrompts: ex.observationPrompts,
            isOriginalPractice: ex.isOriginalPractice,
            provenance: ex.provenance,
            recommendedViewingSeconds: ex.recommendedViewingSeconds,
            recommendedWritingSeconds: ex.recommendedWritingSeconds,
            displayOrder: i + 1,
            isPublished: true,
          },
        },
        { upsert: true },
      ).exec();
    }

    for (const w of SEED_WAT_WORDS) {
      await WatWordModel.updateOne(
        { _id: w.id },
        {
          $setOnInsert: {
            _id: w.id,
            setSlug: w.setSlug,
            word: w.word,
            displayOrder: w.displayOrder,
            difficulty: w.difficulty,
            isOriginalPractice: w.isOriginalPractice,
            provenance: w.provenance,
            isPublished: true,
          },
        },
        { upsert: true },
      ).exec();
    }

    for (const s of SEED_SRT_SITUATIONS) {
      await SrtSituationModel.updateOne(
        { slug: s.slug },
        {
          $setOnInsert: {
            _id: s.id,
            slug: s.slug,
            title: s.title,
            category: s.category,
            difficulty: s.difficulty,
            situationText: s.situationText,
            displayOrder: s.displayOrder,
            isOriginalPractice: s.isOriginalPractice,
            provenance: s.provenance,
            isPublished: true,
          },
        },
        { upsert: true },
      ).exec();
    }

    for (const d of SEED_SDT_SECTIONS) {
      await SdtSectionModel.updateOne(
        { sectionKey: d.sectionKey },
        {
          $setOnInsert: {
            _id: d.id,
            sectionKey: d.sectionKey,
            title: d.title,
            prompt: d.prompt,
            guidance: d.guidance,
            displayOrder: d.displayOrder,
            maxChars: d.maxChars,
          },
        },
        { upsert: true },
      ).exec();
    }

    // 5. GTO Content
    for (const g of SEED_GTO_CONTENT) {
      await GtoContentModel.updateOne(
        { slug: g.slug },
        {
          $setOnInsert: {
            _id: g.id,
            moduleSlug: g.moduleSlug,
            slug: g.slug,
            title: g.title,
            category: g.category,
            difficulty: g.difficulty,
            summary: g.summary,
            details: g.details,
            requiresVerification: g.requiresVerification,
            isOriginalPractice: g.isOriginalPractice,
            provenance: g.provenance,
            displayOrder: g.displayOrder,
            isPublished: true,
          },
        },
        { upsert: true },
      ).exec();
    }

    // 6. Personal Interview Questions
    for (const q of SEED_INTERVIEW_QUESTIONS) {
      await InterviewQuestionModel.updateOne(
        { _id: q.id },
        {
          $setOnInsert: {
            _id: q.id,
            category: q.category,
            subCategory: q.subCategory,
            setSlug: q.setSlug,
            difficulty: q.difficulty,
            questionText: q.questionText,
            guidanceNote: q.guidanceNote,
            requiresVerification: q.requiresVerification,
            verificationNote: q.verificationNote,
            isOriginalPractice: q.isOriginalPractice,
            provenance: q.provenance,
            displayOrder: q.displayOrder,
            isPublished: true,
          },
        },
        { upsert: true },
      ).exec();
    }

    // 7. Fitness Exercises
    for (let i = 0; i < SEED_FITNESS_EXERCISES.length; i++) {
      const f = SEED_FITNESS_EXERCISES[i]!;
      await FitnessExerciseModel.updateOne(
        { slug: f.slug },
        {
          $setOnInsert: {
            _id: f.id,
            slug: f.slug,
            name: f.name,
            category: f.category,
            difficulty: f.difficulty,
            description: f.description,
            instructions: f.instructions,
            safetyPrecautions: f.safetyPrecautions,
            beginnerModification: f.beginnerModification,
            progressionGuidance: f.progressionGuidance,
            commonMistakes: f.commonMistakes,
            displayOrder: i + 1,
          },
        },
        { upsert: true },
      ).exec();
    }

    // 8. Platform Resources
    for (const r of SEED_PLATFORM_RESOURCES) {
      await PlatformResourceModel.updateOne(
        { slug: r.slug },
        {
          $setOnInsert: {
            _id: r.id,
            slug: r.slug,
            title: r.title,
            description: r.description,
            category: r.category,
            resourceType: r.resourceType,
            source: r.source,
            url: r.url,
            classification: r.classification,
            verificationDate: r.verificationDate,
            isPublished: r.isPublished,
          },
        },
        { upsert: true },
      ).exec();
    }

    console.info(
      JSON.stringify({
        status: 'seeded_idempotent',
        subjects: subjects.length,
        oirTopics: OIR_TOPICS.length,
        oirQuestions: SEED_OIR_QUESTIONS.length,
        ppdtExercises: SEED_PPDT_EXERCISES.length,
        tatExercises: SEED_TAT_EXERCISES.length,
        watWords: SEED_WAT_WORDS.length,
        srtSituations: SEED_SRT_SITUATIONS.length,
        sdtSections: SEED_SDT_SECTIONS.length,
        gtoContent: SEED_GTO_CONTENT.length,
        interviewQuestions: SEED_INTERVIEW_QUESTIONS.length,
        fitnessExercises: SEED_FITNESS_EXERCISES.length,
        platformResources: SEED_PLATFORM_RESOURCES.length,
      }),
    );
  } finally {
    await disconnectMongo();
  }
}

seedDemoContent().catch((err) => {
  console.error('Seed failed:', err instanceof Error ? err.message : err);
  process.exit(1);
});
