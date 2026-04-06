import { defineConfig, devices } from '@playwright/test';
import config from './config';

export default defineConfig({
  testDir: '../tests',
  globalSetup: './global-setup',
  globalTeardown: './global-teardown',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: config.retries,
  workers: process.env.CI ? config.workers : undefined,
  timeout: config.timeout,

  reporter: [
    ['html', { outputFolder: '../reports/html', open: 'never' }],
    ['allure-playwright', { resultsDir: '../reports/allure-results' }],
    ['list'],
    ['json', { outputFile: '../reports/json/results.json' }],
    ['../utils/reporter', {}],
  ],

  use: {
    baseURL: config.baseUrl,
    headless: config.headless,
    slowMo: config.slowMo,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'on-first-retry',
    actionTimeout: 30000,
    navigationTimeout: config.timeout,
  },

  expect: {
    timeout: 10000,
  },

  outputDir: '../test-results',

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    // {
    //   name: 'firefox',
    //   use: { ...devices['Desktop Firefox'] },
    // },
    // {
    //   name: 'webkit',
    //   use: { ...devices['Desktop Safari'] },
    // },
    // {
    //   name: 'mobile-chrome',
    //   use: { ...devices['Pixel 5'] },
    // },
    // {
    //   name: 'mobile-safari',
    //   use: { ...devices['iPhone 13'] },
    // },
  ],
});
