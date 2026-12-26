import { createApp } from './app.js';
import { checkDbConnection, connectMongo, disconnectMongo, redactMongoUri } from './config/db.js';
import { parseEnv } from './config/env.js';
import { MongoAuthRepository } from './modules/auth/authRepository.js';
import { MongoSessionStore } from './modules/auth/session.js';
import { MongoUserProfileRepository } from './modules/users/userProfileRepository.js';
import { MongoDashboardRepository } from './modules/dashboard/dashboardRepository.js';
import { MongoQuestionRepository } from './modules/questions/questionRepository.js';
import { MongoMockTestRepository } from './modules/mockTests/mockTestRepository.js';
import { MongoSsbRepository } from './modules/ssb/ssbRepository.js';
import { MongoSsbPsychologyRepository } from './modules/ssb/psychologyRepository.js';
import { MongoSsbGtoRepository } from './modules/ssb/gtoRepository.js';
import { MongoSsbInterviewRepository } from './modules/ssb/interviewRepository.js';
import { MongoPlatformRepository } from './modules/platform/platformRepository.js';
import { MongoCurrentAffairsRepository } from './modules/currentAffairs/currentAffairsRepository.js';
import { MongoDefenceRepository } from './modules/defence/defenceRepository.js';
import { MongoStudyRepository } from './modules/study/studyRepository.js';

const env = parseEnv();
const aiConfigured = Boolean(env.AI_PROVIDER.trim() && env.AI_API_KEY.trim());

async function bootstrap(): Promise<void> {
  try {
    console.info(`Connecting to MongoDB at ${redactMongoUri(env.MONGODB_URI)}...`);
    await connectMongo(env.MONGODB_URI);
    console.info('MongoDB connected.');
  } catch (err) {
    console.error(
      'Initial MongoDB connection failed. Server will start in degraded mode (503 on DB-backed routes):',
      err instanceof Error ? err.message : 'Connection error',
    );
  }

  const app = createApp({
    webOrigin: env.WEB_ORIGIN,
    checkDatabase: () => checkDbConnection(),
    aiConfigured,
    aiProvider: env.AI_PROVIDER,
    aiApiKey: env.AI_API_KEY,
    aiModel: env.AI_MODEL,
    sessionSecret: env.SESSION_SECRET,
    isProduction: env.NODE_ENV === 'production',
    authRepo: new MongoAuthRepository(),
    sessionStore: new MongoSessionStore(),
    profileRepo: new MongoUserProfileRepository(),
    dashboardRepo: new MongoDashboardRepository(),
    questionRepo: new MongoQuestionRepository(),
    mockTestRepo: new MongoMockTestRepository(),
    ssbRepo: new MongoSsbRepository(),
    psychRepo: new MongoSsbPsychologyRepository(),
    gtoRepo: new MongoSsbGtoRepository(),
    interviewRepo: new MongoSsbInterviewRepository(),
    platformRepo: new MongoPlatformRepository(),
    caRepo: new MongoCurrentAffairsRepository(),
    defenceRepo: new MongoDefenceRepository(),
    studyRepo: new MongoStudyRepository(),
  });

  const server = app.listen(env.PORT, () => {
    console.info(`CDS Warrior Academy API listening on http://localhost:${env.PORT}`);
  });

  server.on('error', (err: NodeJS.ErrnoException) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`Port ${env.PORT} is already in use. Stop the existing process or change PORT in .env.`);
    } else {
      console.error('HTTP server error:', err.message);
    }
    void disconnectMongo().finally(() => process.exit(1));
  });

  let shuttingDown = false;
  async function shutdown(signal: string): Promise<void> {
    if (shuttingDown) return;
    shuttingDown = true;
    console.info(`Received ${signal}. Closing server and MongoDB connection...`);
    const forceTimer = setTimeout(() => {
      process.exit(1);
    }, 5_000);
    forceTimer.unref();
    server.closeAllConnections?.();
    server.close(async () => {
      clearTimeout(forceTimer);
      try {
        await disconnectMongo();
        process.exit(0);
      } catch (err) {
        console.error('Error closing MongoDB connection during shutdown:', err);
        process.exit(1);
      }
    });
  }

  process.on('SIGINT', () => {
    void shutdown('SIGINT');
  });
  process.on('SIGTERM', () => {
    void shutdown('SIGTERM');
  });
}

bootstrap().catch((err) => {
  console.error('Fatal API startup error:', err instanceof Error ? err.message : err);
  process.exit(1);
});
