import { test, expect } from "@playwright/test";
import path from "path";
import fs from "fs";

/**
 * Community sub-pages and Profile pages coverage.
 * Pages: /community/petitions, /community/chat, /profile/sources, /map/dtp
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

test.describe("Community sub-pages", () => {
  test("community petitions list", async ({ page }, testInfo) => {
    const role = testInfo.project.name.startsWith("admin") ? "admin" : "user";
    await ensureAuth(page);

    await page.goto("/community/petitions", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(800);

    await expect(page.locator("body")).toBeVisible();
    const outPath = screenshotPath(role, "community-petitions");
    await page.screenshot({ path: outPath, fullPage: true, animations: "disabled" });
    expect(fs.existsSync(outPath)).toBe(true);
    await testInfo.attach(`community-petitions (${role})`, { path: outPath, contentType: "image/png" });
  });

  test("community chat", async ({ page }, testInfo) => {
    const role = testInfo.project.name.startsWith("admin") ? "admin" : "user";
    await ensureAuth(page);

    await page.goto("/community/chat", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(800);

    await expect(page.locator("body")).toBeVisible();
    const outPath = screenshotPath(role, "community-chat");
    await page.screenshot({ path: outPath, fullPage: true, animations: "disabled" });
    expect(fs.existsSync(outPath)).toBe(true);
    await testInfo.attach(`community-chat (${role})`, { path: outPath, contentType: "image/png" });
  });
});

test.describe("Profile sub-pages", () => {
  test("profile sources management", async ({ page }, testInfo) => {
    const role = testInfo.project.name.startsWith("admin") ? "admin" : "user";
    await ensureAuth(page);

    await page.goto("/profile/sources", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(800);

    await expect(page.locator("body")).toBeVisible();
    const outPath = screenshotPath(role, "profile-sources");
    await page.screenshot({ path: outPath, fullPage: true, animations: "disabled" });
    expect(fs.existsSync(outPath)).toBe(true);
    await testInfo.attach(`profile-sources (${role})`, { path: outPath, contentType: "image/png" });
  });

  test("profile keywords", async ({ page }, testInfo) => {
    const role = testInfo.project.name.startsWith("admin") ? "admin" : "user";
    await ensureAuth(page);

    await page.goto("/profile/keywords", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(800);

    await expect(page.locator("body")).toBeVisible();
    const outPath = screenshotPath(role, "profile-keywords");
    await page.screenshot({ path: outPath, fullPage: true, animations: "disabled" });
    expect(fs.existsSync(outPath)).toBe(true);
    await testInfo.attach(`profile-keywords (${role})`, { path: outPath, contentType: "image/png" });
  });
});

test.describe("Map incident type views", () => {
  for (const type of ["dtp", "fire", "water_outage", "road_damage"]) {
    test(`map/${type} view`, async ({ page }, testInfo) => {
      const role = testInfo.project.name.startsWith("admin") ? "admin" : "user";
      await ensureAuth(page);

      await page.goto(`/map/${type}`, { waitUntil: "domcontentloaded", timeout: 30_000 });
      await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
      await page.waitForTimeout(1000); // maps take a bit longer

      await expect(page.locator("body")).toBeVisible();
      const outPath = screenshotPath(role, `map-${type}`);
      await page.screenshot({ path: outPath, fullPage: true, animations: "disabled" });
      expect(fs.existsSync(outPath)).toBe(true);
      await testInfo.attach(`map-${type} (${role})`, { path: outPath, contentType: "image/png" });
    });
  }
});
