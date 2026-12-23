import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { z } from 'zod';

const __envDir = path.dirname(fileURLToPath(import.meta.url));
const localEnvPath = path.resolve(process.cwd(), '.env');
const rootEnvPath = path.resolve(__envDir, '../../../../.env');
if (fs.existsSync(localEnvPath)) {
  dotenv.config({ path: localEnvPath });
} else if (fs.existsSync(rootEnvPath)) {
  dotenv.config({ path: rootEnvPath });
} else {
  dotenv.config();
}

const mongoUriSchema = z
  .string()
  .min(1, 'MONGODB_URI is required')
  .refine(
    (val) => val.startsWith('mongodb://') || val.startsWith('mongodb+srv://'),
    'MONGODB_URI must start with mongodb:// or mongodb+srv://',
  );

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  WEB_ORIGIN: z.string().url().default('http://localhost:5173'),
  MONGODB_URI: mongoUriSchema,
  TEST_MONGODB_URI: mongoUriSchema.optional(),
  SESSION_SECRET: z
    .string()
    .min(32, 'SESSION_SECRET must be at least 32 characters long'),
  AI_PROVIDER: z.string().optional().default(''),
  AI_API_KEY: z.string().optional().default(''),
  AI_MODEL: z.string().optional().default(''),
});

export type AppEnv = z.infer<typeof envSchema>;

export function parseEnv(raw: NodeJS.ProcessEnv = process.env): AppEnv {
  const result = envSchema.safeParse(raw);
  if (!result.success) {
    const formatted = result.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${formatted}`);
  }
  return result.data;
}

export function extractMongoDatabaseName(connectionUri: string): string {
  const parsed = new URL(connectionUri);
  const rawPath = parsed.pathname.replace(/^\//, '').split('/')[0] ?? '';
  return decodeURIComponent(rawPath);
}

export function assertTestDatabaseUrl(connectionUri: string): void {
  const dbName = extractMongoDatabaseName(connectionUri);
  if (!dbName.endsWith('_test')) {
    throw new Error(
      `SAFETY ABORT: Refusing to run destructive test operation against non-test database "${dbName}". Database name must end with "_test".`,
    );
  }
}
