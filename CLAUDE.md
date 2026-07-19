# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

Playwright-based test automation project ("umbrella"). There is no build step and no `tsconfig.json` — TypeScript files are run directly through Playwright's built-in transform. `package.json` has no `scripts` defined, so tests are run via the `playwright` CLI directly (see below).

## Commands

There are no npm scripts configured — use the Playwright CLI (`npx playwright ...`) directly.

```bash
# Run all tests (all three browser projects: chromium, firefox, webkit)
npx playwright test

# Run a single test file
npx playwright test src/tests/example.spec.ts

# Run a single test by name
npx playwright test -g "has title"

# Run against one browser project only
npx playwright test --project=chromium

# Show the HTML report from the last run
npx playwright show-report

# Install browser binaries (needed after a fresh clone/install)
npx playwright install
```

Package manager: both `package-lock.json` and `pnpm-lock.yaml` are present; prefer `pnpm install` if pnpm is available, otherwise `npm install`.

## Environment configuration

`playwright.config.ts` loads `.env` from the project root via `dotenv` (with `override: true`) before anything else runs. Required variables:

- `BASE_URL` — app URL used for `page.goto()` in tests
- `BASE_API_URL` — base URL prefixed onto every service's path in `BaseHttpService`
- `USERNAME` / `PASSWORD` — credentials used by `LoginHelper` to authenticate
- `TOKEN` — **not set manually**; it is written into `process.env.TOKEN` at runtime by `LoginHelper.setToken()` after login, then read by `BaseHttpService` to set the `Authorization` header

`.env` is gitignored. `headless: false` is currently hardcoded in `playwright.config.ts` (tests launch a visible browser by default).

## Architecture

The core pattern is a service layer for API calls, wired into an auth-flow helper that E2E tests call before interacting with the UI.

- **`src/services/baseHTTPService.ts`** — `BaseHttpService` is the base class for all API service classes. Constructed with a Playwright `Page` and a path segment; it builds `baseUrl` as `${BASE_API_URL}${path}` unless `generateUrl=false`. It performs raw HTTP calls through `page.request` (so requests share the page's browser context/cookies), auto-attaches `Authorization: Bearer ${process.env.TOKEN}`, and exposes protected `get/post/put/patch/delete` methods that all funnel through a private `request()`. Every response is normalized to the `HttpResponse` shape (`data`, `status`, `headers`, `ok`, `raw`) defined in `src/data/interfaces/requestInterfaces.ts`.
- **`src/services/loginService.ts`** — Example/current concrete service. `LoginService extends BaseHttpService`, hardcodes its path to `/users`, and exposes `login(username, password)` hitting `POST /signin`, returning a typed `SignInResponse` (`src/services/interfaces/signInResponse.ts`).
- **`src/helpers/loginHelper.ts`** — `LoginHelper` wraps `LoginService` for use directly inside tests. `setToken()` calls the login service and stashes the JWT on `process.env.TOKEN` (this is how `BaseHttpService` picks up auth for subsequent API calls in the same run). `loginWithToken()` navigates to `BASE_URL`, logs in, injects the token into `sessionStorage` via `page.addInitScript`, and reloads — this is the standard way tests should authenticate before asserting on UI state.
- **`src/tests/`** — Playwright spec files (`testDir: './src/tests'` in `playwright.config.ts`). Tests typically instantiate `LoginHelper` and call `loginWithToken()` first, then assert against `page`.
- **`src/data/interfaces/`** and **`src/services/interfaces/`** — plain TypeScript interfaces (request/response shapes), re-exported through local `index.ts` barrel files. New interfaces should follow this barrel pattern (add the file, then re-export it from the folder's `index.ts`).

### Adding a new API service

Follow the `LoginService` pattern: extend `BaseHttpService`, call `super(page, "<path>")` in the constructor, and add typed methods that call the inherited `get/post/put/patch/delete` and return a typed interface parsed from `HttpResponse.data`. Export the new service from `src/services/index.ts`.

### Import conventions

Every directory (`services`, `helpers`, `data/interfaces`, `services/interfaces`) exposes a barrel `index.ts` (`export * from "./file"`). Import from the directory (e.g. `from "../services"`, `from "./../helpers"`), not from the individual file, to match existing code.
