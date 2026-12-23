# CDS Warrior Academy — REST API Documentation

**Base URL (Local Dev):** `http://localhost:4000/api`  
**Format:** JSON (`Content-Type: application/json`)  
**Auth:** PostgreSQL-backed `HttpOnly` session cookie (`SameSite=Lax`)  
**Validation:** Strict Zod schema validation on `body`, `query`, and `params`.

---

## 1. Standard Error Response Shape

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human-readable safe message",
    "requestId": "req_...",
    "details": []
  }
}
```
Stack traces and database credentials are **never** returned.

---

## 2. Planned Route Groups

| Prefix | Auth Required | Key Endpoints |
|---|---|---|
| `/api/health` | No | `GET /` (API + PostgreSQL connectivity status) |
| `/api/auth` | Mixed | `POST /register`, `POST /login`, `POST /logout`, `GET /me`, `POST /change-password` |
| `/api/users` | Yes | `GET /profile`, `PATCH /profile`, `GET /export` |
| `/api/curriculum` | Yes | `GET /subjects`, `GET /subjects/:slug`, `GET /chapters/:slug`, `GET /topics/:syllabusCode`, `POST /progress` |
| `/api/questions` | Yes | `GET /` (paginated, filterable by subject/topic/year/source_type/difficulty), `GET /:id`, `GET /pyq/papers` |
| `/api/tests` | Yes | `GET /`, `GET /:id`, `POST /:id/attempts`, `PUT /attempts/:attemptId/answers`, `POST /attempts/:attemptId/submit`, `GET /attempts/:attemptId/result`, `GET /attempts/history` |
| `/api/ssb` | Yes | `GET /modules`, `GET /prompts`, `POST /practice`, `GET /practice`, `GET /olqs`, `POST /olqs/assess` |
| `/api/current-affairs` | Yes | `GET /` (date/category/search filters), `GET /:slug`, `GET /compilations/:period` |
| `/api/defence` | Yes | `GET /topics`, `GET /dictionary`, `GET /abbreviations`, `GET /organisations` |
| `/api/fitness` | Yes | `GET /plans`, `GET /records`, `POST /records`, `DELETE /records/:id`, `GET /summary` |
| `/api/planner` | Yes | `GET /plans`, `POST /plans`, `PATCH /plans/:id`, `GET /sessions`, `POST /sessions`, `PATCH /sessions/:id`, `DELETE /sessions/:id` |
| `/api/revision` | Yes | `GET /notes`, `POST /notes`, `PATCH /notes/:id`, `DELETE /notes/:id`, `GET /bookmarks`, `POST /bookmarks`, `DELETE /bookmarks/:id`, `GET /schedule`, `POST /schedule/:id/review` |
| `/api/analytics` | Yes | `GET /overview`, `GET /subjects`, `GET /tests`, `GET /weak-topics`, `GET /consistency` |
| `/api/resources` | Yes | `GET /` (subject/chapter/type/language/verified filters) |
| `/api/notifications` | Yes | `GET /`, `PATCH /:id/read`, `POST /read-all` |
| `/api/search` | Yes | `GET /?q=...&type=...` |
| `/api/ai` | Yes | `GET /status`, `POST /mentor` (returns `503 AI_NOT_CONFIGURED` if no real AI key is set) |
| `/api/admin` | `editor`/`admin` | CRUD for subjects/chapters/topics/lessons/questions/PYQs/CA/resources, `GET /users` (`admin`), `PATCH /users/:id/role` (`admin`), `GET /audit-logs` (`admin`) |
| `/api/qa` | `editor`/`admin` | `GET /summary` (reads real persisted quality/test metadata, zero fabricated numbers) |

Endpoint-level request/response schemas will be updated as each phase is implemented.
