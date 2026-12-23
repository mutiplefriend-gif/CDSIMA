import { connectMongo, disconnectMongo, redactMongoUri } from '../config/db.js';
import { parseEnv } from '../config/env.js';
import { ALL_MODELS } from './models.js';

export async function initializeMongoIndexes(): Promise<void> {
  for (const model of ALL_MODELS) {
    await model.createIndexes();
  }
}

async function run(): Promise<void> {
  const env = parseEnv();
  console.info(`Connecting to MongoDB: ${redactMongoUri(env.MONGODB_URI)}`);
  await connectMongo(env.MONGODB_URI, { autoIndex: false });
  try {
    console.info(`Ensuring indexes for ${ALL_MODELS.length} collections...`);
    await initializeMongoIndexes();
    console.info('MongoDB index initialization completed successfully.');
  } finally {
    await disconnectMongo();
  }
}

if (process.argv[1]?.endsWith('initIndexes.ts') || process.argv[1]?.endsWith('initIndexes.js')) {
  run().catch((err) => {
    console.error('MongoDB index initialization failed:', err instanceof Error ? err.message : err);
    process.exit(1);
  });
}
