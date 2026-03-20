import { test, expect } from "@playwright/test";
import path from "path";
import fs from "fs";

/**
 * NLP dashboard, knowledge editor, and public map type pages.
 *
 * Uncovered pages found in src/app:
 *   /dashboard/nlp           — NLP processing & pipeline monitoring page
 *   /dashboard/knowledge/editor — knowledge entity editor
 *   /map/[type]              — public map filtered by incident type
 *                              (e.g. /map/dtp, /map/fire)
 *
 * Map pages are in (public) route group — no auth required, but we still
 * call ensureAuth for consistency so the global auth state is predictable.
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
  await page.waitForTimeout(700);

  await expect(page.locator("body")).toBeVisible();
  expect(page.url()).not.toContain("/_error");
  expect(page.url()).not.toContain("/500");

  const outPath = screenshotPath(role, label);
  await page.screenshot({ path: outPath, fullPage: true, animations: "disabled" });
  expect(fs.existsSync(outPath)).toBe(true);
  await testInfo.attach(`${label} (${role})`, { path: outPath, contentType: "image/png" });
}

// ── /dashboard/nlp ────────────────────────────────────────────────────────────

test.describe("Dashboard NLP page", () => {
  test("NLP monitoring page renders", async ({ page }, testInfo) => {
    await visitAndScreenshot(page, testInfo, "/dashboard/nlp", "dashboard-nlp");
  });

  test("NLP page URL stays on /dashboard/nlp", async ({ page }) => {
    await ensureAuth(page);
    await page.goto("/dashboard/nlp", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(400);

    expect(page.url()).toContain("dashboard/nlp");
    await expect(page.locator("body")).toBeVisible();
  });
});

// ── /dashboard/knowledge/editor ───────────────────────────────────────────────

test.describe("Dashboard knowledge editor page", () => {
  test("knowledge editor page renders", async ({ page }, testInfo) => {
    await visitAndScreenshot(page, testInfo, "/dashboard/knowledge/editor", "dashboard-knowledge-editor");
  });

  test("knowledge editor URL does not redirect to error", async ({ page }) => {
    await ensureAuth(page);
    await page.goto("/dashboard/knowledge/editor", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(400);

    await expect(page.locator("body")).toBeVisible();
    expect(page.url()).not.toContain("/_error");
    expect(page.url()).not.toContain("/500");
  });
});

// ── /map/[type] — public filtered map ─────────────────────────────────────────

test.describe("Public map filtered by incident type", () => {
  test("map filtered by type: dtp", async ({ page }, testInfo) => {
    await visitAndScreenshot(page, testInfo, "/map/dtp", "map-type-dtp");
  });

  test("map filtered by type: fire", async ({ page }, testInfo) => {
    await visitAndScreenshot(page, testInfo, "/map/fire", "map-type-fire");
  });

  test("map filtered by type: water_outage renders body", async ({ page }) => {
    await ensureAuth(page);
    await page.goto("/map/water_outage", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(500);

    await expect(page.locator("body")).toBeVisible();
    expect(page.url()).not.toContain("/_error");
    expect(page.url()).not.toContain("/500");
  });

  test("map filtered by unknown type gracefully handles it", async ({ page }) => {
    await ensureAuth(page);
    await page.goto("/map/unknown_type_xyz", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(400);

    // Should not crash — body must be visible
    await expect(page.locator("body")).toBeVisible();
    expect(page.url()).not.toContain("/500");
  });
});
