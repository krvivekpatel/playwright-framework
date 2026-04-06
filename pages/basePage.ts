import type { Page, Locator } from '@playwright/test';
import { expect } from '@playwright/test';
import logger from '../utils/logger';

export abstract class BasePage {
  protected readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async navigate(path = '/'): Promise<void> {
    logger.info(`Navigating to: ${path}`);
    await this.page.goto(path, { waitUntil: 'load' });
    await this.page.waitForLoadState('networkidle');
  }

  async waitForElement(locator: Locator, timeout = 30000): Promise<void> {
    await locator.waitFor({ state: 'visible', timeout });
  }

  async clickElement(locator: Locator): Promise<void> {
    await this.waitForElement(locator);
    await locator.click();
  }

  async fillInput(locator: Locator, value: string): Promise<void> {
    await this.waitForElement(locator);
    await locator.clear();
    await locator.fill(value);
  }

  async getText(locator: Locator): Promise<string> {
    await this.waitForElement(locator);
    return (await locator.textContent()) ?? '';
  }

  async isVisible(locator: Locator): Promise<boolean> {
    return locator.isVisible();
  }

  async assertVisible(locator: Locator, message?: string): Promise<void> {
    await expect(locator, message).toBeVisible();
  }

  async assertText(locator: Locator, expected: string): Promise<void> {
    await expect(locator).toHaveText(expected);
  }

  async assertUrl(expected: string | RegExp): Promise<void> {
    await expect(this.page).toHaveURL(expected);
  }

  async waitForNetworkIdle(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
  }

  async takeScreenshot(name: string): Promise<Buffer> {
    logger.info(`Taking screenshot: ${name}`);
    return this.page.screenshot({ fullPage: true });
  }

  async assertSnapshot(name: string): Promise<void> {
    await expect(this.page).toHaveScreenshot(`${name}.png`);
  }

  async getTitle(): Promise<string> {
    return this.page.title();
  }
}
