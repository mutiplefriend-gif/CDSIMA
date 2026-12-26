# CDSIMA Permanent Playwright Chromium E2E Suite

This directory contains the repository-tracked Playwright (`playwright-core`) Chromium end-to-end verification suite.

## Prerequisites

- **MongoDB Replica Set (`rs0`)** reachable at `mongodb://127.0.0.1:27017/cdsima_test?replicaSet=rs0` (override via `TEST_MONGODB_URI`).
  The runner **strictly aborts** if the database name is not `cdsima_test`.
- **Chromium / Chrome**: Automatically detects:
  1. `CHROME_PATH` environment variable (if set),
  2. Installed Google Chrome (`C:\Program Files\Google\Chrome\Application\chrome.exe` on Windows, `/usr/bin/google-chrome` on Linux),
  3. Installed Microsoft Edge, or
  4. Playwright-managed Chromium (`npx playwright-core install chromium`).

## Running

```bash
npm run test:e2e
```

## Artifacts

- Failure screenshots and Playwright traces are written to `e2e/artifacts/` (gitignored).
- Summary report JSON is written to `e2e/artifacts/report.json`.
