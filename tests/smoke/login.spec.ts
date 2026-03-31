import { test, expect } from '../baseTest';

test.describe('@smoke Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.navigate();
  });

  test('should display login form elements', async ({ loginPage }) => {
    await expect(loginPage.usernameInput).toBeVisible();
    await expect(loginPage.passwordInput).toBeVisible();
    await expect(loginPage.loginButton).toBeVisible();
  });

  test('should login successfully with valid admin credentials', async ({
    loginPage,
    users,
  }) => {
    await loginPage.login(users.admin);
    await loginPage.assertLoginSuccess();
  });

  test('should show error with invalid credentials', async ({
    loginPage,
    users,
    testData,
  }) => {
    await loginPage.login(users.invalid);
    await loginPage.assertInvalidCredentialsError(testData.errorMessages.invalidCredentials);
  });

  test('should show required errors when submitting empty form', async ({
    loginPage,
    testData,
  }) => {
    await loginPage.loginWithEmptyFields();
    await loginPage.assertEmptyFieldErrors(testData.errorMessages.emptyUsername);
  });

  test('should show error when only username is provided', async ({
    loginPage,
    users,
    testData,
  }) => {
    await loginPage.fillInput(loginPage.usernameInput, users.admin.username);
    await loginPage.loginWithEmptyFields();
    await loginPage.assertEmptyFieldErrors(testData.errorMessages.emptyPassword);
  });

  test('should show error when only password is provided', async ({
    loginPage,
    users,
    testData,
  }) => {
    await loginPage.fillInput(loginPage.passwordInput, users.admin.password);
    await loginPage.loginWithEmptyFields();
    await expect(loginPage.usernameError).toBeVisible();
  });
});
