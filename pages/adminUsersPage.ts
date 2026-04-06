import type { Page, Locator } from '@playwright/test';
import { BasePage } from './basePage';
import logger from '../utils/logger';

export class AdminUsersPage extends BasePage {
  readonly pageHeading: Locator;
  readonly addButton: Locator;
  readonly searchUsernameInput: Locator;
  readonly searchButton: Locator;
  readonly resetButton: Locator;
  readonly userRecordsFound: Locator;
  readonly tableRows: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.pageHeading = page.locator('.oxd-topbar-header-breadcrumb h6');
    this.addButton = page.getByRole('button', { name: 'Add' });
    this.searchUsernameInput = page.locator(
      '.oxd-form .oxd-input-group:has(.oxd-label) input.oxd-input'
    ).first();
    this.searchButton = page.getByRole('button', { name: 'Search' });
    this.resetButton = page.getByRole('button', { name: 'Reset' });
    this.userRecordsFound = page.locator('.oxd-text--span').filter({ hasText: /Record/ });
    this.tableRows = page.locator('.oxd-table-body .oxd-table-row');
  }

  async navigate(): Promise<void> {
    await super.navigate('/web/index.php/admin/viewSystemUsers');
    logger.info('Navigated to Admin System Users page');
  }

  async clickAddUser(): Promise<void> {
    logger.info('Clicking Add button to open Add User form');
    await this.waitForElement(this.addButton);
    await this.clickElement(this.addButton);
    await this.page.waitForURL(/\/web\/index\.php\/admin\/saveSystemUser/, { timeout: 30000 });
    await this.page.waitForLoadState('networkidle');
  }

  async searchByUsername(username: string): Promise<void> {
    logger.info(`Searching for user: ${username}`);
    await this.waitForElement(this.searchUsernameInput);
    await this.fillInput(this.searchUsernameInput, username);
    await this.clickElement(this.searchButton);
    await this.page.waitForLoadState('networkidle');
    await this.waitForElement(this.userRecordsFound);
  }

  async resetSearch(): Promise<void> {
    await this.clickElement(this.resetButton);
    await this.page.waitForLoadState('networkidle');
  }

  async getRecordCount(): Promise<number> {
    await this.waitForElement(this.userRecordsFound);
    const text = await this.getText(this.userRecordsFound);
    const match = text.match(/(\d+)/);
    return match ? parseInt(match[1], 10) : 0;
  }

  async isUsernameInTable(username: string): Promise<boolean> {
    const rows = await this.tableRows.all();
    for (const row of rows) {
      const cell = row.locator('.oxd-table-cell').nth(1);
      const text = ((await cell.textContent()) ?? '').trim();
      if (text === username) return true;
    }
    return false;
  }
}
