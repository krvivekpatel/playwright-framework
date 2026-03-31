import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/loginPage';
import { DashboardPage } from '../pages/dashboardPage';
import { AdminUsersPage } from '../pages/adminUsersPage';
import { AddUserPage } from '../pages/addUserPage';
import { RecruitmentPage } from '../pages/recruitmentPage';

type PageFixtures = {
  loginPage: LoginPage;
  dashboardPage: DashboardPage;
  adminUsersPage: AdminUsersPage;
  addUserPage: AddUserPage;
  recruitmentPage: RecruitmentPage;
};

export const test = base.extend<PageFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  dashboardPage: async ({ page }, use) => {
    await use(new DashboardPage(page));
  },
  adminUsersPage: async ({ page }, use) => {
    await use(new AdminUsersPage(page));
  },
  addUserPage: async ({ page }, use) => {
    await use(new AddUserPage(page));
  },
  recruitmentPage: async ({ page }, use) => {
    await use(new RecruitmentPage(page));
  },
});

export { expect } from '@playwright/test';
