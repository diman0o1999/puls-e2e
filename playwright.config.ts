import { defineConfig, devices } from "@playwright/test";

/**
 * Standalone Playwright config for Puls e2e screenshot tests.
 *
 * Projects:
 *   setup-user / setup-admin  — authenticate and save storage state
 *   user-tests / admin-tests  — screenshot suites with saved auth
 */

const STORAGE_DIR = "./e2e/.auth";

export default defineConfig({
  testDir: "./e2e",

  fullyParallel: false,
  forbidOnly: !!process.env["CI"],
  retries: process.env["CI"] ? 2 : 0,
  workers: 1,

  reporter: [
    ["list"],
    ["html", { outputFolder: "e2e/report", open: "never" }],
  ],

  use: {
    baseURL: process.env.BASE_URL || "https://puls.local",
    ignoreHTTPSErrors: true,
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
  },

  projects: [
    {
      name: "setup-user",
      testMatch: "**/auth/user.setup.ts",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "setup-admin",
      testMatch: "**/auth/admin.setup.ts",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "user-tests",
      testMatch: "**/tests/**/*.spec.ts",
      dependencies: ["setup-user"],
      use: {
        ...devices["Desktop Chrome"],
        storageState: `${STORAGE_DIR}/user.json`,
      },
    },
    {
      name: "admin-tests",
      testMatch: "**/tests/**/*.spec.ts",
      dependencies: ["setup-admin"],
      use: {
        ...devices["Desktop Chrome"],
        storageState: `${STORAGE_DIR}/admin.json`,
      },
    },
  ],
});
