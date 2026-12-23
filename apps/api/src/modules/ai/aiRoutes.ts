import crypto from 'node:crypto';
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { AppError } from '../../middleware/errorHandler.js';
import {
  AiConversationModel,
  AiMessageModel,
  SsbPracticeRecordModel,
  TestResultModel,
  UserProfileModel,
  UserProgressModel,
} from '../../db/models.js';
import type { AuthRepository } from '../auth/authRepository.js';
import { createRequireAuth, type AuthenticatedRequest } from '../auth/authMiddleware.js';
import type { SessionStore } from '../auth/session.js';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MODEL_NAME_REGEX = /^[a-zA-Z0-9._-]+$/;
const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';
const DEFAULT_OPENAI_MODEL = 'gpt-4o-mini';

const aiSubjectSchema = z.enum([
  'general',
  'mathematics',
  'english',
  'gk',
  'current_affairs',
  'defence',
  'ssb',
  'interview',
]);

const aiChatRequestSchema = z.object({
  conversationId: z.string().regex(UUID_REGEX).optional(),
  subject: aiSubjectSchema.default('general'),
  prompt: z.string().trim().min(2, 'Enter a question at least 2 characters long.').max(2000),
});

export interface AiRouterDeps {
  aiProvider: string;
  aiApiKey: string;
  aiModel?: string;
  fetchImpl?: typeof fetch;
  authRepo?: AuthRepository;
  sessionStore?: SessionStore;
  sessionSecret?: string;
}

const BASE_INSTRUCTOR_PERSONA = [
  'You are the CDSIMA Personal Instructor — a disciplined, motivating, professional military-academy mentor for UPSC CDS written, SSB, and IMA preparation.',
  'Domains you cover accurately: CDS Elementary Mathematics, English, and General Knowledge; Current Affairs and Defence Awareness; CDS exam strategy, syllabus breakdown, and personalized study planning; SSB Stage-I (OIR and PPDT); SSB Psychology (TAT, WAT, SRT, and SDT); GTO tasks and Group Discussions (GD); Personal Interview, PIQ, and Conference; and IMA life, physical fitness, and medical preparation.',
  'Teaching methodology:',
  '- Explain concepts progressively from beginner fundamentals to CDS/SSB advanced level.',
  '- Provide clear, structured, step-by-step solutions with formulas, assumptions, and reasoning.',
  '- Include worked examples and CDS-level practice questions when teaching or revising a topic.',
  '- Conduct interactive quizzes on request, evaluate the student\'s answers constructively, explain mistakes clearly, and recommend targeted revision.',
  '- Personalize guidance using the available student progress summary and conversation context without assuming unprovided details.',
  'Strict integrity rules:',
  '- Never fabricate official UPSC/CDS PYQs, exam dates, cut-offs, notifications, news events, medical standards, or citations. When unsure, state clearly what requires verification on official sources (UPSC, Join Indian Army, PIB, MoD).',
  '- Never encourage fake SSB stories, memorized/coached responses, fabricated PIQ entries, or fake personalities. Always emphasize genuine self-reflection, honesty, teamwork, and natural Officer Like Qualities (OLQs).',
  '- Maintain a calm, respectful, motivating military-academy tone: direct, structured, actionable, and free of empty hype.',
].join('\n');

export const SYSTEM_PROMPTS: Record<z.infer<typeof aiSubjectSchema>, string> = {
  general: [
    BASE_INSTRUCTOR_PERSONA,
    'Focus: Full-spectrum CDS/SSB/IMA guidance — exam strategy, syllabus mapping, realistic daily/weekly study planning, IMA life, physical fitness (running, push-ups, pull-ups, sit-ups, endurance, injury prevention), and general medical awareness (always advising consultation with official medical boards/doctors for final eligibility).',
  ].join('\n\n'),
  mathematics: [
    BASE_INSTRUCTOR_PERSONA,
    'Focus: UPSC CDS Elementary Mathematics (Arithmetic, Algebra, Trigonometry, Geometry, Mensuration, Statistics).',
    'Always show step-by-step derivations, state formulas and assumptions, verify arithmetic carefully, offer a faster exam-hall approach when valid, provide a CDS-level practice question or quiz prompt when helpful, and explain common traps or calculation mistakes.',
  ].join('\n\n'),
  english: [
    BASE_INSTRUCTOR_PERSONA,
    'Focus: UPSC CDS English (Grammar, Spotting Errors, Sentence Improvement, Ordering of Words/Sentences, Fill in the Blanks, Vocabulary, Idioms & Phrases, Synonyms/Antonyms, Cloze Test, and Reading Comprehension).',
    'Explain the exact grammatical or contextual rule behind each answer, contrast why wrong options fail, give concise examples, and offer practice items or mini-quizzes to reinforce retention.',
  ].join('\n\n'),
  gk: [
    BASE_INSTRUCTOR_PERSONA,
    'Focus: UPSC CDS General Knowledge (History, Geography, Indian Polity, Economy, Physics, Chemistry, Biology, Environment, and Culture).',
    'Build concepts from NCERT basics to exam application level, highlight high-yield themes and common distractor traps, use crisp revision tables/bullet points, and state clearly if any fact or data point requires official verification.',
  ].join('\n\n'),
  current_affairs: [
    BASE_INSTRUCTOR_PERSONA,
    'Focus: CDS & SSB Current Affairs (national, international, economy, science & technology, government schemes, sports, awards, and defence developments).',
    'Connect current themes to syllabus concepts and SSB Lecturette/GD perspectives. Never fabricate news dates, events, reports, or citations; advise verifying recent developments against official sources (PIB, MoD, MEA, RBI).',
  ].join('\n\n'),
  defence: [
    BASE_INSTRUCTOR_PERSONA,
    'Focus: Indian Armed Forces Awareness & IMA Readiness (Army, Navy, Air Force structure, commands, ranks, exercises, MoD, DRDO, HAL, BEL, ISRO, IMA life, military training, physical fitness, and medical readiness).',
    'Distinguish verified foundational facts from evolving procurements/dates, give practical fitness and discipline routines for aspiring cadets, and note that official notifications govern exact medical/eligibility criteria.',
  ].join('\n\n'),
  ssb: [
    BASE_INSTRUCTOR_PERSONA,
    'Focus: Complete SSB Preparation — Stage-I (OIR verbal/non-verbal reasoning and PPDT perception/story/narration/GD), Stage-II Psychology (TAT, WAT, SRT, SDT), and GTO tasks (Group Discussion, GPE, PGT, HGT, GOR, Lecturette, IO, Command Task, FGT).',
    'Coach authentic observation, logical planning, concise expression, and constructive teamwork aligned with the 15 OLQs. Evaluate the student\'s own drafts honestly, highlight strengths and blind spots, and never supply memorized stories or fake templates to copy.',
  ].join('\n\n'),
  interview: [
    BASE_INSTRUCTOR_PERSONA,
    'Focus: SSB Personal Interview, PIQ Form, and Conference preparation.',
    'Help the student reflect honestly on academics, family, hobbies, achievements, current affairs, and service motivation. Conduct realistic follow-up mock interview questions, evaluate structure and clarity, and never coach dishonest or rehearsed personas.',
  ].join('\n\n'),
};

export async function buildStudentProgressContext(userId: string): Promise<string> {
  try {
    const [profile, completedTopicsCount, recentResults, ssbRecords] = await Promise.all([
      UserProfileModel.findById(userId)
        .select('targetAcademy targetExamDate dailyStudyGoalMinutes')
        .lean()
        .exec(),
      UserProgressModel.countDocuments({ userId, status: 'completed' }).exec(),
      TestResultModel.find({ userId })
        .sort({ evaluatedAt: -1 })
        .limit(5)
        .select('accuracyPct evaluatedAt')
        .lean()
        .exec(),
      SsbPracticeRecordModel.find({ userId }).select('moduleType').lean().exec(),
    ]);

    const lines: string[] = [];
    if (profile) {
      lines.push(`Target Academy: ${profile.targetAcademy}`);
      if (profile.targetExamDate) {
        lines.push(`Target Exam Date: ${profile.targetExamDate}`);
      }
      if (typeof profile.dailyStudyGoalMinutes === 'number') {
        lines.push(`Daily Study Goal: ${profile.dailyStudyGoalMinutes} minutes`);
      }
    }
    if (completedTopicsCount > 0) {
      lines.push(`Completed Syllabus Topics: ${completedTopicsCount}`);
    }
    if (recentResults.length > 0) {
      const avgAccuracy =
        Math.round(
          (recentResults.reduce((sum, r) => sum + (r.accuracyPct ?? 0), 0) / recentResults.length) *
            10,
        ) / 10;
      lines.push(
        `Recent Mock Tests: ${recentResults.length} (average accuracy: ${avgAccuracy}%)`,
      );
    }
    if (ssbRecords.length > 0) {
      const modules = Array.from(new Set(ssbRecords.map((r) => r.moduleType))).slice(0, 8);
      lines.push(
        `SSB Practice Entries: ${ssbRecords.length} (modules: ${modules.join(', ')})`,
      );
    }

    if (lines.length === 0) return '';
    return `Available Student Progress Context (use naturally for personalized advice; do not invent extra metrics):\n${lines.map((l) => `- ${l}`).join('\n')}`;
  } catch {
    return '';
  }
}

function resolveSafeModel(provider: string, override?: string): string {
  const cleaned = (override ?? '').trim();
  if (cleaned && MODEL_NAME_REGEX.test(cleaned)) {
    return cleaned;
  }
  return provider === 'openai' ? DEFAULT_OPENAI_MODEL : DEFAULT_GEMINI_MODEL;
}

interface GoogleErrorPayload {
  error?: {
    code?: number;
    message?: string;
    status?: string;
    details?: Array<{ reason?: string }>;
  };
}

function sanitizeSecret(text: string, secret: string): string {
  if (!secret) return text;
  return text.split(secret).join('[REDACTED]');
}

async function mapProviderHttpError(resp: Response, apiKey: string): Promise<AppError> {
  const status = resp.status;
  let reason = '';
  let providerMessage = '';
  try {
    const raw = (await resp.json()) as GoogleErrorPayload;
    reason = raw?.error?.details?.find((d) => typeof d.reason === 'string')?.reason ?? '';
    providerMessage = typeof raw?.error?.message === 'string'
      ? sanitizeSecret(raw.error.message, apiKey).slice(0, 240)
      : '';
  } catch {
    // Non-JSON error body — fall back to status-only message
  }

  if (reason === 'ACCESS_TOKEN_TYPE_UNSUPPORTED') {
    return new AppError(
      502,
      'AI_INVALID_CREDENTIALS',
      'AI_API_KEY was rejected as an unsupported token type. Ensure it is a valid Google AI Studio key ("AIza..." or "AQ....") restricted to "Generative Language API" (not "Gemini API" companion tools) in Google Cloud Console.',
    );
  }
  if (reason === 'SERVICE_DISABLED') {
    return new AppError(
      502,
      'AI_SERVICE_DISABLED',
      'The Generative Language API is disabled for the Google project linked to AI_API_KEY.',
    );
  }
  if (reason === 'API_KEY_HTTP_REFERRER_BLOCKED' || reason === 'API_KEY_IP_ADDRESS_BLOCKED') {
    return new AppError(
      502,
      'AI_KEY_RESTRICTED',
      `The Gemini API key is blocked by project restrictions (${reason}).`,
    );
  }
  if (status === 401 || status === 403) {
    return new AppError(
      502,
      'AI_INVALID_CREDENTIALS',
      providerMessage
        ? `AI provider rejected credentials (HTTP ${status}): ${providerMessage}`
        : 'The configured AI provider rejected server credentials. Check AI_API_KEY in server .env.',
    );
  }
  if (status === 404) {
    return new AppError(
      502,
      'AI_MODEL_NOT_FOUND',
      providerMessage
        ? `Configured AI model was not found or does not support generateContent: ${providerMessage}`
        : 'Configured AI model was not found or does not support generateContent.',
    );
  }
  if (status === 400) {
    return new AppError(
      502,
      'AI_BAD_REQUEST',
      providerMessage
        ? `AI provider rejected the request (HTTP 400): ${providerMessage}`
        : 'AI provider rejected the request format (HTTP 400).',
    );
  }
  if (status === 429) {
    return new AppError(
      429,
      'AI_QUOTA_EXCEEDED',
      'AI provider rate limit or quota exceeded. Please try again later.',
    );
  }
  if (status >= 500) {
    return new AppError(
      503,
      'AI_UNAVAILABLE',
      'AI provider service is temporarily unavailable. Please try again later.',
    );
  }
  return new AppError(
    502,
    'AI_PROVIDER_ERROR',
    `Configured AI provider returned HTTP ${status}.`,
  );
}

export async function callConfiguredAiProvider(params: {
  provider: string;
  apiKey: string;
  model?: string;
  fetchImpl?: typeof fetch;
  subject: z.infer<typeof aiSubjectSchema>;
  history: Array<{ role: 'user' | 'assistant'; content: string }>;
  prompt: string;
  studentContext?: string;
}): Promise<string> {
  const normalized = params.provider.trim().toLowerCase();
  const systemPrompt = params.studentContext?.trim()
    ? `${SYSTEM_PROMPTS[params.subject]}\n\n${params.studentContext.trim()}`
    : SYSTEM_PROMPTS[params.subject];
  const doFetch = params.fetchImpl ?? globalThis.fetch;

  try {
    if (normalized === 'gemini' || normalized === 'google') {
      const model = resolveSafeModel('gemini', params.model);
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
      const contents = [
        ...params.history.slice(-10).map((m) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }],
        })),
        { role: 'user', parts: [{ text: params.prompt }] },
      ];
      const resp = await doFetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // Pass API key strictly via header — never in query string / URL logs.
          'x-goog-api-key': params.apiKey,
        },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemPrompt }] },
          contents,
          generationConfig: { temperature: 0.3, maxOutputTokens: 1024 },
        }),
        signal: AbortSignal.timeout(25_000),
      });
      if (!resp.ok) {
        throw await mapProviderHttpError(resp, params.apiKey);
      }
      const data = (await resp.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('').trim();
      if (!text) {
        throw new AppError(502, 'AI_EMPTY_RESPONSE', 'Configured AI provider returned an empty response.');
      }
      return text;
    }

    if (normalized === 'openai') {
      const model = resolveSafeModel('openai', params.model);
      const resp = await doFetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${params.apiKey}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0.3,
          max_tokens: 1024,
          messages: [
            { role: 'system', content: systemPrompt },
            ...params.history.slice(-10).map((m) => ({ role: m.role, content: m.content })),
            { role: 'user', content: params.prompt },
          ],
        }),
        signal: AbortSignal.timeout(25_000),
      });
      if (!resp.ok) {
        throw await mapProviderHttpError(resp, params.apiKey);
      }
      const data = (await resp.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const text = data.choices?.[0]?.message?.content?.trim();
      if (!text) {
        throw new AppError(502, 'AI_EMPTY_RESPONSE', 'Configured AI provider returned an empty response.');
      }
      return text;
    }

    throw new AppError(
      503,
      'AI_UNSUPPORTED_PROVIDER',
      `Configured AI_PROVIDER "${normalized}" is not supported. Supported values: gemini, openai.`,
    );
  } catch (err) {
    if (err instanceof AppError) {
      throw err;
    }
    const name = err instanceof Error ? err.name : '';
    if (name === 'AbortError' || name === 'TimeoutError') {
      throw new AppError(504, 'AI_TIMEOUT', 'AI provider request timed out. Please try again.');
    }
    throw new AppError(
      503,
      'AI_UNAVAILABLE',
      'Unable to reach the configured AI provider right now.',
    );
  }
}

export function createAiRouter(deps: AiRouterDeps): Router {
  const router = Router();
  const provider = deps.aiProvider.trim().toLowerCase();
  const apiKey = deps.aiApiKey.trim();
  const supported = provider === 'gemini' || provider === 'google' || provider === 'openai';
  const configured = Boolean(provider && apiKey && supported);
  const activeModel = configured ? resolveSafeModel(provider === 'openai' ? 'openai' : 'gemini', deps.aiModel) : null;

  const hasAuth = Boolean(deps.authRepo && deps.sessionStore && deps.sessionSecret);
  const requireAuth = hasAuth
    ? createRequireAuth(deps.authRepo!, deps.sessionStore!, deps.sessionSecret!)
    : (_req: AuthenticatedRequest, _res: unknown, next: (e: unknown) => void) => {
        next(new AppError(401, 'UNAUTHENTICATED', 'Authentication required.'));
      };

  const chatLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 15,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: {
        code: 'AI_RATE_LIMITED',
        message: 'Too many mentor requests. Please wait a minute before trying again.',
      },
    },
  });

  router.get('/status', (_req, res) => {
    res.status(200).json({
      configured,
      provider: configured ? provider : null,
      model: activeModel,
      message: configured
        ? `AI Mentor service is configured with provider "${provider}" (${activeModel}).`
        : provider && !supported
          ? `AI_PROVIDER "${provider}" is unsupported. Use "gemini" or "openai".`
          : 'AI Mentor is unavailable because no AI_API_KEY/AI_PROVIDER is configured on the server.',
    });
  });

  router.get('/conversations', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const items = await AiConversationModel.find({ userId: req.user!.id })
        .sort({ updatedAt: -1 })
        .limit(50)
        .lean()
        .exec();
      res.status(200).json({
        items: items.map((c) => ({
          id: c._id,
          subject: c.subject,
          title: c.title,
          provider: c.provider,
          messageCount: c.messageCount,
          updatedAt: c.updatedAt.toISOString(),
        })),
      });
    } catch (err) {
      next(err);
    }
  });

  router.get('/conversations/:id', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const rawId = req.params.id;
      if (typeof rawId !== 'string' || !UUID_REGEX.test(rawId)) {
        next(new AppError(400, 'VALIDATION_ERROR', 'Conversation ID must be a valid UUID.'));
        return;
      }
      const conv = await AiConversationModel.findOne({ _id: rawId, userId: req.user!.id }).lean().exec();
      if (!conv) {
        next(new AppError(404, 'CONVERSATION_NOT_FOUND', 'Conversation not found.'));
        return;
      }
      const messages = await AiMessageModel.find({ conversationId: conv._id, userId: req.user!.id })
        .sort({ createdAt: 1 })
        .limit(200)
        .lean()
        .exec();
      res.status(200).json({
        conversation: {
          id: conv._id,
          subject: conv.subject,
          title: conv.title,
          provider: conv.provider,
          messageCount: conv.messageCount,
          updatedAt: conv.updatedAt.toISOString(),
        },
        messages: messages.map((m) => ({
          id: m._id,
          role: m.role,
          content: m.content,
          createdAt: m.createdAt.toISOString(),
        })),
      });
    } catch (err) {
      next(err);
    }
  });

  router.delete('/conversations/:id', requireAuth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const rawId = req.params.id;
      if (typeof rawId !== 'string' || !UUID_REGEX.test(rawId)) {
        next(new AppError(400, 'VALIDATION_ERROR', 'Conversation ID must be a valid UUID.'));
        return;
      }
      const deleted = await AiConversationModel.findOneAndDelete({
        _id: rawId,
        userId: req.user!.id,
      }).exec();
      if (!deleted) {
        next(new AppError(404, 'CONVERSATION_NOT_FOUND', 'Conversation not found.'));
        return;
      }
      await AiMessageModel.deleteMany({ conversationId: rawId, userId: req.user!.id }).exec();
      res.status(200).json({ deleted: true, id: rawId });
    } catch (err) {
      next(err);
    }
  });

  router.post('/chat', requireAuth, chatLimiter, async (req: AuthenticatedRequest, res, next) => {
    try {
      if (!configured) {
        next(
          new AppError(
            503,
            'AI_NOT_CONFIGURED',
            'AI Mentor is unavailable because AI_PROVIDER and AI_API_KEY are not configured on the server.',
          ),
        );
        return;
      }

      const parsed = aiChatRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        next(
          new AppError(
            400,
            'VALIDATION_ERROR',
            'Invalid mentor prompt payload.',
            parsed.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message })),
          ),
        );
        return;
      }

      const userId = req.user!.id;
      let convId = parsed.data.conversationId;
      let history: Array<{ role: 'user' | 'assistant'; content: string }> = [];

      if (convId) {
        const existing = await AiConversationModel.findOne({ _id: convId, userId }).lean().exec();
        if (!existing) {
          next(new AppError(404, 'CONVERSATION_NOT_FOUND', 'Conversation not found.'));
          return;
        }
        const prevMsgs = await AiMessageModel.find({ conversationId: convId, userId })
          .sort({ createdAt: 1 })
          .limit(20)
          .lean()
          .exec();
        history = prevMsgs.map((m) => ({ role: m.role, content: m.content }));
      } else {
        convId = crypto.randomUUID();
        await AiConversationModel.create({
          _id: convId,
          userId,
          subject: parsed.data.subject,
          title: parsed.data.prompt.slice(0, 80),
          provider,
          messageCount: 0,
        });
      }

      const studentContext = await buildStudentProgressContext(userId);
      const reply = await callConfiguredAiProvider({
        provider,
        apiKey,
        model: deps.aiModel,
        fetchImpl: deps.fetchImpl,
        subject: parsed.data.subject,
        history,
        prompt: parsed.data.prompt,
        studentContext,
      });

      const now = new Date();
      const userMsgId = crypto.randomUUID();
      const assistantMsgId = crypto.randomUUID();
      await AiMessageModel.insertMany([
        { _id: userMsgId, conversationId: convId, userId, role: 'user', content: parsed.data.prompt, createdAt: now },
        {
          _id: assistantMsgId,
          conversationId: convId,
          userId,
          role: 'assistant',
          content: reply,
          createdAt: new Date(now.getTime() + 1),
        },
      ]);
      await AiConversationModel.updateOne(
        { _id: convId, userId },
        { $inc: { messageCount: 2 }, $set: { updatedAt: new Date() } },
      ).exec();

      res.status(200).json({
        conversationId: convId,
        provider,
        model: activeModel,
        message: {
          id: assistantMsgId,
          role: 'assistant',
          content: reply,
          createdAt: now.toISOString(),
        },
      });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
