# Phase 13 — SSB Preparation Foundation, Screening, OIR & PPDT

**Status:** Engineering Verified — Database Verification Pending  
**Last Updated:** 2026-12-23  
**Verification Gate:** Build PASS · Typecheck PASS · Lint PASS · Tests `145/145` PASS (`shared: 49/49`, `api: 39/39`, `web: 57/57`)  
**Live PostgreSQL Status:** Pending — Migration 004 has **not** been executed while Phase 10 PostgreSQL recovery remains blocked (`ENV-003`).

---

## 1. Implemented Features

- **SSB Dashboard & 5-Day Process Overview** (`/ssb`, `/ssb/overview`)
  - Structured breakdown of Day 1 (Screening), Day 2 (Psychology), Day 3–4 (GTO & Personal Interview), and Day 5 (Board Conference).
  - Honest selection disclaimer (no online score or self-assessment predicts SSB recommendation).
- **All 15 Officer Like Qualities (OLQs)** (`/ssb/olq`)
  - Organized across all 4 factors (`Planning and Organising`, `Social Adjustment`, `Social Effectiveness`, `Dynamic`).
  - Interactive factor filter with meanings, examples, development tips, misconceptions, and reflection exercises.
- **OIR Practice Module** (`/ssb/oir`, `/ssb/oir/practice`)
  - Topics and questions fetched from the backend API (no React-only permanent storage).
  - Original practice questions clearly labeled (`isOriginalPractice: true`); zero fabricated official PYQs.
  - Authenticated timed attempt creation, incremental answer persistence (`PUT`), server-authoritative scoring, result retrieval, weak-topic identification, attempt history, and in-progress attempt restoration after refresh.
  - Explicit loading, empty, unauthenticated, and `503 DATABASE_UNAVAILABLE` error states with optimistic revert when a save fails.
- **PPDT & GD Preparation Module** (`/ssb/ppdt`, `/ssb/ppdt/practice`)
  - Exercises fetched from the backend API.
  - Authenticated draft creation, editing (`PUT`), submission lock (`POST`), draft/history restoration after refresh, live word count, character/age/gender/mood fields, and GD guidelines.
  - Self-evaluation checklist explicitly labeled **Self-Assessment Only — Non-Official**.
- **SSB Module Progress Tracking**
  - Integrated into the SSB header and navigation tabs (`overview`, `olq`, `oir`, `ppdt`, `resources`) with completion percentages and a **Mark Section Complete** control backed by `/api/ssb/progress/me`.
- **SSB Resources** (`/ssb/resources`)
  - Clearly separates official portals from general educational guidance.

---

## 2. API Endpoints (`/api/ssb`)

### Public Endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/ssb/overview` | 5-day SSB overview metadata + live counts of OIR topics and PPDT exercises |
| `GET` | `/api/ssb/olqs` | All 15 OLQs (optional `?factor=` filter) |
| `GET` | `/api/ssb/resources` | Official portal links and guidance items |
| `GET` | `/api/ssb/oir/topics` | Seeded OIR topics from repository |
| `GET` | `/api/ssb/oir/questions` | Filtered, paginated public OIR questions (answers & explanations stripped) |
| `GET` | `/api/ssb/oir/questions/:id` | Single public OIR question (UUID validated; answers & explanations stripped) |
| `GET` | `/api/ssb/ppdt/exercises` | Published PPDT exercises from repository |
| `GET` | `/api/ssb/ppdt/exercises/:id` | Single PPDT exercise (UUID validated) |

### Authenticated Endpoints (Require Session Cookie + Strict `req.user.id` Ownership)
| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/ssb/progress/me` | Fetch authenticated user's SSB module progress rows |
| `PUT` | `/api/ssb/progress/me` | Upsert `{ moduleSlug, completionPct }` (`0–100`) |
| `POST` | `/api/ssb/oir/attempts` | Start a new OIR attempt from repository-selected questions |
| `GET` | `/api/ssb/oir/attempts/me` | List user's OIR attempt history |
| `GET` | `/api/ssb/oir/attempts/:attemptId` | Fetch attempt details + `savedAnswers` (no correct answers before submit) |
| `PUT` | `/api/ssb/oir/attempts/:attemptId/answers` | Save/update a single answer for an in-progress attempt |
| `POST` | `/api/ssb/oir/attempts/:attemptId/submit` | Submit & score attempt server-side (merges saved answers; `409` on duplicate) |
| `GET` | `/api/ssb/oir/attempts/:attemptId/result` | Retrieve scored result with explanations after submission |
| `POST` | `/api/ssb/ppdt/attempts` | Create a new PPDT draft referencing a published `ppdt_exercises` row |
| `GET` | `/api/ssb/ppdt/attempts/me` | List user's PPDT attempt/draft history |
| `GET` | `/api/ssb/ppdt/attempts/:attemptId` | Retrieve a single PPDT attempt/draft |
| `PUT` | `/api/ssb/ppdt/attempts/:attemptId` | Update draft fields, checklist, and server-computed word count (`409` if submitted) |
| `POST` | `/api/ssb/ppdt/attempts/:attemptId/submit` | Lock and submit PPDT story (`409` if already submitted) |

---

## 3. PostgreSQL Repository Implementation (`PgSsbRepository`)

File: `apps/api/src/modules/ssb/ssbRepository.ts` (wired into `apps/api/src/server.ts`).

- **Zero static seed dependency**: All public and authenticated reads/writes query PostgreSQL directly using parameterized SQL (`$1, $2, ...`). Static `SEED_OIR_QUESTIONS` and `SEED_PPDT_EXERCISES` are no longer referenced in `PgSsbRepository`.
- **Ownership enforcement**: Every attempt, answer, draft, and progress query filters by `user_id = $userId`. Cross-user lookups return `null` → `404`.
- **Transactions & row locks**: `createOirAttempt`, `saveOirAnswer`, `submitOirAttempt`, `updatePpdtAttempt`, and `submitPpdtAttempt` execute inside `BEGIN` / `COMMIT` with `ROLLBACK` on error, `client.release()` in `finally`, and `FOR UPDATE` row locks on state transitions.
- **Answer visibility**: `listOirQuestions`, `getOirQuestionById`, `createOirAttempt`, and `getOirAttempt` never select `correct_option` or `explanation`.
- **UUID validation**: Route params `:id` and `:attemptId` are validated with UUID regex before querying PostgreSQL (`400 VALIDATION_ERROR`).
- **Safe DB failure mapping**: Connectivity errors map to `503 DATABASE_UNAVAILABLE` via the central error handler without leaking connection strings or credentials.

---

## 4. Migration 004 & Seeded Records (NOT Executed)

- **Forward migration**: `database/migrations/004_ssb_foundation_oir_ppdt.sql`
- **Rollback migration**: `database/migrations/004_ssb_foundation_oir_ppdt.down.sql`

### Tables & Indexes
- `ssb_module_progress` + `idx_ssb_module_progress_user` (`UNIQUE (user_id, module_slug)`)
- `oir_topics` (`slug UNIQUE`)
- `oir_questions` + `idx_oir_questions_topic_diff` (`topic_id REFERENCES oir_topics(id)`)
- `oir_attempts` + `idx_oir_attempts_user` (with `CHECK (difficulty IS NULL OR difficulty IN ('basic', 'intermediate', 'advanced'))`)
- `oir_attempt_answers` (`PRIMARY KEY (attempt_id, question_id)`)
- `ppdt_exercises` (`slug UNIQUE`)
- `ppdt_attempts` + `idx_ppdt_attempts_user` (`exercise_id REFERENCES ppdt_exercises(id)`)

### Seeded Records (Idempotent: `ON CONFLICT (id) DO NOTHING`)
- **12 OIR topics**: `00000000-0000-4000-8100-000000000001` – `00000000-0000-4000-8100-000000000012`
- **8 original OIR practice questions**: `00000000-0000-4000-8200-000000000001` – `00000000-0000-4000-8200-000000000008` (`is_original_practice = true`, `source_reference = 'CDSIMA Original Practice Material'`)
- **2 original PPDT text scenarios**: `00000000-0000-4000-8300-000000000001` – `00000000-0000-4000-8300-000000000002` (`is_original_exercise = true`)

All IDs are aligned with `apps/api/src/modules/ssb/ssbData.ts` and validated by automated consistency tests.

---

## 5. Test Coverage & Verification Results

### Verified Local Engineering Gate (2026-12-23)
- **Build:** PASS
- **Typecheck:** PASS
- **Lint:** PASS
- **Shared tests (`packages/shared`):** `49/49` PASS
- **API tests (`apps/api`):** `39/39` PASS
- **Web tests (`apps/web`):** `57/57` PASS
- **Total:** **`145/145` PASS**

### Key Phase 13 Test Files
- `packages/shared/src/ssb/ssbSchemas.test.ts` — OLQ inventory, OIR filter/start/save/submit schemas, UUID enforcement, progress schema, deterministic OIR scoring, PPDT checklist & word counter.
- `apps/api/tests/ssb.test.ts` — Seed UUID alignment with migration 004, answer stripping, UUID param validation, OIR incremental answer persistence & restoration, duplicate submission `409`, PPDT draft/submit lifecycle, Progress API auth/validation/ownership, `503 DATABASE_UNAVAILABLE` error mapping, `PgSsbRepository` transaction rollback, and `ppdt_exercises` table query check.
- `apps/web/src/pages/SsbPage.test.tsx` — Unauthenticated sign-in prompt, OLQ filtering (with settled auth state), Progress API load/update, OIR attempt restore + incremental PUT save + honest `503` failure handling, PPDT draft restore + PUT save + non-official self-assessment label.
- `apps/web/src/App.test.tsx` — Blueprint honest-content verification on `/ssb/psychology` and async lazy-route verification for the implemented `/ssb/olq` `SsbPage`.

---

## 6. Remaining Live PostgreSQL Limitations

- **Migration 004 has not been executed** against a live PostgreSQL instance (`ENV-003` — Phase 10 PostgreSQL split install recovery pending).
- **Live PostgreSQL persistence, constraints, indexes, transactions, and seed idempotency have not been verified at runtime.** All repository SQL behavior was verified via mocked pool/client unit tests and API integration tests with an in-memory repository implementing the same `SsbRepository` contract.
- **Seed conflict preflight hardening:** A `DO $$ ... END $$;` preflight block runs **before** all seed `INSERT` statements and aborts with a descriptive exception (modifying zero rows) if any existing `oir_topics.slug` or `ppdt_exercises.slug` holds a conflicting UUID, or if any seeded `oir_questions.id` references a different `topic_id`.
- Official PYQs and visual non-verbal OIR figure sets remain out of scope for Phase 13.
