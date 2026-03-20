import { test, expect } from "@playwright/test";
import path from "path";
import fs from "fs";

/**
 * Content catalog pages coverage.
 * Pages: /people, /events, /places, /buildings, /market, /profile, /community
 */

function screenshotPath(role: string, filename: string): string {
  const dir = path.join(__dirname, "../screenshots", role);
  fs.mkdirSync(dir, { recursive: true });
  return path.join(dir, `${filename}.png`);
}

async function ensureAuth(page: import("@playwright/test").Page) {
  await page.goto("/dashboard", { waitUntil: "domcontentloaded", timeout: 30_000 });
  await page.waitForFunction(() => !!localStorage.getItem("access_token"), { timeout: 15_000 });
}

async function visitAndScreenshot(
  page: import("@playwright/test").Page,
  testInfo: import("@playwright/test").TestInfo,
  route: string,
  label: string
) {
  const role = testInfo.project.name.startsWith("admin") ? "admin" : "user";
  await ensureAuth(page);

  await page.goto(route, { waitUntil: "domcontentloaded", timeout: 30_000 });
  await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
  await page.waitForTimeout(800);

  await expect(page.locator("body")).toBeVisible();

  const outPath = screenshotPath(role, label);
  await page.screenshot({ path: outPath, fullPage: true, animations: "disabled" });
  expect(fs.existsSync(outPath)).toBe(true);
  await testInfo.attach(`${label} (${role})`, { path: outPath, contentType: "image/png" });
}

// ── People ────────────────────────────────────────────────────────────────────

test.describe("People pages", () => {
  test("people catalog", async ({ page }, testInfo) => {
    await visitAndScreenshot(page, testInfo, "/people", "people-catalog");
  });
});

// ── Events ────────────────────────────────────────────────────────────────────

test.describe("Events pages", () => {
  test("events catalog", async ({ page }, testInfo) => {
    await visitAndScreenshot(page, testInfo, "/events", "events-catalog");
  });
});

// ── Places ────────────────────────────────────────────────────────────────────

test.describe("Places pages", () => {
  test("places catalog", async ({ page }, testInfo) => {
    await visitAndScreenshot(page, testInfo, "/places", "places-catalog");
  });
});

// ── Buildings ─────────────────────────────────────────────────────────────────

test.describe("Buildings pages", () => {
  test("buildings catalog", async ({ page }, testInfo) => {
    await visitAndScreenshot(page, testInfo, "/buildings", "buildings-catalog");
  });
});

// ── Community main ────────────────────────────────────────────────────────────

test.describe("Community main", () => {
  test("community list page", async ({ page }, testInfo) => {
    await visitAndScreenshot(page, testInfo, "/community", "community-main");
  });
});

// ── Market ────────────────────────────────────────────────────────────────────

test.describe("Market pages", () => {
  test("market main page", async ({ page }, testInfo) => {
    await visitAndScreenshot(page, testInfo, "/market", "market-main");
  });

  test("market listings tab", async ({ page }, testInfo) => {
    await visitAndScreenshot(page, testInfo, "/market/listings", "market-listings");
  });

  test("market masters tab", async ({ page }, testInfo) => {
    await visitAndScreenshot(page, testInfo, "/market/masters", "market-masters");
  });
});

// ── Profile ───────────────────────────────────────────────────────────────────

test.describe("Profile pages", () => {
  test("profile main page", async ({ page }, testInfo) => {
    await visitAndScreenshot(page, testInfo, "/profile", "profile-main");
  });
});

// ── Dashboard sub-pages not yet covered ───────────────────────────────────────

test.describe("Dashboard additional pages", () => {
  test("dashboard search", async ({ page }, testInfo) => {
    const role = testInfo.project.name.startsWith("admin") ? "admin" : "user";
    await ensureAuth(page);

    await page.goto("/dashboard/search", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(600);

    await expect(page.locator("body")).toBeVisible();
    const outPath = screenshotPath(role, "dashboard-search");
    await page.screenshot({ path: outPath, fullPage: true, animations: "disabled" });
    await testInfo.attach(`dashboard-search (${role})`, { path: outPath, contentType: "image/png" });
  });

  test("knowledge editor page", async ({ page }, testInfo) => {
    const role = testInfo.project.name.startsWith("admin") ? "admin" : "user";
    if (!role.startsWith("admin")) {
      // Non-admin users may be redirected; skip deep assertions
    }
    await ensureAuth(page);

    await page.goto("/dashboard/knowledge/editor", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(600);

    await expect(page.locator("body")).toBeVisible();
    const outPath = screenshotPath(role, "dashboard-knowledge-editor");
    await page.screenshot({ path: outPath, fullPage: true, animations: "disabled" });
    await testInfo.attach(`knowledge-editor (${role})`, { path: outPath, contentType: "image/png" });
  });
});
