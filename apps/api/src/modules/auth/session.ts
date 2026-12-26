import crypto from 'node:crypto';
import type { Request, Response } from 'express';
import { SessionModel } from '../../db/models.js';

export const SESSION_COOKIE_NAME = 'cdsima_sid';
export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export interface SessionRecord {
  userId: string;
  createdAt: string;
  expiresAt: string;
}

export interface SessionStore {
  create(sessionId: string, record: SessionRecord): Promise<void>;
  get(sessionId: string): Promise<SessionRecord | null>;
  destroy(sessionId: string): Promise<void>;
  destroyAllForUser(userId: string): Promise<void>;
}

export class InMemorySessionStore implements SessionStore {
  private readonly store = new Map<string, SessionRecord>();

  async create(sessionId: string, record: SessionRecord): Promise<void> {
    this.store.set(sessionId, record);
  }

  async get(sessionId: string): Promise<SessionRecord | null> {
    const entry = this.store.get(sessionId);
    if (!entry) return null;
    if (new Date(entry.expiresAt).getTime() <= Date.now()) {
      this.store.delete(sessionId);
      return null;
    }
    return entry;
  }

  async destroy(sessionId: string): Promise<void> {
    this.store.delete(sessionId);
  }

  async destroyAllForUser(userId: string): Promise<void> {
    for (const [sid, record] of this.store.entries()) {
      if (record.userId === userId) {
        this.store.delete(sid);
      }
    }
  }
}

export class MongoSessionStore implements SessionStore {
  async create(sessionId: string, record: SessionRecord): Promise<void> {
    await SessionModel.findByIdAndUpdate(
      sessionId,
      {
        $set: {
          userId: record.userId,
          createdAt: record.createdAt,
          expiresAt: record.expiresAt,
          expireDate: new Date(record.expiresAt),
        },
      },
      { upsert: true, runValidators: true },
    ).exec();
  }

  async get(sessionId: string): Promise<SessionRecord | null> {
    const doc = await SessionModel.findOne({
      _id: sessionId,
      expireDate: { $gt: new Date() },
    })
      .lean()
      .exec();
    if (!doc) return null;
    return {
      userId: doc.userId,
      createdAt: doc.createdAt,
      expiresAt: doc.expiresAt,
    };
  }

  async destroy(sessionId: string): Promise<void> {
    await SessionModel.deleteOne({ _id: sessionId }).exec();
  }

  async destroyAllForUser(userId: string): Promise<void> {
    await SessionModel.deleteMany({ userId }).exec();
  }
}

export function generateSessionId(): string {
  return crypto.randomBytes(32).toString('base64url');
}

export function signSessionId(sessionId: string, secret: string): string {
  const sig = crypto.createHmac('sha256', secret).update(sessionId).digest('base64url');
  return `${sessionId}.${sig}`;
}

export function verifySignedSessionId(token: string, secret: string): string | null {
  const idx = token.lastIndexOf('.');
  if (idx <= 0) return null;
  const sessionId = token.slice(0, idx);
  const providedSig = token.slice(idx + 1);
  const expectedSig = crypto.createHmac('sha256', secret).update(sessionId).digest('base64url');
  const providedBuf = Buffer.from(providedSig);
  const expectedBuf = Buffer.from(expectedSig);
  if (providedBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(providedBuf, expectedBuf)) return null;
  return sessionId;
}

export function parseCookieHeader(header: string | undefined, name: string): string | null {
  if (!header) return null;
  const parts = header.split(';');
  for (const part of parts) {
    const eqIdx = part.indexOf('=');
    if (eqIdx === -1) continue;
    const key = part.slice(0, eqIdx).trim();
    if (key === name) {
      try {
        return decodeURIComponent(part.slice(eqIdx + 1).trim());
      } catch {
        return null;
      }
    }
  }
  return null;
}

export function setSessionCookie(
  res: Response,
  signedToken: string,
  isProduction: boolean,
): void {
  res.cookie(SESSION_COOKIE_NAME, signedToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProduction,
    maxAge: SESSION_TTL_MS,
    path: '/',
  });
}

export function clearSessionCookie(res: Response, isProduction: boolean): void {
  res.clearCookie(SESSION_COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProduction,
    path: '/',
  });
}

export function extractSessionIdFromRequest(req: Request, secret: string): string | null {
  const raw = parseCookieHeader(req.headers.cookie, SESSION_COOKIE_NAME);
  if (!raw) return null;
  return verifySignedSessionId(raw, secret);
}
