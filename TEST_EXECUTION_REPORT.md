# CDS Warrior Academy — Test Execution Report

**Last Updated:** 2026-12-23  
**Overall Build Status:** Passing (`BUILD_EXIT=0`, `TYPECHECK_EXIT=0`, `LINT_EXIT=0`, `0` Rollup chunk warnings)  
**Last Successful Run:** 2026-12-23 00:18 IST (Phase 10C read-only PG audit + safe project verification)

| Metric | Value |
|---|---|
| Total Tests Executed | **105** |
| Passed | **105** |
| Failed | **0** |
| Skipped | **0** |
| TypeScript Errors | **0** |
| ESLint Errors / Warnings | **0 / 0** |
| Production Build | **Passed** (`vite build` 3.50s, `0` warnings; entry `37.97 kB` / `11.79 kB` gzip, boot JS `229.27 kB` / `71.54 kB` gzip; CSS `25.60 kB` / `5.39 kB` gzip; see `PERFORMANCE_OPTIMIZATION_REPORT.md`) |
| Live PostgreSQL Integration (`TC-P1-008`, `TC-P4-001`, `TC-P5-004`) | **Pending Verification** (`ENV-003` — PG 17 untouched) |
| E2E Browser Tests (Playwright) | **Not yet configured / executed** |
| Open Issues | 4 (`ENV-001`, `ENV-002`, `ENV-003`, `DATA-001`) + authentic Maths/English/GK/Defence PYQs unbundled + static CA DB |

## Breakdown by Workspace

| Workspace | Test Files | Passed | Failed | Duration |
|---|---|---|---|---|
| `@cdsima/shared` | 9 (`cdsScoring`, `authSchemas`, `profileSchemas`, `dashboardTypes`, `cdsEligibility`, `mathSyllabus`, `englishSyllabus`, `gkSyllabus`, `defenceAndCaSchemas`) | 36 | 0 | 690ms |
| `@cdsima/api` | 5 (`env`, `health`, `auth`, `users`, `dashboard`) | 20 | 0 | 1.55s |
| `@cdsima/web` | 12 (`ui`, `RouteBoundary`, `RouteGuards`, `ProfilePage`, `DashboardPage`, `CdsPage`, `MathPage`, `EnglishPage`, `GkPage`, `CurrentAffairsPage`, `DefencePage`, `App`) | 49 | 0 | 4.55s |
