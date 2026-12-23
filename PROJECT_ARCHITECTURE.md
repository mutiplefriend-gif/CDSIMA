# CDS Warrior Academy — Project Architecture

**Status:** Updated with Phase 10B Code Splitting  
**Last Updated:** 2026-12-23

---

## 1. Architectural Style

Modular **monorepo** using npm workspaces separating presentation, API/business logic, database migrations/seeds, shared contracts, and automated E2E tests:

- **`apps/web`** — React + TypeScript + Vite + Tailwind CSS + React Router + Recharts SPA.
- **`apps/api`** — Node.js + Express + TypeScript REST API with Zod validation, session-based auth, RBAC, centralized error handling, and parameterized PostgreSQL access (`pg`).
- **`packages/shared`** — Shared TypeScript types, enums, constants, scoring formulas, and Zod validation schemas shared between `apps/web` and `apps/api` (prevents drift).
- **`database/`** — Versioned forward/rollback SQL migrations, seed runners (strictly separating structural taxonomy seeds from verified content seeds), and schema documentation checks.
- **`tests/e2e/`** — Playwright browser automation tests covering all 6 core user journeys and responsive viewports.
- **`.github/workflows/`** — GitHub Actions CI pipeline.

> **Why `pg` + versioned SQL migrations?** Matches the explicit PostgreSQL 17 relational architecture requirement with maximum transparency, explicit foreign keys/constraints/indexes, zero ORM magic hiding SQL injection or slow queries, and full testability against a separate PostgreSQL test DB.

---

## 2. Folder Structure

```text
E:\PROJECTS\CDSIMA\
├── .github/
│   └── workflows/
│       └── ci.yml
├── apps/
│   ├── api/
│   │   ├── src/
│   │   │   ├── config/          # env parsing, db pool, session, logger, ai config
│   │   │   ├── middleware/      # auth, rbac, validate, errorHandler, rateLimit, requestId
│   │   │   ├── modules/
│   │   │   │   ├── auth/
│   │   │   │   ├── users/
│   │   │   │   ├── curriculum/  # subjects, modules, chapters, topics, lessons
│   │   │   │   ├── questions/   # practice bank, PYQs, options, explanations
│   │   │   │   ├── tests/       # mock test engine, attempts, scoring
│   │   │   │   ├── ssb/         # OIR, PPDT, TAT, WAT, SRT, SD, GTO, Interview, OLQs
│   │   │   │   ├── currentAffairs/
│   │   │   │   ├── defence/
│   │   │   │   ├── fitness/
│   │   │   │   ├── medical/
│   │   │   │   ├── ima/
│   │   │   │   ├── planner/
│   │   │   │   ├── revision/    # notes, flashcards, spaced repetition, bookmarks
│   │   │   │   ├── analytics/
│   │   │   │   ├── resources/
│   │   │   │   ├── notifications/
│   │   │   │   ├── search/
│   │   │   │   ├── admin/       # CMS CRUD, versioning, audit logs
│   │   │   │   ├── ai/          # real LLM adapter (fails honestly if unconfigured)
│   │   │   │   └── qa/          # testing & health status endpoint (non-sensitive)
│   │   │   ├── app.ts           # Express app factory (exported for Supertest)
│   │   │   └── server.ts        # HTTP entrypoint with graceful shutdown
│   │   ├── tests/
│   │   │   ├── unit/
│   │   │   ├── integration/
│   │   │   └── helpers/
│   │   ├── package.json
│   │   └── tsconfig.json
│   └── web/
│       ├── public/
│       ├── src/
│       │   ├── app/             # router, providers, route guards
│       │   ├── components/
│       │   │   ├── ui/          # Button, Card, Input, Modal, Badge, Table, Tabs, Toast
│       │   │   ├── layout/      # AppShell, Sidebar, TopBar, Breadcrumbs, MobileNav
│       │   │   ├── charts/      # Recharts wrappers with empty states
│       │   │   └── feedback/    # ErrorBoundary, EmptyState, LoadingState
│       │   ├── features/        # Feature slices mirroring backend modules
│       │   ├── hooks/
│       │   ├── lib/             # apiClient, auth helpers, formatting
│       │   ├── styles/          # Tailwind CSS + defence-academy design tokens
│       │   ├── test/            # Vitest + RTL setup
│       │   └── main.tsx
│       ├── index.html
│       ├── package.json
│       ├── tailwind.config.ts
│       ├── tsconfig.json
│       └── vite.config.ts
├── packages/
│   └── shared/
│       ├── src/
│       │   ├── schemas/         # Zod schemas
│       │   ├── types/           # Shared DTOs & enums
│       │   ├── scoring/         # Pure CDS marking/scoring engine (95%+ coverage target)
│       │   ├── eligibility/     # Pure eligibility evaluation helper
│       │   └── index.ts
│       ├── package.json
│       └── tsconfig.json
├── database/
│   ├── migrations/              # 001_initial_schema.sql, etc.
│   ├── seeds/                   # Idempotent taxonomy & verified starter seeds
│   └── scripts/                 # migrate.ts, rollback.ts, seed.ts, verify-test-db.ts
├── tests/
│   └── e2e/                     # Playwright specs (journeys 1-6 + responsive checks)
├── .env.example
├── .gitignore
├── eslint.config.js
├── package.json                 # npm workspaces root
├── tsconfig.base.json
└── [15 required root markdown docs]
```

---

## 3. High-Level Request Flow

```mermaid
flowchart LR
    Browser["React SPA (Vite + TS)"] -->|"HTTPS / JSON + HttpOnly Cookie"| API["Express REST API"]
    API --> MW["Helmet + CORS + Rate Limit + Request ID"]
    MW --> Auth["Session Auth & RBAC Middleware"]
    Auth --> Val["Zod Input Validation"]
    Val --> Service["Domain Module Service"]
    Service --> Pool["PostgreSQL 17 Pool (parameterized SQL)"]
    Service --> AI["Configured AI Provider (optional)"]
    MW -.-> Err["Centralized Error Handler (safe responses)"]
```

---

## 4. Authentication, Authorization & Security Architecture

- **Password Storage:** `bcryptjs` (cost factor 12) or Argon2id; plaintext passwords never logged or persisted.
- **Sessions:** `express-session` backed by PostgreSQL (`connect-pg-simple`) using `HttpOnly`, `SameSite=Lax`, `Secure` (in production HTTPS) cookies. Session secret strictly loaded from `SESSION_SECRET` env var.
- **CSRF Mitigation:** `SameSite=Lax` cookies + `Origin`/`Referer` verification middleware on state-changing requests (`POST`, `PUT`, `PATCH`, `DELETE`).
- **RBAC:** Roles stored in `roles` table (`aspirant`, `editor`, `admin`) enforced exclusively on backend route handlers.
- **Input Validation & SQL Safety:** Every request `body`, `query`, and `params` parsed via Zod. 100% parameterized queries (`$1, $2, ...`) — zero string concatenation.
- **XSS Protection:** React auto-escaping + strict Content Security Policy via `helmet` + server-side sanitization for rich educational markdown/HTML before storage and rendering.
- **Rate Limiting:** `express-rate-limit` on `/api/auth/*`, `/api/ai/*`, and global `/api/*`.
- **Error Handling:** Typed `AppError` hierarchy; stack traces logged server-side only, never returned to clients.
- **AI Transparency:** `/api/ai/*` checks for real API key configuration (`AI_API_KEY` + `AI_PROVIDER`). If unset, returns HTTP `503` with `{ code: "AI_NOT_CONFIGURED" }`. Zero simulated AI responses.

---

## 5. Design System & Visual Direction

| Token | Value | Usage |
|---|---|---|
| Deep Navy (`--navy-900`) | `#0F1E36` | Primary sidebar, headers, key brand surfaces |
| Navy Slate (`--navy-700`) | `#1E3A5F` | Secondary headers, active nav states |
| Olive Green (`--olive-700`) | `#3F4F3A` | Defence accents, completion indicators, SSB badges |
| Olive Soft (`--olive-100`) | `#EEF2EC` | Subtle callout backgrounds |
| Surface White (`--surface-0`) | `#FFFFFF` | Cards, reading canvases |
| Neutral Canvas (`--surface-50`) | `#F5F6F8` | App background |
| Neutral Grey (`--ink-600`) | `#4B5563` | Secondary text (WCAG AA compliant) |
| Restrained Orange (`--accent-600`) | `#D96B27` | Action highlights, exam countdown urgency, review flags |

Typography: `Inter` (UI & prose) + `JetBrains Mono` (formulas, code, timers, IDs).  
Accessibility: Minimum WCAG AA contrast, keyboard navigation, focus rings, ARIA labels, `prefers-reduced-motion`.

---

## 6. CDS Scoring Engine Architecture (Pure Shared Package)

Official CDS Written Examination marking rules (subject to verification per active UPSC notification):

| Paper | Academy | Max Marks | Questions (Typical) | Duration | Correct | Wrong (1/3 penalty) | Unattempted |
|---|---|---|---|---|---|---|---|
| English | IMA, INA, AFA, OTA | 100 | 120 | 120 min | `+100/120` (~0.8333) | `-1/3 * (100/120)` | 0 |
| General Knowledge | IMA, INA, AFA, OTA | 100 | 120 | 120 min | `+100/120` (~0.8333) | `-1/3 * (100/120)` | 0 |
| Elementary Mathematics | IMA, INA, AFA | 100 | 100 | 120 min | `+1.0` | `-1/3` (~0.3333) | 0 |

Each `tests` record stores explicit `total_marks`, `total_questions`, `negative_marking_factor`, and `duration_seconds` so historical/custom tests remain immutable and accurately scored.

---

## 7. Performance & Scalability Strategy

- Route-level `React.lazy()` code splitting in `apps/web`.
- Server-side pagination on all list endpoints (questions, PYQs, current affairs, audit logs, users).
- Targeted B-tree and GIN full-text search indexes in PostgreSQL.
- No N+1 query loops — aggregate analytics using SQL window functions / CTEs.
- Compression + static asset caching headers in production.
