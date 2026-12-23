# CDS Warrior Academy — Testing Strategy

**Last Updated:** 2026-12-22

---

## 1. Frameworks & Tools

| Layer | Tool | Purpose |
|---|---|---|
| Unit & Shared Business Logic | **Vitest** | Scoring engine, eligibility calculator, validators, utilities, services |
| Frontend Components | **Vitest + React Testing Library** | Rendering, user interactions, accessibility roles, empty/error/loading states |
| Backend API & Integration | **Supertest + Vitest** | REST endpoints, status codes, Zod validation, auth/RBAC, error handling |
| Database Integration | **PostgreSQL 17 (`cdsima_test`)** | Migrations, constraints, foreign keys, transactions, rollbacks, queries |
| End-to-End Browser | **Playwright** | Full 6 core user journeys across desktop & mobile viewports, console/network checks |
| Static Analysis | **TypeScript (`tsc --noEmit`) + ESLint** | Type safety, unused vars, React hooks rules, security lint patterns |

---

## 2. Coverage Targets

- **Overall line coverage:** >= 80%
- **Critical business logic (services, state transitions, planners):** >= 90%
- **Authentication & Authorization middleware/routes:** >= 90%
- **Question scoring & CDS examination calculations:** >= 95%

Coverage is monitored honestly — meaningless tests solely to inflate metrics are prohibited.

---

## 3. Mandatory Test Categories (13)

1. Unit Tests
2. Integration Tests
3. API Tests
4. Component Tests
5. End-to-End Tests
6. Database Tests
7. Authentication Tests
8. Authorization / RBAC Tests
9. Form Validation Tests
10. Regression Tests
11. Security Tests (SQLi payloads, XSS escaping, CSRF origin checks, rate limits, secret leakage)
12. Performance Tests (query latency sanity, pagination caps, Vite bundle chunking & lazy-loading regression checks — see `PERFORMANCE_OPTIMIZATION_REPORT.md`)
13. Accessibility Tests (ARIA roles, labels, keyboard focus, contrast)

Every suite covers: **normal scenarios, invalid inputs, boundary conditions, empty states, error scenarios, permission failures, and expected results.**

---

## 4. Mandatory Development & Auto-Repair Loop

```
DEVELOP -> GENERATE TESTS -> RUN TESTS -> DETECT ERROR
  -> ANALYSE ROOT CAUSE -> FIX -> RETEST -> REGRESSION TEST
  -> VERIFY BUILD -> DOCUMENT (BUG_TRACKER.md + AUTO_REPAIR_LOG.md)
```

Strict Rules:
- Never suppress errors or warnings to force a green build.
- Never delete/skip failing tests or alter valid assertions to mask broken code.
- Never claim skipped tests passed.

---

## 5. Core End-to-End User Journeys (Playwright)

1. **Journey 1 — Authentication:** Register -> validate errors -> login -> access dashboard -> logout -> confirm protected redirect.
2. **Journey 2 — Learning:** Open Mathematics -> select chapter -> open lesson -> complete practice -> submit chapter test -> verify persisted progress.
3. **Journey 3 — Mock Examination:** Start mock -> answer -> mark for review -> navigate palette -> submit -> verify exact scoring & negative marking -> review solutions -> verify history.
4. **Journey 4 — SSB:** Open SSB -> select OIR or psychology practice -> complete timed exercise -> save response -> verify progress.
5. **Journey 5 — Study Planner:** Create goal -> schedule session -> complete session -> verify dashboard reflects updated state.
6. **Journey 6 — Revision:** Bookmark topic -> create note -> add revision task -> complete revision -> verify saved status.

---

## 6. Continuous Integration (GitHub Actions)

Pipeline steps on `push` / `pull_request`:
1. Install dependencies (`npm ci`)
2. Formatting & ESLint check
3. TypeScript check (`tsc --noEmit`)
4. Unit & component tests (Vitest)
5. Integration & API tests against PostgreSQL 17 service container (`cdsima_test`)
6. Production build (`npm run build`)
7. Playwright E2E tests (where runner supports browser binaries)
8. Upload test & coverage reports
