import type { Connection } from 'mongoose';
import { describe, expect, it } from 'vitest';
import {
  isDuplicateKeyError,
  redactMongoUri,
  withMongoTransaction,
} from '../src/config/db.js';
import {
  ALL_MODELS,
  GtoAttemptModel,
  InterviewAttemptModel,
  PiqProfileModel,
  PlannerRoutineExceptionModel,
  PlannerRoutineModel,
  PsychologyAttemptModel,
  SessionModel,
  StudyTaskModel,
  TestAttemptModel,
  UserModel,
} from '../src/db/models.js';
import {
  isDatabaseUnavailableError,
  isDuplicateKeyDatabaseError,
  mapDatabaseError,
} from '../src/middleware/errorHandler.js';

describe('MongoDB Infrastructure & Model Definitions', () => {
  it('registers all 63 CDSIMA Mongoose models with explicit collection names', () => {
    expect(ALL_MODELS.length).toBe(63);
    const names = new Set(ALL_MODELS.map((m) => m.collection.name));
    expect(names.size).toBe(63);
    expect(names.has('current_affairs_user_state')).toBe(true);
    expect(names.has('current_affairs_personal_entries')).toBe(true);
    expect(names.has('current_affairs_quiz_stats')).toBe(true);
    expect(names.has('study_chapter_progress')).toBe(true);
    expect(names.has('study_weak_branches')).toBe(true);
    expect(names.has('study_vocab_items')).toBe(true);
    expect(names.has('current_affairs_entries')).toBe(true);
    expect(names.has('current_affairs_bookmarks')).toBe(true);
    expect(names.has('current_affairs_notes')).toBe(true);
    expect(names.has('planner_routines')).toBe(true);
    expect(names.has('planner_routine_exceptions')).toBe(true);
    expect(names.has('users')).toBe(true);
    expect(names.has('sessions')).toBe(true);
    expect(names.has('questions')).toBe(true);
    expect(names.has('question_answers')).toBe(true);
    expect(names.has('test_attempts')).toBe(true);
    expect(names.has('ssb_piq_profiles')).toBe(true);
    expect(names.has('ssb_piq_revisions')).toBe(true);
    expect(names.has('admin_content_audit')).toBe(true);
  });

  it('defines critical unique, partial-unique, and TTL indexes', () => {
    const hasIndex = (
      indexes: Array<[Record<string, unknown>, Record<string, unknown>]>,
      predicate: (keys: Record<string, unknown>, opts: Record<string, unknown>) => boolean,
    ) => indexes.some(([k, o]) => predicate(k, o));

    expect(
      hasIndex(
        SessionModel.schema.indexes(),
        (k, o) => k.expireDate === 1 && o.expireAfterSeconds === 0,
      ),
    ).toBe(true);

    expect(
      hasIndex(
        TestAttemptModel.schema.indexes(),
        (k, o) =>
          k.userId === 1 &&
          k.testId === 1 &&
          o.unique === true &&
          (o.partialFilterExpression as { status?: string } | undefined)?.status === 'in_progress',
      ),
    ).toBe(true);

    expect(
      hasIndex(
        PsychologyAttemptModel.schema.indexes(),
        (k, o) =>
          k.userId === 1 &&
          k.testType === 1 &&
          o.unique === true &&
          (o.partialFilterExpression as { status?: string } | undefined)?.status === 'in_progress',
      ),
    ).toBe(true);

    expect(
      hasIndex(
        GtoAttemptModel.schema.indexes(),
        (k, o) =>
          k.userId === 1 &&
          k.moduleSlug === 1 &&
          o.unique === true &&
          (o.partialFilterExpression as { status?: string } | undefined)?.status === 'in_progress',
      ),
    ).toBe(true);

    expect(
      hasIndex(
        InterviewAttemptModel.schema.indexes(),
        (k, o) =>
          k.userId === 1 &&
          k.attemptType === 1 &&
          o.unique === true &&
          (o.partialFilterExpression as { status?: string } | undefined)?.status === 'in_progress',
      ),
    ).toBe(true);

    expect(UserModel.schema.path('email').options.unique).toBe(true);
    expect(PiqProfileModel.schema.path('userId').options.unique).toBe(true);

    expect(
      hasIndex(
        StudyTaskModel.schema.indexes(),
        (k, o) =>
          k.userId === 1 &&
          k.routineId === 1 &&
          k.occurrenceKey === 1 &&
          o.unique === true,
      ),
    ).toBe(true);

    expect(
      hasIndex(
        PlannerRoutineExceptionModel.schema.indexes(),
        (k, o) =>
          k.userId === 1 &&
          k.routineId === 1 &&
          k.occurrenceKey === 1 &&
          o.unique === true,
      ),
    ).toBe(true);

    expect(
      hasIndex(
        PlannerRoutineModel.schema.indexes(),
        (k) => k.userId === 1 && k.status === 1 && k.startDate === 1,
      ),
    ).toBe(true);
  });

  it('validates user schema constraints without connecting to MongoDB', async () => {
    const invalid = new UserModel({
      email: 'Test@Example.COM',
      passwordHash: 'scrypt:abc',
      role: 'superadmin',
    });
    let caught: { errors?: Record<string, unknown> } | undefined;
    try {
      await invalid.validate();
    } catch (err) {
      caught = err as { errors?: Record<string, unknown> };
    }
    expect(caught?.errors?.role).toBeDefined();
    expect(invalid.email).toBe('test@example.com');
  });

  it('redacts credentials from MongoDB URIs for safe logging', () => {
    expect(redactMongoUri('mongodb://appuser:supersecret@127.0.0.1:27017/cdsima?replicaSet=rs0')).toBe(
      'mongodb://***:***@127.0.0.1:27017/cdsima?replicaSet=rs0',
    );
    expect(redactMongoUri('not-a-uri')).toBe('[invalid-mongodb-uri]');
  });

  it('classifies MongoDB duplicate-key and unavailability errors accurately', () => {
    expect(isDuplicateKeyError({ code: 11000 })).toBe(true);
    expect(isDuplicateKeyError({ code: 11001 })).toBe(true);
    expect(isDuplicateKeyDatabaseError({ code: 11000 })).toBe(true);
    expect(isDuplicateKeyError({ code: 42 })).toBe(false);

    const netErr = Object.assign(new Error('connect failed'), { name: 'MongoServerSelectionError' });
    expect(isDatabaseUnavailableError(netErr)).toBe(true);
    expect(mapDatabaseError(netErr)?.statusCode).toBe(503);
    expect(mapDatabaseError(netErr)?.code).toBe('DATABASE_UNAVAILABLE');

    const stepdownErr = Object.assign(new Error('not primary'), { code: 10107 });
    expect(isDatabaseUnavailableError(stepdownErr)).toBe(true);
  });

  it('withMongoTransaction executes work in a session and always calls endSession on error', async () => {
    let started = false;
    let ended = false;
    let insideTx = false;

    const mockConn = {
      startSession: async () => {
        started = true;
        return {
          withTransaction: async (fn: () => Promise<void>) => {
            insideTx = true;
            await fn();
          },
          endSession: async () => {
            ended = true;
          },
        };
      },
    } as unknown as Connection;

    const ok = await withMongoTransaction(async () => 'committed', mockConn);
    expect(ok).toBe('committed');
    expect(started && insideTx && ended).toBe(true);

    ended = false;
    await expect(
      withMongoTransaction(async () => {
        throw new Error('simulated rollback');
      }, mockConn),
    ).rejects.toThrow('simulated rollback');
    expect(ended).toBe(true);
  });
});
