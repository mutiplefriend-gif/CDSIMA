import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = path.resolve(__dirname, '..');
export const ARTIFACTS_DIR = path.join(__dirname, 'artifacts');

export const E2E_CONFIG = {
  apiPort: Number(process.env.E2E_API_PORT ?? 4111),
  webPort: Number(process.env.E2E_WEB_PORT ?? 4173),
  get apiUrl() {
    return `http://127.0.0.1:${this.apiPort}`;
  },
  get webOrigin() {
    return `http://127.0.0.1:${this.webPort}`;
  },
  get webBaseUrl() {
    return `http://127.0.0.1:${this.webPort}/CDSIMA`;
  },
  mongoUri: process.env.TEST_MONGODB_URI ?? 'mongodb://127.0.0.1:27017/cdsima_test?replicaSet=rs0',
  sessionSecret: 'cdsima-e2e-isolated-session-secret-0123456789abcdef',
};

export function resolveChromeExecutable() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean);

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return undefined;
}
