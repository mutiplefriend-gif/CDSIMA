# CDS Warrior Academy — Test Cases Register

**Last Updated:** 2026-12-22

| Case ID | Phase | Category | Feature | Scenario | Expected Result | Status |
|---|---|---|---|---|---|---|
| TC-P1-001 | 1 | API | Health Check | `GET /api/health` when DB is up | `200 OK`, `{ status: "ok", db: "connected" }` | Passed |
| TC-P1-002 | 1 | API | Health Check | `GET /api/health` when DB is unreachable | `503 Service Unavailable`, safe error JSON (no stack/creds) | Passed |
| TC-P1-003 | 1 | Unit | CDS Scoring | IMA Maths: 60 correct, 15 wrong, 25 unattempted | Score = `60 - 15*(1/3) = 55.00`, accuracy = `80.00%` | Passed |
| TC-P1-004 | 1 | Unit | CDS Scoring | English/GK (120 Q, 100 marks): 90 correct, 30 wrong | Score = `75 - 8.33 = 66.67` (rounded to 2 decimals) | Passed |
| TC-P1-005 | 1 | Unit | CDS Scoring | All unattempted / empty array boundary | Score = `0.00`, accuracy = `0.00%`, zero NaN | Passed |
| TC-P1-006 | 1 | Unit | Env Config | Missing required env vars in production | Throws explicit startup validation error | Passed |
| TC-P1-007 | 1 | DB | Test Isolation | Destructive test helper run on non-`_test` DB | Aborts immediately with safety error | Passed |
| TC-P1-008 | 1 | DB | Migration | Apply `001_initial_schema.sql` cleanly & idempotently | All core tables, FKs, constraints, indexes created | Blocked (`ENV-003`) |
| TC-P2-001 | 2 | Component | UI Primitives | `Button`, `Input` ARIA error wiring, `Alert` roles, `Card`, `Badge`, `EmptyState` | All states, click handlers, loading/disabled, and ARIA roles verified | Passed |
| TC-P3-001 | 3 | Component | 29-Item Nav | All 29 core nav items unique, rendered with accurate `href` links | 29 unique IDs/paths mapped inside main navigation | Passed |
| TC-P3-002 | 3 | Component | Mobile Drawer | Open/close drawer controls, no duplicate landmarks/close buttons | Accessible drawer opens and closes cleanly (`REP-002`) | Passed |
| TC-P3-003 | 3 | Component | Honest States | Blueprint route status, degraded DB banner, unconfigured AI Mentor, 404 | Zero fake content/stats; honest states rendered | Passed |
| TC-P3-004 | 3 | Component | Search & Forms | `/search` filtering + empty state; Login/Register client validation | Filters accurately; clear inline error messages | Passed |
| TC-P3-005 | 3 | Unit | Auth Schemas | Email/name normalize, weak password, role escalation, same-password change | Strict Zod rejection of invalid/escalated payloads | Passed |
| TC-P3-006 | 3 | Unit | Crypto & Cookies | `scrypt` hash/verify + HMAC session token tamper rejection | Constant-time checks reject bad hashes/signatures | Passed |
| TC-P3-007 | 3 | API | Auth Lifecycle | Register -> duplicate `409` -> `/me` -> change password -> logout -> login | Full lifecycle passes with `HttpOnly`, `SameSite=Lax` cookie (in-memory repo; live PG pending `ENV-003`) | Passed (In-Memory) |
| TC-P3-008 | 3 | Security | RBAC & CSRF | Role escalation blocked, `/api/admin/status` `401`/`403`/`200`, bad Origin `403` | Server-side enforcement verified | Passed (In-Memory) |
| TC-P4-001 | 4 | Auth | Live PG Auth | Persist Register/Login/Session/Profile against PostgreSQL 17 `cdsima_test` | Real rows stored in `users`, `user_profiles`, `sessions` | Blocked (`ENV-003`) |
| TC-P4-002 | 4 | Component | Protected UI | Redirect unauthenticated users from `/dashboard`, `/profile`; block `aspirant` on `/admin`, `/quality` | `ProtectedRoute` redirects to `/auth/login?next=...`; `RoleGuard` renders `Access Restricted` | Passed |
| TC-P4-003 | 4 | Unit | Profile Schemas | Partial updates, nullable clear, invalid calendar date, goal range, mass-assignment (`role`/`email`/`userId`/`isActive`) | Strict Zod acceptance/rejection verified | Passed |
| TC-P4-004 | 4 | API | Profile Ownership | `GET/PATCH /api/users/profile` + cross-user `/:userId/profile` denial + profile isolation | Self-scoped only (`403` on foreign ID); updating A never alters B (in-memory; live PG pending `ENV-003`) | Passed (In-Memory) |
| TC-P4-005 | 4 | Security | Session Expiry | Expired session hits `/api/users/profile` | Returns `401 SESSION_EXPIRED` | Passed (In-Memory) |
| TC-P4-006 | 4 | Component | ProfilePage | Load profile, reject invalid goal, save valid update, change password validation/save, toggle doc checklist | All states update cleanly; checklist persists in `localStorage` | Passed |
| TC-P4-007 | 4 | Security | Open Redirect | `safeInternalRedirect` with `//evil.com`, `https://evil.com`, `null`, `/profile` | Blocks external targets; permits relative paths | Passed |
| TC-P5-001 | 5 | Unit | Exam Countdown | `computeExamCountdown` for null, invalid calendar date, upcoming, today, past | Honest `not_set` / accurate day deltas | Passed |
| TC-P5-002 | 5 | API | Dashboard Empty & Isolation | New account returns zeros/`null`/empty arrays; `?userId=` spoofing ignored; expired session `401`; simulated DB error `500` safe JSON | Strictly scoped to `req.user.id`; zero fake stats (in-memory; live PG pending `ENV-003`) | Passed (In-Memory) |
| TC-P5-003 | 5 | Component | DashboardPage | Beginner empty state, populated metrics/progress/SSB/weak-topics state, API error state | Honest `Data unavailable` vs `0%`; consistent OLQ counts; responsive grid | Passed |
| TC-P5-004 | 5 | DB | Live PG Dashboard | Execute `PgDashboardRepository` SQL queries against PostgreSQL 17 `cdsima_test` | Exact joins/aggregates verified against real tables | Blocked (`ENV-003`) |
| TC-P6-001 | 6 | Unit | Eligibility Engine | Leap-year dates, exact inclusive DOB edges, incomplete inputs, all 4 academies independently | Never marks incomplete profiles eligible; IMA eligibility never implies INA/AFA | Passed |
| TC-P6-002 | 6 | Unit | Eligibility Rules | Gender/marital rules (incl. male divorcee/widower ban, female OTA-only, issueless widow/divorcee), nationality, final year, CPL, custom cycles | All official rules & dynamic notification configs pass | Passed |
| TC-P6-003 | 6 | Component | CdsPage & Calculator | All 8 tabs render accurate verified rules; calculator handles empty/populated/reset flows | Accurate 300/200 written vs 600/400 combined; URN/CAF steps; independent academy cards | Passed |
| TC-P7-001 | 7 | Unit | Math Syllabus & Utils | 6 branches, 42 unique codes/slugs, 42 authored / 0 planned; `gcd`, `lcm`, `isPrime`, `solveQuadratic`, `computeCentralTendency` | All calculations & boundary throws verified | Passed |
| TC-P7-002 | 7A | Content QA | All 42 Chapters (20 Parts) | All 42 authored chapters checked for all 20 parts, 378 unique question IDs, valid keys (`A..D`), valid `recommendedNext` slugs, zero fake PYQs | 42/42 chapters complete; 378/378 unique questions verified | Passed |
| TC-P7-003 | 7 | Component | Math Academy & Scoring | Branch filtering, `42 / 42` honest counter, local Mark Revised, `MathTestRunner` with 2 correct + 1 wrong + 1 cleared + 1 blank (`evaluateTestAttempt`) | Score `1.67 / 5`, Accuracy `66.67%`, unanswered penalty `0` | Passed |
| TC-P7-004 | 7A | Component | Formulas & Mixed Test | `/mathematics/formulas` and `/mathematics/mixed-test` (12 Qs, 2/branch, `15:00` timer) | Both routes render cleanly | Passed |
| TC-P8-001 | 8A | Unit | English Syllabus & Scoring | 4 branches, 30 unique codes/slugs, valid prereqs, 30 authored / 0 planned (100% every branch); `100/120` marks & `1/3` neg marking | Score `2.22 / 4.17`, accuracy `75%`, unanswered penalty `0` | Passed |
| TC-P8-002 | 8A | Content QA | All 30 English Chapters (20 Parts) | All 30 chapters verified against inventory, 20 parts present, 270 unique `original_practice` IDs, valid keys/links, zero draft phrasing, zero fake PYQs | 30/30 complete; 270/270 unique questions verified | Passed |
| TC-P8-003 | 8A | Component | English Test & Weak Areas | Branch tabs, `30 / 30` honest counter, `0 verified PYQs`, `EnglishTestRunner` (`100/120` marking + clear + blank), no infinite loop (`REP-008`) | Score `1.39 / 4.17`, accuracy `66.67%`, Mark Revised persisted | Passed |
| TC-P8-004 | 8 | Component | Vocabulary Lab | Add validation, custom word add, `localStorage` persistence, filter, spaced revision (`+7d` Mastered), delete | All CRUD & revision status flows pass | Passed |
| TC-P8-005 | 8A | Component | Rule Sheets & Mixed Test | `/english/rules` (30 chapters) and `/english/mixed-test` (30 Qs, `30:00` timer) | Both routes render cleanly | Passed |
| TC-P9-001 | 9 | Unit | GK Syllabus & Daily Rotation | 11 branches, 36 unique codes/slugs (33 official / 3 supp.), 17 CA categories, valid prereqs; `100/120` unrounded scoring & deterministic daily indices | Score `2.22 / 4.17`, accuracy `75%`, deterministic unique 10-Q daily rotation | Passed |
| TC-P9-002 | 9 | Content QA | All 36 GK Chapters (20 Parts) | All 36 chapters verified against inventory, 20 parts present, 360 unique `original_practice` IDs, matching `syllabusCode`/`branch`, valid links, zero draft phrasing, zero fake PYQs | 36/36 complete; 360/360 unique Qs; 120-Q & 100-Q mock samplers unique | Passed |
| TC-P9-003 | 9 | Component | GK Academy & Chapter Runner | `36 / 36` counter, 120-Q/100-mark disclosure, branch tab & search filter, Bookmark/Mark Revised/Notes local persistence, `GkTestRunner` (`100/120` marking + clear + blank) | Score `1.39 / 4.17`, accuracy `66.67%`, notes saved in `localStorage` | Passed |
| TC-P9-004 | 9 | Component | Current Affairs Hub | Static/local disclaimer + `Last Verified: 2026-12-22`, required-field & `https://` URL validation, add/persist/delete manual verified entry | All validation & CRUD flows pass | Passed |
| TC-P9-005 | 9 | Component | Full Mock (120/100), Daily & Notes | `/gk/mock-test` toggle (`0/120` ↔ `0/100`), `/gk/daily` (`0/10`), `/gk/quick-notes` | All routes render cleanly | Passed |
| TC-P10-001 | 10 | Unit | Shared Defence & CA Schemas | 10 unique Defence IDs/slugs + 2 linked Phase 9 GK; rank/institution/exercise/glossary directories; honest `Incomplete Coverage` monthly magazine builder | All counts, HTTPS URLs & incomplete flags pass | Passed |
| TC-P10-002 | 10 | Component | Current Affairs Academy | 18-field schema, valid GK/Defence cross-links, 4 unique MCQ IDs, 17 nav tabs, static-DB disclaimer, Monthly Magazine `Incomplete Coverage`, Quiz (`100/120` scoring), manual HTTPS entry CRUD | Score `1.39`, accuracy `66.67%`, full CRUD/validation pass | Passed |
| TC-P10-003 | 10 | Content QA & Component | Defence Knowledge Academy | 10/10 20-part chapters, 100 unique `original_practice` Qs, zero fake PYQs, reused `GK-DF-001/002` links, Bookmark/Revised/Notes, Rank Tool, Glossary, Exercises & 100-Q Quiz | Score `1.39`, all 5 directory/tool routes render cleanly | Passed |
| TC-P10B-001 | 10B | Component & Perf | `RouteBoundary` & Lazy Routes | Accessible `role="status"` fallback, `RouteErrorBoundary` catch & retry recovery, static check that `App.tsx` lazy-loads all 11 major route modules (zero eager academy imports) | Fallback/retry/static lazy assertions pass | Passed |
| TC-P10B-002 | 10B | Build Audit | Vite Production Chunks | Verify `dist/index.html` preloads ZERO academy chunks, entry < 700 kB raw / < 250 kB gzip, every academy chunk < 250 kB gzip, `0` Rollup warnings | Entry `37.97 kB` (`11.79 kB` gzip); boot JS `229.27 kB` (`71.54 kB` gzip); max academy `106.44 kB` gzip | Passed |
| TC-E2E-001 | 29 | E2E | Journey 1 | Register -> Login -> Dashboard -> Logout -> Guard | Protected route redirects to login after logout | Planned |
| TC-E2E-002 | 29 | E2E | Journey 2 | Maths chapter -> lesson -> practice -> chapter test | Progress persisted across page reload | Planned |
| TC-E2E-003 | 29 | E2E | Journey 3 | Mock test flow with mark-for-review & scoring | Exact negative-marked score & history saved | Planned |
| TC-E2E-004 | 29 | E2E | Journey 4 | SSB OIR/Psychology exercise save | Response & count saved in DB | Planned |
| TC-E2E-005 | 29 | E2E | Journey 5 | Study planner goal -> schedule -> complete | Dashboard reflects updated study stats | Planned |
| TC-E2E-006 | 29 | E2E | Journey 6 | Bookmark -> Note -> Revision task complete | Saved status verified after reload | Planned |
