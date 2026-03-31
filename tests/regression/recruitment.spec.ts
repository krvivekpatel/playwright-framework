import { test, expect } from '../baseTest';
import * as path from 'path';
import * as fs from 'fs';
import type { VacancyData } from '../../pages/recruitmentPage';

interface RecruitmentData {
  vacancies: VacancyData[];
  recruitmentModulePath: string;
  addVacancyPath: string;
  pageHeading: string;
}

const data = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, '../../data/recruitment.json'), 'utf-8')
) as RecruitmentData;

test.describe('@regression Recruitment - Job Vacancies', () => {
  test.beforeEach(async ({ loginPage, dashboardPage, users }) => {
    await loginPage.navigate();
    await loginPage.login(users.admin);
    await loginPage.assertLoginSuccess();
    await dashboardPage.assertOnDashboard();
  });

  test('should add three job vacancies successfully', async ({
    dashboardPage,
    recruitmentPage,
    page,
  }) => {
    await dashboardPage.goToRecruitment();
    await expect(page).toHaveURL(new RegExp(data.recruitmentModulePath));
    await expect(recruitmentPage.pageHeading).toContainText(data.pageHeading);

    for (const vacancy of data.vacancies) {
      await recruitmentPage.clickAddVacancy();
      await expect(page).toHaveURL(new RegExp(data.addVacancyPath));

      await recruitmentPage.fillAddVacancyForm(vacancy);
      await recruitmentPage.saveVacancy();

      // After saving, navigate back to Recruitment list for next iteration
      if (data.vacancies.indexOf(vacancy) < data.vacancies.length - 1) {
        await dashboardPage.goToRecruitment();
      }
    }
  });

  test('should navigate to Recruitment module and display page heading', async ({
    dashboardPage,
    recruitmentPage,
    page,
  }) => {
    await dashboardPage.goToRecruitment();
    await expect(page).toHaveURL(new RegExp(data.recruitmentModulePath));
    await expect(recruitmentPage.pageHeading).toContainText(data.pageHeading);
    await expect(recruitmentPage.addVacancyButton).toBeVisible();
  });
});
