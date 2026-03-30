# Playwright Framework

Enterprise-grade Playwright TypeScript test automation framework targeting [saucedemo.com](https://www.saucedemo.com).

## Features

- **TypeScript** with strict typing throughout
- **Advanced Page Object Model** — page classes extend `BasePage`, encapsulate all locators and business logic
- **Custom fixture chain** — pages and test data auto-injected via `baseTest.ts`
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
|------|----------|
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
│   ├── config.ts              # Loads env JSON + .env overrides
│   ├── playwright.config.ts   # Playwright project configuration
│   └── env/                   # Per-environment JSON configs
│       ├── dev.json
│       ├── qa.json
│       └── prod.json
├── data/
│   ├── users.json             # User credentials
│   └── testData.json          # Checkout data, products, error messages
├── pages/                     # Page Object Model
│   ├── basePage.ts            # Abstract base with shared utilities
│   ├── loginPage.ts
│   ├── inventoryPage.ts
│   ├── cartPage.ts
│   └── checkoutPage.ts
├── fixtures/
│   ├── pageFixtures.ts        # Injects page objects into tests
│   └── testFixtures.ts        # Injects test data (users, testData)
├── tests/
│   ├── baseTest.ts            # Re-exports extended test + expect
│   ├── smoke/
│   │   └── login.spec.ts      # @smoke: login scenarios
│   └── regression/
│       └── checkout.spec.ts   # @regression: full checkout flows
├── utils/
│   ├── logger.ts              # Winston structured logger
│   ├── reporter.ts            # Custom Playwright reporter
│   ├── helpers.ts             # Utilities: accessibility, retry, price parsing
│   └── apiUtils.ts            # Axios API client with auth support
└── .github/workflows/
    └── ci-cd.yml              # CI matrix: 3 browsers × 3 shards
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
    this.someButton = page.locator('[data-test="some-button"]');
  }

  async doSomething(): Promise<void> {
    await this.clickElement(this.someButton);
  }
}
```

2. Add it to `fixtures/pageFixtures.ts`:

```typescript
myPage: async ({ page }, use) => {
  await use(new MyPage(page));
},
```

3. Add the type to the `PageFixtures` interface in the same file.

---

## Adding a New Test

```typescript
// tests/regression/myFeature.spec.ts
import { test, expect } from '../baseTest';

test.describe('@regression My Feature', () => {
  test.beforeEach(async ({ loginPage, users }) => {
    await loginPage.navigate();
    await loginPage.login(users.standard);
  });

  test('should do something', async ({ inventoryPage }) => {
    await inventoryPage.assertOnInventoryPage();
    // ...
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
|----------|---------|-------------|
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
