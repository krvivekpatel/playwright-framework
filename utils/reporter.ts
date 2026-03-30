import type {
  Reporter,
  FullConfig,
  Suite,
  TestCase,
  TestResult,
  FullResult,
} from '@playwright/test/reporter';
import * as fs from 'fs';
import * as path from 'path';
import logger from './logger';

interface TestRecord {
  title: string;
  status: string;
  duration: number;
  error?: string;
  retries: number;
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

class CustomReporter implements Reporter {
  private summary: RunSummary = {
    total: 0,
    passed: 0,
    failed: 0,
    skipped: 0,
    duration: 0,
    env: process.env.ENV ?? 'dev',
    tests: [],
  };
  private startTime = Date.now();

  onBegin(_config: FullConfig, suite: Suite): void {
    logger.info(`\n${'='.repeat(60)}`);
    logger.info(`Test run started | ${suite.allTests().length} tests | ENV=${this.summary.env}`);
    logger.info('='.repeat(60));
  }

  onTestEnd(test: TestCase, result: TestResult): void {
    this.summary.total++;
    const record: TestRecord = {
      title: test.titlePath().slice(1).join(' › '),
      status: result.status,
      duration: result.duration,
      retries: result.retry,
      error: result.errors[0]?.message?.split('\n')[0],
    };
    this.summary.tests.push(record);

    switch (result.status) {
      case 'passed':
        this.summary.passed++;
        break;
      case 'failed':
      case 'timedOut':
        this.summary.failed++;
        break;
      case 'skipped':
        this.summary.skipped++;
        break;
    }

    const icon = result.status === 'passed' ? '✓' : result.status === 'failed' ? '✗' : '○';
    const retry = result.retry > 0 ? ` (retry #${result.retry})` : '';
    logger.info(`${icon} ${record.title} [${(result.duration / 1000).toFixed(2)}s]${retry}`);

    if (result.status === 'failed' && result.errors[0]) {
      logger.error(`  ↳ ${record.error}`);
    }
  }

  onEnd(result: FullResult): void {
    this.summary.duration = Date.now() - this.startTime;
    const passRate =
      this.summary.total > 0
        ? ((this.summary.passed / this.summary.total) * 100).toFixed(1)
        : '0';

    logger.info(`\n${'='.repeat(60)}`);
    logger.info('RESULTS SUMMARY');
    logger.info('='.repeat(60));
    logger.info(`  Total    : ${this.summary.total}`);
    logger.info(`  Passed   : ${this.summary.passed}`);
    logger.info(`  Failed   : ${this.summary.failed}`);
    logger.info(`  Skipped  : ${this.summary.skipped}`);
    logger.info(`  Pass Rate: ${passRate}%`);
    logger.info(`  Duration : ${(this.summary.duration / 1000).toFixed(2)}s`);
    logger.info(`  Status   : ${result.status.toUpperCase()}`);
    logger.info('='.repeat(60) + '\n');

    this.writeHTMLSummary(passRate);
    this.writeJSONSummary();
  }

  private writeHTMLSummary(passRate: string): void {
    const outputDir = path.resolve(process.cwd(), 'reports');
    fs.mkdirSync(outputDir, { recursive: true });

    const statusColor = (status: string) => {
      const map: Record<string, string> = {
        passed: '#4CAF50',
        failed: '#f44336',
        skipped: '#FF9800',
        timedOut: '#9C27B0',
      };
      return map[status] ?? '#9e9e9e';
    };

    const rows = this.summary.tests
      .map(
        (t) => `
      <tr>
        <td class="test-title">${this.escapeHtml(t.title)}</td>
        <td><span class="badge" style="background:${statusColor(t.status)}20;color:${statusColor(t.status)}">${t.status}</span></td>
        <td>${(t.duration / 1000).toFixed(2)}s</td>
        <td>${t.retries > 0 ? `<span class="retry-badge">${t.retries}</span>` : '-'}</td>
        <td class="error-cell">${t.error ? `<code>${this.escapeHtml(t.error.substring(0, 150))}</code>` : '-'}</td>
      </tr>`
      )
      .join('');

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Test Execution Summary</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f8f9fa; color: #212529; }
    .header { background: linear-gradient(135deg, #1976D2, #42A5F5); color: white; padding: 28px 40px; }
    .header h1 { font-size: 26px; font-weight: 600; }
    .header .meta { margin-top: 6px; opacity: 0.9; font-size: 14px; }
    .container { max-width: 1280px; margin: 28px auto; padding: 0 24px; }
    .stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 28px; }
    .card { background: white; border-radius: 10px; padding: 22px; box-shadow: 0 2px 8px rgba(0,0,0,.06); text-align: center; border-top: 4px solid transparent; }
    .card.total { border-top-color: #1976D2; }
    .card.passed { border-top-color: #4CAF50; }
    .card.failed { border-top-color: #f44336; }
    .card.skipped { border-top-color: #FF9800; }
    .card .num { font-size: 42px; font-weight: 700; line-height: 1; }
    .card.passed .num { color: #4CAF50; }
    .card.failed .num { color: #f44336; }
    .card.skipped .num { color: #FF9800; }
    .card.total .num { color: #1976D2; }
    .card .lbl { font-size: 13px; color: #6c757d; margin-top: 6px; text-transform: uppercase; letter-spacing: .5px; }
    .progress-bar { background: #e9ecef; border-radius: 4px; height: 8px; margin-bottom: 28px; overflow: hidden; }
    .progress-fill { height: 100%; background: #4CAF50; border-radius: 4px; transition: width .3s; }
    table { width: 100%; border-collapse: collapse; background: white; border-radius: 10px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,.06); }
    thead { background: #f1f3f5; }
    th { padding: 13px 16px; text-align: left; font-size: 12px; font-weight: 600; color: #495057; text-transform: uppercase; letter-spacing: .5px; }
    td { padding: 11px 16px; border-top: 1px solid #f1f3f5; font-size: 13px; vertical-align: top; }
    tr:hover td { background: #f8f9fa; }
    .test-title { font-weight: 500; max-width: 500px; word-break: break-word; }
    .badge { padding: 3px 10px; border-radius: 20px; font-size: 11px; font-weight: 600; text-transform: uppercase; }
    .retry-badge { background: #fff3e0; color: #e65100; padding: 2px 7px; border-radius: 10px; font-size: 11px; font-weight: 600; }
    .error-cell code { font-size: 11px; color: #c62828; background: #fff5f5; padding: 2px 5px; border-radius: 3px; word-break: break-word; }
    .footer { text-align: center; padding: 20px; color: #adb5bd; font-size: 12px; margin-top: 16px; }
  </style>
</head>
<body>
  <div class="header">
    <h1>Test Execution Summary</h1>
    <div class="meta">ENV: ${this.summary.env} &nbsp;|&nbsp; Duration: ${(this.summary.duration / 1000).toFixed(2)}s &nbsp;|&nbsp; Pass Rate: ${passRate}% &nbsp;|&nbsp; Generated: ${new Date().toLocaleString()}</div>
  </div>
  <div class="container">
    <div class="stats">
      <div class="card total"><div class="num">${this.summary.total}</div><div class="lbl">Total</div></div>
      <div class="card passed"><div class="num">${this.summary.passed}</div><div class="lbl">Passed</div></div>
      <div class="card failed"><div class="num">${this.summary.failed}</div><div class="lbl">Failed</div></div>
      <div class="card skipped"><div class="num">${this.summary.skipped}</div><div class="lbl">Skipped</div></div>
    </div>
    <div class="progress-bar">
      <div class="progress-fill" style="width: ${passRate}%"></div>
    </div>
    <table>
      <thead>
        <tr><th>Test</th><th>Status</th><th>Duration</th><th>Retries</th><th>Error</th></tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="footer">playwright-framework &nbsp;•&nbsp; Powered by Playwright + TypeScript</div>
  </div>
</body>
</html>`;

    fs.writeFileSync(path.join(outputDir, 'summary.html'), html, 'utf-8');
    logger.info('Custom HTML summary → reports/summary.html');
  }

  private writeJSONSummary(): void {
    const outputDir = path.resolve(process.cwd(), 'reports/json');
    fs.mkdirSync(outputDir, { recursive: true });
    fs.writeFileSync(
      path.join(outputDir, 'summary.json'),
      JSON.stringify(this.summary, null, 2),
      'utf-8'
    );
  }

  private escapeHtml(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}

export default CustomReporter;
