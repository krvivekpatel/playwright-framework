import type { FullConfig } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import config from './config';
import logger from '../utils/logger';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const HEALTH_CHECK_RETRIES = 3;
const HEALTH_CHECK_RETRY_DELAY_MS = 2000;
const HEALTH_CHECK_TIMEOUT_MS = 10_000;

// Directories that must exist before any test or reporter writes to them.
const REQUIRED_DIRS = [
  'reports/logs',
  'reports/json',
  'reports/html',
  'reports/allure-results',
  'test-results',
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Creates all required output directories when they do not yet exist.
 * Safe to call on every run — existing directories are left untouched.
 */
function ensureDirectories(): void {
  for (const dir of REQUIRED_DIRS) {
    const fullPath = path.resolve(process.cwd(), dir);
    if (!fs.existsSync(fullPath)) {
      fs.mkdirSync(fullPath, { recursive: true });
      logger.debug(`Created directory: ${dir}`);
    }
  }
}

/**
 * Persists run-level metadata so that global-teardown (and CI artifacts)
 * have a single source of truth for the run context.
 */
function writeRunMetadata(): void {
  const metadata: RunMetadata = {
    startTime: new Date().toISOString(),
    env: config.env,
    baseUrl: config.baseUrl,
    apiBaseUrl: config.apiBaseUrl,
    headless: config.headless,
    retries: config.retries,
    workers: config.workers,
    timeout: config.timeout,
    nodeVersion: process.version,
    platform: process.platform,
  };

  const metadataPath = path.resolve(process.cwd(), 'reports/run-metadata.json');
  fs.writeFileSync(metadataPath, JSON.stringify(metadata, null, 2), 'utf-8');
  logger.debug('Run metadata written → reports/run-metadata.json');
}

/**
 * Performs an HTTP GET against the configured base URL.
 * Retries up to HEALTH_CHECK_RETRIES times with an exponential-ish delay.
 *
 * Throws a descriptive error when all attempts are exhausted so that
 * Playwright aborts the run before a single browser is launched.
 */
async function checkEnvironmentHealth(): Promise<void> {
  logger.info(`Running health check → ${config.baseUrl}`);

  for (let attempt = 1; attempt <= HEALTH_CHECK_RETRIES; attempt++) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), HEALTH_CHECK_TIMEOUT_MS);

      const response = await fetch(config.baseUrl, {
        method: 'GET',
        signal: controller.signal,
      });

      clearTimeout(timer);

      // Any 2xx or 3xx means the server is reachable and responding.
      if (response.status < 500) {
        logger.info(
          `Health check passed (attempt ${attempt}/${HEALTH_CHECK_RETRIES}) — ` +
            `HTTP ${response.status} from ${config.baseUrl}`
        );
        return;
      }

      throw new Error(`Server returned HTTP ${response.status}`);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);

      if (attempt === HEALTH_CHECK_RETRIES) {
        // All retries exhausted — abort the run with a clear message.
        throw new Error(
          [
            '',
            '╔══════════════════════════════════════════════════════════╗',
            '║           ENVIRONMENT HEALTH CHECK FAILED                ║',
            '╚══════════════════════════════════════════════════════════╝',
            '',
            `  Environment : ${config.env}`,
            `  URL         : ${config.baseUrl}`,
            `  Attempts    : ${HEALTH_CHECK_RETRIES}`,
            `  Last error  : ${message}`,
            '',
            '  Tests will NOT run. Verify the environment is reachable',
            '  and re-run once it is healthy.',
            '',
          ].join('\n')
        );
      }

      const delayMs = HEALTH_CHECK_RETRY_DELAY_MS * attempt;
      logger.warn(
        `Health check attempt ${attempt}/${HEALTH_CHECK_RETRIES} failed: ${message}. ` +
          `Retrying in ${delayMs}ms…`
      );
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
}

// ---------------------------------------------------------------------------
// Exported type (shared with global-teardown)
// ---------------------------------------------------------------------------

export interface RunMetadata {
  startTime: string;
  env: string;
  baseUrl: string;
  apiBaseUrl: string;
  headless: boolean;
  retries: number;
  workers: number;
  timeout: number;
  nodeVersion: string;
  platform: string;
}

// ---------------------------------------------------------------------------
// Entry point
// ---------------------------------------------------------------------------

export default async function globalSetup(_playwrightConfig: FullConfig): Promise<void> {
  logger.info('='.repeat(60));
  logger.info('GLOBAL SETUP');
  logger.info('='.repeat(60));
  logger.info(`Environment  : ${config.env}`);
  logger.info(`Base URL     : ${config.baseUrl}`);
  logger.info(`Headless     : ${config.headless}`);
  logger.info(`Workers      : ${config.workers}`);
  logger.info(`Retries      : ${config.retries}`);
  logger.info(`Timeout      : ${config.timeout}ms`);
  logger.info(`Node         : ${process.version}`);
  logger.info(`Platform     : ${process.platform}`);
  logger.info(`Started at   : ${new Date().toISOString()}`);
  logger.info('-'.repeat(60));

  // 1. Guarantee all output folders exist before tests write to them.
  ensureDirectories();
  logger.info('Output directories verified.');

  // 2. Abort early if the target environment is unreachable.
  await checkEnvironmentHealth();

  // 3. Write run context for teardown and CI artifact consumption.
  writeRunMetadata();

  logger.info('Global setup complete — starting test run.');
  logger.info('='.repeat(60) + '\n');
}
