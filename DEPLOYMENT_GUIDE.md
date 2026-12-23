# CDS Warrior Academy — Deployment & Local Setup Guide

**Last Updated:** 2026-12-22

---

## 1. Local Environment (Windows)

### Existing Installations Detected
- Node.js: `E:\nodejs` (`node.exe`, `npm.cmd`, `npx.cmd`)
- Git: `E:\Git\cmd\git.exe`
- GitHub CLI: `E:\GitHub CLI`
- PostgreSQL 17: `E:\PostgreSQL\17\bin\psql.exe`

### Required Environment Variables (`.env`)
Copy `.env.example` to `.env` (never commit `.env`):
- `NODE_ENV=development`
- `PORT=4000`
- `WEB_ORIGIN=http://localhost:5173`
- `DATABASE_URL=postgresql://<user>:<password>@localhost:5432/cdsima_dev`
- `TEST_DATABASE_URL=postgresql://<user>:<password>@localhost:5432/cdsima_test`
- `SESSION_SECRET=<strong-random-32+-char-secret>`
- `AI_PROVIDER=` *(optional — leave blank to disable AI endpoints cleanly)*
- `AI_API_KEY=` *(optional — server-side only)*

### Local Database Provisioning (Manual / Verified)
```sql
CREATE DATABASE cdsima_dev;
CREATE DATABASE cdsima_test;
```

### PATH Alignment Note (`ENV-001`)
Machine/User `PATH` currently references `C:\Program Files\nodejs` and `C:\Program Files\Git\cmd`. Either invoke executables directly via `E:\nodejs\...` or update `PATH` manually when desired (no automatic system PATH edits performed).

---

## 2. Production Build & Deployment Checklist

1. Ensure `.env` production secrets are injected via platform secret manager (never committed).
2. Run `npm ci` in CI/CD.
3. Run `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build`.
4. Back up PostgreSQL before running forward migrations (`pg_dump`).
5. Apply migrations (`npm run db:migrate`).
6. Serve `apps/api` behind HTTPS reverse proxy (Nginx / Caddy / managed PaaS) with `Secure` session cookies enabled.
7. Serve `apps/web/dist` via CDN or static host with SPA fallback routing to `index.html`.
8. Configure automated daily PostgreSQL backups and retention verification.
9. Verify `/api/health` returns `200 OK` after deployment.
