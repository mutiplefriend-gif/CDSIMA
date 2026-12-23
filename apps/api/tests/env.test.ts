import { describe, expect, it } from 'vitest';
import { assertTestDatabaseUrl, parseEnv } from '../src/config/env.js';

describe('Environment & Test DB Safety', () => {
  it('parses valid MongoDB configuration', () => {
    const env = parseEnv({
      NODE_ENV: 'test',
      PORT: '4001',
      WEB_ORIGIN: 'http://localhost:5173',
      MONGODB_URI: 'mongodb://127.0.0.1:27017/cdsima_test?replicaSet=rs0',
      SESSION_SECRET: 'a_very_secure_session_secret_value_at_least_32',
    });
    expect(env.PORT).toBe(4001);
    expect(env.NODE_ENV).toBe('test');
    expect(env.MONGODB_URI).toContain('cdsima_test');
  });

  it('rejects missing MONGODB_URI, invalid URI scheme, and short SESSION_SECRET', () => {
    expect(() =>
      parseEnv({
        NODE_ENV: 'production',
        SESSION_SECRET: 'short',
      }),
    ).toThrow(/Invalid environment configuration/);

    expect(() =>
      parseEnv({
        NODE_ENV: 'development',
        MONGODB_URI: 'postgresql://localhost:5432/cdsima',
        SESSION_SECRET: 'a_very_secure_session_secret_value_at_least_32',
      }),
    ).toThrow(/MONGODB_URI must start with mongodb/);
  });

  it('allows test operations only on MongoDB databases ending with _test', () => {
    expect(() =>
      assertTestDatabaseUrl('mongodb://127.0.0.1:27017/cdsima_test?replicaSet=rs0'),
    ).not.toThrow();
    expect(() =>
      assertTestDatabaseUrl('mongodb://127.0.0.1:27017/cdsima?replicaSet=rs0'),
    ).toThrow(/SAFETY ABORT/);
    expect(() =>
      assertTestDatabaseUrl('mongodb://127.0.0.1:27017/cdsima_prod?replicaSet=rs0'),
    ).toThrow(/SAFETY ABORT/);
  });
});
