import { test, expect } from "@playwright/test";
import path from "path";
import fs from "fs";

/**
 * Detail pages coverage.
 * Pages: /buildings/detail/[id], /market/masters/[id], /dashboard/knowledge/[slug]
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

// ── Buildings detail ──────────────────────────────────────────────────────────

test.describe("Buildings detail page", () => {
  test("building detail view", async ({ page }, testInfo) => {
    await visitAndScreenshot(page, testInfo, "/buildings/detail/380", "buildings-detail");
  });
});

// ── Market master detail ──────────────────────────────────────────────────────

test.describe("Market master detail page", () => {
  test("master profile detail view", async ({ page }, testInfo) => {
    await visitAndScreenshot(page, testInfo, "/market/masters/1", "market-master-detail");
  });
});

// ── Knowledge entity page ─────────────────────────────────────────────────────

test.describe("Knowledge entity page", () => {
  test("entity detail page", async ({ page }, testInfo) => {
    await visitAndScreenshot(page, testInfo, "/dashboard/knowledge/admin-ro", "knowledge-entity");
  });
});
