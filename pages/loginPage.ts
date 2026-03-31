import type { Page, Locator } from '@playwright/test';
import { expect } from '@playwright/test';
import { BasePage } from './basePage';
import logger from '../utils/logger';

export interface Credentials {
  username: string;
  password: string;
}

export class LoginPage extends BasePage {
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorAlert: Locator;
  readonly usernameError: Locator;
  readonly passwordError: Locator;

  constructor(page: Page) {
    super(page);
    this.usernameInput = page.locator('input[name="username"]');
    this.passwordInput = page.locator('input[name="password"]');
    this.loginButton = page.getByRole('button', { name: 'Login' });
    this.errorAlert = page.locator('.oxd-alert-content-text');
    this.usernameError = page.locator(
      '.oxd-form-row:has(input[name="username"]) .oxd-input-field-error-message'
    );
    this.passwordError = page.locator(
      '.oxd-form-row:has(input[name="password"]) .oxd-input-field-error-message'
    );
  }

  async navigate(): Promise<void> {
    await super.navigate('/web/index.php/auth/login');
    logger.info('Navigated to OrangeHRM login page');
  }

  async login(credentials: Credentials): Promise<void> {
    logger.info(`Attempting login as: ${credentials.username}`);
    await this.fillInput(this.usernameInput, credentials.username);
    await this.fillInput(this.passwordInput, credentials.password);
    await this.clickElement(this.loginButton);
  }

  async loginWithEmptyFields(): Promise<void> {
    logger.info('Submitting login form with empty fields');
    await this.clickElement(this.loginButton);
  }

  async assertLoginSuccess(): Promise<void> {
    await this.page.waitForURL(/\/web\/index\.php\/dashboard\/index/, { timeout: 20000 });
    logger.info('Login successful — on OrangeHRM dashboard');
  }

  async assertInvalidCredentialsError(expectedMessage: string): Promise<void> {
    await this.waitForElement(this.errorAlert);
    await expect(this.errorAlert).toContainText(expectedMessage);
    logger.warn(`Login error verified: ${expectedMessage}`);
  }

  async assertEmptyFieldErrors(expectedMessage: string): Promise<void> {
    await this.waitForElement(this.usernameError);
    await expect(this.usernameError).toHaveText(expectedMessage);
    await this.waitForElement(this.passwordError);
    await expect(this.passwordError).toHaveText(expectedMessage);
  }
}
