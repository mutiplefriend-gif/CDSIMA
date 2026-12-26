import crypto from 'node:crypto';
import cors from 'cors';
import express, { type Express } from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import type { AuthRepository } from './modules/auth/authRepository.js';
import {
  createCsrfOriginGuard,
  createRequireAuth,
  requireRole,
  type AuthenticatedRequest,
} from './modules/auth/authMiddleware.js';
import { createAuthRouter } from './modules/auth/authRoutes.js';
import type { SessionStore } from './modules/auth/session.js';
import type { UserProfileRepository } from './modules/users/userProfileRepository.js';
import { createUsersRouter } from './modules/users/userRoutes.js';
import type { DashboardRepository } from './modules/dashboard/dashboardRepository.js';
import { createDashboardRouter } from './modules/dashboard/dashboardRoutes.js';
import type { QuestionRepository } from './modules/questions/questionRepository.js';
import { createQuestionsRouter } from './modules/questions/questionRoutes.js';
import type { MockTestRepository } from './modules/mockTests/mockTestRepository.js';
import { createMockTestsRouter } from './modules/mockTests/mockTestRoutes.js';
import type { SsbRepository } from './modules/ssb/ssbRepository.js';
import type { SsbPsychologyRepository } from './modules/ssb/psychologyRepository.js';
import type { SsbGtoRepository } from './modules/ssb/gtoRepository.js';
import type { SsbInterviewRepository } from './modules/ssb/interviewRepository.js';
import { createSsbRouter } from './modules/ssb/ssbRoutes.js';
import type { PlatformRepository } from './modules/platform/platformRepository.js';
import { createPlatformRouter } from './modules/platform/platformRoutes.js';
import { createAiRouter } from './modules/ai/aiRoutes.js';
import { createSearchRouter } from './modules/search/searchRoutes.js';
import type { CurrentAffairsRepository } from './modules/currentAffairs/currentAffairsRepository.js';
import { createCurrentAffairsRouter } from './modules/currentAffairs/currentAffairsRoutes.js';
import type { DefenceRepository } from './modules/defence/defenceRepository.js';
import { createDefenceRouter } from './modules/defence/defenceRoutes.js';
import type { StudyRepository } from './modules/study/studyRepository.js';
import { createStudyRouter } from './modules/study/studyRoutes.js';

export interface AppDependencies {
  webOrigin: string;
  checkDatabase: () => Promise<boolean>;
  aiConfigured: boolean;
  aiProvider?: string;
  aiApiKey?: string;
  aiModel?: string;
  sessionSecret?: string;
  isProduction?: boolean;
  authRepo?: AuthRepository;
  sessionStore?: SessionStore;
  profileRepo?: UserProfileRepository;
  dashboardRepo?: DashboardRepository;
  questionRepo?: QuestionRepository;
  mockTestRepo?: MockTestRepository;
  ssbRepo?: SsbRepository;
  psychRepo?: SsbPsychologyRepository;
  gtoRepo?: SsbGtoRepository;
  interviewRepo?: SsbInterviewRepository;
  platformRepo?: PlatformRepository;
  caRepo?: CurrentAffairsRepository;
  defenceRepo?: DefenceRepository;
  studyRepo?: StudyRepository;
}

export function createApp(deps: AppDependencies): Express {
  const app = express();

  app.disable('x-powered-by');
  if (deps.isProduction) {
    app.set('trust proxy', 1);
  }
  app.use(helmet());
  app.use(
    cors({
      origin: deps.webOrigin,
      credentials: true,
    }),
  );
  app.use(express.json({ limit: '1mb' }));

  app.use((req, res, next) => {
    const incomingId = req.headers['x-request-id'];
    const requestId =
      typeof incomingId === 'string' && incomingId.length > 0 && incomingId.length <= 64
        ? incomingId
        : `req_${crypto.randomUUID()}`;
    req.headers['x-request-id'] = requestId;
    res.setHeader('x-request-id', requestId);
    next();
  });

  app.use(createCsrfOriginGuard(deps.webOrigin));

  const isReadMethod = (method: string) =>
    method === 'GET' || method === 'HEAD' || method === 'OPTIONS';

  app.use(
    '/api/health',
    rateLimit({
      windowMs: 60 * 1000,
      max: 60,
      standardHeaders: true,
      legacyHeaders: false,
      message: {
        error: {
          code: 'RATE_LIMITED',
          message: 'Too many health check requests. Please slow down.',
          retryAfterSeconds: 60,
        },
      },
    }),
  );

  // Separate read vs write buckets so normal navigation across 33 routes never hits 429
  // while write floods and abusive traffic remain strictly throttled.
  app.use(
    '/api',
    rateLimit({
      windowMs: 60 * 1000,
      max: 300,
      standardHeaders: true,
      legacyHeaders: false,
      skip: (req) => req.path === '/health' || !isReadMethod(req.method),
      message: {
        error: {
          code: 'RATE_LIMITED',
          message: 'Too many requests. Please slow down and try again shortly.',
          retryAfterSeconds: 60,
        },
      },
    }),
  );

  app.use(
    '/api',
    rateLimit({
      windowMs: 60 * 1000,
      max: 120,
      standardHeaders: true,
      legacyHeaders: false,
      skip: (req) => req.path === '/health' || isReadMethod(req.method),
      message: {
        error: {
          code: 'RATE_LIMITED',
          message: 'Too many write requests. Please slow down and try again shortly.',
          retryAfterSeconds: 60,
        },
      },
    }),
  );

  app.get('/api/health', async (_req, res) => {
    const dbConnected = await deps.checkDatabase();
    if (!dbConnected) {
      res.status(503).json({
        status: 'degraded',
        service: 'cds-warrior-academy-api',
        db: 'disconnected',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    res.status(200).json({
      status: 'ok',
      service: 'cds-warrior-academy-api',
      db: 'connected',
      timestamp: new Date().toISOString(),
    });
  });

  app.use(
    '/api/ai',
    createAiRouter({
      aiProvider: deps.aiProvider ?? '',
      aiApiKey: deps.aiApiKey ?? '',
      aiModel: deps.aiModel,
      authRepo: deps.authRepo,
      sessionStore: deps.sessionStore,
      sessionSecret: deps.sessionSecret,
    }),
  );

  app.use('/api/search', createSearchRouter());

  if (deps.authRepo && deps.sessionStore && deps.sessionSecret) {
    app.use(
      '/api/auth',
      createAuthRouter({
        authRepo: deps.authRepo,
        sessionStore: deps.sessionStore,
        sessionSecret: deps.sessionSecret,
        isProduction: deps.isProduction ?? false,
      }),
    );

    const requireAuth = createRequireAuth(deps.authRepo, deps.sessionStore, deps.sessionSecret);
    if (deps.profileRepo) {
      app.use(
        '/api/users',
        createUsersRouter({
          authRepo: deps.authRepo,
          sessionStore: deps.sessionStore,
          sessionSecret: deps.sessionSecret,
          profileRepo: deps.profileRepo,
        }),
      );
    }

    if (deps.dashboardRepo) {
      app.use(
        '/api/dashboard',
        createDashboardRouter({
          authRepo: deps.authRepo,
          sessionStore: deps.sessionStore,
          sessionSecret: deps.sessionSecret,
          dashboardRepo: deps.dashboardRepo,
        }),
      );
    }

    app.get(
      '/api/admin/status',
      requireAuth,
      requireRole('editor', 'admin'),
      (req: AuthenticatedRequest, res) => {
        res.status(200).json({
          status: 'authorized',
          actorRole: req.user?.role,
        });
      },
    );
  }

  if (deps.questionRepo) {
    app.use(
      '/api/questions',
      createQuestionsRouter({
        questionRepo: deps.questionRepo,
        authRepo: deps.authRepo,
        sessionStore: deps.sessionStore,
        sessionSecret: deps.sessionSecret,
      }),
    );
  }

  if (deps.mockTestRepo) {
    app.use(
      '/api/mock-tests',
      createMockTestsRouter({
        mockTestRepo: deps.mockTestRepo,
        authRepo: deps.authRepo,
        sessionStore: deps.sessionStore,
        sessionSecret: deps.sessionSecret,
      }),
    );
  }

  if (deps.ssbRepo) {
    app.use(
      '/api/ssb',
      createSsbRouter({
        ssbRepo: deps.ssbRepo,
        psychRepo: deps.psychRepo,
        gtoRepo: deps.gtoRepo,
        interviewRepo: deps.interviewRepo,
        authRepo: deps.authRepo,
        sessionStore: deps.sessionStore,
        sessionSecret: deps.sessionSecret,
      }),
    );
  }

  if (deps.platformRepo) {
    app.use(
      '/api/platform',
      createPlatformRouter({
        platformRepo: deps.platformRepo,
        checkDatabase: deps.checkDatabase,
        aiConfigured: deps.aiConfigured,
        authRepo: deps.authRepo,
        sessionStore: deps.sessionStore,
        sessionSecret: deps.sessionSecret,
      }),
    );
  }

  if (deps.caRepo) {
    app.use(
      '/api/current-affairs',
      createCurrentAffairsRouter({
        caRepo: deps.caRepo,
        authRepo: deps.authRepo,
        sessionStore: deps.sessionStore,
        sessionSecret: deps.sessionSecret,
      }),
    );
  }

  if (deps.defenceRepo) {
    app.use(
      '/api/defence',
      createDefenceRouter({
        defenceRepo: deps.defenceRepo,
        authRepo: deps.authRepo,
        sessionStore: deps.sessionStore,
        sessionSecret: deps.sessionSecret,
      }),
    );
  }

  if (deps.studyRepo) {
    app.use(
      '/api/study',
      createStudyRouter({
        studyRepo: deps.studyRepo,
        authRepo: deps.authRepo,
        sessionStore: deps.sessionStore,
        sessionSecret: deps.sessionSecret,
      }),
    );
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
