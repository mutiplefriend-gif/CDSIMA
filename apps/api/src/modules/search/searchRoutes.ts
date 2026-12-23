import { Router } from 'express';
import { z } from 'zod';
import {
  FitnessExerciseModel,
  GtoContentModel,
  InterviewQuestionModel,
  OirQuestionModel,
  PlatformResourceModel,
  QuestionModel,
  SrtSituationModel,
  SubjectModel,
  TatExerciseModel,
  TestModel,
  TopicModel,
} from '../../db/models.js';
import { AppError } from '../../middleware/errorHandler.js';

const searchQuerySchema = z.object({
  q: z.string().trim().min(1, 'Enter a search query.').max(100),
  category: z
    .enum(['all', 'curriculum', 'questions', 'ssb', 'fitness', 'resources', 'mock_tests'])
    .default('all'),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export interface SearchResultItemDTO {
  id: string;
  category: Exclude<z.infer<typeof searchQuerySchema>['category'], 'all'>;
  title: string;
  snippet: string;
  path: string;
  badge: string;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function createSearchRouter(): Router {
  const router = Router();

  router.get('/', async (req, res, next) => {
    try {
      const parsed = searchQuerySchema.safeParse(req.query);
      if (!parsed.success) {
        next(
          new AppError(
            400,
            'VALIDATION_ERROR',
            'Invalid search parameters.',
            parsed.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message })),
          ),
        );
        return;
      }

      const { q, category, limit } = parsed.data;
      const rx = new RegExp(escapeRegex(q), 'i');
      const perBucket = Math.min(limit, 8);
      const want = (c: SearchResultItemDTO['category']) => category === 'all' || category === c;

      const results: SearchResultItemDTO[] = [];
      const tasks: Array<Promise<void>> = [];

      if (want('curriculum')) {
        tasks.push(
          (async () => {
            const [subjects, topics] = await Promise.all([
              SubjectModel.find({ isPublished: true, $or: [{ name: rx }, { slug: rx }] })
                .limit(perBucket)
                .lean()
                .exec(),
              TopicModel.find({ isPublished: true, $or: [{ name: rx }, { syllabusCode: rx }] })
                .limit(perBucket)
                .lean()
                .exec(),
            ]);
            for (const s of subjects) {
              results.push({
                id: s._id,
                category: 'curriculum',
                title: s.name,
                snippet: `CDS Subject (${s.category})`,
                path: s.slug === 'mathematics' ? '/mathematics' : s.slug === 'english' ? '/english' : '/gk',
                badge: 'Subject',
              });
            }
            for (const t of topics) {
              results.push({
                id: t._id,
                category: 'curriculum',
                title: t.name,
                snippet: `Syllabus code: ${t.syllabusCode}`,
                path: t.syllabusCode.startsWith('MATH')
                  ? '/mathematics'
                  : t.syllabusCode.startsWith('ENG')
                    ? '/english'
                    : '/gk',
                badge: 'Topic',
              });
            }
          })(),
        );
      }

      if (want('questions')) {
        tasks.push(
          (async () => {
            // Never project answers or explanations here.
            const questions = await QuestionModel.find({
              isPublished: true,
              $or: [{ stemMarkdown: rx }, { topicName: rx }, { subjectName: rx }],
            })
              .select('_id subjectName topicName sourceType difficulty stemMarkdown')
              .limit(perBucket)
              .lean()
              .exec();
            for (const item of questions) {
              results.push({
                id: item._id,
                category: 'questions',
                title: `${item.subjectName} — ${item.topicName}`,
                snippet: item.stemMarkdown.slice(0, 140),
                path: item.sourceType === 'official_pyq' ? '/pyq' : '/practice',
                badge: item.sourceType === 'official_pyq' ? 'Official PYQ' : 'Practice',
              });
            }
          })(),
        );
      }

      if (want('mock_tests')) {
        tasks.push(
          (async () => {
            const tests = await TestModel.find({
              isPublished: true,
              $or: [{ title: rx }, { description: rx }],
            })
              .select('_id title description category')
              .limit(perBucket)
              .lean()
              .exec();
            for (const t of tests) {
              results.push({
                id: t._id,
                category: 'mock_tests',
                title: t.title,
                snippet: t.description.slice(0, 140),
                path: '/mock-tests',
                badge: t.category,
              });
            }
          })(),
        );
      }

      if (want('ssb')) {
        tasks.push(
          (async () => {
            const [oir, tat, srt, gto, intr] = await Promise.all([
              OirQuestionModel.find({ isPublished: true, $or: [{ stem: rx }, { topicName: rx }] })
                .select('_id topicName stem')
                .limit(4)
                .lean()
                .exec(),
              TatExerciseModel.find({ isPublished: true, $or: [{ title: rx }, { sceneDescription: rx }] })
                .select('_id title sceneDescription')
                .limit(4)
                .lean()
                .exec(),
              SrtSituationModel.find({ isPublished: true, $or: [{ title: rx }, { situationText: rx }] })
                .select('_id title situationText')
                .limit(4)
                .lean()
                .exec(),
              GtoContentModel.find({ isPublished: true, $or: [{ title: rx }, { summary: rx }] })
                .select('_id moduleSlug title summary')
                .limit(4)
                .lean()
                .exec(),
              InterviewQuestionModel.find({ isPublished: true, $or: [{ questionText: rx }, { category: rx }] })
                .select('_id category questionText')
                .limit(4)
                .lean()
                .exec(),
            ]);
            for (const x of oir) {
              results.push({ id: x._id, category: 'ssb', title: `OIR — ${x.topicName}`, snippet: x.stem.slice(0, 140), path: '/ssb/oir', badge: 'OIR' });
            }
            for (const x of tat) {
              results.push({ id: x._id, category: 'ssb', title: `TAT — ${x.title}`, snippet: x.sceneDescription.slice(0, 140), path: '/ssb/psychology/tat', badge: 'TAT' });
            }
            for (const x of srt) {
              results.push({ id: x._id, category: 'ssb', title: `SRT — ${x.title}`, snippet: x.situationText.slice(0, 140), path: '/ssb/psychology/srt', badge: 'SRT' });
            }
            for (const x of gto) {
              results.push({ id: x._id, category: 'ssb', title: x.title, snippet: x.summary.slice(0, 140), path: `/ssb/gto/${x.moduleSlug}`, badge: 'GTO' });
            }
            for (const x of intr) {
              results.push({ id: x._id, category: 'ssb', title: `Interview (${x.category})`, snippet: x.questionText.slice(0, 140), path: '/ssb/interview', badge: 'Interview' });
            }
          })(),
        );
      }

      if (want('fitness')) {
        tasks.push(
          (async () => {
            const exercises = await FitnessExerciseModel.find({
              $or: [{ name: rx }, { description: rx }, { category: rx }],
            })
              .select('_id name description category')
              .limit(perBucket)
              .lean()
              .exec();
            for (const ex of exercises) {
              results.push({
                id: ex._id,
                category: 'fitness',
                title: ex.name,
                snippet: ex.description.slice(0, 140),
                path: '/fitness',
                badge: ex.category,
              });
            }
          })(),
        );
      }

      if (want('resources')) {
        tasks.push(
          (async () => {
            const resources = await PlatformResourceModel.find({
              isPublished: true,
              $or: [{ title: rx }, { description: rx }, { category: rx }, { source: rx }],
            })
              .select('_id title description classification category')
              .limit(perBucket)
              .lean()
              .exec();
            for (const r of resources) {
              results.push({
                id: r._id,
                category: 'resources',
                title: r.title,
                snippet: r.description.slice(0, 140),
                path: '/resources',
                badge: r.classification,
              });
            }
          })(),
        );
      }

      await Promise.all(tasks);

      res.status(200).json({
        query: q,
        category,
        total: Math.min(results.length, limit),
        items: results.slice(0, limit),
      });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
