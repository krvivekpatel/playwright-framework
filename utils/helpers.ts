import type { Page } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';
import logger from './logger';

/** Wait for a network response matching urlPattern while performing an action */
export async function waitForApiResponse(
  page: Page,
  urlPattern: string | RegExp,
  action: () => Promise<void>
): Promise<void> {
  const [response] = await Promise.all([page.waitForResponse(urlPattern), action()]);
  logger.debug(`API response: ${response.url()} — ${response.status()}`);
}

/** Retry an async action up to `retries` times with `delayMs` between attempts */
export async function retryAction(
  action: () => Promise<void>,
  retries = 3,
  delayMs = 1000
): Promise<void> {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      await action();
      return;
    } catch (error) {
      logger.warn(`Attempt ${attempt}/${retries} failed: ${(error as Error).message}`);
      if (attempt === retries) throw error;
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
}

/** Run an axe accessibility scan on the current page and return violations */
export async function runAccessibilityScan(
  page: Page,
  tags: string[] = ['wcag2a', 'wcag2aa']
): Promise<{ violations: { id: string; description: string; impact: string | null }[] }> {
  const results = await new AxeBuilder({ page }).withTags(tags).analyze();
  const violations = results.violations.map((v) => ({
    id: v.id,
    description: v.description,
    impact: v.impact ?? null,
  }));
  if (violations.length > 0) {
    logger.warn(`Accessibility violations found: ${violations.length}`);
    violations.forEach((v) => logger.warn(`  [${v.impact}] ${v.id}: ${v.description}`));
  }
  return { violations };
}

export function parsePrice(priceText: string): number {
  return parseFloat(priceText.replace(/[^0-9.]/g, ''));
}

export function generateRandomString(length = 8): string {
  return Math.random().toString(36).substring(2, length + 2);
}

export function generateRandomEmail(): string {
  return `test.${generateRandomString(6)}@example.com`;
}

export function formatDate(date: Date = new Date()): string {
  return date.toISOString().split('T')[0];
}
