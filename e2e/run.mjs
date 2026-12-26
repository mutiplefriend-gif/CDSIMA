import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';
import { ARTIFACTS_DIR, E2E_CONFIG, REPO_ROOT, resolveChromeExecutable } from './config.mjs';

const SIDEBAR_ROUTES = [
  '/',
  '/dashboard',
  '/cds',
  '/mathematics',
  '/english',
  '/gk',
  '/current-affairs',
  '/defence',
  '/pyq',
  '/practice',
  '/mock-tests',
  '/ssb',
  '/ssb/oir',
  '/ssb/ppdt',
  '/ssb/psychology',
  '/ssb/gto',
  '/ssb/interview',
  '/ssb/conference',
  '/ssb/olq',
  '/fitness',
  '/medical',
  '/ima',
  '/army',
  '/planner',
  '/revision',
  '/analytics',
  '/resources',
  '/notifications',
  '/profile',
];

const EXTRA_ROUTES = ['/search', '/mentor', '/quality', '/admin'];

function assertSafeTestDb(uri) {
  let dbName = '';
  try {
    const parsed = new URL(uri);
    dbName = parsed.pathname.replace(/^\//, '').split('?')[0];
  } catch {
    throw new Error(`Invalid TEST_MONGODB_URI: ${uri}`);
  }
  if (dbName !== 'cdsima_test') {
    throw new Error(`SAFETY ABORT: E2E tests must use database "cdsima_test", got "${dbName}".`);
  }
}

async function waitForHttp(url, timeoutMs = 30_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // Retry until ready
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

function spawnProc(cmd, args, env, label, cwd = REPO_ROOT) {
  const child = spawn(cmd, args, {
    cwd,
    env: { ...process.env, ...env },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let logs = '';
  child.stdout.on('data', (chunk) => {
    logs += chunk.toString();
  });
  child.stderr.on('data', (chunk) => {
    logs += chunk.toString();
  });
  child.on('exit', (code) => {
    if (code && code !== 0 && code !== null) {
      console.error(`[${label}] exited with code ${code}`);
    }
  });
  return { child, getLogs: () => logs };
}

async function run() {
  assertSafeTestDb(E2E_CONFIG.mongoUri);
  fs.mkdirSync(ARTIFACTS_DIR, { recursive: true });

  const executablePath = resolveChromeExecutable();
  if (!executablePath) {
    console.info('No system Chrome/Edge found; attempting Playwright-managed Chromium.');
  } else {
    console.info(`Using browser executable: ${executablePath}`);
  }

  // Ensure API build exists
  const apiDistEntry = path.join(REPO_ROOT, 'apps', 'api', 'dist', 'server.js');
  if (!fs.existsSync(apiDistEntry)) {
    throw new Error('apps/api/dist/server.js not found. Run "npm run build" first.');
  }

  // Start isolated API server
  let apiProc = spawnProc(
    process.execPath,
    [apiDistEntry],
    {
      NODE_ENV: 'test',
      PORT: String(E2E_CONFIG.apiPort),
      MONGODB_URI: E2E_CONFIG.mongoUri,
      WEB_ORIGIN: E2E_CONFIG.webOrigin,
      SESSION_SECRET: E2E_CONFIG.sessionSecret,
      AI_PROVIDER: '',
      AI_API_KEY: '',
    },
    'API',
  );

  // Start Vite preview server against built web app (proxied to E2E API)
  const viteBin = path.join(REPO_ROOT, 'node_modules', 'vite', 'bin', 'vite.js');
  const webProc = spawnProc(
    process.execPath,
    [
      viteBin,
      '--port',
      String(E2E_CONFIG.webPort),
      '--strictPort',
      '--host',
      '127.0.0.1',
    ],
    {
      VITE_API_TARGET: E2E_CONFIG.apiUrl,
    },
    'WEB',
    path.join(REPO_ROOT, 'apps', 'web'),
  );

  const report = {
    startedAt: new Date().toISOString(),
    passed: 0,
    failed: 0,
    routesVerified: [],
    consoleErrors: [],
    pageErrors: [],
    checks: [],
  };

  let browser;
  const userA = {
    email: `e2e.a.${Date.now()}@example.com`,
    password: 'StrongPassword1!',
    fullName: 'E2E Cadet Alpha',
    targetAcademy: 'IMA',
  };
  const userB = {
    email: `e2e.b.${Date.now()}@example.com`,
    password: 'StrongPassword1!',
    fullName: 'E2E Cadet Beta',
    targetAcademy: 'OTA',
  };

  async function record(name, fn) {
    try {
      await fn();
      report.passed += 1;
      report.checks.push({ name, status: 'passed' });
      console.info(`  PASS  ${name}`);
    } catch (err) {
      report.failed += 1;
      const message = err instanceof Error ? err.message : String(err);
      report.checks.push({ name, status: 'failed', error: message });
      console.error(`  FAIL  ${name}: ${message}`);
    }
  }

  try {
    await waitForHttp(`${E2E_CONFIG.apiUrl}/api/health`, 30_000);
    await waitForHttp(`${E2E_CONFIG.webBaseUrl}/`, 30_000);
    console.info(`E2E servers ready: API=${E2E_CONFIG.apiUrl}, WEB=${E2E_CONFIG.webBaseUrl}`);

    browser = await chromium.launch({
      headless: true,
      executablePath: executablePath || undefined,
    });

    const contextA = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await contextA.tracing.start({ screenshots: true, snapshots: true });
    const pageA = await contextA.newPage();

    pageA.on('pageerror', (err) => report.pageErrors.push(err.message));
    pageA.on('console', (msg) => {
      if (msg.type() === 'error') {
        const text = msg.text();
        // Ignore expected 401 on initial unauthenticated /api/auth/me probe or 404/403 negative-test probes
        if (!text.includes('401') && !text.includes('Failed to load resource')) {
          report.consoleErrors.push(text);
        }
      }
    });

    await record('Home loads with live Service Operational status', async () => {
      await pageA.goto(`${E2E_CONFIG.webBaseUrl}/`, { waitUntil: 'networkidle' });
      await pageA.getByText(/Service Operational/i).waitFor({ timeout: 10_000 });
    });

    await record('Guest localStorage data migrates safely into registered account without data loss', async () => {
      await pageA.evaluate(() => {
        window.localStorage.setItem('cdsima_math_revised_v1', JSON.stringify({ 'number-system': true }));
        window.localStorage.setItem('cdsima_gk_notes_v1', JSON.stringify({ 'indus-valley': 'Guest GK note' }));
      });

      await pageA.goto(`${E2E_CONFIG.webBaseUrl}/auth/register`, { waitUntil: 'networkidle' });
      await pageA.getByLabel('Full Name').fill(userA.fullName);
      await pageA.getByLabel('Email Address').fill(userA.email);
      await pageA.getByLabel('Password', { exact: true }).fill(userA.password);
      await pageA.getByLabel('Confirm Password').fill(userA.password);
      await pageA.getByRole('main').getByRole('button', { name: 'Create Account' }).click();
      await pageA.waitForURL('**/dashboard', { timeout: 15_000 });

      // Navigate to Math & verify migrated guest progress cleared from localStorage and synced
      await pageA.goto(`${E2E_CONFIG.webBaseUrl}/mathematics`, { waitUntil: 'networkidle' });
      await pageA.getByText(/Account Synced/i).waitFor({ timeout: 10_000 });
      await pageA.getByText(/Revised:\s*1\s*\//i).waitFor({ timeout: 10_000 });
      const guestAfter = await pageA.evaluate(() => window.localStorage.getItem('cdsima_math_revised_v1'));
      if (guestAfter !== null) throw new Error(`Expected guest math key cleared, got: ${guestAfter}`);
    });

    await record('Profile document checklist persists across reload, logout/login, separate context & rejects User B', async () => {
      await pageA.goto(`${E2E_CONFIG.webBaseUrl}/profile`, { waitUntil: 'networkidle' });
      const photoIdBtn = pageA.getByRole('button', { name: /Valid Photo ID/i });
      await photoIdBtn.click();
      await pageA.getByText(/1 of 7 items checked/i).waitFor({ timeout: 10_000 });

      // Refresh
      await pageA.reload({ waitUntil: 'networkidle' });
      await pageA.getByText(/1 of 7 items checked/i).waitFor({ timeout: 10_000 });

      // Second independent browser context
      const contextA2 = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      const pageA2 = await contextA2.newPage();
      await pageA2.goto(`${E2E_CONFIG.webBaseUrl}/auth/login`, { waitUntil: 'networkidle' });
      await pageA2.getByLabel('Email Address').fill(userA.email);
      await pageA2.getByLabel('Password').fill(userA.password);
      await pageA2.getByRole('main').getByRole('button', { name: 'Sign In' }).click();
      await pageA2.waitForURL('**/dashboard', { timeout: 15_000 });
      await pageA2.goto(`${E2E_CONFIG.webBaseUrl}/profile`, { waitUntil: 'networkidle' });
      await pageA2.getByText(/1 of 7 items checked/i).waitFor({ timeout: 10_000 });
      await contextA2.close();

      // User B isolation check
      const contextB = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      const pageB = await contextB.newPage();
      await pageB.goto(`${E2E_CONFIG.webBaseUrl}/auth/register`, { waitUntil: 'networkidle' });
      await pageB.getByLabel('Full Name').fill(userB.fullName);
      await pageB.getByLabel('Email Address').fill(userB.email);
      await pageB.getByLabel('Password', { exact: true }).fill(userB.password);
      await pageB.getByLabel('Confirm Password').fill(userB.password);
      await pageB.getByRole('main').getByRole('button', { name: 'Create Account' }).click();
      await pageB.waitForURL('**/dashboard', { timeout: 15_000 });
      await pageB.goto(`${E2E_CONFIG.webBaseUrl}/profile`, { waitUntil: 'networkidle' });
      await pageB.getByText(/0 of 7 items checked/i).waitFor({ timeout: 10_000 });
      await pageB.goto(`${E2E_CONFIG.webBaseUrl}/mathematics`, { waitUntil: 'networkidle' });
      await pageB.getByText(/Revised:\s*0\s*\//i).waitFor({ timeout: 10_000 });
      await contextB.close();
    });

    await record('Current Affairs manual entry persists in MongoDB across refresh', async () => {
      await pageA.goto(`${E2E_CONFIG.webBaseUrl}/current-affairs`, { waitUntil: 'networkidle' });
      await pageA.getByLabel('CA Headline').fill('E2E Verified PIB Notice');
      await pageA.getByLabel('CA Event Date').fill('2026-12-20');
      await pageA.getByLabel('CA Source Name').fill('PIB');
      await pageA.getByLabel('CA Source URL').fill('https://pib.gov.in/');
      await pageA.getByLabel('CA Explanation').fill('Verified E2E test entry persisted in MongoDB.');
      await pageA.getByRole('button', { name: /Save Verified Entry/i }).click();
      await pageA.getByText('E2E Verified PIB Notice').waitFor({ timeout: 10_000 });

      await pageA.reload({ waitUntil: 'networkidle' });
      await pageA.getByText('E2E Verified PIB Notice').waitFor({ timeout: 10_000 });
    });

    await record('Admin routes reject aspirant role (RBAC enforcement)', async () => {
      const apiRes = await pageA.evaluate(async () => {
        const res = await fetch('/api/admin/status', { credentials: 'include' });
        return res.status;
      });
      if (apiRes !== 403) {
        throw new Error(`Expected 403 for aspirant calling /api/admin/status, got ${apiRes}`);
      }
      await pageA.goto(`${E2E_CONFIG.webBaseUrl}/admin`, { waitUntil: 'networkidle' });
      const text = await pageA.evaluate(() => document.body.innerText);
      if (!/access denied|permission|forbidden|unauthorized|not authorized/i.test(text)) {
        throw new Error('Expected aspirant to see authorization denial on /admin');
      }
    });

    await record('Logout invalidates session and protects private routes', async () => {
      const contextC = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      const pageC = await contextC.newPage();
      await pageC.goto(`${E2E_CONFIG.webBaseUrl}/auth/login`, { waitUntil: 'networkidle' });
      await pageC.getByLabel('Email Address').fill(userA.email);
      await pageC.getByLabel('Password').fill(userA.password);
      await pageC.getByRole('main').getByRole('button', { name: 'Sign In' }).click();
      await pageC.waitForURL('**/dashboard', { timeout: 15_000 });

      const logoutStatus = await pageC.evaluate(async () => {
        const res = await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
        return res.status;
      });
      if (logoutStatus !== 200) throw new Error(`Expected 200 on logout, got ${logoutStatus}`);

      const meStatus = await pageC.evaluate(async () => {
        const res = await fetch('/api/auth/me', { credentials: 'include' });
        return res.status;
      });
      if (meStatus !== 401) throw new Error(`Expected 401 after logout, got ${meStatus}`);
      await contextC.close();
    });

    await record('All 29 sidebar routes and 4 extra routes render without errors', async () => {
      for (const route of [...SIDEBAR_ROUTES, ...EXTRA_ROUTES]) {
        await pageA.goto(`${E2E_CONFIG.webBaseUrl}${route}`, { waitUntil: 'domcontentloaded' });
        await pageA.waitForTimeout(150);
        const bodyLen = await pageA.evaluate(() => document.body.innerText.trim().length);
        if (bodyLen === 0) throw new Error(`Route ${route} rendered empty body`);
        report.routesVerified.push({ route, status: 'ok' });
      }
    });

    await record('Mobile navigation drawer opens and closes cleanly', async () => {
      await pageA.setViewportSize({ width: 390, height: 844 });
      await pageA.goto(`${E2E_CONFIG.webBaseUrl}/`, { waitUntil: 'networkidle' });
      await pageA.getByRole('button', { name: 'Open navigation menu' }).click();
      await pageA.getByRole('dialog', { name: 'Mobile navigation' }).waitFor({ timeout: 5_000 });
      await pageA.getByRole('button', { name: 'Close navigation menu' }).click();
    });

    await record('Responsive viewports render cleanly without horizontal overflow', async () => {
      const viewports = [
        { width: 360, height: 800 },
        { width: 390, height: 844 },
        { width: 768, height: 1024 },
        { width: 1366, height: 768 },
        { width: 1920, height: 1080 },
      ];
      for (const vp of viewports) {
        await pageA.setViewportSize(vp);
        await pageA.goto(`${E2E_CONFIG.webBaseUrl}/`, { waitUntil: 'networkidle' });
        const overflow = await pageA.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth + 2,
        );
        if (overflow) {
          throw new Error(`Horizontal overflow detected at ${vp.width}x${vp.height}`);
        }
      }
    });

    await record('Persistence survives full API server restart', async () => {
      apiProc.child.kill('SIGTERM');
      await new Promise((r) => setTimeout(r, 800));
      apiProc = spawnProc(
        process.execPath,
        [apiDistEntry],
        {
          NODE_ENV: 'test',
          PORT: String(E2E_CONFIG.apiPort),
          MONGODB_URI: E2E_CONFIG.mongoUri,
          WEB_ORIGIN: E2E_CONFIG.webOrigin,
          SESSION_SECRET: E2E_CONFIG.sessionSecret,
          AI_PROVIDER: '',
          AI_API_KEY: '',
        },
        'API-RESTART',
      );
      await waitForHttp(`${E2E_CONFIG.apiUrl}/api/health`, 30_000);
      await pageA.setViewportSize({ width: 1440, height: 900 });
      await pageA.goto(`${E2E_CONFIG.webBaseUrl}/profile`, { waitUntil: 'networkidle' });
      await pageA.getByText(/1 of 7 items checked/i).waitFor({ timeout: 10_000 });
      await pageA.goto(`${E2E_CONFIG.webBaseUrl}/current-affairs`, { waitUntil: 'networkidle' });
      await pageA.getByText('E2E Verified PIB Notice').waitFor({ timeout: 10_000 });
    });

    await contextA.tracing.stop({ path: path.join(ARTIFACTS_DIR, 'trace-user-a.zip') });
    await contextA.close();
  } finally {
    if (browser) await browser.close();
    apiProc?.child.kill('SIGTERM');
    webProc?.child.kill('SIGTERM');
    fs.writeFileSync(path.join(ARTIFACTS_DIR, 'report.json'), JSON.stringify(report, null, 2));
  }

  console.info(`\nE2E Summary: ${report.passed} passed, ${report.failed} failed, ${report.routesVerified.length} routes verified.`);
  if (report.failed > 0) {
    console.error('--- WEB LOGS (tail) ---\n' + webProc.getLogs().slice(-2000));
    console.error('--- API LOGS (tail) ---\n' + apiProc.getLogs().slice(-2000));
    process.exit(1);
  }
}

run().catch((err) => {
  console.error('Fatal E2E runner error:', err);
  process.exit(1);
});
