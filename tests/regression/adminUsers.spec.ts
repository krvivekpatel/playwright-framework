import { test, expect } from '../baseTest';
import * as path from 'path';
import * as fs from 'fs';
import type { NewUserData } from '../../pages/addUserPage';

interface AdminUsersData {
  newUsers: NewUserData[];
  searchUserRole: string;
  adminModulePath: string;
  addUserPath: string;
  pageHeading: string;
}

const data = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, '../../data/adminUsers.json'), 'utf-8')
) as AdminUsersData;

test.describe('@regression Admin - System Users', () => {
  test.beforeEach(async ({ loginPage, dashboardPage, users }) => {
    await loginPage.navigate();
    await loginPage.login(users.admin);
    await loginPage.assertLoginSuccess();
    await dashboardPage.assertOnDashboard();
  });

  test('should add two new users successfully', async ({
    dashboardPage,
    adminUsersPage,
    addUserPage,
    page,
  }) => {
    for (const newUser of data.newUsers) {
      await dashboardPage.goToAdmin();
      await expect(page).toHaveURL(new RegExp(data.adminModulePath));
      await expect(adminUsersPage.pageHeading).toContainText(data.pageHeading);

      await adminUsersPage.clickAddUser();
      await expect(page).toHaveURL(new RegExp(data.addUserPath));

      await addUserPage.fillAddUserForm(newUser);
      await addUserPage.saveUser();

      await expect(page).toHaveURL(new RegExp(data.adminModulePath));
    }
  });

  test('should verify newly added users appear in the system users list', async ({
    dashboardPage,
    adminUsersPage,
    page,
  }) => {
    await dashboardPage.goToAdmin();
    await expect(page).toHaveURL(new RegExp(data.adminModulePath));

    for (const newUser of data.newUsers) {
      await adminUsersPage.searchByUsername(newUser.username);
      const count = await adminUsersPage.getRecordCount();
      expect(count).toBeGreaterThanOrEqual(1);

      const found = await adminUsersPage.isUsernameInTable(newUser.username);
      expect(found).toBe(true);

      await adminUsersPage.resetSearch();
    }
  });
});
