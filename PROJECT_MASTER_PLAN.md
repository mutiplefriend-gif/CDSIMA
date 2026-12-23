# CDS Warrior Academy — Project Master Plan

**Project Name:** CDS Warrior Academy  
**Project Type:** Full-Stack Educational Web Application  
**Target Directory:** `E:\PROJECTS\CDSIMA`  
**Primary Objective:** Complete CDS Written Examination + SSB Interview + Indian Military Academy (IMA) Preparation Ecosystem  
**Target Audience:** Beginners to Advanced CDS Aspirants  
**Guiding Priority:** Accuracy > Completeness > Functionality > Reliability > Visual Appearance > Speed

---

## 1. Confirmed Architecture & Technology Decisions

| Layer | Technology | Rationale |
|---|---|---|
| Frontend | React 18+, TypeScript, Vite, Tailwind CSS, React Router, Recharts | Fast modular SPA with strong typing, accessible design system, and real data-driven analytics charts |
| Backend | Node.js, Express.js, TypeScript, REST API | Clean separation of concerns, strict request validation (Zod), centralized error handling |
| Database | PostgreSQL 17 | Relational integrity, foreign keys, constraints, indexing, versioned SQL migrations |
| Testing | Vitest, React Testing Library, Supertest, Playwright, separate PostgreSQL test DB | Unit, component, API, DB integration, regression, and E2E coverage |
| CI/CD | GitHub Actions | Automated lint, type-check, test, build, and E2E verification on push/PR |
| Package Structure | Modular npm workspaces (`apps/web`, `apps/api`, `packages/shared`) | Single repository, shared TypeScript domain types/validation schemas, independent builds |

### Confirmed Local Installations (Do Not Reinstall)
- Node.js: `E:\nodejs`
- Git: `E:\Git`
- GitHub CLI: `E:\GitHub CLI`
- PostgreSQL 17: `E:\PostgreSQL\17`

---

## 2. End-to-End Aspirant Journey

```
Beginner
  -> Foundation Building
  -> CDS Written Preparation (Maths, English, GK)
  -> Previous Year Questions (verified vs adapted vs practice)
  -> Mock Examinations (official marking rules)
  -> Written Examination
  -> SSB Screening (OIR & PPDT)
  -> Psychology Tests (TAT, WAT, SRT, Self Description)
  -> GTO Tasks
  -> Personal Interview
  -> Conference
  -> Medical Examination Awareness
  -> Merit List
  -> IMA Joining
```

---

## 3. Non-Negotiable Principles

1. Zero skipped official CDS syllabus topics or core SSB components.
2. Zero empty pages or placeholder educational content marked complete.
3. Zero fabricated statistics, fake progress bars, fake PYQs, fake news, or invented video URLs.
4. Explicit distinction between **Official Requirements** and **Supplementary Preparation**.
5. Explicit distinction between **Verified Official PYQs**, **Adapted Questions**, and **Generated Practice Questions**.
6. Every feature follows the loop: `DEVELOP -> GENERATE TESTS -> RUN TESTS -> DETECT ERROR -> ANALYSE ROOT CAUSE -> FIX -> RETEST -> REGRESSION TEST -> VERIFY -> DOCUMENT`.
7. Real PostgreSQL persistence for all user state, curriculum, attempts, and progress.
8. Security defaults enforced at API layer (server-side auth, RBAC, parameterized SQL, validation, rate limiting, no exposed secrets).

---

## 4. Phased Development Roadmap (Phases 1–30)

| Phase | Scope | Primary Deliverables | Status |
|---|---|---|---|
| **Phase 1** | Project audit, architecture, documentation, repo scaffold, DB bootstrap & health check | 15 root docs, workspace scaffold, Express/Vite/TS configs, PG migration runner, initial unit/API tests | Completed (PG live pending `ENV-003`) |
| **Phase 2** | UI/UX design system | Defence-academy theme tokens (Deep Navy, Olive Green, White, Neutral Grey, restrained Orange), accessible reusable UI primitives, component tests | Completed |
| **Phase 3** | Responsive layout and navigation | 29-item navigation shell, grouped submenus, breadcrumbs, nav history, mobile drawer, global search scaffold, Playwright viewport checks | Completed (Playwright pending Phase 29) |
| **Phase 4** | Authentication and user management | Registration, login, logout, password hashing (`scrypt`), session cookies + PG store, RBAC (`aspirant`, `editor`, `admin`), protected routes, auth tests | Completed (PG live pending `ENV-003`) |
| **Phase 5** | Dashboard | Real-data dashboard: welcome, exam countdown, subject progress, today's plan, continue learning, recent results, weak subjects, revision reminders, SSB progress | Completed (PG live pending `ENV-003`) |
| **Phase 6** | CDS Examination & Eligibility | Fundamentals, academy comparison (IMA/INA/AFA/OTA), eligibility calculator (verified against UPSC notification), application steps, exam pattern | Completed (`DATA-001` raw PDF check noted) |
| **Phase 7** | Complete Mathematics Academy | Arithmetic, Algebra, Trigonometry, Geometry, Mensuration, Statistics with 20-part chapter structure, interactive formulas, practice, chapter tests | Completed (42/42; 378 original Qs; PYQs pending) |
| **Phase 8** | Complete English Academy | Grammar, Vocabulary, CDS Exam skills (spotting errors, ordering, cloze, RC, para jumbles), daily vocab, error notebook | Completed + 8A (30/30; 270 original Qs; PYQs pending) |
| **Phase 9** | Complete General Knowledge Academy | History (Ancient/Medieval/Modern), Geography, Indian Polity, Economy, Physics, Chemistry, Biology, Environment, Art & Culture | Completed (36/36; 360 original Qs; PYQs pending) |
| **Phase 10** | Current Affairs & Defence Knowledge | Standalone `/current-affairs` (17 sections, 18-field schema, magazine) & `/defence` (10 new 20-part chapters + 2 linked GK, tools, glossary, 100 original Qs) | Completed (Static CA notice; PG pending `ENV-003`) |
| **Phase 10B** | Performance Optimization & Route-Level Code Splitting | `React.lazy()` + `RouteErrorBoundary`, Rollup `manualChunks` (`vendor-react`, `vendor-icons`, `vendor-zod`, `ui-primitives`, `shared-domain`, per-academy chunks); initial boot JS cut `410.78 kB` → `71.54 kB` gzip (−82.6%) | Completed |
| **Phase 11** | PYQ Management System | Year/subject/chapter/topic filtering, official vs adapted vs practice classification, solutions, bookmarks, reattempt analytics | Not Started |
| **Phase 12** | Mock Test Engine | Chapter/subject/sectional/full CDS/PYQ/custom/daily tests, countdown timer, palette, mark for review, negative marking, auto-evaluation, detailed solutions | Not Started |
| **Phase 13** | SSB Preparation Overview | Purpose, 5-day procedure, Stage I & II, conference, recommendation, medical, merit | Not Started |
| **Phase 14** | OIR & PPDT | Timed verbal & non-verbal OIR practice, PPDT picture observation, character/mood/story builder, narration & GD guides | Not Started |
| **Phase 15** | Psychology & GTO | Timed TAT, WAT, SRT, honest Self Description framework; all 9 GTO tasks with rules, teamwork, leadership & mistakes | Not Started |
| **Phase 16** | Personal Interview & Conference | PIQ builder, family/education/defence/current affairs question banks, honest answer-development frameworks, conference prep | Not Started |
| **Phase 17** | Officer Like Qualities (All 15) | All 15 OLQs with practical exercises, self-assessment, and historical tracking | Not Started |
| **Phase 18** | Physical Fitness & Medical Awareness | Progressive beginner/intermediate/advanced plans, workout/run/recovery logging, charts; official medical standard references & appeal process | Not Started |
| **Phase 19** | IMA & Indian Army Encyclopedia | History, motto, structure, cadet life, training, POP, Antim Pag, commissioning, arms/services, rank progression | Not Started |
| **Phase 20** | Study Planner | Editable daily/weekly/monthly timetable, subject/chapter allocation, targets, session tracker, breaks, calendar | Not Started |
| **Phase 21** | Revision Centre | Digital notes, formula/vocab/GK notebooks, flashcards, spaced repetition, error notebook, chapter revision statuses | Not Started |
| **Phase 22** | Performance Analytics | Real-data metrics: completion, hours, scores, accuracy, speed, weak/strong topics, PYQ/mock trends, SSB & fitness progress, exportable reports | Not Started |
| **Phase 23** | Resource Library | Curated searchable YouTube search links & verified official resources across all subjects; never invent dead/fake URLs | Not Started |
| **Phase 24** | Administration & CMS | RBAC admin dashboard for subjects, chapters, topics, lessons, questions, PYQs, resources, current affairs, official links, users, versioning, audit logs | Not Started |
| **Phase 25** | AI Mentor & Adaptive Learning | Real configured AI service integration (explicitly unavailable state when no API key is configured), adaptive difficulty, global search, checklists, journal | Not Started |
| **Phase 26** | Syllabus Completeness Audit | Audit every ID in `SYLLABUS_TRACEABILITY.md`, separate completion metrics, flag gaps | Not Started |
| **Phase 27** | Automated Testing & Self-Repair Audit | Verify coverage targets (80% overall, 90% critical/auth, 95% scoring), update QA dashboard & logs | Not Started |
| **Phase 28** | Security & Performance Audit | OWASP review, SQLi/XSS/CSRF/rate-limit/header checks, query/index profiling, lazy-load future `recharts` & per-chapter dynamic imports if any chunk grows >200 kB gzip *(route-level splitting completed in Phase 10B)* | Not Started |
| **Phase 29** | Final End-to-End Testing | Full Playwright execution of all 6 core user journeys across desktop & mobile viewports | Not Started |
| **Phase 30** | Deployment & Documentation | Production build verification, CI/CD GitHub Actions check, backup plan, final doc sign-off | Not Started |

---

## 5. Initial Risk Assessment

| Risk ID | Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|---|
| R-01 | `PATH` points to `C:\Program Files\*` instead of `E:\*`, blocking bare CLI commands | High (Confirmed) | High | Use explicit executable paths (`E:\nodejs\node.exe`, etc.) per command or let user approve updating `PATH` before automation |
| R-02 | Sandbox denies executing binaries on `E:\` and reading PG service status | High (Confirmed) | High | Request permission to run specific verified commands outside sandbox; keep all file edits sandboxed |
| R-03 | Scope size leads to shallow/placeholder educational content | High | Critical | Track every topic individually in `SYLLABUS_TRACEABILITY.md`; mark honest statuses; never claim completion from empty routes |
| R-04 | Unverified/changing UPSC eligibility, exam dates, medical standards, current affairs | Medium | High | Record source URLs + verification dates in `CONTENT_SOURCE_REGISTER.md`; display `Last Verified` metadata in UI |
| R-05 | Scoring/negative marking discrepancies between IMA/INA/AFA and OTA papers | Medium | High | Store marking schemes in DB per paper/exam type; enforce 95%+ unit test coverage on scoring engine |
| R-06 | Test DB contamination of dev data | Low | High | Enforce dedicated `cdsima_test` database and reject running destructive test helpers against non-test DB names |
| R-07 | AI features faked when API keys are absent | Low | High | Strictly return `503 AI_NOT_CONFIGURED` from backend when env key is absent; show transparent setup notice in UI |
| R-08 | Secret leakage in repo or frontend bundle | Low | Critical | Keep secrets strictly server-side in `.env` (gitignored), provide `.env.example`, audit `git status` before staging |

---

## 6. Success Metrics & Exit Criteria

A phase is marked **Done** only when:
- Its implementation matches its independent spec (Purpose, Inputs, Outputs, Edge cases, Acceptance criteria).
- Automated tests exist and pass for normal, invalid, boundary, empty, error, and permission scenarios.
- TypeScript check, ESLint, and production build succeed cleanly.
- Relevant docs (`DEVELOPMENT_STATUS.md`, `SYLLABUS_TRACEABILITY.md`, `TEST_CASES.md`, `TEST_EXECUTION_REPORT.md`, `CHANGELOG.md`) reflect actual verified results.
