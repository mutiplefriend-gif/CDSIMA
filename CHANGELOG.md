# CDS Warrior Academy — Changelog

All notable changes are documented here following [Keep a Changelog](https://keepachangelog.com/).

## [Unreleased]

### Phase 1 — Initial Audit, Architecture & Documentation (2026-12-22)
- Audited `E:\PROJECTS\CDSIMA` (confirmed empty greenfield workspace).
- Located local tool installations on `E:\` (`E:\nodejs`, `E:\Git`, `E:\GitHub CLI`, `E:\PostgreSQL\17`).
- Documented `PATH` mismatch (`ENV-001`) and sandbox binary execution boundary (`ENV-002`) without altering system PATH or reinstalling tools.
- Created all 15 root project documentation files establishing architecture, sitemap, PostgreSQL 17 schema, master syllabus traceability matrix, testing strategy, QA logs, API contract, deployment guide, and authoritative source register.
- Scaffolded Phase 1 monorepo (`packages/shared`, `apps/api`, `apps/web`, `database/migrations/001_initial_schema.sql`, `.github/workflows/ci.yml`, `.env.example`, `.gitignore`, `eslint.config.js`).
- Added initial unit, API, and component test suites (verified `15/15` passing).

### Phase 2 — UI/UX Design System (2026-12-22)
- Added defence-academy CSS tokens, reduced-motion rules, focus rings, and skip-to-content link.
- Built reusable accessible primitives: `Button`, `Badge`, `Card`, `CardHeader`, `Input`, `Alert`, `EmptyState` with RTL tests (`4/4`).

### Phase 3 — 29-Item Navigation Shell & Auth/API Foundation (2026-12-22)
- Added strict shared Zod auth schemas (`registerSchema`, `loginSchema`, `changePasswordSchema`) in `@cdsima/shared`.
- Implemented `scrypt` password hashing, HMAC-signed `HttpOnly`/`SameSite=Lax` sessions (`PgSessionStore` + `InMemorySessionStore`), `PgAuthRepository`, CSRF Origin guard, `requireAuth`, `requireRole`, `/api/auth/*`, and RBAC-protected `/api/admin/status`.
- Built responsive `AppShell` covering all 29 core navigation items + Search, AI Mentor (honest status), Quality, Admin, Auth pages, and 404 page with zero fake content/stats.
- Detected and repaired mobile drawer duplicate landmark/close button bug (`REP-002`).
- Verified full regression suite: `34/34` tests passed, build/typecheck/lint exited `0`. Live PostgreSQL integration remains pending `ENV-003`.

### Phase 4 — Protected Routes, Profile & Auth UI Polish (2026-12-22)
- Added strict `updateProfileSchema` & `UserProfileDTO` in `@cdsima/shared` rejecting `role`, `email`, `userId`, and `isActive` tampering.
- Implemented `GET /api/users/profile` and `PATCH /api/users/profile` (self-scoped to `req.user.id`), explicit `403` on `/:userId/profile`, and `PgUserProfileRepository`.
- Added `ProtectedRoute`, `RoleGuard`, open-redirect-safe `safeInternalRedirect`, and `ProfilePage` (editing, password change, local CDS/SSB document checklist).
- Eliminated all React `act(...)` and React Router v7 future-flag warnings.
- Repaired `REP-003` (`AcademyTarget` import) and `REP-004` (Node 26 `localStorage` test fallback).
- Verified full regression suite: `48/48` tests passed, `BUILD_EXIT=0`, `TYPECHECK_EXIT=0`, `LINT_EXIT=0`. Live PostgreSQL persistence remains pending `ENV-003`.

### Phase 5 — Real-Data CDS Preparation Dashboard (2026-12-22)
- Added `DashboardSummaryDTO` and pure `computeExamCountdown` in `@cdsima/shared` (never fabricates exam dates).
- Implemented `GET /api/dashboard/summary` (self-scoped to `req.user.id`) with `PgDashboardRepository` distinguishing unavailable curriculum (`null`) from zero progress.
- Built responsive `DashboardPage` covering welcome, target/countdown, KPI summary, subject progress, today's plan, upcoming tasks, revision reminders, recent results, weak subjects, SSB progress, and quick links.
- Strengthened `DashboardPage.test.tsx` OLQ assertions (`REP-005`).
- Verified full regression suite: `56/56` tests passed, `BUILD_EXIT=0`, `TYPECHECK_EXIT=0`, `LINT_EXIT=0`. Live PG SQL integration remains pending `ENV-003`.

### Phase 6 — CDS Examination & Eligibility Encyclopedia (2026-12-22)
- Verified UPSC CDS portal flow (`Account Creation → URN → CAF → CDS Module`), fees/exemptions, marital status rules, and 300/200 written vs 600/400 combined marking structure via authoritative web search.
- Built configurable pure eligibility engine in `@cdsima/shared` (`cdsEligibility.ts`) with cycle-driven rules (`CDS-I-2026`, `CDS-II-2026`), leap-year checks, and independent IMA/INA/AFA/OTA evaluations (`8/8` unit tests).
- Built complete 8-tab `/cds` encyclopedia and interactive `EligibilityCalculator` (`CdsPage.test.tsx`, `3/3`).
- Logged `DATA-001` noting raw UPSC PDF edge-date verification; repaired `REP-006`.
- Verified full regression suite: `67/67` tests passed, `BUILD_EXIT=0`, `TYPECHECK_EXIT=0`, `LINT_EXIT=0`.

### Phase 7 — Complete CDS Elementary Mathematics Academy (2026-12-22)
- Added complete 6-branch, 42-chapter Mathematics inventory (`MATH-AR-001..016`, `MATH-AL-001..009`, `MATH-TR-001..006`, `MATH-GE-001..005`, `MATH-ME-001..003`, `MATH-ST-001..003`) and verified math utility helpers in `@cdsima/shared`.
- Authored 6 full 20-part chapters (1 per branch) with mathematically verified examples, original practice questions, and explicit zero-fabricated-PYQ notices. Remaining 36 chapters honestly tracked as `Planned`.
- Built interactive `MathPage`, `MathChapterView`, `MathTestRunner` (powered by `evaluateTestAttempt` with `+1 / −1/3 / 0` marking, clear response, optional timer), Formula Sheets, and Timed Mixed-Topic Test.
- Verified full regression suite on first run: `75/75` tests passed, `BUILD_EXIT=0`, `TYPECHECK_EXIT=0`, `LINT_EXIT=0`.

### Phase 7A — Complete CDS Mathematics Content Expansion (2026-12-22)
- Expanded Elementary Mathematics Academy from `6 / 42` to **`42 / 42` authored 20-part chapters** (Arithmetic `16/16`, Algebra `9/9`, Trigonometry `6/6`, Geometry `5/5`, Mensuration `3/3`, Statistics `3/3`).
- Added **378 unique verified `original_practice` questions** (all scored via `evaluateTestAttempt` with `+1 / −1/3 / 0`), verified 42/42 internal `recommendedNext` links, expanded Mixed-Topic Test to 12 questions (`15:00`), and aggregated Formula Sheets across all 42 chapters.
- Repaired 2 draft question stems (`REP-007`). Verified `BUILD_EXIT=0`, `TYPECHECK_EXIT=0`, `LINT_EXIT=0`, and `75/75` tests passing. Authentic UPSC PYQs remain honestly unbundled.

### Phase 8 — Complete CDS English Academy (2026-12-22)
- Verified official UPSC CDS English syllabus description (`100 marks`, `~120 MCQs`, `2 hrs`, `1/3` negative marking).
- Created 4-branch, 30-chapter English inventory (`24` official / `6` supplementary) in `@cdsima/shared`.
- Authored **8 full 20-part chapters (2 per branch)** with Hindi beginner tips and **72 unique `original_practice` questions** (22 chapters honestly tracked as `Planned`; zero fabricated PYQs).
- Built interactive `EnglishPage`, `EnglishChapterView`, `EnglishTestRunner` (`100/120` exact marking via `evaluateTestAttempt`), `VocabTrainer` (local spaced-revision deck), Rule Sheets, and Timed Mixed Test.
- Caught and fixed infinite re-render bug in `EnglishTestRunner` (`REP-008`).
- Verified full regression suite: `82/82` tests passed, `BUILD_EXIT=0`, `TYPECHECK_EXIT=0`, `LINT_EXIT=0`.

### Phase 8A — Complete CDS English Academy Content Expansion (2026-12-22)
- Expanded English Academy from `8 / 30` to **`30 / 30` genuinely authored 20-part chapters** (Grammar `12/12`, Vocabulary `7/7`, Sentence & Usage Skills `7/7`, Reading & Comprehension `4/4`).
- Added `vocabBatch.ts` (5 chapters) and `usageRcBatch.ts` (7 chapters), and wired `grammarBatch1.ts` + `grammarBatch2.ts` (10 chapters) into `chapters/index.ts`.
- Verified **270 unique `original_practice` questions** (0 fabricated PYQs), valid `recommendedNext` internal links, Rule Sheets across all 30 chapters, and Timed Mixed-Topic Test expanded to 30 CDS-level questions (`30:00`).
- Cleaned 2 draft-phrasing items (`REP-009`) and added regression assertion inside `EnglishPage.test.tsx`.
- Verified full regression suite: `82/82` tests passed, `BUILD_EXIT=0`, `TYPECHECK_EXIT=0`, `LINT_EXIT=0`.

### Phase 9 — Complete CDS General Knowledge Academy (2026-12-22)
- Verified official UPSC CDS GK pattern (`120 MCQs`, `100 marks`, `2 hrs`, `1/3` negative marking) and documented discrepancy from 100-Q assumptions.
- Added 11-branch, 36-chapter GK inventory (`33` official / `3` supplementary), 17 Current Affairs categories, and deterministic daily rotation helper in `@cdsima/shared`.
- Authored **all 36 / 36** 20-part GK chapters with **360 unique `original_practice` questions** (0 fabricated PYQs) across History, World History & Culture, Indian & World Geography, Polity, Economy, Physics, Chemistry, Biology, Environment, and Defence Awareness.
- Built `GkPage`, `GkChapterView` (bookmarks, local notes, Mark Revised), `GkTestRunner` (120-Q Official & 100-Q Practice modes, unrounded scoring, subject/difficulty accuracy breakdown), and `CurrentAffairsHub` (rolling 12-month archive, manual HTTPS-verified entry CRUD, static-DB notice, 3 verified UPSC seed refs).
- Repaired `REP-010` (`ec2-t5` code, strict indexed-access guards, `Alert tone="error"`).
- Verified full regression suite: `90/90` tests passed, `BUILD_EXIT=0`, `TYPECHECK_EXIT=0`, `LINT_EXIT=0`.

### Phase 10 — Standalone Current Affairs & Defence Knowledge Academies (2026-12-23)
- Added shared Defence & Current Affairs schemas and public directories (`DEFENCE_CHAPTER_INVENTORY`, `EXISTING_GK_DEFENCE_LINKS`, `TRI_SERVICE_RANKS`, `DEFENCE_INSTITUTIONS`, `DEFENCE_EXERCISES`, `DEFENCE_GLOSSARY`, `buildMonthlyMagazineSummary`) in `@cdsima/shared`.
- Built standalone `/current-affairs` Academy (17 nav sections, 18-field schema, static-DB notice, honest `Incomplete Coverage` Monthly Magazine, HTTPS-validated manual CRUD, linked MCQs scored via `evaluateTestAttempt`, static GK/Defence cross-links, notes/bookmarks/revisions).
- Built standalone `/defence` Academy with **10 new 20-part chapters** (`DEF-AF-001`..`DEF-PL-001`, 100 unique `original_practice` questions, 0 fabricated PYQs), reusing `GK-DF-001` & `GK-DF-002` without duplication, plus Rank Comparison Tool, Institutions/Exercises Directories, Glossary, Defence CA Feed, and 100-Q Quiz.
- Repaired `REP-011` (`part7ImportantFacts` type + dual-element RTL assertions).
- Verified full regression suite: `101/101` tests passed, `BUILD_EXIT=0`, `TYPECHECK_EXIT=0`, `LINT_EXIT=0`.

### Phase 10B — Performance Optimization & Route-Level Code Splitting (2026-12-23)
- Added accessible `RouteLoadingFallback`, `RouteErrorBoundary`, and `LazyRoute` in `apps/web/src/components/layout/RouteBoundary.tsx`.
- Converted all substantial routes in `App.tsx` (Dashboard, Profile, CDS, Maths, English, GK, Current Affairs, Defence, Login, Register, Search, Mentor, NotFound) to `React.lazy()`.
- Configured deterministic Rollup `manualChunks` in `apps/web/vite.config.ts` (`vendor-react`, `vendor-icons`, `vendor-zod`, `ui-primitives`, `shared-domain`, `academy-ca-data`, and dedicated chunks per academy).
- Cut initial entry JS from `1,394.75 kB` / `410.78 kB` gzip to **`37.97 kB` / `11.79 kB` gzip** (−97.1% gzip); total initial boot JS (entry + preloaded vendors) dropped to **`229.27 kB` / `71.54 kB` gzip** (−82.6% gzip) with zero academy preloads and zero Rollup warnings.
- Added `RouteBoundary.test.tsx`, fixed `REP-012`, created `PERFORMANCE_OPTIMIZATION_REPORT.md`, and updated Phase 28 roadmap scope.
- Verified full regression suite: `105/105` tests passed, `BUILD_EXIT=0`, `TYPECHECK_EXIT=0`, `LINT_EXIT=0`.

### Phase 10C — PostgreSQL 17 Environment Diagnosis (Read-Only) (2026-12-23)
- Executed strict read-only audit of OS, C:/E: PostgreSQL 17.12 layout, DLL sets (`12` core DLLs on C:, `16` CLI/GUI DLLs on E:), `share/`, `data/` (`85.89 MB`, `PG_VERSION=17`, clean shutdown `lsn=0/9A6BDE0`, existing user `employees` activity), Windows service `postgresql-x64-17`, port `5432`, disk free space (`C:` `136.88 GB`, `E:` `105.16 GB`), and redacted `.env` absence.
- Authored `POSTGRESQL_ENVIRONMENT_AUDIT.md` ranking Option B (cold backup + copy-restore to `C:\Program Files\PostgreSQL\17`) as safest recovery; zero PostgreSQL changes applied.
- Verified safe project checks: `TYPECHECK_EXIT=0`, `LINT_EXIT=0`, `TEST_EXIT=0` (`105/105`); live DB tests remain pending `ENV-003`.
