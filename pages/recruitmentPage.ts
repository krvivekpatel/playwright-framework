import type { Page, Locator } from '@playwright/test';
import { BasePage } from './basePage';
import logger from '../utils/logger';

export interface VacancyData {
  jobTitle: string;
  vacancyName: string;
  hiringManager: string;
  numOfPositions: string;
  description: string;
  status: string;
}

export class RecruitmentPage extends BasePage {
  readonly pageHeading: Locator;
  readonly addVacancyButton: Locator;
  readonly vacanciesTab: Locator;
  // Add Vacancy form
  readonly jobTitleDropdown: Locator;
  readonly vacancyNameInput: Locator;
  readonly hiringManagerInput: Locator;
  readonly numOfPositionsInput: Locator;
  readonly descriptionTextarea: Locator;
  readonly statusToggle: Locator;
  readonly saveButton: Locator;
  readonly successToast: Locator;
  readonly tableRows: Locator;

  constructor(page: Page) {
    super(page);
    this.pageHeading = page.locator('.oxd-topbar-header-breadcrumb h6');
    this.addVacancyButton = page.getByRole('button', { name: 'Add' });
    this.vacanciesTab = page.locator('.oxd-tab-button').filter({ hasText: 'Vacancies' });
    // Add Vacancy form fields
    this.jobTitleDropdown = page.locator('.oxd-select-wrapper').first();
    this.vacancyNameInput = page.locator('.oxd-input').nth(1);
    this.hiringManagerInput = page.locator(
      '.oxd-autocomplete-wrapper input[placeholder="Type for hints..."]'
    );
    this.numOfPositionsInput = page.locator('.oxd-input').nth(2);
    this.descriptionTextarea = page.locator('textarea.oxd-textarea');
    this.statusToggle = page.locator('.oxd-switch-input');
    this.saveButton = page.getByRole('button', { name: 'Save' });
    this.successToast = page.locator('.oxd-toast--success');
    this.tableRows = page.locator('.oxd-table-body .oxd-table-row');
  }

  async navigate(): Promise<void> {
    await super.navigate('/web/index.php/recruitment/viewRecruitmentModule');
    logger.info('Navigated to Recruitment module');
  }

  async clickAddVacancy(): Promise<void> {
    logger.info('Clicking Add button to open Add Vacancy form');
    await this.clickElement(this.addVacancyButton);
    await this.page.waitForURL(/\/web\/index\.php\/recruitment\/addJobVacancy/, { timeout: 10000 });
  }

  async selectJobTitle(jobTitle: string): Promise<void> {
    await this.clickElement(this.jobTitleDropdown);
    const option = this.page
      .locator('.oxd-select-option')
      .filter({ hasText: jobTitle })
      .first();
    await this.clickElement(option);
  }

  async selectHiringManager(managerName: string): Promise<void> {
    logger.info(`Selecting hiring manager: ${managerName}`);
    await this.fillInput(this.hiringManagerInput, managerName.split(' ')[0]);
    const suggestion = this.page
      .locator('.oxd-autocomplete-dropdown .oxd-autocomplete-option')
      .filter({ hasText: managerName })
      .first();
    await this.waitForElement(suggestion, 15000);
    await this.clickElement(suggestion);
  }

  async fillAddVacancyForm(vacancy: VacancyData): Promise<void> {
    logger.info(`Filling Add Vacancy form: ${vacancy.vacancyName}`);
    await this.selectJobTitle(vacancy.jobTitle);
    await this.fillInput(this.vacancyNameInput, vacancy.vacancyName);
    await this.selectHiringManager(vacancy.hiringManager);
    await this.fillInput(this.numOfPositionsInput, vacancy.numOfPositions);
    await this.fillInput(this.descriptionTextarea, vacancy.description);
  }

  async saveVacancy(): Promise<void> {
    logger.info('Saving vacancy');
    await this.clickElement(this.saveButton);
    await this.page.waitForURL(
      /\/web\/index\.php\/recruitment\/(viewRecruitmentModule|addJobVacancy)/,
      { timeout: 15000 }
    );
  }

  async isVacancyInTable(vacancyName: string): Promise<boolean> {
    const rows = await this.tableRows.all();
    for (const row of rows) {
      const cells = await row.locator('.oxd-table-cell').all();
      for (const cell of cells) {
        const text = ((await cell.textContent()) ?? '').trim();
        if (text === vacancyName) return true;
      }
    }
    return false;
  }
}
