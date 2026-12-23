import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';

describe('API Health & Core Middleware', () => {
  it('returns 200 ok when database is connected', async () => {
    const app = createApp({
      webOrigin: 'http://localhost:5173',
      checkDatabase: async () => true,
      aiConfigured: false,
    });

    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.db).toBe('connected');
    expect(res.headers['x-request-id']).toBeTruthy();
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  it('returns 503 degraded without exposing secrets when database is down', async () => {
    const app = createApp({
      webOrigin: 'http://localhost:5173',
      checkDatabase: async () => false,
      aiConfigured: false,
    });

    const res = await request(app).get('/api/health');
    expect(res.status).toBe(503);
    expect(res.body.status).toBe('degraded');
    expect(res.body.db).toBe('disconnected');
  });

  it('reports AI Mentor honestly as unconfigured when keys are absent', async () => {
    const app = createApp({
      webOrigin: 'http://localhost:5173',
      checkDatabase: async () => true,
      aiConfigured: false,
    });

    const res = await request(app).get('/api/ai/status');
    expect(res.status).toBe(200);
    expect(res.body.configured).toBe(false);
  });

  it('returns safe structured 404 JSON for unknown routes', async () => {
    const app = createApp({
      webOrigin: 'http://localhost:5173',
      checkDatabase: async () => true,
      aiConfigured: false,
    });

    const res = await request(app).get('/api/nonexistent');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
    expect(res.body.error.requestId).toBeTruthy();
  });
});
