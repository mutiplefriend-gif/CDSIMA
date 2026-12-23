import express from 'express';
import request from 'supertest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { errorHandler } from '../src/middleware/errorHandler.js';
import { AiConversationModel, AiMessageModel } from '../src/db/models.js';
import { SESSION_COOKIE_NAME, signSessionId, type SessionStore } from '../src/modules/auth/session.js';
import type { AuthRepository } from '../src/modules/auth/authRepository.js';
import {
  callConfiguredAiProvider,
  createAiRouter,
  SYSTEM_PROMPTS,
} from '../src/modules/ai/aiRoutes.js';

const FAKE_KEY = 'AIzaSyTEST_MOCK_KEY_NEVER_REAL_0000000';
const FAKE_AQ_KEY = 'AQ.TEST_MOCK_AUTH_KEY_NEVER_REAL_0000000000000000000';
const TEST_SECRET = 'test_session_secret_at_least_32_characters_long_0000';
const CONV_ID_OWN = '11111111-1111-4111-8111-111111111111';
const CONV_ID_OTHER = '22222222-2222-4222-8222-222222222222';

function createAuthedAiApp(userId: string) {
  const sessionId = `sess_${userId}`;
  const cookieValue = signSessionId(sessionId, TEST_SECRET);
  const now = new Date().toISOString();
  const future = new Date(Date.now() + 60 * 60 * 1000).toISOString();

  const authRepo = {
    findById: vi.fn(async (id: string) =>
      id === userId
        ? {
            id: userId,
            email: `${userId}@example.com`,
            role: 'aspirant' as const,
            passwordHash: 'unused',
            isActive: true,
            lastLoginAt: null,
            createdAt: now,
            updatedAt: now,
          }
        : null,
    ),
  } as unknown as AuthRepository;

  const sessionStore: SessionStore = {
    create: vi.fn(),
    get: vi.fn(async (id: string) =>
      id === sessionId ? { userId, createdAt: now, expiresAt: future } : null,
    ),
    destroy: vi.fn(),
    destroyAllForUser: vi.fn(),
  };

  const app = express();
  app.use(express.json());
  app.use(
    '/api/ai',
    createAiRouter({
      aiProvider: 'gemini',
      aiApiKey: FAKE_KEY,
      authRepo,
      sessionStore,
      sessionSecret: TEST_SECRET,
    }),
  );
  app.use(errorHandler);

  return { app, cookieHeader: `${SESSION_COOKIE_NAME}=${cookieValue}` };
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Phase 25 — AI Personal Mentor (Gemini Provider & Safety)', () => {
  it('reports configured=false honestly when AI_PROVIDER/AI_API_KEY are absent', async () => {
    const app = express();
    app.use(express.json());
    app.use('/api/ai', createAiRouter({ aiProvider: '', aiApiKey: '' }));
    app.use(errorHandler);

    const res = await request(app).get('/api/ai/status');
    expect(res.status).toBe(200);
    expect(res.body.configured).toBe(false);
    expect(res.body.provider).toBeNull();
  });

  it('reports configured=true with provider and model without exposing AI_API_KEY', async () => {
    const app = express();
    app.use(express.json());
    app.use('/api/ai', createAiRouter({ aiProvider: 'gemini', aiApiKey: FAKE_KEY }));
    app.use(errorHandler);

    const res = await request(app).get('/api/ai/status');
    expect(res.status).toBe(200);
    expect(res.body.configured).toBe(true);
    expect(res.body.provider).toBe('gemini');
    expect(res.body.model).toBe('gemini-3.5-flash-lite');
    expect(JSON.stringify(res.body)).not.toContain(FAKE_KEY);
  });

  it('sends Gemini AQ-prefixed key strictly via x-goog-api-key header (never query string) and parses reply', async () => {
    const mockFetch = vi.fn<typeof fetch>(async (url, init) => {
      expect(String(url)).toBe(
        'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent',
      );
      expect(String(url)).not.toContain(FAKE_AQ_KEY);
      const headers = init?.headers as Record<string, string>;
      expect(headers['x-goog-api-key']).toBe(FAKE_AQ_KEY);
      return new Response(
        JSON.stringify({
          candidates: [
            { content: { parts: [{ text: 'Step 1: sin^2(theta) + cos^2(theta) = 1.' }] } },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    });

    const reply = await callConfiguredAiProvider({
      provider: 'gemini',
      apiKey: FAKE_AQ_KEY,
      fetchImpl: mockFetch,
      subject: 'mathematics',
      history: [],
      prompt: 'State the Pythagorean trig identity.',
    });
    expect(reply).toContain('sin^2(theta)');
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it('maps invalid key (401/403), quota (429), timeout, network failure, and empty response safely', async () => {
    // 401 ACCESS_TOKEN_TYPE_UNSUPPORTED (message must acknowledge both AIza and AQ. keys)
    await expect(
      callConfiguredAiProvider({
        provider: 'gemini',
        apiKey: FAKE_AQ_KEY,
        subject: 'gk',
        history: [],
        prompt: 'Explain Article 32.',
        fetchImpl: async () =>
          new Response(
            JSON.stringify({
              error: {
                code: 401,
                message: 'API key not valid.',
                details: [{ reason: 'ACCESS_TOKEN_TYPE_UNSUPPORTED' }],
              },
            }),
            { status: 401, headers: { 'Content-Type': 'application/json' } },
          ),
      }),
    ).rejects.toMatchObject({
      statusCode: 502,
      code: 'AI_INVALID_CREDENTIALS',
      message: expect.stringContaining('AQ.'),
    });

    // 403 SERVICE_DISABLED
    await expect(
      callConfiguredAiProvider({
        provider: 'gemini',
        apiKey: FAKE_KEY,
        subject: 'gk',
        history: [],
        prompt: 'Explain Article 32.',
        fetchImpl: async () =>
          new Response(
            JSON.stringify({
              error: { code: 403, details: [{ reason: 'SERVICE_DISABLED' }] },
            }),
            { status: 403, headers: { 'Content-Type': 'application/json' } },
          ),
      }),
    ).rejects.toMatchObject({ statusCode: 502, code: 'AI_SERVICE_DISABLED' });

    // 404 unsupported model
    await expect(
      callConfiguredAiProvider({
        provider: 'gemini',
        apiKey: FAKE_KEY,
        subject: 'gk',
        history: [],
        prompt: 'Explain Article 32.',
        fetchImpl: async () => new Response('Not Found', { status: 404 }),
      }),
    ).rejects.toMatchObject({ statusCode: 502, code: 'AI_MODEL_NOT_FOUND' });

    // 403 invalid key
    await expect(
      callConfiguredAiProvider({
        provider: 'gemini',
        apiKey: FAKE_KEY,
        subject: 'gk',
        history: [],
        prompt: 'Explain Article 32.',
        fetchImpl: async () => new Response('Forbidden', { status: 403 }),
      }),
    ).rejects.toMatchObject({ statusCode: 502, code: 'AI_INVALID_CREDENTIALS' });

    // 429 quota exceeded
    await expect(
      callConfiguredAiProvider({
        provider: 'gemini',
        apiKey: FAKE_KEY,
        subject: 'current_affairs',
        history: [],
        prompt: 'How should I verify MoD press releases?',
        fetchImpl: async () => new Response('Quota exceeded', { status: 429 }),
      }),
    ).rejects.toMatchObject({ statusCode: 429, code: 'AI_QUOTA_EXCEEDED' });

    // Timeout
    await expect(
      callConfiguredAiProvider({
        provider: 'gemini',
        apiKey: FAKE_KEY,
        subject: 'defence',
        history: [],
        prompt: 'Explain DRDO role.',
        fetchImpl: async () => {
          const e = new Error('Timed out');
          e.name = 'TimeoutError';
          throw e;
        },
      }),
    ).rejects.toMatchObject({ statusCode: 504, code: 'AI_TIMEOUT' });

    // Network failure
    await expect(
      callConfiguredAiProvider({
        provider: 'gemini',
        apiKey: FAKE_KEY,
        subject: 'ssb',
        history: [],
        prompt: 'What are OLQs?',
        fetchImpl: async () => {
          throw new Error('ECONNRESET');
        },
      }),
    ).rejects.toMatchObject({ statusCode: 503, code: 'AI_UNAVAILABLE' });

    // Empty response
    await expect(
      callConfiguredAiProvider({
        provider: 'gemini',
        apiKey: FAKE_KEY,
        subject: 'english',
        history: [],
        prompt: 'Explain subject-verb agreement.',
        fetchImpl: async () => new Response(JSON.stringify({ candidates: [] }), { status: 200 }),
      }),
    ).rejects.toMatchObject({ statusCode: 502, code: 'AI_EMPTY_RESPONSE' });
  });

  it('rejects unauthenticated requests to /api/ai/chat and /api/ai/conversations', async () => {
    const app = express();
    app.use(express.json());
    app.use('/api/ai', createAiRouter({ aiProvider: 'gemini', aiApiKey: FAKE_KEY }));
    app.use(errorHandler);

    expect((await request(app).post('/api/ai/chat').send({ prompt: 'Hello' })).status).toBe(401);
    expect((await request(app).get('/api/ai/conversations')).status).toBe(401);
    expect((await request(app).delete(`/api/ai/conversations/${CONV_ID_OWN}`)).status).toBe(401);
  });

  it('includes professional CDS/SSB/IMA instructor coverage and integrity rules in system prompts', () => {
    const combined = Object.values(SYSTEM_PROMPTS).join('\n');
    expect(combined).toContain('Mathematics');
    expect(combined).toContain('English');
    expect(combined).toContain('General Knowledge');
    expect(combined).toContain('Current Affairs');
    expect(combined).toContain('Defence Awareness');
    expect(combined).toContain('OIR');
    expect(combined).toContain('PPDT');
    expect(combined).toContain('TAT');
    expect(combined).toContain('WAT');
    expect(combined).toContain('SRT');
    expect(combined).toContain('SDT');
    expect(combined).toContain('GTO');
    expect(combined).toContain('Group Discussions');
    expect(combined).toContain('PIQ');
    expect(combined).toContain('Conference');
    expect(combined).toContain('IMA life');
    expect(combined).toContain('fitness');
    expect(combined).toContain('medical');
    expect(combined).toContain('Never fabricate official UPSC/CDS PYQs');
    expect(combined).toContain('Never encourage fake SSB stories');
    expect(combined).toContain('step-by-step');
    expect(combined).toContain('quizzes');
  });

  it('appends optional student progress context into Gemini system_instruction', async () => {
    const mockFetch = vi.fn<typeof fetch>(async (_url, init) => {
      const body = JSON.parse(String(init?.body)) as {
        system_instruction?: { parts?: Array<{ text?: string }> };
      };
      const sysText = body.system_instruction?.parts?.[0]?.text ?? '';
      expect(sysText).toContain('Target Academy: IMA');
      expect(sysText).toContain('Daily Study Goal: 180 minutes');
      return new Response(
        JSON.stringify({ candidates: [{ content: { parts: [{ text: 'Personalized plan ready.' }] } }] }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    });

    const reply = await callConfiguredAiProvider({
      provider: 'gemini',
      apiKey: FAKE_KEY,
      fetchImpl: mockFetch,
      subject: 'general',
      history: [],
      prompt: 'Make my weekly study plan.',
      studentContext: 'Available Student Progress Context:\n- Target Academy: IMA\n- Daily Study Goal: 180 minutes',
    });
    expect(reply).toBe('Personalized plan ready.');
  });

  it('rejects DELETE /api/ai/conversations/:id with 400 for invalid UUID', async () => {
    const { app, cookieHeader } = createAuthedAiApp('user-a');
    const res = await request(app)
      .delete('/api/ai/conversations/not-a-uuid')
      .set('Cookie', cookieHeader);
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('deletes only the authenticated owner conversation and its associated messages', async () => {
    const storeConversations = new Map([
      [CONV_ID_OWN, { _id: CONV_ID_OWN, userId: 'user-a' }],
      [CONV_ID_OTHER, { _id: CONV_ID_OTHER, userId: 'user-b' }],
    ]);
    const storeMessages = [
      { conversationId: CONV_ID_OWN, userId: 'user-a', content: 'msg1' },
      { conversationId: CONV_ID_OTHER, userId: 'user-b', content: 'msg2' },
    ];

    const findOneAndDeleteSpy = vi
      .spyOn(AiConversationModel, 'findOneAndDelete')
      .mockImplementation((filter) => ({
        exec: async () => {
          const id = (filter as { _id: string; userId: string })._id;
          const userId = (filter as { _id: string; userId: string }).userId;
          const doc = storeConversations.get(id);
          if (!doc || doc.userId !== userId) return null;
          storeConversations.delete(id);
          return doc;
        },
      }) as never);

    const deleteManySpy = vi
      .spyOn(AiMessageModel, 'deleteMany')
      .mockImplementation((filter) => ({
        exec: async () => {
          const cid = (filter as { conversationId: string; userId: string }).conversationId;
          const uid = (filter as { conversationId: string; userId: string }).userId;
          for (let i = storeMessages.length - 1; i >= 0; i -= 1) {
            if (storeMessages[i].conversationId === cid && storeMessages[i].userId === uid) {
              storeMessages.splice(i, 1);
            }
          }
          return { deletedCount: 1 };
        },
      }) as never);

    const { app, cookieHeader } = createAuthedAiApp('user-a');

    // Attempt to delete user-b's conversation -> 404 and untouched
    const crossUserRes = await request(app)
      .delete(`/api/ai/conversations/${CONV_ID_OTHER}`)
      .set('Cookie', cookieHeader);
    expect(crossUserRes.status).toBe(404);
    expect(crossUserRes.body.error.code).toBe('CONVERSATION_NOT_FOUND');
    expect(storeConversations.has(CONV_ID_OTHER)).toBe(true);
    expect(storeMessages).toHaveLength(2);
    expect(deleteManySpy).not.toHaveBeenCalled();

    // Delete user-a's own conversation -> 200 and only own conversation/messages removed
    const ownRes = await request(app)
      .delete(`/api/ai/conversations/${CONV_ID_OWN}`)
      .set('Cookie', cookieHeader);
    expect(ownRes.status).toBe(200);
    expect(ownRes.body).toEqual({ deleted: true, id: CONV_ID_OWN });
    expect(storeConversations.has(CONV_ID_OWN)).toBe(false);
    expect(storeConversations.has(CONV_ID_OTHER)).toBe(true);
    expect(storeMessages).toEqual([{ conversationId: CONV_ID_OTHER, userId: 'user-b', content: 'msg2' }]);
    expect(findOneAndDeleteSpy).toHaveBeenCalledTimes(2);
    expect(deleteManySpy).toHaveBeenCalledWith({ conversationId: CONV_ID_OWN, userId: 'user-a' });
  });
});
