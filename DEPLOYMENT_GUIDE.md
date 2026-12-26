# CDS Warrior Academy — Production Deployment & Operations Guide

**Last Updated:** 2026-12-26 (Phase 6 Final)

---

## 1. Prerequisites & Runtime Versions

- **Node.js**: `>=20.0.0` (verified locally on `v26.13.0`, installed at `E:\nodejs`)
- **npm**: bundled with Node.js (workspaces enabled)
- **MongoDB**: MongoDB 6+/7+ **replica set (`rs0`)** required for multi-document ACID transactions (local single-node `rs0` or MongoDB Atlas cluster)
- **Browser for E2E**: Google Chrome, Microsoft Edge, or Playwright Chromium (`npx playwright-core install chromium`)

---

## 2. Environment Variables (`.env`)

Copy `.env.example` to `.env` (never commit `.env` or secrets):

| Variable | Required | Description |
|---|---|---|
| `NODE_ENV` | Yes | `development`, `test`, or `production` (`production` enables `Secure` cookies & `trust proxy`) |
| `PORT` | Yes | API server port (default `4000`) |
| `WEB_ORIGIN` | Yes | Exact allowed frontend origin for CORS & CSRF Origin/Referer guard (e.g. `https://cdsima.example.com`) |
| `MONGODB_URI` | Yes | MongoDB replica-set URI (e.g. `mongodb+srv://<user>:<pass>@<cluster>/cdsima?retryWrites=true&w=majority`) |
| `TEST_MONGODB_URI` | For tests | Disposable test database URI — **must** target `cdsima_test` |
| `SESSION_SECRET` | Yes | Cryptographically random secret (`>=32` characters) for HMAC-SHA256 session cookie signing |
| `AI_PROVIDER` | Optional | `gemini` (default model `gemini-2.0-flash`) or `openai`; leave blank to disable AI Mentor cleanly (`503 AI_NOT_CONFIGURED`) |
| `AI_API_KEY` | Optional | Server-side API key (never exposed to frontend) |
| `AI_MODEL` | Optional | Override default AI model name |
| `VITE_API_TARGET` | Optional | Vite dev proxy target (defaults to `http://localhost:4000`; used by `npm run test:e2e`) |

---

## 3. Local Development Setup

```bash
npm install
npm run build
npm run db:init-indexes
npm run db:seed-demo   # Optional idempotent demo data seed
npm run dev            # Runs @cdsima/shared watch, API (:4000), and Web (:5173/CDSIMA/)
```

### Admin / Editor Account Setup
Public registration (`POST /api/auth/register`) always forces `role: 'aspirant'`. To promote a trusted user to `editor` or `admin`, update the user's `role` field directly in MongoDB (`users` collection) using least-privilege operator access, or use an existing `admin` account via the Admin CMS (`PATCH /api/platform/admin/users/:id/role`).

---

## 4. Verification & Test Commands

```bash
npm run build              # Builds @cdsima/shared, @cdsima/api, and @cdsima/web
npm run typecheck          # Strict TypeScript check across all 3 workspaces
npm run lint               # ESLint with --max-warnings=0
npm test                   # Unit tests (shared + api + web)
npm run test:integration   # Live MongoDB rs0 replica-set integration suite (cdsima_test)
npm run test:e2e           # Permanent Playwright Chromium E2E suite (cdsima_test + live API/Web)
npm audit                  # Dependency vulnerability audit
```

---

## 5. Production Build & Deployment Checklist

1. Provision a **MongoDB Atlas** cluster (or self-hosted replica set) with TLS, authentication, IP allowlist, and automated daily snapshots.
2. Configure all required environment variables in your hosting platform's secret manager. Never commit `.env`.
3. Install dependencies reproducibly: `npm ci`.
4. Run full verification gates: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.
5. Run idempotent index initialization before traffic cutover: `npm run db:init-indexes`.
6. **API (`apps/api`)**: Start with `npm --workspace @cdsima/api run start` (`node dist/server.js`) behind an HTTPS reverse proxy (Nginx / Caddy / managed PaaS). Configure health probe on `GET /api/health` (`200 OK` when DB connected, `503` when degraded).
7. **Frontend (`apps/web/dist`)**: Serve built static files with **SPA fallback routing** to `index.html` (under the `/CDSIMA/` base path or updated `base` in `apps/web/vite.config.ts`). Reverse-proxy `/api/*` to the API origin (or configure matching `WEB_ORIGIN` + HTTPS `SameSite=Lax; Secure` cookies).
8. Verify graceful shutdown (`SIGTERM`/`SIGINT` drains HTTP connections and closes MongoDB cleanly).
9. Post-deploy smoke test: check `/api/health`, register/login, refresh a nested SPA route (e.g. `/CDSIMA/mathematics`), and verify cookies have `HttpOnly`, `Secure`, `SameSite=Lax`.

---

## 6. MongoDB Backup, Restore & Rollback

### Backup (Recommended via `mongodump`)
```bash
mongodump --uri="$MONGODB_URI" --archive="cdsima-$(date +%Y%m%d-%H%M%S).archive.gz" --gzip
```
*(Or enable MongoDB Atlas Continuous Cloud Backup / Point-in-Time Recovery.)*

### Restore (NEVER restore test dumps over production)
```bash
# Always verify restoration into an isolated database first
mongorestore --uri="$TEST_MONGODB_URI" --archive="cdsima-backup.archive.gz" --gzip --nsFrom="cdsima.*" --nsTo="cdsima_test_restore.*"
```
After restoration, verify document counts match source collections and run `npm run db:init-indexes`.

### Rollback Procedure
1. Revert the deployed API and Web artifacts to the previous known-good release tag/build.
2. Because schema additions in CDSIMA are additive/backward-compatible (`$set` with safe defaults), existing documents remain readable without destructive rollbacks.
3. If data corruption occurred, restore from the pre-deploy archive into a staging DB, verify integrity, then swap traffic.

---

## 7. Known External Limitations

- **Live Deployment**: No external hosting credentials (Render/Railway/Fly/Vercel/Atlas) are stored in this repository; live cloud deployment must be triggered by the repository owner with their own credentials.
- **Official UPSC PYQs & Live Current Affairs**: No official UPSC PYQs or live news API feeds are bundled. Import verified questions and Current Affairs entries via the Admin CMS (`/admin`).
- **Dependency Major-Version Advisories**: `npm audit` currently flags 15 advisories requiring major-version upgrades (`react-router-dom` v7, `zod` v4, and dev-only `vitest` v5 / `jsdom` v31). Do not run `npm audit fix --force` blindly; schedule major upgrades carefully as a standalone maintenance PR.

---

## 8. Troubleshooting

- **`503 DATABASE_UNAVAILABLE`**: Verify MongoDB is running as replica set `rs0` and `MONGODB_URI` is reachable.
- **`403 CSRF_ORIGIN_MISMATCH`**: Confirm `WEB_ORIGIN` matches the exact browser origin (scheme + host + port).
- **`429 RATE_LIMITED`**: Dedicated rate limiters protect `/api/health` (60/min), `/api/auth/login|register` (30/15min), `/api` reads (300/min), and `/api` writes (120/min). Wait for `Retry-After` seconds and retry.
- **E2E browser not found**: Install Chromium via `npx playwright-core install chromium` or set `CHROME_PATH`.
