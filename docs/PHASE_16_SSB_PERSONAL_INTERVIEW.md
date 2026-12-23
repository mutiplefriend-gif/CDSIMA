# Phase 16 — SSB Personal Interview & Conference Preparation

**Status:** Engineering Verified — Database Verification Pending  
**Last Updated:** 2026-12-23  
**Migration Status:** `database/migrations/007_ssb_personal_interview.sql` authored and reviewed — **NOT executed** (PostgreSQL recovery `ENV-003` remains pending).

---

## 1. Scope & Modules

Phase 16 extends the existing Phase 13–15 SSB platform with a full-stack Personal Interview and Day 5 Board Conference preparation system at `/ssb/interview`:

1. **Private PIQ Builder (19 Sections)** — Structured editable sections covering personal details, family, occupations, siblings, education, academics, activities, sports, NCC/extracurriculars, responsibilities, leadership, hobbies, achievements, competitions, social work, work experience, defence motivation, strengths/improvements, and future goals. Includes completion %, draft persistence, finalize snapshot, revision history, printable view (`window.print()`), and explicit privacy notice.
2. **Interview Question Banks** — Original practice questions across **Personal Background** (`8`), **Defence Awareness** (`6`), **Current Affairs & Opinion** (`4`), and **Situational** (`4`). Live defence appointments, exercises, and policy items display explicit `Verify Current Facts` badges.
3. **Rapid-Fire CIQ Practice** — 2 original sets (`ciq-education-set`, `ciq-family-routine-set`, 3 questions each) with server-authoritative timers, skip/save tracking, and review.
4. **Mock Personal Interview** — Mixed-category sequential session with written answers, reasoning notes, optional speaking notes, submission locking, and 8-point self-evaluation checklist.
5. **Conference Preparation** — Day 5 Board Conference overview, general purpose, common misconceptions, frequently asked questions, persisted preparation checklist, and pre/post-conference reflection notes.

---

## 2. Architecture & Routes

- **Shared Package:** `packages/shared/src/ssb/interviewSchemas.ts` exported via `packages/shared/src/index.ts`
- **Database Migration:** `database/migrations/007_ssb_personal_interview.sql` & `007_ssb_personal_interview.down.sql` (**NOT executed**)
- **Backend API:** `apps/api/src/modules/ssb/interviewData.ts`, `interviewRepository.ts`, `interviewRoutes.ts` mounted at `/api/ssb/interview` inside `createSsbRouter`
- **Frontend Feature:** `apps/web/src/features/ssb/interviewApi.ts`, `PiqBuilderView.tsx`, `InterviewWorkspaceView.tsx`, `ConferencePrepView.tsx`, `InterviewHub.tsx`
- **Routes:** `/ssb/interview`, `/ssb/interview/piq`, `/ssb/interview/piq/review`, `/ssb/interview/personal`, `/ssb/interview/defence-awareness`, `/ssb/interview/current-affairs`, `/ssb/interview/situational`, `/ssb/interview/rapid-fire`, `/ssb/interview/mock`, `/ssb/interview/history`, `/ssb/interview/review/:attemptId`, `/ssb/interview/conference`, `/ssb/conference`

---

## 3. Database Schema (`007_ssb_personal_interview.sql`)

| Table | Purpose |
|---|---|
| `ssb_piq_profiles` | Strictly private user-owned PIQ profile (`UNIQUE (user_id)`) |
| `ssb_piq_revisions` | Immutable revision snapshots saved on finalize / explicit snapshot |
| `ssb_interview_questions` | Published question bank (`32` seeded `ORIGINAL PRACTICE` prompts) |
| `ssb_interview_attempts` | User-owned attempts (`practice`, `rapid_fire`, `mock`) with `idx_ssb_interview_active_unique` |
| `ssb_interview_responses` | Per-question responses, reasoning, speaking notes, skip status |
| `ssb_conference_progress` | User-owned Day 5 conference checklist & reflection notes |

Safeguards: `TIMESTAMPTZ`, strict CHECK constraints, preflight `DO $$ ... RAISE EXCEPTION $$` conflict checks, idempotent `ON CONFLICT (id) DO NOTHING`, and reverse-dependency down migration with verified parity.

---

## 4. API Endpoints (`/api/ssb/interview`)

- **Public (never exposes PIQ data):** `GET /questions`, `GET /rapid-fire/sets`, `GET /piq/schema`, `GET /conference/guidance`
- **Authenticated (`req.user.id` scoped):** `GET /overview`, `GET /piq`, `PUT /piq`, `POST /piq/finalize`, `GET /piq/revisions`, `GET /conference/progress`, `PUT /conference/progress`, `GET /attempts`, `POST /attempts`, `GET /attempts/:attemptId`, `POST /attempts/:attemptId/resume`, `PUT /attempts/:attemptId/responses`, `POST /attempts/:attemptId/submit` (idempotent), `GET /attempts/:attemptId/review`, `PUT /attempts/:attemptId/self-eval`

---

## 5. Privacy & Security Protections

- All PIQ endpoints require authentication (`401` unauthenticated); zero public PIQ endpoints exist.
- `user_id` derived strictly from session; strict Zod `.strict()` schemas reject client-supplied `userId`, unknown PIQ section keys, malformed UUIDs, and oversized payloads.
- Explicit privacy notice warns users not to enter Aadhaar/PAN, passwords, bank details, or private addresses.
- PIQ answers are never logged and never returned in error messages.
- Transactional SQL (`BEGIN`/`COMMIT`/`ROLLBACK`) with `FOR UPDATE` row locks, server-authoritative deadlines for timed sessions, idempotent submission, and safe `503 DATABASE_UNAVAILABLE` error mapping.

---

## 6. Testing Performed & Results

| Check | Result | Details |
|---|---|---|
| Build (`npm run build`) | PASS (`BUILD_EXIT=0`) | `shared`, `api`, `web` built cleanly (`SsbPage` chunk `124.51 kB` / `30.13 kB` gzip) |
| Typecheck (`npm run typecheck`) | PASS (`TYPECHECK_EXIT=0`) | Zero TypeScript errors across all workspaces |
| Lint (`npm run lint`) | PASS (`LINT_EXIT=0`) | Zero ESLint errors or warnings |
| `@cdsima/shared` tests | PASS (`59/59`) | 15 test files including `interviewSchemas.test.ts` (3/3) |
| `@cdsima/api` tests | PASS (`52/52`) | 11 test files including `interview.test.ts` (4/4) |
| `@cdsima/web` tests | PASS (`66/66`) | 18 test files including `InterviewHub.test.tsx` (3/3) |
| **Total** | **PASS (`177/177`)** | **0 failures, 0 skipped unit/mocked tests** |

### Skipped / Pending Runtime Tests
- Live PostgreSQL runtime verification of `database/migrations/007_ssb_personal_interview.sql` and `PgSsbInterviewRepository` remains **pending** until `ENV-003` is resolved.

---

## 7. Content Provenance & Known Limitations

- All interview prompts and sets are labeled `ORIGINAL PRACTICE`.
- Live defence leadership, exercises, and current-affairs items are flagged `Verify Current Facts`.
- Text-based mock sessions do not reproduce a live Interviewing Officer or confidential board discussion.
- **Database Verification Pending (`ENV-003`):** Migration `007_ssb_personal_interview.sql` remains **unapplied**.
