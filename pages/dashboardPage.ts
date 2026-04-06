import type { Page, Locator } from '@playwright/test';
import { BasePage } from './basePage';
import logger from '../utils/logger';

export class DashboardPage extends BasePage {
  readonly dashboardHeading: Locator;
  readonly adminNavLink: Locator;
  readonly recruitmentNavLink: Locator;
  readonly userDropdown: Locator;
  readonly logoutMenuItem: Locator;

  constructor(page: Page) {
    super(page);
    this.dashboardHeading = page.locator('.oxd-topbar-header-breadcrumb h6');
    this.adminNavLink = page.locator('.oxd-main-menu-item-wrapper a[href*="admin"]').first();
    this.recruitmentNavLink = page.locator('.oxd-main-menu-item-wrapper a[href*="recruitment"]').first();
    this.userDropdown = page.locator('.oxd-userdropdown-tab');
    this.logoutMenuItem = page.locator('.oxd-userdropdown-link').filter({ hasText: 'Logout' });
  }

  async assertOnDashboard(): Promise<void> {
    await this.page.waitForURL(/\/web\/index\.php\/dashboard\/index/, { timeout: 60000 });
    await this.waitForElement(this.dashboardHeading);
    logger.info('Confirmed on OrangeHRM Dashboard');
  }

  async goToAdmin(): Promise<void> {
    logger.info('Navigating to Admin module');
    await this.waitForElement(this.adminNavLink);
    await this.clickElement(this.adminNavLink);
    await this.page.waitForURL(/\/web\/index\.php\/admin\/viewSystemUsers/, { timeout: 60000 });
    await this.page.waitForLoadState('networkidle');
  }

  async goToRecruitment(): Promise<void> {
    logger.info('Navigating to Recruitment module');
    await this.waitForElement(this.recruitmentNavLink);
    await this.clickElement(this.recruitmentNavLink);
    await this.page.waitForURL(/\/web\/index\.php\/recruitment\/viewRecruitmentModule/, { timeout: 60000 });
    await this.page.waitForLoadState('networkidle');
  }

  async logout(): Promise<void> {
    logger.info('Logging out');
    await this.clickElement(this.userDropdown);
    await this.clickElement(this.logoutMenuItem);
    await this.page.waitForURL(/\/web\/index\.php\/auth\/login/, { timeout: 30000 });
  }
}
