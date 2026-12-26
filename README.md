# CDS Warrior Academy (CDSIMA)

Complete full-stack preparation ecosystem for the **UPSC Combined Defence Services (CDS)** written examination, **Services Selection Board (SSB)** 5-day selection process, Physical Fitness, Medical Awareness, and **Indian Military Academy (IMA)** readiness.

---

## Tech Stack

- **Monorepo**: npm workspaces (`packages/shared`, `apps/api`, `apps/web`)
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, React Router, Lucide Icons, Recharts
- **Backend**: Node.js (`>=20`), Express 4, TypeScript, Zod, Helmet, CORS, `express-rate-limit`
- **Database**: MongoDB **replica set (`rs0`)** with Mongoose 9 (63 models, ACID transactions, TTL sessions, compound & text indexes)
- **Testing**: Vitest (unit & live MongoDB replica-set integration), Playwright Core (Chromium E2E)

---

## Quick Start (Local Development)

### Prerequisites
- Node.js `>=20.0.0`
- MongoDB 6+/7+ running as replica set `rs0` (required for transactions)
- Google Chrome, Microsoft Edge, or Playwright Chromium (`npx playwright-core install chromium`)

### Setup
```bash
cp .env.example .env      # Configure MONGODB_URI, TEST_MONGODB_URI, SESSION_SECRET
npm install
npm run build
npm run db:init-indexes   # Idempotent index initialization
npm run db:seed-demo      # Idempotent authored practice & guide seed
npm run dev               # Shared watch + API (:4000) + Web (:5173/CDSIMA/)
```

---

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start shared watcher, API server, and Vite dev server |
| `npm run build` | Build `@cdsima/shared`, `@cdsima/api`, and `@cdsima/web` |
| `npm run typecheck` | Run strict `tsc --noEmit` across all workspaces |
| `npm run lint` | Run ESLint with `--max-warnings=0` |
| `npm test` | Run unit tests across shared, API, and web |
| `npm run test:integration` | Run live MongoDB `rs0` integration tests (`cdsima_test`) |
| `npm run test:e2e` | Run permanent Playwright Chromium E2E suite (`cdsima_test`) |
| `npm run db:init-indexes` | Create/verify all MongoDB indexes idempotently |
| `npm run db:seed-demo` | Seed authored practice/SSB/fitness/resource records idempotently |
| `npm audit` | Inspect all dependency vulnerabilities |
| `npm audit --omit=dev` | Inspect production dependency vulnerabilities |

---

## Architecture & Modules

- **29 Core Sidebar Routes**: Home, Dashboard, CDS Examination, Mathematics, English, General Knowledge, Current Affairs, Defence Awareness, Previous Year Questions, Practice Questions, Mock Tests, SSB Preparation, OIR Practice, PPDT Practice, Psychology Tests, GTO Tasks, Personal Interview, Conference Preparation, Officer Like Qualities, Physical Fitness, Medical Awareness, IMA Academy, Indian Army Knowledge, Study Planner, Revision Centre, Performance Analytics, Resource Library, Notifications, Profile & Settings.
- **4 Extra Routes**: Global Search (`/search`), AI Mentor (`/mentor`), QA Dashboard (`/quality`), Admin CMS (`/admin`).
- **Persistence**: Authenticated user data (Math/English/GK progress, Vocabulary deck, Defence progress, Current Affairs personal entries/notes/bookmarks/revision/quiz stats, Profile document checklist, Planner, Revision, Fitness, SSB attempts, Mock attempts) is persisted in **MongoDB**. Guests retain local browser fallback with **idempotent, non-overwriting guest-to-account migration** that only clears guest storage after successful server sync.
- **Security**: `scrypt` password hashing, HMAC-SHA256 signed `HttpOnly` `SameSite=Lax` cookies (`Secure` in production), CSRF Origin/Referer guard, strict CORS, Helmet headers, server-side RBAC (`aspirant` / `editor` / `admin`), per-category rate limiters with structured `429` responses.

---

## Deployment & Operations

See [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) for production environment variables, MongoDB Atlas setup, SPA routing, `mongodump`/`mongorestore` backup & restore, rollback procedure, troubleshooting, and known external limitations.

See [e2e/README.md](e2e/README.md) for Playwright Chromium E2E configuration and artifacts.

---

## Known Content & External Limitations

- **Official UPSC PYQs**: Not bundled in the repository to uphold copyright and authenticity standards; import verified entries via `/admin`.
- **Live Current Affairs Feed**: No external news API is connected; verified entries are managed through `/admin` or manually recorded by users with primary `https://` sources.
- **Live Cloud Deployment**: Requires operator-provided hosting and MongoDB Atlas credentials.
