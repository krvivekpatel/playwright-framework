import * as fs from 'fs';
import * as path from 'path';
import type { RunMetadata } from './global-setup';
import logger from '../utils/logger';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface TestRecord {
  title: string;
  status: string;
  duration: number;
  retries: number;
  error?: string;
}

interface RunSummary {
  total: number;
  passed: number;
  failed: number;
  skipped: number;
  duration: number;
  env: string;
  tests: TestRecord[];
}

interface FinalMetadata extends RunMetadata {
  endTime: string;
  wallTimeMs: number;
  results?: {
    total: number;
    passed: number;
    failed: number;
    skipped: number;
    passRate: string;
  };
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function readJSON<T>(relativePath: string): T | null {
  const fullPath = path.resolve(process.cwd(), relativePath);
  if (!fs.existsSync(fullPath)) return null;
  try {
    return JSON.parse(fs.readFileSync(fullPath, 'utf-8')) as T;
  } catch {
    return null;
  }
}

function formatDuration(ms: number): string {
  if (ms < 60_000) return `${(ms / 1000).toFixed(2)}s`;
  const minutes = Math.floor(ms / 60_000);
  const seconds = ((ms % 60_000) / 1000).toFixed(0).padStart(2, '0');
  return `${minutes}m ${seconds}s`;
}

function buildStatusBar(passed: number, failed: number, skipped: number, total: number): string {
  if (total === 0) return '(no tests ran)';
  const width = 30;
  const passedBlocks = Math.round((passed / total) * width);
  const failedBlocks = Math.round((failed / total) * width);
  const skippedBlocks = width - passedBlocks - failedBlocks;
  return (
    '█'.repeat(Math.max(0, passedBlocks)) +
    '░'.repeat(Math.max(0, failedBlocks)) +
    '·'.repeat(Math.max(0, skippedBlocks))
  );
}

/**
 * Appends the final run state back into run-metadata.json so that the file
 * becomes a complete record of the run, useful as a CI artifact.
 */
function writeFinalMetadata(metadata: RunMetadata, summary: RunSummary | null): void {
  const endTime = new Date();
  const wallTimeMs = endTime.getTime() - new Date(metadata.startTime).getTime();

  const final: FinalMetadata = {
    ...metadata,
    endTime: endTime.toISOString(),
    wallTimeMs,
    ...(summary && {
      results: {
        total: summary.total,
        passed: summary.passed,
        failed: summary.failed,
        skipped: summary.skipped,
        passRate:
          summary.total > 0
            ? `${((summary.passed / summary.total) * 100).toFixed(1)}%`
            : '0%',
      },
    }),
  };

  const metadataPath = path.resolve(process.cwd(), 'reports/run-metadata.json');
  fs.writeFileSync(metadataPath, JSON.stringify(final, null, 2), 'utf-8');
  logger.debug('Final metadata written → reports/run-metadata.json');
}

// ---------------------------------------------------------------------------
// Entry point
// ---------------------------------------------------------------------------

export default async function globalTeardown(): Promise<void> {
  logger.info('\n' + '='.repeat(60));
  logger.info('GLOBAL TEARDOWN');
  logger.info('='.repeat(60));

  const metadata = readJSON<RunMetadata>('reports/run-metadata.json');
  // Note: in sharded CI runs summary.json reflects only the current shard.
  // The merged totals are produced in the separate "Report" CI job.
  const summary = readJSON<RunSummary>('reports/json/summary.json');

  // ---- Timing -------------------------------------------------------------
  if (metadata) {
    const startTime = new Date(metadata.startTime);
    const endTime = new Date();
    const wallTimeMs = endTime.getTime() - startTime.getTime();

    logger.info(`Environment  : ${metadata.env}`);
    logger.info(`Base URL     : ${metadata.baseUrl}`);
    logger.info(`Started at   : ${metadata.startTime}`);
    logger.info(`Ended at     : ${endTime.toISOString()}`);
    logger.info(`Wall time    : ${formatDuration(wallTimeMs)}`);
    logger.info('-'.repeat(60));
  }

  // ---- Results summary ----------------------------------------------------
  if (summary) {
    const passRate =
      summary.total > 0
        ? ((summary.passed / summary.total) * 100).toFixed(1)
        : '0';

    const bar = buildStatusBar(summary.passed, summary.failed, summary.skipped, summary.total);

    logger.info(`  Total   : ${summary.total}`);
    logger.info(`  Passed  : ${summary.passed}`);
    logger.info(`  Failed  : ${summary.failed}`);
    logger.info(`  Skipped : ${summary.skipped}`);
    logger.info(`  Rate    : ${passRate}%  [${bar}]`);
    logger.info('-'.repeat(60));

    // Surface failed test titles so they are visible in CI logs without
    // needing to open the full report.
    const failed = summary.tests.filter((t) => t.status === 'failed' || t.status === 'timedOut');
    if (failed.length > 0) {
      logger.warn(`${failed.length} failed test(s):`);
      for (const t of failed) {
        logger.warn(`  ✗ ${t.title}`);
        if (t.error) logger.warn(`      ${t.error}`);
      }
      logger.info('-'.repeat(60));
    } else {
      logger.info('All tests passed.');
    }
  } else {
    logger.warn('No summary data found (reports/json/summary.json). Results not available.');
  }

  // ---- Report locations ---------------------------------------------------
  logger.info('Reports:');
  logger.info('  reports/html/          → Playwright HTML report');
  logger.info('  reports/summary.html   → Custom one-page summary');
  logger.info('  reports/allure-results → Allure raw data');
  logger.info('  reports/logs/          → Winston logs');
  logger.info('  reports/run-metadata.json → Run context + results');

  // ---- Persist final metadata ---------------------------------------------
  if (metadata) {
    writeFinalMetadata(metadata, summary);
  }

  logger.info('Global teardown complete.');
  logger.info('='.repeat(60));
}
