# Phase 14 — SSB Psychology Tests (TAT, WAT, SRT & SDT)

**Status:** Engineering Verified — Database Verification Pending  
**Last Updated:** 2026-12-23  
**Migration Status:** `database/migrations/005_ssb_psychology_tests.sql` authored and reviewed — **NOT executed** (PostgreSQL recovery `ENV-003` remains pending).

---

## 1. Scope

Phase 14 implements the complete full-stack SSB Stage II Psychology practice module inside the existing Phase 13 SSB architecture:

- **TAT — Thematic Apperception Test** (original practice text scenarios, character/age/gender/mood/situation/action/outcome/story fields, word count, draft save/restore, submit confirmation & lock, attempt history, self-review)
- **WAT — Word Association Test** (original practice word sets, one word at a time, per-word timer with auto-progression, immediate backend save, unanswered tracking, submit confirmation, history, self-review)
- **SRT — Situation Reaction Test** (original practice everyday & challenging situations, sequential navigation, response editor, unanswered tracking, timed practice, submit confirmation, history, self-review)
- **SDT — Self Description Test** (5 structured sections: parents, teachers, friends, self, qualities to improve; per-section & total word counts, draft save/restore, submit confirmation & lock, history, self-review)
- **Common Psychology Dashboard** (`/ssb/psychology`) displaying all four test cards with honest status (`Not Started`, `In Progress`, `Draft Available`, `Submitted`, `Completed`), start/resume actions, attempt counts, latest attempt info, and attempt history.

---

## 2. Architecture

Phase 14 extends existing Phase 13 boundaries instead of creating competing modules:

- **Shared Package:** `packages/shared/src/ssb/psychologySchemas.ts` exported via `packages/shared/src/index.ts`
- **Database Migration:** `database/migrations/005_ssb_psychology_tests.sql` & `005_ssb_psychology_tests.down.sql`
- **Backend API:** `apps/api/src/modules/ssb/psychologyData.ts`, `psychologyRepository.ts`, `psychologyRoutes.ts` mounted at `/api/ssb/psychology` inside `createSsbRouter`
- **Server Wiring:** `apps/api/src/app.ts` and `apps/api/src/server.ts` inject `PgSsbPsychologyRepository`
- **Frontend Feature:** `apps/web/src/features/ssb/psychologyApi.ts`, `PsychologyTimer.tsx`, `PsychologyTestRunners.tsx`, `PsychologyReviewView.tsx`, `PsychologyHub.tsx`
- **Page & Routing:** Integrated into `apps/web/src/pages/SsbPage.tsx` and `apps/web/src/App.tsx`

---

## 3. New Files & Modified Files

### Created Files
- `packages/shared/src/ssb/psychologySchemas.ts`
- `packages/shared/src/ssb/psychologySchemas.test.ts`
- `database/migrations/005_ssb_psychology_tests.sql`
- `database/migrations/005_ssb_psychology_tests.down.sql`
- `apps/api/src/modules/ssb/psychologyData.ts`
- `apps/api/src/modules/ssb/psychologyRepository.ts`
- `apps/api/src/modules/ssb/psychologyRoutes.ts`
- `apps/api/tests/psychology.test.ts`
- `apps/web/src/features/ssb/psychologyApi.ts`
- `apps/web/src/features/ssb/PsychologyTimer.tsx`
- `apps/web/src/features/ssb/PsychologyTestRunners.tsx`
- `apps/web/src/features/ssb/PsychologyReviewView.tsx`
- `apps/web/src/features/ssb/PsychologyHub.tsx`
- `apps/web/src/features/ssb/PsychologyHub.test.tsx`
- `docs/PHASE_14_SSB_PSYCHOLOGY_TESTS.md`

### Modified Files
- `packages/shared/src/index.ts`
- `apps/api/src/modules/ssb/ssbRoutes.ts`
- `apps/api/src/app.ts`
- `apps/api/src/server.ts`
- `apps/web/src/pages/SsbPage.tsx`
- `apps/web/src/App.tsx`
- `apps/web/src/App.test.tsx` (updated blueprint route assertion from `/ssb/psychology` to `/ssb/gto`)
- `DEVELOPMENT_STATUS.md`

---

## 4. Database Schema (`005_ssb_psychology_tests.sql`)

All timestamps use `TIMESTAMPTZ`. All tables include primary keys, foreign keys, CHECK constraints, and indexes:

| Table | Purpose |
|---|---|
| `ssb_tat_exercises` | Original practice TAT text scenarios (`4` seeded) |
| `ssb_wat_words` | Original practice WAT word bank (`20` words across `2` sets) |
| `ssb_srt_situations` | Original practice SRT situations (`10` seeded) |
| `ssb_sdt_sections` | Canonical `5` SDT reflection section definitions |
| `ssb_psychology_attempts` | User-owned attempts with `started_at`, `expires_at`, `submitted_at`, status, reflection notes/checklist, and partial unique index `idx_ssb_psych_active_attempt_unique` |
| `ssb_psychology_responses` | Per-item draft and submitted responses (`UNIQUE (attempt_id, item_key)`) |

### Migration Safeguards
- Preflight `DO $$ ... RAISE EXCEPTION $$` conflict checks abort loudly if any seeded slug/key/word exists under a conflicting UUID.
- Idempotent seed insertion via `ON CONFLICT (id) DO NOTHING`.
- Never overwrites user data.
- Down migration (`005_ssb_psychology_tests.down.sql`) drops every index and table in reverse dependency order with exact parity.

### Migration Instructions (Documentation Only — Do Not Execute Yet)
Once PostgreSQL 17 recovery (`ENV-003`) is resolved and Migrations `001`–`004` are verified:
1. Run forward migration: `psql "$DATABASE_URL" -f database/migrations/005_ssb_psychology_tests.sql`
2. Verify row counts: TAT (`4`), WAT (`20`), SRT (`10`), SDT (`5`).
3. To roll back if needed: `psql "$DATABASE_URL" -f database/migrations/005_ssb_psychology_tests.down.sql`

---

## 5. API Endpoints (`/api/ssb/psychology`)

### Public Endpoints (Original Practice Metadata Only)
- `GET /api/ssb/psychology/instructions` (optional `?testType=tat|wat|srt|sdt`)
- `GET /api/ssb/psychology/tat/exercises`
- `GET /api/ssb/psychology/wat/sets`
- `GET /api/ssb/psychology/srt/situations`
- `GET /api/ssb/psychology/sdt/sections`

### Authenticated User-Scoped Endpoints
- `GET /api/ssb/psychology/overview`
- `GET /api/ssb/psychology/progress`
- `GET /api/ssb/psychology/attempts` (optional `?testType=tat|wat|srt|sdt`)
- `POST /api/ssb/psychology/attempts`
- `GET /api/ssb/psychology/attempts/:attemptId`
- `POST /api/ssb/psychology/attempts/:attemptId/resume`
- `PUT /api/ssb/psychology/attempts/:attemptId/draft`
- `PUT /api/ssb/psychology/attempts/:attemptId/responses`
- `POST /api/ssb/psychology/attempts/:attemptId/submit` (idempotent)
- `GET /api/ssb/psychology/attempts/:attemptId/review`
- `PUT /api/ssb/psychology/attempts/:attemptId/reflection`

---

## 6. Security, Attempt Lifecycle & Timers

- **Authentication & Ownership:** Every user-specific route requires `requireAuth` and derives `user_id` strictly from `req.user!.id`. Strict Zod `.strict()` schemas reject client-supplied `userId` or unexpected fields.
- **Cross-User Isolation:** Every query scopes by `user_id`; accessing another user's attempt or review returns `404`.
- **Concurrency & Locking:** Multi-step operations run inside `BEGIN`/`COMMIT`/`ROLLBACK` transactions with `FOR UPDATE` row-level locks. Partial unique index `idx_ssb_psych_active_attempt_unique` prevents concurrent tabs from creating duplicate active attempts per `(user_id, test_type)`.
- **Server-Authoritative Timers:** `started_at` and `expires_at` are set in PostgreSQL via `now()`. Responses include `serverNow` and computed `remainingSeconds`. The frontend `PsychologyTimer` anchors to `serverNow` so refreshes and client clock changes cannot reset the timer.
- **Deadline Enforcement:** Saves and submissions past `expires_at` transition status to `expired` and return `409 ATTEMPT_EXPIRED`.
- **Idempotent Submission:** Re-submitting an already-submitted attempt returns `200` with `alreadySubmitted: true` without mutating the locked historical record.
- **Error Handling:** Database connectivity errors are mapped centrally to safe `503 DATABASE_UNAVAILABLE` responses with no SQL, credentials, or stack traces exposed.

---

## 7. Practice Content Provenance

All TAT scenarios, WAT words, and SRT situations are explicitly labeled `ORIGINAL PRACTICE` (demo self-practice content created specifically for CDSIMA). None are claimed to be official SSB examination pictures, words, or items. No automated scoring claims to measure OLQs, personality, or officer suitability.

---

## 8. Configurable Practice Default Durations

Where official timings are not verified, durations are explicitly labeled as **configurable practice defaults**:
- **TAT:** 4.5 min per scenario (30s viewing + 4 min writing)
- **WAT:** 15s per word (auto-advances)
- **SRT:** 30s per situation
- **SDT:** 15 min total across all 5 sections

---

## 9. Testing Performed & Results

| Check | Result | Details |
|---|---|---|
| Build (`npm run build`) | PASS (`BUILD_EXIT=0`) | `shared`, `api`, `web` compiled cleanly (`SsbPage` chunk `62.38 kB` / `16.14 kB` gzip) |
| Typecheck (`npm run typecheck`) | PASS (`TYPECHECK_EXIT=0`) | Zero TypeScript errors across all workspaces |
| Lint (`npm run lint`) | PASS (`LINT_EXIT=0`) | Zero ESLint errors or warnings |
| `@cdsima/shared` tests | PASS (`53/53`) | 13 test files including `psychologySchemas.test.ts` (4/4) |
| `@cdsima/api` tests | PASS (`44/44`) | 9 test files including `psychology.test.ts` (5/5) |
| `@cdsima/web` tests | PASS (`60/60`) | 16 test files including `PsychologyHub.test.tsx` (3/3) |
| **Total** | **PASS (`157/157`)** | **0 failures, 0 skipped unit/mocked tests** |

### Skipped / Pending Runtime Tests
- Live PostgreSQL execution tests for `database/migrations/005_ssb_psychology_tests.sql` and `PgSsbPsychologyRepository` against a real PostgreSQL 17 instance are **pending** until `ENV-003` is resolved.

---

## 10. Known Limitations & Database Verification Status

- **Live PostgreSQL Verification Pending (`ENV-003`):** Migration `005_ssb_psychology_tests.sql` has not been executed. End-to-end PostgreSQL query execution remains unverified until `ENV-003` is resolved.
- **TAT Scenarios:** Text-based practice scenarios only (no official SSB images bundled).
- **Automated Analysis:** Intentionally omitted; module provides self-review, unanswered tracking, personal reflection notes, and comparison against the user's prior attempt.
