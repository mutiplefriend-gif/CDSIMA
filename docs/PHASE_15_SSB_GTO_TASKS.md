# Phase 15 — SSB GTO Tasks & Group Testing

**Status:** Engineering Verified — Database Verification Pending  
**Last Updated:** 2026-12-23  
**Migration Status:** `database/migrations/006_ssb_gto_tasks.sql` authored and reviewed — **NOT executed** (PostgreSQL recovery `ENV-003` remains pending).

---

## 1. Scope & Modules

Phase 15 extends the existing Phase 13–14 SSB module with a full-stack GTO Tasks & Group Testing preparation suite at `/ssb/gto`:

1. **Group Discussion (GD)** — 9 original practice topics across Defence, Tech, Education, Economy, Social Development, Environment, IR, Leadership, and Current Affairs (`requiresVerification` flag for live stats); argument/supporting/counter/conclusion editors + speaking timer.
2. **Group Planning Exercise (GPE)** — 2 fictional multi-problem scenarios with schematic SVG map, resources, constraints, priority ranking, resource allocation, route/sequence plan, and written solution.
3. **Progressive Group Task (PGT)** — Rules, conceptual ground/structure/load planning, role selection, communication & adaptation notes.
4. **Half Group Task (HGT)** — Small-group coordination concepts, PGT vs HGT comparison, role & contribution planning.
5. **Individual Obstacles (IO)** — Safe obstacle catalogue (6 items), progressive preparation advisory, and PostgreSQL-backed supervised practice log (`attempt_date`, `difficulty`, `completion_status`, `performance_notes`, `improvement_target`).
6. **Command Task (CT)** — Original delegation & adaptability scenarios, helper selection, briefing script, safety & contingency notes.
7. **Snake Race / Group Obstacle Race (GOR)** — Coordination principles, verbal cues, safe pacing & sequence strategy.
8. **Lecturette (LEC)** — 9 original topics across Defence, Science & Tech, Education, Economy, Society, Environment, IR, Leadership, General Awareness; random topic picker, configurable prep timer (3 min) & speaking timer (3 min), structured intro/main-points/conclusion notes.
9. **Final Group Task (FGT)** — Integrated full-group coordination scenario with PGT vs HGT vs FGT comparison.
10. **GTO Resources** — Clearly separated into `Official Resource`, `General Educational`, and `Original CDSIMA Practice`.

---

## 2. Architecture & Routes

- **Shared Package:** `packages/shared/src/ssb/gtoSchemas.ts` exported via `packages/shared/src/index.ts`
- **Database Migration:** `database/migrations/006_ssb_gto_tasks.sql` & `006_ssb_gto_tasks.down.sql` (**NOT executed**)
- **Backend API:** `apps/api/src/modules/ssb/gtoData.ts`, `gtoRepository.ts`, `gtoRoutes.ts` mounted at `/api/ssb/gto` inside `createSsbRouter`
- **Frontend Feature:** `apps/web/src/features/ssb/gtoApi.ts`, `GtoModuleWorkspaces.tsx`, `GtoReviewView.tsx`, `GtoHub.tsx`
- **Routes:** `/ssb/gto`, `/ssb/gto/gd`, `/ssb/gto/gpe`, `/ssb/gto/pgt`, `/ssb/gto/hgt`, `/ssb/gto/individual-obstacles`, `/ssb/gto/command-task`, `/ssb/gto/snake-race`, `/ssb/gto/lecturette`, `/ssb/gto/fgt`, `/ssb/gto/resources`, `/ssb/gto/history`, `/ssb/gto/review/:attemptId`

---

## 3. Database Schema (`006_ssb_gto_tasks.sql`)

| Table | Purpose |
|---|---|
| `ssb_gto_content` | Unified published catalog across all 9 modules (`33` seeded `ORIGINAL PRACTICE` items) |
| `ssb_gto_attempts` | User-owned attempts for GD, GPE, PGT, HGT, CT, GOR, Lecturette, FGT with `idx_ssb_gto_active_attempt_unique` partial unique index |
| `ssb_gto_obstacle_logs` | User-owned supervised physical obstacle practice logs |

Safeguards: `TIMESTAMPTZ` timestamps, strict CHECK constraints, explicit `DO $$ ... RAISE EXCEPTION $$` preflight conflict checks, idempotent `ON CONFLICT (id) DO NOTHING`, and reverse-dependency down migration with verified object parity.

---

## 4. API Endpoints (`/api/ssb/gto`)

- **Public:** `GET /instructions`, `GET /resources`, `GET /content`, `GET /content/:moduleSlug`
- **Authenticated (`req.user.id` scoped):** `GET /overview`, `GET /progress`, `GET /obstacle-logs`, `POST /obstacle-logs`, `GET /attempts`, `POST /attempts`, `GET /attempts/:attemptId`, `POST /attempts/:attemptId/resume`, `PUT /attempts/:attemptId/draft`, `POST /attempts/:attemptId/submit` (idempotent), `GET /attempts/:attemptId/review`, `PUT /attempts/:attemptId/reflection`

---

## 5. Security & Safety Protections

- Strict Zod `.strict()` schemas reject client-supplied `userId`, malformed UUIDs, oversized inputs, and invalid module/status values.
- Cross-user ownership enforced in every repository query (`404` on foreign attempt/review access).
- Parameterized SQL exclusively; `BEGIN`/`COMMIT`/`ROLLBACK` transactions with `FOR UPDATE` row locks.
- Partial unique index prevents concurrent active attempts per `(user_id, module_slug)`.
- Idempotent submission; edits to submitted attempts rejected with `409`.
- Safe `503 DATABASE_UNAVAILABLE` error mapping without leaking SQL, credentials, or stack traces.
- Safety-first advisories on physical obstacle modules; zero unsafe stunts or fake OLQ/leadership assessments.

---

## 6. Testing Performed & Results

| Check | Result | Details |
|---|---|---|
| Build (`npm run build`) | PASS (`BUILD_EXIT=0`) | `shared`, `api`, `web` built cleanly (`SsbPage` chunk `95.23 kB` / `24.15 kB` gzip) |
| Typecheck (`npm run typecheck`) | PASS (`TYPECHECK_EXIT=0`) | Zero TypeScript errors across all workspaces |
| Lint (`npm run lint`) | PASS (`LINT_EXIT=0`) | Zero ESLint errors or warnings |
| `@cdsima/shared` tests | PASS (`56/56`) | 14 test files including `gtoSchemas.test.ts` (3/3) |
| `@cdsima/api` tests | PASS (`48/48`) | 10 test files including `gto.test.ts` (4/4) |
| `@cdsima/web` tests | PASS (`63/63`) | 17 test files including `GtoHub.test.tsx` (3/3) |
| **Total** | **PASS (`167/167`)** | **0 failures, 0 skipped unit/mocked tests** |

### Skipped / Pending Runtime Tests
- Live PostgreSQL runtime verification of `database/migrations/006_ssb_gto_tasks.sql` and `PgSsbGtoRepository` remains **pending** until `ENV-003` is resolved.

---

## 7. Content Provenance & Known Limitations

- All topics, scenarios, obstacles, and fictional GPE maps are labeled `ORIGINAL PRACTICE`.
- Topics requiring live data (`gd-ca-renewable-transition`, `lec-defence-indigenisation`, `lec-econ-msme-growth`, `lec-ir-maritime-security`) display explicit `Verify Current Facts` badges.
- **Database Verification Pending (`ENV-003`):** Migration `006_ssb_gto_tasks.sql` has not been executed against live PostgreSQL.
