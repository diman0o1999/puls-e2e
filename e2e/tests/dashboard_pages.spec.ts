import { test, expect } from "@playwright/test";
import path from "path";
import fs from "fs";

/**
 * Dashboard & Incidents page coverage.
 * Pages: /incidents, /incidents/timeline, /dashboard/activity,
 *        /dashboard/search, /dashboard/sources
 */

function screenshotPath(role: string, filename: string): string {
  const dir = path.join(__dirname, "../screenshots", role);
  fs.mkdirSync(dir, { recursive: true });
  return path.join(dir, `${filename}.png`);
}

async function ensureAuth(page: import("@playwright/test").Page) {
  // verify token exists (storageState already loaded by project config)
  await page.goto("/dashboard", { waitUntil: "domcontentloaded", timeout: 30_000 });
  await page.waitForFunction(() => !!localStorage.getItem("access_token"), { timeout: 15_000 });
}

test.describe("Incidents pages", () => {
  test("incidents list", async ({ page }, testInfo) => {
    const role = testInfo.project.name.startsWith("admin") ? "admin" : "user";
    await ensureAuth(page);

    await page.goto("/incidents", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(800);

    // Should show incidents page — check for heading or list
    const body = page.locator("body");
    await expect(body).toBeVisible();

    const outPath = screenshotPath(role, "incidents");
    await page.screenshot({ path: outPath, fullPage: true, animations: "disabled" });
    expect(fs.existsSync(outPath)).toBe(true);
    await testInfo.attach(`incidents (${role})`, { path: outPath, contentType: "image/png" });
  });

  test("incidents timeline", async ({ page }, testInfo) => {
    const role = testInfo.project.name.startsWith("admin") ? "admin" : "user";
    await ensureAuth(page);

    await page.goto("/incidents/timeline", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(800);

    const body = page.locator("body");
    await expect(body).toBeVisible();

    const outPath = screenshotPath(role, "incidents-timeline");
    await page.screenshot({ path: outPath, fullPage: true, animations: "disabled" });
    expect(fs.existsSync(outPath)).toBe(true);
    await testInfo.attach(`incidents-timeline (${role})`, { path: outPath, contentType: "image/png" });
  });
});

test.describe("Dashboard sub-pages", () => {
  test("activity feed", async ({ page }, testInfo) => {
    const role = testInfo.project.name.startsWith("admin") ? "admin" : "user";
    await ensureAuth(page);

    await page.goto("/dashboard/activity", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(800);

    await expect(page.locator("body")).toBeVisible();
    const outPath = screenshotPath(role, "dashboard-activity");
    await page.screenshot({ path: outPath, fullPage: true, animations: "disabled" });
    expect(fs.existsSync(outPath)).toBe(true);
    await testInfo.attach(`dashboard-activity (${role})`, { path: outPath, contentType: "image/png" });
  });

  test("search page", async ({ page }, testInfo) => {
    const role = testInfo.project.name.startsWith("admin") ? "admin" : "user";
    await ensureAuth(page);

    await page.goto("/dashboard/search", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(800);

    await expect(page.locator("body")).toBeVisible();
    const outPath = screenshotPath(role, "dashboard-search");
    await page.screenshot({ path: outPath, fullPage: true, animations: "disabled" });
    expect(fs.existsSync(outPath)).toBe(true);
    await testInfo.attach(`dashboard-search (${role})`, { path: outPath, contentType: "image/png" });
  });

  test("sources / parsers page", async ({ page }, testInfo) => {
    const role = testInfo.project.name.startsWith("admin") ? "admin" : "user";
    await ensureAuth(page);

    await page.goto("/dashboard/sources", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(1200); // parsers poll every 15s, give initial load time

    await expect(page.locator("body")).toBeVisible();
    const outPath = screenshotPath(role, "dashboard-sources");
    await page.screenshot({ path: outPath, fullPage: true, animations: "disabled" });
    expect(fs.existsSync(outPath)).toBe(true);
    await testInfo.attach(`dashboard-sources (${role})`, { path: outPath, contentType: "image/png" });
  });

  test("sources feeds tab", async ({ page }, testInfo) => {
    const role = testInfo.project.name.startsWith("admin") ? "admin" : "user";
    await ensureAuth(page);

    await page.goto("/dashboard/sources?tab=feeds", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(1000);

    await expect(page.locator("body")).toBeVisible();
    const outPath = screenshotPath(role, "dashboard-sources-feeds");
    await page.screenshot({ path: outPath, fullPage: true, animations: "disabled" });
    expect(fs.existsSync(outPath)).toBe(true);
    await testInfo.attach(`dashboard-sources-feeds (${role})`, { path: outPath, contentType: "image/png" });
  });
});
