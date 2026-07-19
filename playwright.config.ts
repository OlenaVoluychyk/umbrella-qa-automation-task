import { defineConfig, devices } from "@playwright/test";
import * as path from "path";
import * as dotenv from "dotenv";

dotenv.config({ path: path.resolve(__dirname, ".env"), override: true });

export default defineConfig({
  testMatch: [`**/tests/**/**.test.ts`],
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  workers: 4,
  reporter: [
    ["list"],
    ["json", { outputFile: "test-results/report.json" }],
    ["junit", { outputFile: "test-results/results.xml" }],
    ["allure-playwright", { outputFolder: "allure-results", suiteTitle: true }],
  ],
  use: {
    headless: process.env.HEADLESS === "1",
    locale: "en-US",
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
    actionTimeout: 20000,
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    // {
    //   name: "firefox",
    //   use: { ...devices["Desktop Firefox"] },
    // },
    //
    // {
    //   name: "webkit",
    //   use: { ...devices["Desktop Safari"] },
    // },
  ],
});
