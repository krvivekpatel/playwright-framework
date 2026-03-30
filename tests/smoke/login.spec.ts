import { test, expect } from '../baseTest';

test.describe('@smoke Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.navigate();
  });

  test('should login successfully with standard user', async ({ loginPage, users }) => {
    await loginPage.login(users.standard);
    await loginPage.assertLoginSuccess();
  });

  test('should display error for locked-out user', async ({ loginPage, users, testData }) => {
    await loginPage.login(users.lockedOut);
    await loginPage.assertLoginError(testData.errorMessages.lockedOut);
  });

  test('should display error when username is empty', async ({ loginPage, testData }) => {
    await loginPage.login({ username: '', password: 'secret_sauce' });
    await loginPage.assertLoginError(testData.errorMessages.emptyUsername);
  });

  test('should display error when password is empty', async ({ loginPage, testData }) => {
    await loginPage.login({ username: 'standard_user', password: '' });
    await loginPage.assertLoginError(testData.errorMessages.emptyPassword);
  });

  test('should login successfully with performance glitch user', async ({
    loginPage,
    users,
  }) => {
    await loginPage.login(users.performanceGlitch);
    await loginPage.assertLoginSuccess();
  });

  test('should display login logo on page load', async ({ loginPage }) => {
    await expect(loginPage.loginLogo).toBeVisible();
    await expect(loginPage.loginLogo).toHaveText('Swag Labs');
  });
});
