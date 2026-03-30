import type { Page, Locator } from '@playwright/test';
import { BasePage } from './basePage';
import logger from '../utils/logger';

export interface LoginCredentials {
  username: string;
  password: string;
}

export class LoginPage extends BasePage {
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorMessage: Locator;
  readonly loginLogo: Locator;

  constructor(page: Page) {
    super(page);
    this.usernameInput = page.locator('[data-test="username"]');
    this.passwordInput = page.locator('[data-test="password"]');
    this.loginButton = page.locator('[data-test="login-button"]');
    this.errorMessage = page.locator('[data-test="error"]');
    this.loginLogo = page.locator('.login_logo');
  }

  async navigate(): Promise<void> {
    await super.navigate('/');
    logger.info('Navigated to Login page');
  }

  async login(credentials: LoginCredentials): Promise<void> {
    logger.info(`Attempting login as: ${credentials.username}`);
    await this.fillInput(this.usernameInput, credentials.username);
    await this.fillInput(this.passwordInput, credentials.password);
    await this.clickElement(this.loginButton);
  }

  async getErrorMessage(): Promise<string> {
    return this.getText(this.errorMessage);
  }

  async isErrorVisible(): Promise<boolean> {
    return this.isVisible(this.errorMessage);
  }

  async assertLoginSuccess(): Promise<void> {
    await this.assertUrl(/inventory/);
    logger.info('Login successful — redirected to inventory page');
  }

  async assertLoginError(expectedMessage: string): Promise<void> {
    await this.assertVisible(this.errorMessage, 'Error message should be visible after failed login');
    await this.assertText(this.errorMessage, expectedMessage);
    logger.warn(`Login error verified: ${expectedMessage}`);
  }
}
