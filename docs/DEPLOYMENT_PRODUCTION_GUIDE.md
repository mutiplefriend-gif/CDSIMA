# CDSIMA — Production Deployment & Operations Guide

**Project:** `E:\PROJECTS\CDSIMA`  
**Stack:** React + Vite (`@cdsima/web`), Express + TypeScript (`@cdsima/api`), Mongoose ODM, MongoDB Replica Set (`rs0`)

> **Safety Notice:** Do not deploy publicly or provision paid infrastructure without explicit authorization. Never commit `.env` or real credentials.

---

## 1. Required Production Environment Variables

| Variable | Production Requirement |
|---|---|
| `NODE_ENV` | `production` |
| `PORT` | Backend listening port (e.g., `4000`, behind reverse proxy) |
| `WEB_ORIGIN` | Exact HTTPS frontend origin (e.g., `https://cdsima.example.com`) |
| `MONGODB_URI` | Authenticated, TLS-enabled replica-set URI pointing to production DB |
| `SESSION_SECRET` | Cryptographically random 32+ character secret |
| `AI_PROVIDER` | Optional: `gemini` or `openai` (leave blank if unused → API returns `503 AI_NOT_CONFIGURED`) |
| `AI_API_KEY` | Optional: Server-side API key (never exposed to browser) |

---

## 2. MongoDB Production Hardening

1. **Always run as a replica set** (minimum 3 nodes in production for HA; single-node `rs0` is for local development only).
2. Enable **`security.authorization: enabled`** with a least-privilege application user (`readWrite` on `cdsima` only).
3. Enable **TLS** (`net.tls.mode: requireTLS`) and restrict `bindIp` to private VPC/loopback interfaces.
4. Schedule automated encrypted daily snapshots / `mongodump --oplog` backups to separate storage and periodically test restores.
5. Run index initialization during release:
   ```powershell
   npm run db:init-indexes
   ```

---

## 3. Build & Startup

```powershell
$env:Path = "E:\nodejs;$env:Path"
Set-Location -LiteralPath 'E:\PROJECTS\CDSIMA'
npm run typecheck
npm run lint
npm run build
npm --workspace @cdsima/api run start
```

- Serve `apps/web/dist/` over HTTPS via Nginx/Caddy/CDN with SPA fallback to `index.html`.
- Reverse-proxy `/api/*` to the Node API server (`http://127.0.0.1:4000`).
- Ensure `Secure`, `HttpOnly`, and `SameSite=Lax` cookies work automatically (`NODE_ENV=production` enables `secure: true` on `cdsima_sid`).

---

## 4. Logging, Monitoring & Health Checks

- **Liveness / Readiness probe:** `GET /api/health`
  - Returns `200` (`db: "connected"`) when healthy.
  - Returns `503` (`db: "disconnected"`) when MongoDB is unreachable.
- **Request tracing:** Every response includes `x-request-id`.
- **Credential safety:** `redactMongoUri()` strips usernames/passwords from startup logs; API error responses never leak connection strings, stack traces, or collection names.

---

## 5. Production Smoke-Test Checklist

1. `GET /api/health` returns `200` and `db: "connected"`.
2. `GET /api/ai/status` accurately reports AI configuration state.
3. `GET /api/search?q=OIR` returns genuine indexed results with zero answer keys leaked.
4. Register → login → profile update → logout → login confirms persistent MongoDB storage.
5. Unauthenticated request to `/api/users/profile`, `/api/dashboard/summary`, `/api/platform/admin/users` returns `401`.
6. Non-admin request to `/api/platform/admin/resources` returns `403`.


---

## 6. Google Gemini AI Mentor Configuration (Optional)

To enable real AI responses on `/mentor` (`POST /api/ai/chat`), configure **server-side only** in `E:\PROJECTS\CDSIMA\.env` (never use `VITE_` prefixes or put keys in frontend code):

```env
AI_PROVIDER=gemini
AI_API_KEY=<YOUR_GOOGLE_AI_STUDIO_API_KEY>
# Optional override (default: gemini-2.0-flash)
AI_MODEL=gemini-2.0-flash
```

Restart the API server after updating `.env`. Verify:
- `GET http://localhost:4000/api/ai/status` returns `configured: true`, `provider: "gemini"`, `model: "gemini-2.0-flash"` (never includes the key).
- The API authenticates strictly via the `x-goog-api-key` HTTP header (never query string `?key=...`).
- Invalid keys (`401`/`403`), quota limits (`429`), timeouts (`504`), and network failures (`503`) return safe JSON error codes without leaking credentials.
