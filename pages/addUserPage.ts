import type { Page, Locator } from '@playwright/test';
import { BasePage } from './basePage';
import logger from '../utils/logger';

export interface NewUserData {
  userRole: string;
  employeeName: string;
  username: string;
  password: string;
  confirmPassword: string;
  status: string;
}

export class AddUserPage extends BasePage {
  readonly pageHeading: Locator;
  readonly userRoleDropdown: Locator;
  readonly statusDropdown: Locator;
  readonly employeeNameInput: Locator;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly confirmPasswordInput: Locator;
  readonly saveButton: Locator;
  readonly cancelButton: Locator;
  readonly successToast: Locator;

  constructor(page: Page) {
    super(page);
    this.pageHeading = page.locator('.oxd-topbar-header-breadcrumb h6');
    // OXD dropdowns — indexed by form row order
    this.userRoleDropdown = page.locator('.oxd-select-wrapper').nth(0);
    this.statusDropdown = page.locator('.oxd-select-wrapper').nth(1);
    this.employeeNameInput = page.locator(
      '.oxd-autocomplete-wrapper input[placeholder="Type for hints..."]'
    );
    this.usernameInput = page.locator('input[autocomplete="username"]');
    this.passwordInput = page.locator('input[type="password"]').nth(0);
    this.confirmPasswordInput = page.locator('input[type="password"]').nth(1);
    this.saveButton = page.getByRole('button', { name: 'Save' });
    this.cancelButton = page.getByRole('button', { name: 'Cancel' });
    this.successToast = page.locator('.oxd-toast--success');
  }

  async selectDropdownOption(dropdown: Locator, optionText: string): Promise<void> {
    await this.clickElement(dropdown);
    const option = this.page.locator('.oxd-select-option').filter({ hasText: optionText });
    await this.clickElement(option);
  }

  async selectEmployeeFromAutocomplete(employeeName: string): Promise<void> {
    logger.info(`Selecting employee: ${employeeName}`);
    await this.fillInput(this.employeeNameInput, employeeName.split(' ')[0]);
    const suggestion = this.page
      .locator('.oxd-autocomplete-dropdown .oxd-autocomplete-option')
      .filter({ hasText: employeeName })
      .first();
    await this.waitForElement(suggestion, 15000);
    await this.clickElement(suggestion);
  }

  async fillAddUserForm(user: NewUserData): Promise<void> {
    logger.info(`Filling Add User form for: ${user.username}`);
    await this.selectDropdownOption(this.userRoleDropdown, user.userRole);
    await this.selectEmployeeFromAutocomplete(user.employeeName);
    await this.selectDropdownOption(this.statusDropdown, user.status);
    await this.fillInput(this.usernameInput, user.username);
    await this.fillInput(this.passwordInput, user.password);
    await this.fillInput(this.confirmPasswordInput, user.confirmPassword);
  }

  async saveUser(): Promise<void> {
    logger.info('Saving new user');
    await this.clickElement(this.saveButton);
    await this.page.waitForURL(/\/web\/index\.php\/admin\/viewSystemUsers/, { timeout: 15000 });
  }
}
