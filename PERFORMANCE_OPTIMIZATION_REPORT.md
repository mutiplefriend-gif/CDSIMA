# CDS Warrior Academy — Performance Optimization & Code-Splitting Report (Phase 10B)

**Last Updated:** 2026-12-23  
**Scope:** Route-level `React.lazy()` code splitting, accessible loading fallbacks & error boundary, Rollup `manualChunks` vendor/academy/shared isolation, and zero-regression verification across all Phases 1–10 modules.

---

## 1. Before vs After Bundle Comparison (Measured)

> Fresh baseline established in Phase 10B (`task-748`, `vite build` 4.52s). Final optimized build measured in `task-804` (`vite build` 3.50s). Zero Vite chunk-size warnings remain.

| Metric | Before (Baseline) | After (Optimized) | Difference |
|---|---:|---:|---:|
| **Initial JS Entry Chunk (`index-*.js`)** | `1,394.75 kB` raw / `410.78 kB` gzip | **`37.97 kB` raw / `11.79 kB` gzip** | **−1,356.78 kB (−97.3%) / −398.99 kB (−97.1%)** |
| **Initial Boot JS (`index` + modulepreloaded vendors)** | `1,394.75 kB` raw / `410.78 kB` gzip | **`229.27 kB` raw / `71.54 kB` gzip** | **−1,165.48 kB (−83.6%) / −339.24 kB (−82.6%)** |
| **CSS Asset (`index-*.css`)** | `25.37 kB` raw / `5.31 kB` gzip | `25.60 kB` raw / `5.39 kB` gzip | `+0.23 kB` / `+0.08 kB` |
| **Maths Academy (`academy-math` + `MathPage`)** | Bundled inside monolith | `260.61 kB` raw / **`72.04 kB` gzip** | On-demand only |
| **English Academy (`academy-english` + `EnglishPage`)** | Bundled inside monolith | `263.70 kB` raw / **`81.28 kB` gzip** | On-demand only |
| **GK Academy (`academy-gk` + `GkPage`)** | Bundled inside monolith | `337.04 kB` raw / **`110.29 kB` gzip** | On-demand only |
| **Current Affairs (`academy-ca-data` + `academy-current-affairs` + page)** | Bundled inside monolith | `29.42 kB` raw / **`9.32 kB` gzip** | On-demand only |
| **Defence Academy (`academy-defence` + `DefencePage`)** | Bundled inside monolith | `95.85 kB` raw / **`29.96 kB` gzip** | On-demand only |
| **CDS Encyclopedia (`academy-cds` + `CdsPage`)** | Bundled inside monolith | `33.15 kB` raw / **`10.24 kB` gzip** | On-demand only |
| **Total All Emitted JS Assets (never downloaded together)** | `1,394.75 kB` raw / `410.78 kB` gzip | `1,407.05 kB` raw / `428.73 kB` gzip | `+12.30 kB` (+0.9%) / `+17.95 kB` (+4.4%) |

### Targets Check
- Initial entry JS < 700 kB raw / < 250 kB gzip: **Met** (`37.97 kB` raw / `11.79 kB` gzip entry; **`229.27 kB` raw / `71.54 kB` gzip** including all modulepreloaded vendors).
- Individual academy chunks < 250 kB gzip: **Met** (largest is `academy-gk` at **`106.44 kB` gzip** / `324.89 kB` raw).
- Zero oversized chunk warnings (`> 500 kB` raw): **Met** (`0` Rollup warnings).

---

## 2. Complete Emitted Chunk Breakdown (`task-804`)

### Initial `/` Boot Payload (`dist/index.html` modulepreloads)
- `index-DMbD51-T.js`: `37.97 kB` (`11.79 kB` gzip)
- `vendor-react-Uz2Cs8wh.js`: `165.21 kB` (`53.77 kB` gzip)
- `vendor-icons-BtneoJFY.js`: `21.23 kB` (`4.29 kB` gzip)
- `ui-primitives-BHHOwjgK.js`: `4.86 kB` (`1.69 kB` gzip)

### On-Demand Shared & Vendor Chunks (loaded only when imported by active route)
- `shared-domain-7Xgp1YcT.js`: `75.47 kB` (`21.40 kB` gzip) — `@cdsima/shared`
- `vendor-zod-BGKNTLBs.js`: `53.41 kB` (`12.20 kB` gzip) — `zod`
- `academy-ca-data-C2jSM7K1.js`: `8.20 kB` (`2.87 kB` gzip) — shared verified CA seed records

### On-Demand Route & Academy Chunks
- `academy-gk-MA4HLH_T.js`: `324.89 kB` (`106.44 kB` gzip) + `GkPage-1SeLefcq.js`: `12.15 kB` (`3.85 kB` gzip)
- `academy-english-CQ3cL6G7.js`: `255.89 kB` (`78.62 kB` gzip) + `EnglishPage-D9DMJc_I.js`: `7.81 kB` (`2.66 kB` gzip)
- `academy-math-DvMzmdWi.js`: `253.81 kB` (`69.71 kB` gzip) + `MathPage-Mp45J1Z2.js`: `6.80 kB` (`2.33 kB` gzip)
- `academy-defence-P7rr1jUc.js`: `83.32 kB` (`26.24 kB` gzip) + `DefencePage-nnOskda7.js`: `12.53 kB` (`3.72 kB` gzip)
- `academy-cds-DLGbS8o7.js`: `21.33 kB` (`6.85 kB` gzip) + `CdsPage-CnVxnsE6.js`: `11.82 kB` (`3.39 kB` gzip)
- `academy-current-affairs-CEyoEcti.js`: `20.83 kB` (`6.18 kB` gzip) + `CurrentAffairsPage-KqncSxO2.js`: `0.39 kB` (`0.27 kB` gzip)
- `DashboardPage-Cxe4F2TC.js`: `13.34 kB` (`3.66 kB` gzip)
- `ProfilePage-CzvXflYl.js`: `8.04 kB` (`3.10 kB` gzip)
- `UtilityPages-DsCsET31.js`: `3.34 kB` (`1.59 kB` gzip)
- `RegisterPage-BeWewyRf.js`: `2.75 kB` (`1.23 kB` gzip)
- `LoginPage-DS3I8ZIx.js`: `1.66 kB` (`0.88 kB` gzip)

---

## 3. Heavy Dependencies & Initial Audit Findings

- **`recharts`:** Present in `apps/web/package.json` (`^2.13.3`), **0 active imports** in `apps/web/src` today — fully tree-shaken out of production JS. Must be lazy-loaded when Phase 22 analytics charts are introduced.
- **Prior dynamic imports:** `0` before Phase 10B.
- **Rollup chunk-hoisting issues caught & eliminated during Phase 10B:**
  1. `@cdsima/shared` was initially folded into `academy-cds` → isolated into `shared-domain`.
  2. `src/components/ui/` primitives were initially folded into `academy-cds` → isolated into `ui-primitives`.
  3. `richCaData.ts` (used by both Current Affairs and Defence) → isolated into `academy-ca-data`.
  4. `NotFoundPage` was converted to lazy import so `UtilityPages.js` has zero mixed static/dynamic import warning.

---

## 4. Loading Strategy & Files Changed

- **Created:** `apps/web/src/components/layout/RouteBoundary.tsx` (`RouteLoadingFallback`, `RouteErrorBoundary`, `LazyRoute`), `apps/web/src/components/layout/RouteBoundary.test.tsx`, `PERFORMANCE_OPTIMIZATION_REPORT.md`.
- **Modified:** `apps/web/src/App.tsx` (lazy imports for all substantial routes keeping exact URLs, `ProtectedRoute`, `RoleGuard`), `apps/web/vite.config.ts` (`cssCodeSplit: true` + clean `manualChunks`), `apps/web/src/App.test.tsx` (`await screen.findBy...` for newly lazy-loaded routes).
- **Chapter-level dynamic imports note:** All 42 Maths, 30 English, 36 GK, and 10 Defence chapters remain synchronously accessible inside their own dedicated on-demand academy chunks (`academy-math` `69.71 kB` gzip, `academy-english` `78.62 kB` gzip, `academy-gk` `106.44 kB` gzip, `academy-defence` `26.24 kB` gzip). This avoided rewriting 4 synchronous academy test suites while cutting initial load by **82.6% gzip** and keeping every academy chunk compact with zero request waterfalls. Per-chapter dynamic loading can be layered in Phase 28 if individual academies ever exceed ~200 kB gzip.

---

## 5. Verification Results & Limitations

- `npm run build` (`BUILD_EXIT=0`, `vite build` 3.50s, `0` warnings)
- `npm run typecheck` (`TYPECHECK_EXIT=0`)
- `npm run lint` (`LINT_EXIT=0`, `eslint . --max-warnings=0`)
- `npm test` (`TEST_EXIT=0`, **105 / 105 passed** across **26 test files**, `0` failed, `0` skipped)
- **Defects repaired (`REP-012`):** `TS4114` `override` modifiers in `RouteBoundary.tsx`; 3 async `findBy*` awaits in `App.test.tsx`; Rollup hoisting of `@cdsima/shared` and `components/ui/` into `academy-cds`.
- **Remaining limitations:** Playwright browser E2E checks against a served `vite preview` bundle remain queued for Phase 29; `ENV-003` PostgreSQL remains untouched; `shared-domain` could be split further into per-subject exports in Phase 28 if it grows substantially.
