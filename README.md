# Playwright Framework

Enterprise-grade Playwright TypeScript test automation framework targeting [OrangeHRM](https://opensource-demo.orangehrmlive.com) — an open-source Human Resource Management web application.

## Features

- **TypeScript** with strict typing throughout
- **Advanced Page Object Model** — page classes extend `BasePage`, encapsulate all locators and business logic
- **Custom fixture chain** — pages and test data auto-injected via `baseTest.ts`
- **Feature-scoped JSON data** — each module has its own data file in `data/`
- **Multi-environment config** — `dev`, `qa`, `prod` JSON configs, overridable via `.env`
- **Allure + HTML + custom summary reporters** — one command generates all reports
- **Structured Winston logging** — console + file output with configurable levels
- **Cross-browser + mobile** — Chromium, Firefox, WebKit, Pixel 5, iPhone 13
- **Accessibility testing** — axe-playwright integration in `helpers.ts`
- **Visual regression** — Playwright `toHaveScreenshot()` snapshots
- **API utilities** — Axios-based `ApiClient` with auth token management
- **CI/CD** — GitHub Actions with matrix sharding across browsers
- **Docker** support for containerised runs
- **ESLint 9 + Prettier + Husky** pre-commit hooks

---

## Prerequisites

- Node.js >= 18
- npm >= 9

---

## Setup

```bash
# 1. Enter the project directory
cd playwright-framework

# 2. Install dependencies
npm install

# 3. Install Playwright browsers
npm run install:browsers:deps

# 4. Copy and configure environment variables
cp .env.example .env
# Edit .env as needed

# 5. Install Husky git hooks
npm run prepare
```

---

## Target Application

| Property | Value |
|---|---|
| Application | OrangeHRM (Human Resource Management) |
| Login URL | `https://opensource-demo.orangehrmlive.com/web/index.php/auth/login` |
| Demo credentials | `Admin` / `admin123` |
| Post-login flow | Login → Dashboard (`/dashboard/index`) |
| UI framework | Vue.js + OXD Component Library |

### Application Modules Under Test

| Module | URL |
|---|---|
| Admin — System Users | `/web/index.php/admin/viewSystemUsers` |
| Admin — Add User | `/web/index.php/admin/saveSystemUser` |
| Recruitment | `/web/index.php/recruitment/viewRecruitmentModule` |
| Recruitment — Add Vacancy | `/web/index.php/recruitment/addJobVacancy` |

---

## Running Tests

```bash
# Run all tests (uses dev config by default)
npm test

# Run against a specific environment
npm run test:qa
npm run test:prod

# Run by tag
npm run test:smoke        # @smoke tagged tests
npm run test:regression   # @regression tagged tests

# Run on a specific browser
npm run test:chromium
npm run test:firefox
npm run test:webkit
npm run test:mobile       # Pixel 5 viewport

# Run in headed mode (visible browser)
npm run test:headed

# Run in debug mode (Playwright Inspector)
npm run test:debug

# Run with sharding (CI-style)
SHARD=1/3 npm run test:shard
```

---

## Test Coverage

### Smoke Tests

| File | Tag | Tests | Covers |
|---|---|---|---|
| `tests/smoke/login.spec.ts` | `@smoke` | 6 | Form visibility, valid login, invalid credentials, empty form, partial credentials |

### Regression Tests

| File | Tag | Tests | Covers |
|---|---|---|---|
| `tests/regression/adminUsers.spec.ts` | `@regression` | 2 | Add 2 new system users, verify users appear in search results |
| `tests/regression/recruitment.spec.ts` | `@regression` | 2 | Add 3 job vacancies, module heading + Add button visibility |

---

## Reports

```bash
# Open Playwright HTML report
npm run report:html

# Generate and open Allure report
npm run report:allure

# Serve live Allure report
npm run allure:serve
```

Reports are written to:

| Path | Contents |
|---|---|
| `reports/html/` | Playwright HTML report |
| `reports/allure-results/` | Raw Allure result files |
| `reports/allure-report/` | Generated Allure HTML report |
| `reports/summary.html` | Custom single-page summary |
| `reports/json/` | JSON results |
| `reports/logs/` | Winston log files |

---

## Project Structure

```
playwright-framework/
├── config/
│   ├── config.ts                     # Loads env JSON + .env overrides
│   ├── playwright.config.ts          # Playwright project configuration
│   ├── global-setup.ts               # Health check + output dir creation
│   ├── global-teardown.ts            # Run summary + reporting
│   └── env/
│       ├── dev.json                  # https://opensource-demo.orangehrmlive.com
│       ├── qa.json
│       └── prod.json
├── data/
│   ├── users.json                    # admin / invalid user credentials
│   ├── testData.json                 # Error messages, shared test config
│   ├── adminUsers.json               # 2 new users to add via Admin module
│   └── recruitment.json             # 3 job vacancies to add via Recruitment module
├── pages/                            # Page Object Model
│   ├── basePage.ts                   # Abstract base — navigate, click, fill, assert helpers
│   ├── loginPage.ts                  # Login form — username, password, error handling
│   ├── dashboardPage.ts              # OrangeHRM Dashboard — top nav, module links, logout
│   ├── adminUsersPage.ts             # Admin > System Users — list, search, Add button
│   ├── addUserPage.ts                # Add User form — role, employee, username, password
│   └── recruitmentPage.ts           # Recruitment — vacancies list, Add Vacancy form
├── fixtures/
│   ├── pageFixtures.ts               # Injects all 5 page objects
│   └── testFixtures.ts               # Injects users + testData from JSON
├── tests/
│   ├── baseTest.ts                   # Re-exports extended test + expect
│   ├── smoke/
│   │   └── login.spec.ts             # @smoke: login positive + negative cases
│   └── regression/
│       ├── adminUsers.spec.ts        # @regression: add + verify 2 system users
│       └── recruitment.spec.ts      # @regression: add 3 job vacancies
├── utils/
│   ├── logger.ts                     # Winston structured logger
│   ├── reporter.ts                   # Custom Playwright reporter
│   ├── helpers.ts                    # Utilities: accessibility, retry, random strings
│   └── apiUtils.ts                   # Axios API client with auth support
└── .github/workflows/
    └── ci-cd.yml                     # CI matrix: 3 browsers × 3 shards
```

---

## Adding a New Page

1. Create `pages/myPage.ts` extending `BasePage`:

```typescript
import type { Page, Locator } from '@playwright/test';
import { BasePage } from './basePage';

export class MyPage extends BasePage {
  readonly someButton: Locator;

  constructor(page: Page) {
    super(page);
    this.someButton = page.getByRole('button', { name: 'Some Button' });
  }

  async doSomething(): Promise<void> {
    await this.clickElement(this.someButton);
  }
}
```

2. Register it in `fixtures/pageFixtures.ts`:

```typescript
myPage: async ({ page }, use) => {
  await use(new MyPage(page));
},
```

3. Add the type to the `PageFixtures` type in the same file.

---

## Adding a New Test

```typescript
// tests/regression/myFeature.spec.ts
import { test, expect } from '../baseTest';
import * as path from 'path';
import * as fs from 'fs';

const data = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, '../../data/myFeature.json'), 'utf-8')
);

test.describe('@regression My Feature', () => {
  test.beforeEach(async ({ loginPage, dashboardPage, users }) => {
    await loginPage.navigate();
    await loginPage.login(users.admin);
    await loginPage.assertLoginSuccess();
    await dashboardPage.assertOnDashboard();
  });

  test('should navigate to my feature page', async ({ page }) => {
    await expect(page).toHaveURL(new RegExp(data.urlPattern));
  });
});
```

---

## Running in Docker

```bash
# Run all tests
docker-compose run playwright

# Run smoke tests only
docker-compose run playwright-smoke

# Run with a specific environment
ENV=prod docker-compose run playwright
```

---

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `ENV` | `dev` | Target environment: `dev`, `qa`, `prod` |
| `HEADLESS` | `true` | Run browser headlessly |
| `SLOW_MO` | `0` | Milliseconds to slow each action (useful for debugging) |
| `TIMEOUT` | `30000` | Global navigation timeout (ms) |
| `WORKERS` | `4` | Number of parallel workers |
| `RETRIES` | `1` | Test retry count on failure |
| `LOG_LEVEL` | `info` | Winston log level: `error`, `warn`, `info`, `debug` |
| `BASE_URL` | *(from env JSON)* | Override the base URL |

---

## Code Quality

```bash
npm run lint          # Run ESLint
npm run lint:fix      # Auto-fix lint issues
npm run format        # Prettier format all files
npm run typecheck     # TypeScript type check (no emit)
npm run clean         # Remove reports/ and test-results/
```
