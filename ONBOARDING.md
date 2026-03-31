# New Joiner Onboarding Guide — Playwright Automation Framework

Welcome to the team! This guide walks you through everything you need to know to start contributing to the Playwright automation framework — from environment setup to writing your first test.

---

## Table of Contents

1. [Framework Overview](#1-framework-overview)
2. [Prerequisites](#2-prerequisites)
3. [Initial Setup](#3-initial-setup)
4. [Framework Architecture](#4-framework-architecture)
5. [Core Concepts](#5-core-concepts)
   - [Page Object Model (POM)](#51-page-object-model-pom)
   - [Fixtures](#52-fixtures)
   - [Configuration & Environments](#53-configuration--environments)
   - [Test Data](#54-test-data)
6. [Writing Tests](#6-writing-tests)
7. [Running Tests](#7-running-tests)
8. [Test Reports](#8-test-reports)
9. [Utilities](#9-utilities)
10. [CI/CD Pipeline](#10-cicd-pipeline)
11. [Code Quality](#11-code-quality)
12. [Global Setup & Teardown](#12-global-setup--teardown)
13. [Best Practices](#13-best-practices)
14. [Troubleshooting](#14-troubleshooting)

---

## 1. Framework Overview

This is an **enterprise-grade Playwright TypeScript test automation framework** targeting [OrangeHRM](https://opensource-demo.orangehrmlive.com) — an open-source Human Resource Management web application built with Vue.js and the OXD component library.

### Key Features at a Glance

| Feature | Technology |
|---|---|
| Test runner | Playwright 1.58+ |
| Language | TypeScript (strict mode) |
| Test pattern | Page Object Model (POM) |
| Multi-browser | Chromium, Firefox, WebKit, Mobile Chrome, Mobile Safari |
| Multi-environment | `dev`, `qa`, `prod` |
| Reporting | Allure, HTML, JSON, Custom summary |
| Logging | Winston (structured logs) |
| API testing | Axios HTTP client |
| Accessibility | axe-core / axe-playwright |
| CI/CD | GitHub Actions (matrix sharding) |
| Code quality | ESLint 9, Prettier, Husky pre-commit hooks |

---

## 2. Prerequisites

Before you start, make sure the following are installed on your machine:

| Tool | Version | Check Command |
|---|---|---|
| Node.js | ≥ 18.0.0 | `node -v` |
| npm | ≥ 8.0.0 | `npm -v` |
| Git | Any | `git --version` |
| VS Code (recommended) | Any | — |

### Recommended VS Code Extensions

- **Playwright Test for VSCode** (`ms-playwright.playwright`) — run/debug tests in the IDE
- **ESLint** (`dbaeumer.vscode-eslint`) — inline lint feedback
- **Prettier** (`esbenp.prettier-vscode`) — auto-format on save

---

## 3. Initial Setup

Follow these steps exactly in order.

### Step 1 — Clone the repository

```bash
git clone <repository-url>
cd playwright-framework
```

### Step 2 — Install Node dependencies

```bash
npm install
```

### Step 3 — Install Playwright browsers

This downloads Chromium, Firefox, and WebKit browser binaries along with system-level dependencies.

```bash
npm run install:browsers:deps
```

> If you only need browsers without system deps (e.g., on a machine where deps are already installed):
> ```bash
> npm run install:browsers
> ```

### Step 4 — Set up environment variables

```bash
cp .env.example .env
```

Open `.env` and adjust values as needed. The defaults work for local development:

```
ENV=dev
HEADLESS=true
LOG_LEVEL=info
TIMEOUT=30000
WORKERS=4
RETRIES=1
```

> **Important:** Never commit `.env` to git. It is already listed in `.gitignore`.

### Step 5 — Set up Git hooks

```bash
npm run prepare
```

This initialises Husky, which runs ESLint and Prettier automatically before every commit.

### Step 6 — Verify the setup

```bash
npm run typecheck    # TypeScript type check — should output nothing
npm run lint         # ESLint — should output nothing
npm run test:smoke   # Run smoke tests to validate the setup
```

---

## 4. Framework Architecture

### Directory Structure

```
playwright-framework/
│
├── config/                         # All configuration
│   ├── playwright.config.ts        # Main Playwright config (browsers, reporters, timeouts)
│   ├── config.ts                   # Environment config loader
│   └── env/
│       ├── dev.json                # Dev environment settings
│       ├── qa.json                 # QA environment settings
│       └── prod.json               # Production environment settings
│
├── pages/                          # Page Object Model classes
│   ├── basePage.ts                 # Abstract base class — shared actions & assertions
│   ├── loginPage.ts                # OrangeHRM login page
│   ├── dashboardPage.ts            # Post-login dashboard — top nav, module links, logout
│   ├── adminUsersPage.ts           # Admin > System Users — list, search, Add button
│   ├── addUserPage.ts              # Add User form — role, employee, credentials
│   └── recruitmentPage.ts         # Recruitment module — vacancies list + Add Vacancy form
│
├── fixtures/                       # Playwright fixture extensions
│   ├── pageFixtures.ts             # Injects all 5 page objects into tests
│   └── testFixtures.ts             # Injects users + testData from JSON
│
├── tests/                          # Test suites
│   ├── baseTest.ts                 # Central re-export (import test/expect from here)
│   ├── smoke/
│   │   └── login.spec.ts           # @smoke: login positive + negative cases
│   └── regression/
│       ├── adminUsers.spec.ts      # @regression: add + verify 2 system users
│       └── recruitment.spec.ts    # @regression: add 3 job vacancies
│
├── data/                           # Static test data (JSON)
│   ├── users.json                  # Admin credentials and invalid user
│   ├── testData.json               # Error messages, paths
│   ├── adminUsers.json             # 2 new users to create via Admin module
│   └── recruitment.json           # 3 job vacancies to create via Recruitment module
│
├── utils/                          # Utility / helper modules
│   ├── logger.ts                   # Winston logger (console + file)
│   ├── reporter.ts                 # Custom Playwright reporter (HTML + JSON summary)
│   ├── helpers.ts                  # Retry logic, accessibility scan, data generators
│   └── apiUtils.ts                 # Axios-based HTTP client with auth support
│
├── reports/                        # Generated at runtime — not committed
│   ├── html/                       # Playwright HTML report
│   ├── allure-results/             # Raw Allure data
│   ├── allure-report/              # Generated Allure HTML report
│   ├── json/                       # JSON results + summary
│   ├── logs/                       # Winston log files
│   └── summary.html                # Custom single-page summary
│
├── test-results/                   # Playwright traces, screenshots, videos — not committed
│
├── .github/
│   └── workflows/
│       └── ci-cd.yml               # GitHub Actions pipeline
│
├── .env.example                    # Template for .env
├── .prettierrc                     # Prettier formatting rules
├── docker-compose.yml              # Docker Compose for containerised runs
├── Dockerfile                      # Docker image definition
├── eslint.config.mjs               # ESLint 9 flat config
├── package.json                    # Dependencies and npm scripts
└── tsconfig.json                   # TypeScript compiler options
```

### Architecture Diagram

```
┌─────────────────────────────────────────────────────────┐
│                        Test Files                        │
│          tests/smoke/*.spec.ts                           │
│          tests/regression/*.spec.ts                      │
└────────────────────┬────────────────────────────────────┘
                     │ imports
                     ▼
┌─────────────────────────────────────────────────────────┐
│                     baseTest.ts                          │
│        (re-exports test + expect from fixtures)          │
└────────────────────┬────────────────────────────────────┘
                     │ extends
                     ▼
┌──────────────────────────────┐  ┌──────────────────────────────┐
│       testFixtures.ts        │  │      pageFixtures.ts          │
│   Injects: users, testData   │  │   Injects: loginPage          │
│   (from data/*.json)         │  │   dashboardPage               │
│                              │  │   adminUsersPage              │
│                              │  │   addUserPage                 │
│                              │  │   recruitmentPage             │
└──────────────────────────────┘  └──────────────┬───────────────┘
                                                 │ creates
                                                 ▼
                               ┌──────────────────────────────┐
                               │        pages/*.ts             │
                               │  BasePage (abstract)          │
                               │    └── LoginPage              │
                               │    └── DashboardPage          │
                               │    └── AdminUsersPage         │
                               │    └── AddUserPage            │
                               │    └── RecruitmentPage        │
                               └──────────────────────────────┘
                                             │ uses
                                             ▼
                               ┌──────────────────────────────┐
                               │        utils/*.ts             │
                               │  logger, helpers,             │
                               │  apiUtils, reporter           │
                               └──────────────────────────────┘
```

---

## 5. Core Concepts

### 5.1 Page Object Model (POM)

Every page in the application under test has a corresponding class in the [pages/](pages/) directory. Page classes:

- Extend `BasePage` ([pages/basePage.ts](pages/basePage.ts))
- Define locators as `readonly` class properties
- Expose methods that represent user actions
- Do **not** contain raw assertions (assertions live in tests or dedicated `assert*` methods)

#### Example — LoginPage

```typescript
// pages/loginPage.ts
export class LoginPage extends BasePage {
  // OrangeHRM uses Vue.js + OXD component library — no data-test attributes
  readonly usernameInput = this.page.locator('input[name="username"]');
  readonly passwordInput = this.page.locator('input[name="password"]');
  readonly loginButton   = this.page.getByRole('button', { name: 'Login' });
  readonly errorAlert    = this.page.locator('.oxd-alert-content-text');

  async login(credentials: Credentials): Promise<void> {
    await this.fillInput(this.usernameInput, credentials.username);
    await this.fillInput(this.passwordInput, credentials.password);
    await this.clickElement(this.loginButton);
  }

  async assertLoginSuccess(): Promise<void> {
    await this.page.waitForURL(/\/web\/index\.php\/dashboard\/index/);
  }
}
```

#### OXD Selector Patterns

OrangeHRM's OXD component library does not expose `data-test` attributes. Use these stable patterns:

| Element | Selector |
|---|---|
| Text input | `input[name="..."]` or `.oxd-input` |
| Dropdown | `.oxd-select-wrapper` (click to open) → `.oxd-select-option` |
| Autocomplete | `input[placeholder="Type for hints..."]` → `.oxd-autocomplete-option` |
| Button | `getByRole('button', { name: '...' })` or `.oxd-button` |
| Error alert | `.oxd-alert-content-text` |
| Field validation | `.oxd-input-field-error-message` |
| Success toast | `.oxd-toast--success` |
| Table rows | `.oxd-table-body .oxd-table-row` |

#### BasePage Helpers

`BasePage` ([pages/basePage.ts](pages/basePage.ts)) provides these shared utilities so you don't have to duplicate them:

| Method | Purpose |
|---|---|
| `navigate(path?)` | Navigate to `baseUrl + path` |
| `waitForElement(locator)` | Wait until element is visible |
| `clickElement(locator)` | Wait then click |
| `fillInput(locator, value)` | Clear and type a value |
| `getText(locator)` | Return element's text |
| `isVisible(locator)` | Returns `true/false` |
| `assertVisible(locator)` | Fail if element not visible |
| `assertText(locator, expected)` | Fail if text doesn't match |
| `assertUrl(expected)` | Fail if URL doesn't match |
| `takeScreenshot(name)` | Capture screenshot to buffer |
| `waitForNetworkIdle()` | Wait for no pending requests |

---

### 5.2 Fixtures

Playwright fixtures are how page objects and test data are automatically injected into every test function. This eliminates the need for manual `new LoginPage(page)` calls.

#### How fixtures chain together

```
Playwright base  →  pageFixtures.ts  →  testFixtures.ts  →  baseTest.ts
```

Each layer extends the previous one, adding more fixture properties.

#### pageFixtures.ts — Page Objects

```typescript
// fixtures/pageFixtures.ts
export const test = base.extend<PageFixtures>({
  loginPage:       async ({ page }, use) => { await use(new LoginPage(page));       },
  dashboardPage:   async ({ page }, use) => { await use(new DashboardPage(page));   },
  adminUsersPage:  async ({ page }, use) => { await use(new AdminUsersPage(page));  },
  addUserPage:     async ({ page }, use) => { await use(new AddUserPage(page));     },
  recruitmentPage: async ({ page }, use) => { await use(new RecruitmentPage(page)); },
});
```

#### testFixtures.ts — Test Data

```typescript
// fixtures/testFixtures.ts
export const test = pageTest.extend<DataFixtures>({
  users:    async ({}, use) => { await use(loadJSON<Users>('data/users.json'));       },
  testData: async ({}, use) => { await use(loadJSON<TestData>('data/testData.json')); },
});
```

#### Using fixtures in a test

```typescript
// Import ALWAYS from baseTest, never directly from Playwright
import { test, expect } from '../baseTest';

test('should add a new system user', async ({ loginPage, dashboardPage, adminUsersPage, users }) => {
  await loginPage.navigate();
  await loginPage.login(users.admin);
  await loginPage.assertLoginSuccess();
  await dashboardPage.goToAdmin();
  await adminUsersPage.clickAddUser();
  // ...
});
```

> **Rule:** Always import `test` and `expect` from `tests/baseTest.ts`, not from `@playwright/test` directly. This ensures all fixtures are available.

---

### 5.3 Configuration & Environments

The framework supports three environments, each with its own JSON settings file:

| Environment | File | Workers | Retries | Timeout | Headless |
|---|---|---|---|---|---|
| `dev` | [config/env/dev.json](config/env/dev.json) | 4 | 1 | 30s | true |
| `qa` | [config/env/qa.json](config/env/qa.json) | 2 | 2 | 45s | false |
| `prod` | [config/env/prod.json](config/env/prod.json) | 1 | 3 | 60s | true |

All environments target: `https://opensource-demo.orangehrmlive.com`

#### How config resolution works

```
.env file (ENV=qa)
    └── config/config.ts reads ENV variable
          └── loads config/env/qa.json
                └── each value can be overridden by an env variable
                      └── final config is passed into playwright.config.ts
```

You can also override individual values at runtime:

```bash
# Override just the timeout for a single run
TIMEOUT=60000 npm run test:smoke

# Run in headed mode without changing qa.json
HEADLESS=false npm run test:qa
```

---

### 5.4 Test Data

Test data lives in [data/](data/) as JSON files.

#### users.json — User Credentials

```json
{
  "admin":   { "username": "Admin",       "password": "admin123"     },
  "invalid": { "username": "invaliduser", "password": "wrongpassword" }
}
```

| Key | When to use |
|---|---|
| `users.admin` | All happy-path tests that require login |
| `users.invalid` | Negative login tests (wrong credentials) |

#### testData.json — Error Messages

```json
{
  "errorMessages": {
    "invalidCredentials": "Invalid credentials",
    "emptyUsername": "Required",
    "emptyPassword": "Required"
  }
}
```

#### adminUsers.json — New Users to Create

Contains 2 new system user records (`testuser_01`, `testuser_02`) with role, employee name, credentials, and status. Loaded directly in `tests/regression/adminUsers.spec.ts`.

#### recruitment.json — Job Vacancies to Create

Contains 3 vacancy records (SE Vacancy 01–03) with job title, hiring manager, positions, description, and status. Loaded directly in `tests/regression/recruitment.spec.ts`.

---

## 6. Writing Tests

### Test file naming and location

| Type | Location | Tag |
|---|---|---|
| Smoke tests | `tests/smoke/*.spec.ts` | `@smoke` |
| Regression tests | `tests/regression/*.spec.ts` | `@regression` |

### Anatomy of a test file

```typescript
// Always import from baseTest — never directly from @playwright/test
import { test, expect } from '../baseTest';
import * as path from 'path';
import * as fs from 'fs';

// Load feature-specific JSON data directly (not via fixture)
const data = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, '../../data/myFeature.json'), 'utf-8')
);

// Tag your describe block with @smoke or @regression
test.describe('@regression My Feature', () => {

  // beforeEach runs before every test — login + navigate to starting point
  test.beforeEach(async ({ loginPage, dashboardPage, users }) => {
    await loginPage.navigate();
    await loginPage.login(users.admin);
    await loginPage.assertLoginSuccess();
    await dashboardPage.assertOnDashboard();
  });

  // Each test gets fixtures auto-injected by name in its parameter list
  test('should perform an action', async ({ dashboardPage, page }) => {
    await dashboardPage.goToAdmin();
    await expect(page).toHaveURL(new RegExp(data.urlPattern));
  });
});
```

### Step-by-step: adding a new smoke test

**1.** Create (or open) a spec file in `tests/smoke/`.

**2.** Import `test` and `expect` from `../baseTest`:
```typescript
import { test, expect } from '../baseTest';
```

**3.** Wrap your tests in a `describe` block tagged with `@smoke`:
```typescript
test.describe('@smoke My Feature', () => { ... });
```

**4.** Declare the fixtures you need in the test function signature:
```typescript
test('my test', async ({ loginPage, dashboardPage, users, testData }) => { ... });
```

**5.** Use page object methods — never use raw `page.locator()` directly in tests.

**6.** Run the test to confirm it passes:
```bash
npx playwright test tests/smoke/my-feature.spec.ts --headed
```

### Step-by-step: adding a new page object

**1.** Create `pages/myFeaturePage.ts`:
```typescript
import { Page, Locator } from '@playwright/test';
import { BasePage } from './basePage';

export class MyFeaturePage extends BasePage {
  readonly someButton: Locator;

  constructor(page: Page) {
    super(page);
    // OrangeHRM uses OXD selectors — no data-test attributes
    this.someButton = this.page.getByRole('button', { name: 'Some Button' });
  }

  async clickSomething(): Promise<void> {
    await this.clickElement(this.someButton);
  }

  async assertOnPage(): Promise<void> {
    await this.assertUrl(/my-feature/);
  }
}
```

**2.** Register it in `fixtures/pageFixtures.ts`:
```typescript
import { MyFeaturePage } from '../pages/myFeaturePage';

type PageFixtures = {
  // ... existing fixtures
  myFeaturePage: MyFeaturePage;
};

export const test = base.extend<PageFixtures>({
  // ... existing fixtures
  myFeaturePage: async ({ page }, use) => {
    await use(new MyFeaturePage(page));
  },
});
```

**3.** Your new fixture is now available in all tests automatically.

---

## 7. Running Tests

### Common commands

```bash
# Run all tests (all suites, all browsers)
npm test

# Run only smoke tests
npm run test:smoke

# Run only regression tests
npm run test:regression

# Run against a specific environment
npm run test:dev
npm run test:qa
npm run test:prod

# Run in a visible browser window (useful for debugging)
npm run test:headed

# Run with Playwright Inspector (step through each action)
npm run test:debug

# Run on a specific browser
npm run test:chromium
npm run test:firefox
npm run test:webkit

# Run on mobile viewports
npm run test:mobile
```

### Running a single test file

```bash
npx playwright test tests/smoke/login.spec.ts --config=config/playwright.config.ts
```

### Running tests matching a title pattern

```bash
npx playwright test --config=config/playwright.config.ts --grep "should login"
```

### Running in headed mode for a single file (useful when debugging a failing test)

```bash
HEADLESS=false npx playwright test tests/regression/adminUsers.spec.ts --config=config/playwright.config.ts
```

### Environment variable reference

| Variable | Default | Purpose |
|---|---|---|
| `ENV` | `dev` | Which env JSON to load (`dev`, `qa`, `prod`) |
| `HEADLESS` | `true` | Show or hide browser window |
| `SLOW_MO` | `0` | Milliseconds delay between each action (useful for demos) |
| `TIMEOUT` | `30000` | Navigation/page timeout in ms |
| `WORKERS` | `4` | Parallel test workers |
| `RETRIES` | `1` | Retry count on failure |
| `LOG_LEVEL` | `info` | Winston log level (`error`, `warn`, `info`, `debug`) |

---

## 8. Test Reports

After a test run, reports are generated in the `reports/` directory.

### Available reports

| Report | Location | How to open |
|---|---|---|
| Playwright HTML | `reports/html/` | `npm run report:html` |
| Allure HTML | `reports/allure-report/` | `npm run report:allure` |
| Allure live server | — | `npm run allure:serve` |
| Custom summary | `reports/summary.html` | Open file in browser |
| JSON results | `reports/json/results.json` | Any JSON viewer |
| Winston logs | `reports/logs/` | Any text editor |

### What Playwright HTML report shows

- Pass/fail status per test
- Steps with timing
- Screenshots on failure
- Trace viewer (timeline of actions + network)
- Video replays on retry

### What Allure report shows

- Test history and trends
- Step-by-step details with attachments
- Environment info
- Categories of failures

### Traces and screenshots

- **Screenshots** are captured automatically on failure and saved in `test-results/`
- **Traces** are captured on the first retry — open them via `npx playwright show-trace <path>`
- **Videos** are recorded on retries and saved in `test-results/`

---

## 9. Utilities

### Logger — `utils/logger.ts`

Structured logging via Winston. Use it instead of `console.log` in page objects and utilities.

```typescript
import logger from '../utils/logger';

logger.info('Starting test run');
logger.debug('Locator found', { selector: '.oxd-input' });
logger.error('Navigation failed', { url, error });
```

Log files are written to:
- `reports/logs/combined.log` — all log levels
- `reports/logs/error.log` — errors only

### Helpers — `utils/helpers.ts`

```typescript
import { retryAction, runAccessibilityScan, generateRandomEmail } from '../utils/helpers';

// Retry a flaky action up to 3 times with 1s delay
await retryAction(async () => { await someUnstableAction(); });

// Run an axe accessibility scan and get violations
const { violations } = await runAccessibilityScan(page);

// Generate random email for test data
const email = generateRandomEmail(); // e.g. test_a3f2b1@example.com
```

### API Client — `utils/apiUtils.ts`

Used for API-level setup or assertions alongside UI tests.

```typescript
import { apiClient } from '../utils/apiUtils';

// GET request
const data = await apiClient.get<UserResponse>('/api/v2/core/users');

// POST with JSON body
const result = await apiClient.post<CreateUserResponse>('/api/v2/admin/users', payload);

// Authenticated request
apiClient.setAuthToken('bearer-token-here');
const profile = await apiClient.get<UserProfile>('/api/v2/core/users/me');
apiClient.clearAuthToken();
```

---

## 10. CI/CD Pipeline

The GitHub Actions pipeline is defined in [.github/workflows/ci-cd.yml](.github/workflows/ci-cd.yml).

### Pipeline stages

```
Push / Pull Request
        │
        ▼
┌───────────────┐
│   Lint Job    │  → ESLint + TypeScript check
└───────┬───────┘
        │ (on success)
        ▼
┌───────────────────────────────────────────────┐
│              Test Matrix                       │
│   browser: [chromium, firefox, webkit]         │
│   shard:   [1/3, 2/3, 3/3]                    │
│   = 9 parallel jobs                            │
└───────────────────┬───────────────────────────┘
                    │ (all shards complete)
                    ▼
┌───────────────────────────────────────────────┐
│              Report Job                        │
│   - Merge Allure results from all 9 shards    │
│   - Generate Allure HTML report               │
│   - Upload all artifacts (30-day retention)   │
└───────────────────────────────────────────────┘
```

### Sharding explained

Sharding splits the test suite across multiple parallel runners to reduce total pipeline time. With 3 shards, each runner executes approximately 1/3 of the tests for a given browser.

---

## 11. Code Quality

### Linting (ESLint)

```bash
npm run lint          # Check for lint errors
npm run lint:fix      # Auto-fix lint errors where possible
```

Configuration: [eslint.config.mjs](eslint.config.mjs) — uses ESLint 9 flat config with the `eslint-plugin-playwright` ruleset.

### Formatting (Prettier)

```bash
npm run format         # Format all .ts, .json, .md, .mjs files
npm run format:check   # Check without modifying files
```

Configuration: [.prettierrc](.prettierrc)

### Type checking (TypeScript)

```bash
npm run typecheck      # Run tsc --noEmit (no output files, just type errors)
```

### Pre-commit hooks (Husky + lint-staged)

When you run `git commit`, Husky automatically runs:
1. **ESLint** with auto-fix on staged `.ts` files
2. **Prettier** format on staged `.ts`, `.json`, `.md`, `.mjs` files

If either step fails the commit is blocked. Fix the reported issues and commit again.

```bash
# If you need to bypass hooks in exceptional circumstances (not recommended)
git commit --no-verify -m "your message"
```

---

## 12. Global Setup & Teardown

Every test run passes through two framework-level lifecycle hooks that run **once** — outside any browser or test worker.

### How it fits into the run lifecycle

```
npm run test:smoke
       │
       ▼
┌─────────────────────────────┐
│   global-setup.ts           │  ← runs once before any browser opens
│   1. Print run config       │
│   2. Create output dirs     │
│   3. Health check (3 tries) │
│   4. Write run-metadata.json│
└─────────────┬───────────────┘
              │ (aborts entire run if health check fails)
              ▼
┌─────────────────────────────┐
│   Tests execute             │  ← all specs, all workers
│   (smoke / regression)      │
└─────────────┬───────────────┘
              ▼
┌─────────────────────────────┐
│   global-teardown.ts        │  ← runs once after all tests finish
│   1. Read run-metadata.json │
│   2. Print wall-clock time  │
│   3. Print pass/fail summary│
│   4. List failed test names │
│   5. Update run-metadata    │
└─────────────────────────────┘
```

### Environment Health Check

Before a single browser is launched, `global-setup.ts` sends an HTTP GET to `config.baseUrl`. If the server is not reachable the run is **aborted immediately** with a clear error — no wasted browser launches, no cryptic "navigation timeout" failures buried inside 50 test results.

```
╔══════════════════════════════════════════════════════════╗
║           ENVIRONMENT HEALTH CHECK FAILED                ║
╚══════════════════════════════════════════════════════════╝

  Environment : dev
  URL         : https://opensource-demo.orangehrmlive.com
  Attempts    : 3
  Last error  : fetch failed

  Tests will NOT run. Verify the environment is reachable
  and re-run once it is healthy.
```

**Retry behaviour:** 3 attempts with an increasing delay (2 s, 4 s). Any HTTP status below 500 is considered healthy (the server is up).

### run-metadata.json

`global-setup.ts` writes `reports/run-metadata.json` at the start of every run. `global-teardown.ts` appends the end time and results before exiting. This file is uploaded as a CI artifact and contains the complete run context:

```json
{
  "startTime": "2026-03-31T08:00:00.000Z",
  "env": "dev",
  "baseUrl": "https://opensource-demo.orangehrmlive.com",
  "headless": true,
  "retries": 1,
  "workers": 4,
  "timeout": 30000,
  "nodeVersion": "v20.11.0",
  "platform": "win32",
  "endTime": "2026-03-31T08:04:32.110Z",
  "wallTimeMs": 272110,
  "results": {
    "total": 9,
    "passed": 9,
    "failed": 0,
    "skipped": 0,
    "passRate": "100.0%"
  }
}
```

### Key files

| File | Purpose |
|---|---|
| [config/global-setup.ts](config/global-setup.ts) | Health check, directory creation, metadata write |
| [config/global-teardown.ts](config/global-teardown.ts) | Final summary logging, metadata update |
| [config/playwright.config.ts](config/playwright.config.ts) | Wires both via `globalSetup` / `globalTeardown` |

---

## 13. Best Practices

### Test writing

- **One concern per test** — each test should verify exactly one behaviour.
- **Use OXD-stable selectors** — `getByRole`, `input[name="..."]`, `.oxd-select-wrapper`. Avoid positional CSS selectors that break when the UI reorders.
- **Never use `page.locator()` directly in tests** — always go through page objects.
- **Import `test` and `expect` from `../baseTest`**, never from `@playwright/test`.
- **Use `beforeEach` for shared setup** (navigate, login) rather than duplicating it in every test.
- **Avoid hard-coded strings** — use `testData.errorMessages.*` instead of `'Invalid credentials'` inline.
- **Tag every test suite** with either `@smoke` or `@regression` so they can be filtered in CI.
- **Load feature-specific JSON in the spec file** via `fs.readFileSync`, not via fixtures — this keeps the fixture layer thin.

### Page objects

- **Extend BasePage** — don't reinvent navigation or waiting logic.
- **Locators as class properties** — define them once in the constructor, reference everywhere.
- **OXD dropdowns require two steps** — click the wrapper to open, then click the option. Use the `selectDropdownOption` helper pattern from `addUserPage.ts`.
- **OXD autocomplete requires typing then waiting for the suggestion list** — see `selectEmployeeFromAutocomplete` in `addUserPage.ts` for the pattern.
- **Keep assertions in `assert*` methods** on the page object, not inline in test steps.

### Configuration

- **Never hardcode URLs or credentials** in test files or page objects. Use `config.baseUrl` and `data/users.json`.
- **Use `.env` for local overrides**, JSON files for per-environment defaults.
- **Prod environment defaults to 1 worker and 3 retries** — do not increase workers for prod.

### General

- **Run `npm run typecheck` and `npm run lint` before raising a PR**.
- **Delete `reports/` and `test-results/` before sharing a clean run** — they are git-ignored but can accumulate.
- **Use `LOG_LEVEL=debug` when debugging flaky tests** to see detailed action logs.

---

## 14. Troubleshooting

### `playwright is not recognized` or `Cannot find module '@playwright/test'`

Dependencies are not installed. Run:

```bash
npm install
npm run install:browsers:deps
```

### `Error: browserType.launch: Executable doesn't exist`

Browser binaries are missing. Run:

```bash
npm run install:browsers
```

### Tests pass locally but fail in CI

1. Check if `HEADLESS` is `false` in your `.env` — CI always runs headless.
2. Check timing — CI machines can be slower; increase `TIMEOUT` in the environment JSON.
3. Look at the trace files uploaded as CI artifacts — they show every step with screenshots.

### OXD dropdown option not found

OrangeHRM dropdowns open a floating option list. Ensure you:
1. Click the `.oxd-select-wrapper` to open the list first.
2. Wait for `.oxd-select-option` elements to appear before clicking.
3. Use `.filter({ hasText: optionText })` to target the right option.

### Autocomplete field shows no suggestions

The autocomplete requires at least one character to trigger suggestions:
1. Type only the first word of the name (e.g. `"Peter"` not `"Peter Mac Anderson"`).
2. Wait for `.oxd-autocomplete-option` to appear (up to 15 s).
3. Filter by the full name to avoid ambiguous matches.

### `EPERM: operation not permitted` during `npm install`

Another process is holding a lock on `node_modules`. Close VS Code, any editors, or terminal windows accessing the project, then retry.

### Network errors during `npm install`

If you're behind a corporate proxy:

```bash
npm config set proxy http://your-proxy-host:port
npm config set https-proxy http://your-proxy-host:port
npm install
```

### A test is intermittently failing (flaky)

1. Run the test 3–5 times in headed mode: `HEADLESS=false npx playwright test <file> --config=config/playwright.config.ts`
2. If it passes locally but fails in CI, add `waitForNetworkIdle()` or increase `actionTimeout` for the specific interaction.
3. Use the `retryAction` helper from `utils/helpers.ts` for genuinely non-deterministic operations.
4. Open the trace file: `npx playwright show-trace test-results/<test>/trace.zip`

### Pre-commit hook blocks your commit

Run the failing command manually to see the full error:

```bash
npm run lint
npm run format:check
```

Fix the reported issues, `git add` the changed files, and try committing again.

---

## Quick Reference Card

```bash
# Setup
npm install && npm run install:browsers:deps && cp .env.example .env && npm run prepare

# Run tests
npm run test:smoke          # Smoke only
npm run test:regression     # Regression only
npm run test:headed         # Visible browser
npm run test:debug          # Step-through inspector
npm run test:qa             # QA environment

# Reports
npm run report:html         # Open Playwright HTML report
npm run allure:serve        # Open Allure live server

# Code quality
npm run lint                # Check lint
npm run format              # Auto-format
npm run typecheck           # Type check

# Maintenance
npm run clean               # Delete reports/ and test-results/
```

---

*For questions, raise an issue in the project repository or ask your team lead.*
