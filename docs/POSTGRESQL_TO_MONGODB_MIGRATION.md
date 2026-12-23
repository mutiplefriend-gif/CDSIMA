# CDSIMA — PostgreSQL to MongoDB Migration Summary

**Migration Date:** 2026-12-23  
**Project Root:** `E:\PROJECTS\CDSIMA`  
**Target Engine:** Local MongoDB Community Server (Mongoose ODM, single-node replica set `rs0`)

---

## 1. What Changed

| Layer | Previous (PostgreSQL) | Current (MongoDB) |
|---|---|---|
| Driver / ODM | `pg`, `@types/pg` | `mongoose` (uninstalled `pg` & `@types/pg`) |
| Env Config | `DATABASE_URL`, `TEST_DATABASE_URL` | `MONGODB_URI`, `TEST_MONGODB_URI` (same `_test` safety guard) |
| Connection Manager | `apps/api/src/config/db.ts` (`pg.Pool`) | `connectMongo`, `disconnectMongo`, `checkDbConnection` (`admin().ping()`), `withMongoTransaction`, `redactMongoUri` |
| Schema & Indexes | `database/migrations/001..008*.sql` (preserved read-only) | `apps/api/src/db/models.ts` (48 Mongoose models, explicit collection names, compound/unique/partial-unique/TTL indexes) + `apps/api/src/db/initIndexes.ts` |
| Error Handling | PG SQLSTATE codes (`23505`, `57P01`, `0800x`) | MongoDB error names/codes (`11000`/`11001`, `MongoServerSelectionError`, `MongoNetworkError`, `10107`, etc.) |
| Session Store | `PgSessionStore` | `MongoSessionStore` (`sessions` collection with TTL index on `expireDate`) |
| Repositories | 9 `Pg*Repository` classes | 9 `Mongo*Repository` classes preserving identical interfaces & DTO contracts |
| Server Bootstrap | `pg.Pool` created synchronously | `connectMongo()` with graceful degraded startup (`503` on DB routes) & clean disconnect on `SIGINT`/`SIGTERM` |
| Frontend (`apps/web`) | HTTP JSON API consumer | **Unchanged** — zero PG coupling |
| Shared (`packages/shared`) | Pure Zod schemas & domain logic | **Unchanged** — zero PG coupling |

---

## 2. Preserved Safety & Security Boundaries

- **Original PostgreSQL untouched:** `C:\Program Files\PostgreSQL\17\data` and all `database/migrations/*.sql` + `.down.sql` files are preserved read-only.
- **Hidden answer keys:** `question_answers` remains in a separate collection; `oir_questions` explicitly excludes `correctOption` and `explanation` before submission.
- **Single active attempt enforcement:** Partial unique indexes (`partialFilterExpression: { status: 'in_progress' }`) on `test_attempts`, `ssb_psychology_attempts`, `ssb_gto_attempts`, and `ssb_interview_attempts`.
- **Transactional atomicity:** `withMongoTransaction` wraps registration, password change + session revocation, mock-test start/save/submit, OIR/PPDT/Psychology/GTO/Interview lifecycles, PIQ draft revision & finalization, and admin CMS + audit log creation.
- **No credential leakage:** `redactMongoUri` strips usernames/passwords from logs; `errorHandler` maps connectivity errors to safe `503 DATABASE_UNAVAILABLE` JSON.
- **No Git used.**

---

## 3. Runtime Verification Status

- Unit, schema, API contract, security, and frontend tests run cleanly without connecting to a live MongoDB server.
- **Live MongoDB integration tests** require enabling replica set `rs0` on the local Windows MongoDB Community Server (see [LOCAL_MONGODB_WINDOWS_SETUP.md](file:///E:/PROJECTS/CDSIMA/docs/LOCAL_MONGODB_WINDOWS_SETUP.md)).
