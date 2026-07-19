# Playwright Umbrella

Playwright-based test automation suite covering both API tests (via a service layer) and UI tests (via page objects), with Allure reporting.

## Prerequisites

- Node.js (v24 recommended — check your version with `node -v`)
- `pnpm` (preferred) or `npm`

## Setup

1. Clone the repo and install dependencies:

   ```bash
   pnpm install
   # or
   npm install
   ```

2. Install the Playwright browser binaries:

   ```bash
   npx playwright install
   ```

   On Linux/CI, also install the OS-level dependencies the browsers need:

   ```bash
   npx playwright install --with-deps
   ```

3. Copy the example environment file and fill in your values:

   ```bash
   cp .env.example .env
   ```

| Variable       | Description                                                                                 |
| -------------- | ------------------------------------------------------------------------------------------- |
| `BASE_URL`     | App URL used for `page.goto()` in UI tests                                                  |
| `BASE_API_URL` | Base URL prefixed onto every service's path in `BaseHttpService`                            |
| `USERNAME`     | Login username used by `LoginHelper` / `LoginService`                                       |
| `PASSWORD`     | Login password used by `LoginHelper` / `LoginService`                                       |
| `HEADLESS`     | Set to `1` to run browsers headless; leave unset/`0` to run headed                          |
| `CI`           | Set to `1` to enable retries (2 retries when set, 0 otherwise — see `playwright.config.ts`) |

`TOKEN` is **not** set manually — it's written to `process.env.TOKEN` at runtime by `LoginHelper.setToken()` after login, then read by `BaseHttpService` for the `Authorization` header.

## Running tests

There's no build step — TypeScript files run directly through Playwright's built-in transform.

```bash
# Run everything
npm run tests

# Run only API tests
npm run test:api

# Run only UI tests
npm run test:ui

# Run a single file
npx playwright test src/tests/api-tests/post.users.signin.test.ts

# Run a single test by name
npx playwright test -g "Check signin with valid credentials"

# Run against one browser project only
npx playwright test --project=chromium
```

### Reports

```bash
# Playwright's own HTML report
npx playwright show-report

# Generate and open the Allure report
npm run allure:report

# Or step by step
npm run allure:generate
npm run allure:open
```

## Test structure

```
src/
├── data/
│   ├── constants/        # Shared constants (routes, error messages), barreled via index.ts
│   └── interfaces/       # Request/response TypeScript interfaces, barreled via index.ts
├── services/
│   ├── baseHTTPService.ts  # BaseHttpService — base class for all API calls (auth header, get/post/put/patch/delete)
│   ├── loginService.ts     # Example service extending BaseHttpService (POST /signin, etc.)
│   └── interfaces/         # Service-specific response types
├── helpers/
│   ├── loginHelper.ts      # Wraps LoginService for use in tests; loginWithToken() authenticates the UI session
│   └── dashboardHelper.ts
├── page-objects/
│   ├── elements/          # Reusable UI element wrappers (button, input, table, select, etc.)
│   └── pages/             # Page objects (e.g. DashboardsPage), built on basePage.ts
└── tests/
    ├── api-tests/         # API-only specs, hitting services directly via the request fixture
    └── ui-tests/          # End-to-end UI specs; call LoginHelper.loginWithToken() before asserting on page state
```

Tests are Playwright spec files matched by `**/tests/**/**.test.ts` (see `playwright.config.ts`). Each spec groups its cases in a `test.describe` block, which Allure uses as the suite name in the report.

New API services should follow the `LoginService` pattern: extend `BaseHttpService`, call `super(page, "<path>")`, add typed methods, and export from `src/services/index.ts`. Every directory under `src/` exposes a barrel `index.ts` — import from the directory, not the individual file.
