# CDSIMA — PostgreSQL to Local MongoDB Migration Audit

**Audit Date:** 2026-12-23  
**Project Root:** `E:\PROJECTS\CDSIMA`  
**Mode:** Full static codebase & environment inspection (zero destructive changes; original PostgreSQL installation, data directory, and SQL migration files preserved intact).

---

## 1. Local Database Environment Findings

| Component | Detected State |
|---|---|
| `E:\nodejs\node.exe` & `npm.cmd` | Present (access restricted inside agent sandbox; requires unsandboxed invocation for CLI builds/tests) |
| MongoDB Community Server | **Installed locally** at `E:\MongoDB\Server\9.0\bin\mongod.exe` (data also present in `E:\MongoDB\Server\9.0\data\`) |
| `mongod.cfg` | `E:\MongoDB\Server\9.0\bin\mongod.cfg` — `storage.dbPath: C:\Program Files\MongoDB\Server\9.0\data`, `net.port: 27017`, `net.bindIp: 127.0.0.1`, `#replication:` **commented out** (not yet configured as replica set `rs0`) |
| `C:\Program Files\MongoDB\Server\9.0\data` | Contains only `_tmp` and `WiredTiger.lock` (note path split between `C:` and `E:`) |
| `mongosh.exe` | Installed at `C:\Users\HP\AppData\Local\Programs\mongosh\mongosh.exe` |
| MongoDB Windows Service / Port 27017 | Cannot be queried from the sandboxed session; documented for operator verification in `docs/LOCAL_MONGODB_WINDOWS_SETUP.md` |
| CDSIMA `.env` file | **Absent** (only `.env.example` exists in project root) |
| PostgreSQL 17.12 | Intact & untouched at `C:\Program Files\PostgreSQL\17\data` (migrations 001–008 never executed) |

---

## 2. Every PostgreSQL-Dependent File

### Runtime Source Files (`apps/api/src/`)
1. `apps/api/package.json` — depends on `pg`, `@types/pg`, and `db:migrate` script
2. `apps/api/src/config/db.ts` — `pg.Pool` creation and `SELECT 1` health check
3. `apps/api/src/config/env.ts` — `DATABASE_URL` and `TEST_DATABASE_URL` Zod validation
4. `apps/api/src/db/migrate.ts` — SQL migration runner using `pg.Client`
5. `apps/api/src/server.ts` — instantiates `pg.Pool` and all `Pg*Repository` / `PgSessionStore` classes
6. `apps/api/src/middleware/errorHandler.ts` — PostgreSQL error codes (`57P01`–`57P03`, `08000`–`08P01`)
7. `apps/api/src/modules/auth/authRepository.ts` — `PgAuthRepository` (users, roles, user_profiles, sessions)
8. `apps/api/src/modules/auth/session.ts` — `PgSessionStore` (`sessions` table)
9. `apps/api/src/modules/auth/authRoutes.ts` — catches PostgreSQL unique violation code `23505`
10. `apps/api/src/modules/users/userProfileRepository.ts` — `PgUserProfileRepository`
11. `apps/api/src/modules/dashboard/dashboardRepository.ts` — `PgDashboardRepository`
12. `apps/api/src/modules/questions/questionRepository.ts` — `PgQuestionRepository`
13. `apps/api/src/modules/mockTests/mockTestRepository.ts` — `PgMockTestRepository`
14. `apps/api/src/modules/ssb/ssbRepository.ts` — `PgSsbRepository`
15. `apps/api/src/modules/ssb/psychologyRepository.ts` — `PgSsbPsychologyRepository` (catches `23505`)
16. `apps/api/src/modules/ssb/gtoRepository.ts` — `PgSsbGtoRepository` (catches `23505`)
17. `apps/api/src/modules/ssb/interviewRepository.ts` — `PgSsbInterviewRepository` (catches `23505`)
18. `apps/api/src/modules/platform/platformRepository.ts` — `PgPlatformRepository`

### Historical SQL Migrations (Preserved Read-Only)
- `database/migrations/001_initial_schema.sql` (+ `.down.sql`)
- `database/migrations/002_question_bank_attempts_and_indexes.sql` (+ `.down.sql`)
- `database/migrations/003_mock_test_engine_enhancements.sql` (+ `.down.sql`)
- `database/migrations/004_ssb_foundation_oir_ppdt.sql` (+ `.down.sql`)
- `database/migrations/005_ssb_psychology_tests.sql` (+ `.down.sql`)
- `database/migrations/006_ssb_gto_tasks.sql` (+ `.down.sql`)
- `database/migrations/007_ssb_personal_interview.sql` (+ `.down.sql`)
- `database/migrations/008_phase17_final_preparation_modules.sql` (+ `.down.sql`)

### Test Files Referencing `pg` / `Pg*Repository` / `DATABASE_URL`
- `apps/api/tests/auth.test.ts`
- `apps/api/tests/env.test.ts`
- `apps/api/tests/gto.test.ts`
- `apps/api/tests/interview.test.ts`
- `apps/api/tests/platform.test.ts`
- `apps/api/tests/psychology.test.ts`
- `apps/api/tests/ssb.test.ts`

### Root & Frontend Check
- `package.json` — `db:migrate` script delegates to `@cdsima/api`
- `.env.example` — `DATABASE_URL`, `TEST_DATABASE_URL`
- `apps/web/` — **Zero** direct PostgreSQL dependencies (communicates exclusively over HTTP JSON API)
- `packages/shared/` — **Zero** PostgreSQL dependencies (pure Zod schemas, types, eligibility/scoring logic)

---

## 3. Existing Table-to-Feature Mapping (Migrations 001–008)

| Migration | Tables | Feature Area |
|---|---|---|
| 001 | `schema_migrations`, `roles`, `users`, `user_profiles`, `sessions`, `subjects`, `modules`, `chapters`, `topics`, `lessons`, `content_versions`, `resources`, `questions`, `question_options`, `question_answers`, `tests`, `test_questions`, `test_attempts`, `test_attempt_answers`, `test_results`, `user_progress`, `bookmarks`, `personal_notes`, `study_plans`, `study_sessions`, `revision_schedules`, `ssb_practice_records`, `olq_assessments` | Core Auth, Sessions, Profile, Curriculum, Questions, Mock Tests, Dashboard, Legacy SSB |
| 002 | `question_attempts` + indexes on `questions`, `bookmarks` | Question Bank & PYQ attempts |
| 003 | `test_sections` + partial unique index `idx_test_attempts_single_active` | Mock Test Engine enhancements |
| 004 | `ssb_module_progress`, `oir_topics`, `oir_questions`, `oir_attempts`, `oir_attempt_answers`, `ppdt_exercises`, `ppdt_attempts` | SSB Foundation (OIR & PPDT) |
| 005 | `ssb_tat_exercises`, `ssb_wat_words`, `ssb_srt_situations`, `ssb_sdt_sections`, `ssb_psychology_attempts`, `ssb_psychology_responses` | SSB Psychology (TAT/WAT/SRT/SDT) |
| 006 | `ssb_gto_content`, `ssb_gto_attempts`, `ssb_gto_obstacle_logs` | SSB GTO Tasks & Individual Obstacles |
| 007 | `ssb_piq_profiles`, `ssb_piq_revisions`, `ssb_interview_questions`, `ssb_interview_attempts`, `ssb_interview_responses`, `ssb_conference_progress` | SSB Personal Interview, PIQ & Conference |
| 008 | `fitness_exercises`, `fitness_run_logs`, `fitness_workout_plans`, `study_tasks`, `revision_items`, `user_notifications`, `platform_resources`, `admin_content_audit` | Fitness, Planner, Revision, Notifications, Resources, Admin CMS & Audit |

---

## 4. Transactional Workflows Requiring Atomicity

1. **User registration** — creates `users` document + `user_profiles` document atomically.
2. **Password change & session revocation** — updates `users.passwordHash` and deletes all `sessions` for that `userId` inside one MongoDB transaction.
3. **Mock-test attempt start/resume** — enforces single active `in_progress` attempt per `(userId, testId)` via partial unique index + transaction.
4. **Mock-test answer save** — validates ownership, `in_progress` status, server-authoritative `expiresAt`, and membership in test questions.
5. **Mock-test submit / auto-timeout** — idempotent transition to `submitted`/`expired`, per-question scoring, and immutable `test_results` creation in one transaction.
6. **OIR attempt creation & submission** — creates attempt + answer placeholders atomically; idempotent/immutable grading on submit.
7. **PPDT draft update & submission** — guards against mutating `submitted` attempts.
8. **SSB Psychology (TAT/WAT/SRT/SDT) start/save/submit** — enforces single active attempt per `(userId, testType)`, server-authoritative expiration, idempotent submit.
9. **SSB GTO start/save/submit** — enforces single active attempt per `(userId, moduleSlug)`, idempotent submit.
10. **SSB Interview start/save/submit** — enforces single active attempt per `(userId, attemptType)`, server-authoritative expiration, idempotent submit.
11. **PIQ draft revision & finalization** — increments `revisionCount`, updates `ssb_piq_profiles`, and creates immutable snapshot in `ssb_piq_revisions` atomically.
12. **Admin CMS resource creation & status change** — updates `platform_resources` and inserts `admin_content_audit` log entry atomically.

---

## 5. Existing API Routes & Response Contracts (Preserved 100%)

- `GET /api/health` (`200` connected / `503` degraded)
- `GET /api/ai/status`
- `GET /api/admin/status` (`editor` | `admin`)
- `/api/auth/*` — `register`, `login`, `logout`, `me`, `change-password`
- `/api/users/*` — `GET /profile`, `PATCH /profile`
- `/api/dashboard/*` — `GET /summary`
- `/api/questions/*` — catalogue, detail (answers hidden before eval), attempt eval, bookmarks, history
- `/api/mock-tests/*` — catalogue, detail, start/resume, active attempt, save answer, submit, result, review, history
- `/api/ssb/*` — OIR, PPDT, progress, Psychology (TAT/WAT/SRT/SDT), GTO & obstacle logs, Interview, PIQ & revisions, Conference
- `/api/platform/*` — exercises, run logs, workout plans, study tasks, revision items, notifications, analytics, resources, admin CMS & audit

---

## 6. Conversion Checklist

- [ ] Install `mongoose` in `@cdsima/api` and remove `pg` / `@types/pg` after conversion
- [ ] Add `src/config/env.ts` support for `MONGODB_URI` / `TEST_MONGODB_URI` (remove `DATABASE_URL` / `TEST_DATABASE_URL`)
- [ ] Replace `src/config/db.ts` with Mongoose connection manager, readiness check, graceful disconnect, and safe transaction helper
- [ ] Create `src/db/models.ts` defining all Mongoose schemas, validations, and compound/partial-unique/TTL indexes
- [ ] Create `src/db/index.ts` helper to ensure indexes (`syncIndexes`/`createIndexes`) without dropping user data
- [ ] Update `src/middleware/errorHandler.ts` to map MongoDB availability & duplicate-key (`11000`) errors safely
- [ ] Implement `MongoSessionStore` in `src/modules/auth/session.ts`
- [ ] Implement `Mongo*Repository` classes in all 9 repository modules
- [ ] Update `src/modules/auth/authRoutes.ts` to handle MongoDB duplicate key error `11000`
- [ ] Update `src/server.ts` to connect to MongoDB on startup, use `Mongo*Repository` + `MongoSessionStore`, and close cleanly on SIGINT/SIGTERM
- [ ] Replace `src/db/migrate.ts` with MongoDB index initialization script (`src/db/initIndexes.ts`)
- [ ] Update `.env.example` and root/api `package.json` scripts
- [ ] Update the 7 API test files and add MongoDB model/validation/error-mapping unit tests
- [ ] Write `docs/MONGODB_DATA_MODEL.md`, `docs/LOCAL_MONGODB_WINDOWS_SETUP.md`, `docs/POSTGRESQL_TO_MONGODB_MIGRATION.md`, and update `DEVELOPMENT_STATUS.md`
- [ ] Run `npm run typecheck`, `npm run lint`, `npm run build`, `npm test` and record exact exit codes & counts
