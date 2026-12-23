# CDS Warrior Academy — PostgreSQL 17 Environment Audit (Phase 10C)

**Audit Timestamp:** 2026-12-23 00:18 IST  
**Mode:** **STRICTLY READ-ONLY DIAGNOSIS** — Zero repairs, moves, copies, deletions, service starts/stops, `initdb`, registry, or `PATH` changes executed.  
**Related Issue:** `ENV-003` (Open — awaiting explicit user approval before recovery).

---

## 1. Environment Summary

| Property | Measured Value |
|---|---|
| Operating System | Microsoft Windows 11 Home Single Language (`10.0.26300`, 64-bit) |
| Shell | Windows PowerShell 5.1 |
| Disk Free Space | `C:` **`136.88 GB` free** (`106.26 GB` used) • `E:` **`105.16 GB` free** (`10.84 GB` used) |
| Running `postgres` / `pg_ctl` Processes | **None** |
| TCP Port `5432` Listener | **None** |
| PostgreSQL `PATH` Entries | **None** (`0` entries) |
| `PG*` Environment Variables | **None** (`0` variables set) |
| Duplicate PostgreSQL Installs | **None** (`C:\Program Files (x86)\PostgreSQL` absent; `E:\PostgreSQL` contains only `17`) |
| CDSIMA `.env` Files | **Absent** (no `.env` in root, `apps/api`, or `apps/web`; only `.env.example` exists — zero credentials exposed) |

---

## 2. Installation Consistency Audit

| Component | Actual Path | Version | Exists | Status |
|---|---|---|---|---|
| `postgres.exe` | `C:\Program Files\PostgreSQL\17\bin\postgres.exe` (`9,996,920 B`) | `17.12` | Yes (C: only; **missing on E:**) | Locked behind on C: |
| `pg_ctl.exe` | `C:\Program Files\PostgreSQL\17\bin\pg_ctl.exe` (`142,456 B`) | `17.12` | Yes (C: only; **missing on E:**) | Locked behind on C: |
| `psql.exe` | `E:\PostgreSQL\17\bin\psql.exe` (`645,752 B`) & `E:\PostgreSQL\17\pgAdmin 4\runtime\psql.exe` (`645,752 B`) | `17.12` | Yes (E: only; **missing on C:**) | `bin\psql.exe` fails w/ `STATUS_DLL_NOT_FOUND`; `pgAdmin 4\runtime\psql.exe` self-contained |
| `pg_dump.exe` | `E:\PostgreSQL\17\bin\pg_dump.exe` (`626,808 B`) & `E:\PostgreSQL\17\pgAdmin 4\runtime\pg_dump.exe` (`626,808 B`) | `17.12` | Yes (E: only; **missing on C:**) | `runtime\` copy has core DLLs |
| `pg_restore.exe` | `E:\PostgreSQL\17\bin\pg_restore.exe` (`383,608 B`) & `E:\PostgreSQL\17\pgAdmin 4\runtime\pg_restore.exe` (`383,608 B`) | `17.12` | Yes (E: only; **missing on C:**) | `runtime\` copy has core DLLs |
| `initdb.exe` | `E:\PostgreSQL\17\bin\initdb.exe` (`255,608 B`) | `17.12` | Yes (E: only; **missing on C:**) | **Do NOT run** |
| Core runtime DLLs (12) | `C:\Program Files\PostgreSQL\17\bin\` (`libpq.dll`, `libssl-3-x64.dll`, `libcrypto-3-x64.dll`, `libiconv-2.dll`, `libintl-9.dll`, `zlib1.dll`, `liblz4.dll`, `libxml2.dll`, `libzstd.dll`, `icudt67.dll`, `icuin67.dll`, `icuuc67.dll`) | `17.12` / ICU `67` | Yes (**12 DLLs on C: only**) | Split from CLI tools |
| Remaining CLI/GUI DLLs (16) | `E:\PostgreSQL\17\bin\` (`icuio67.dll`, `icutu67.dll`, `libcurl.dll`, `libecpg*.dll`, `libpgtypes.dll`, `libxslt.dll`, `testplug.dll`, 8 `wx*3212u*.dll`) | `17.12` / ICU `67` | Yes (**16 DLLs on E: only**) | Missing the 12 core DLLs |
| `share` directory | `E:\PostgreSQL\17\share\` (`20` entries; `timezonesets/` = `13` files) | `17.12` | **Missing on C:** / Present on E: | **Direct cause of FATAL log error** |
| `data` directory | `C:\Program Files\PostgreSQL\17\data\` (`85.89 MB`) | `PG_VERSION = 17` | Yes (C: only; **absent on E:**) | Intact & cleanly shut down |

**Version Mismatch Check:** **None** — every inspected binary on both C: and E: is **`17.12`** (ICU **`67`** — note `icudt74`/`vcruntime140` are not used in this build or reside in Windows system dir).  
**Total `bin` File Count:** `14` files in `C:\Program Files\PostgreSQL\17\bin` (`2` exes + `12` DLLs); `54` files in `E:\PostgreSQL\17\bin`.

---

## 3. Root Cause (Evidence-Backed)

1. Original PostgreSQL `17.12` installation completed cleanly on **`2026-11-14 22:47:32`** at **`C:\Program Files\PostgreSQL\17`** (confirmed by `E:\PostgreSQL\17\installation_summary.log` and `E:\PostgreSQL\17\pg_env.bat`, both of which still reference `C:\Program Files\PostgreSQL\17`).
2. On **`2026-12-22` between `21:22` and `21:28` IST**, a partial move shifted unlocked directories (`doc`, `include`, `installer`, `lib`, `pgAdmin 4`, `scripts`, `share`) and unlocked `bin` files (`54` files including `psql.exe`, `pg_dump.exe`, `pg_restore.exe`, `initdb.exe`) to **`E:\PostgreSQL\17`**, while **in-use/locked server files** (`postgres.exe`, `pg_ctl.exe`, `12` core DLLs, and `data/`) remained behind in **`C:\Program Files\PostgreSQL\17`**.
3. This single split explains **every symptom**:
   - Service `postgresql-x64-17` logs **`FATAL: could not open directory "C:/Program Files/PostgreSQL/17/share/timezonesets": No such file or directory`** and repeatedly cancels autovacuum workers (`postgresql-2026-12-22_211543.log`).
   - `E:\PostgreSQL\17\bin\psql.exe` crashes with `STATUS_DLL_NOT_FOUND` because the 12 core DLLs (`libpq.dll`, SSL, iconv, intl, zlib, ICU 67) are stranded on `C:`.
   - `E:\PostgreSQL\17\pgAdmin 4\runtime\psql.exe` still works because `pgAdmin 4\runtime\` bundles its own complete set of 15 DLLs including `libpq.dll`.

---

## 4. Data Directory Safety Audit

| Candidate Path | `PG_VERSION` | Approx. Size | Last Modified | Expected Subdirs (`base`, `global`, `pg_wal`, `pg_tblspc`, `pg_xact`, `postgresql.conf`, `pg_hba.conf`) | Status |
|---|---|---|---|---|---|
| `C:\Program Files\PostgreSQL\17\data` | `17` | `85.89 MB` | `2026-12-22 22:21:18` | **All present** (`postgresql.conf` sets `listen_addresses = '*'`, `port = 5432`) | **Only candidate — intact** |
| `E:\PostgreSQL\17\data` | N/A | N/A | N/A | Absent | Does not exist |

- **Clean Shutdown Confirmed:** Final log entry (`2026-12-22 22:21:18 IST`): `checkpoint complete: wrote 0 buffers (0.0%); ... lsn=0/9A6BDE0, redo lsn=0/9A6BDE0`.
- **Existing User Data Detected:** Prior log (`postgresql-2026-12-22_171232.log`) shows active user SQL queries (e.g., an `employees` table). **Treat `C:\Program Files\PostgreSQL\17\data` as containing valuable non-CDSIMA user data — NEVER delete, reinitialize, or overwrite it!**

---

## 5. Windows Service Configuration Audit

| Field | Measured Value |
|---|---|
| Service Name | `postgresql-x64-17` |
| Display Name | `postgresql-x64-17 - PostgreSQL Server 17` |
| State | **`Stopped`** |
| Startup Type | **`Auto`** |
| Service Account | `NT AUTHORITY\NetworkService` (standard default; no password printed) |
| Executable Path & Args | `"C:\Program Files\PostgreSQL\17\bin\pg_ctl.exe" runservice -N "postgresql-x64-17" -D "C:\Program Files\PostgreSQL\17\data" -w` |
| Status | `OK` (registered cleanly; **not started/stopped/modified**) |

---

## 6. Safe Connectivity & Backup Readiness

- **Connectivity:** No server is running and port `5432` has no listener → **no connection attempt made** (did not start server).
- **Verified Backups:** **None exist yet** (only CDSIMA migration DDL exists in `database/migrations/`).
- **Backup Readiness:** **Excellent for cold file-level backup first** — server is cleanly stopped (`lsn=0/9A6BDE0`), data dir is only **`85.89 MB`**, `C:` has `136.88 GB` free, `E:` has `105.16 GB` free. Logical `pg_dump`/`pg_dumpall` (via `E:\PostgreSQL\17\pgAdmin 4\runtime\pg_dump.exe`) will be possible once the server runs.

---

## 7. Recovery Options Analysis (No Option Executed)

| Rank (Safest First) | Option | Addresses Root Cause? | Changes Required | Risks | Backup Needed | Admin Needed? |
|---|---|---|---|---|---|---|
| **1 (Recommended)** | **Option B — Restore consistent layout back to `C:\Program Files\PostgreSQL\17`** | **Yes (100%)** — restores exact original layout expected by service, registry, `pg_env.bat`, `installation_summary.log`, and `uninstall-postgresql.exe` | 1) First create verified cold copy of `C:\Program Files\PostgreSQL\17\data` → e.g. `E:\PG_Backup_20261223\data` (verify byte/file counts). 2) Merge/restore non-data dirs (`share`, `lib`, `include`, `doc`, `installer`, `scripts`, `pgAdmin 4`, root files) and missing `bin` files from `E:\PostgreSQL\17` back into `C:\Program Files\PostgreSQL\17` (**without touching `data/`!**). 3) Start `postgresql-x64-17` & run logical `pg_dumpall` verification. | Low (service stays stopped during restore; `data/` untouched) | **Mandatory** cold copy of `data/` first | **Yes** (writing to `C:\Program Files\`) |
| 2 | Option A — Add `C:\Program Files\PostgreSQL\17\bin` to `PATH` | **No** (leaves `share/` missing on `C:`, so server still fails `timezonesets`) | PATH change only | Low | No | Yes |
| 3 | Option C — Reconfigure `postgresql-x64-17` service path | **No** (`E:\PostgreSQL\17\bin` lacks `postgres.exe`, `pg_ctl.exe`, and 12 core DLLs) | Service path edit | Medium | Yes | Yes |
| 4 | Option D — Copy missing DLLs into `E:\PostgreSQL\17\bin` | **Partial** (`psql.exe` would work, but server on `C:` still lacks `share/` and `lib/`) | DLL copy | Medium | Yes | No/Yes |
| 5 | Option E — Official PostgreSQL 17 installer repair | High complexity; only if Option B fails | Re-run EDB 17.12 installer | Medium-High (must preserve `data/`!) | **Mandatory** cold copy + hash check | Yes |

**Rollback Plan for Recommended Option B:** Keep `E:\PostgreSQL\17` intact (copy instead of delete/move during restoration!) **and** keep the cold backup of `C:\Program Files\PostgreSQL\17\data` on `E:\` until the server starts cleanly, `SELECT version();` succeeds, user tables (including `employees`) verify intact, and a logical `pg_dumpall` backup succeeds.

---

## 8. CDSIMA Project Integration Audit

- **Requires Live PostgreSQL:** `GET /api/health` (DB ping), Auth/sessions (`users`, `user_profiles`, `sessions`), Profile `GET/PATCH /api/users/profile`, Dashboard `GET /api/dashboard/summary` (`PgDashboardRepository`), and migration `001_initial_schema.sql` (`TC-P1-008`, `TC-P4-001`, `TC-P5-004`).
- **Currently Browser-Local (`localStorage`) / Static In-Memory:** Maths/English/GK/Defence chapter revision ticks, bookmarks, notes, Vocabulary Lab deck, Current Affairs manual verified entries/notes/bookmarks/quiz stats, and Profile document checklist.
- **Env Config Ready (Untouched):** `.env.example` documents `DATABASE_URL`, `TEST_DATABASE_URL` (safety-guarded by `assertTestDatabaseUrl` requiring `*_test` suffix!), `SESSION_SECRET`, `AI_PROVIDER`, `AI_API_KEY`. No real `.env` file exists yet.

---

## 9. Safe Project Verification Results (`task-837`)

| Check | Exit Code | Result |
|---|---:|---|
| `npm run typecheck` | `0` | Passed (0 errors) |
| `npm run lint` | `0` | Passed (`eslint . --max-warnings=0`) |
| `npm test` | `0` | **105 / 105 passed** across 26 files (`@cdsima/shared` 36, `@cdsima/api` 20, `@cdsima/web` 49) |
| Live PG Tests (`TC-P1-008`, `TC-P4-001`, `TC-P5-004`) | — | **Pending Verification (`ENV-003`)** — server stopped, not started |

---

## 10. Exact Next Action Requiring User Approval

Nothing has been modified yet. To recover PostgreSQL 17 safely with full rollback safety, approve **Phase 10D (Explicit User-Approved Recovery)**:
1. Create a verified cold backup copy of `C:\Program Files\PostgreSQL\17\data` → `E:\PG_Backup_20261223\data` (server remains stopped).
2. **Copy** (not move/delete) `share/`, `lib/`, `include/`, `doc/`, `installer/`, `scripts/`, `pgAdmin 4/`, root metadata files, and the 54 missing `bin/` files from `E:\PostgreSQL\17` back into `C:\Program Files\PostgreSQL\17` (skipping `data/` completely, elevated Admin shell required).
3. Start `postgresql-x64-17`, verify existing databases & user tables are intact, take a logical `pg_dumpall` backup, and **only after your sign-off** configure CDSIMA `.env` and run `cdsima_dev` / `cdsima_test` integration tests.
