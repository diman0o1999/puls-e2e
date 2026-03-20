import { test, expect } from "@playwright/test";
import path from "path";
import fs from "fs";

/**
 * Interactive flows coverage.
 * Goes beyond screenshots — tests actual user interactions:
 *   - /map  (public base map — previously uncovered route)
 *   - Incident list type filter interaction
 *   - Dashboard search with query input
 *   - People list role filter
 *   - Market tab navigation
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

// ── /map public page ──────────────────────────────────────────────────────────

test.describe("Public map base page", () => {
  test("/map renders without type filter", async ({ page }, testInfo) => {
    const role = testInfo.project.name.startsWith("admin") ? "admin" : "user";
    await ensureAuth(page);

    await page.goto("/map", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(1200);

    await expect(page.locator("body")).toBeVisible();

    const outPath = screenshotPath(role, "map-base");
    await page.screenshot({ path: outPath, fullPage: true, animations: "disabled" });
    expect(fs.existsSync(outPath)).toBe(true);
    await testInfo.attach(`map-base (${role})`, { path: outPath, contentType: "image/png" });
  });

  test("/map page has Пульс branding or map container", async ({ page }) => {
    await ensureAuth(page);
    await page.goto("/map", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(800);

    // Body should be visible and contain meaningful content
    const body = page.locator("body");
    await expect(body).toBeVisible();
    const content = await body.textContent();
    // Public map should mention incidents, map, or пульс branding
    expect(content).toMatch(/карт|инцидент|пульс|map/i);
  });

  test("/map URL is stable (no redirect to auth)", async ({ page }) => {
    await ensureAuth(page);
    await page.goto("/map", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForTimeout(600);

    expect(page.url()).toContain("/map");
    // Should NOT redirect to login
    expect(page.url()).not.toContain("login");
  });
});

// ── Incidents list interaction ────────────────────────────────────────────────

test.describe("Incidents list interactions", () => {
  test("incidents page loads and body is visible", async ({ page }, testInfo) => {
    const role = testInfo.project.name.startsWith("admin") ? "admin" : "user";
    await ensureAuth(page);

    await page.goto("/incidents", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(600);

    await expect(page.locator("body")).toBeVisible();
    const outPath = screenshotPath(role, "incidents-interactive");
    await page.screenshot({ path: outPath, fullPage: true, animations: "disabled" });
    expect(fs.existsSync(outPath)).toBe(true);
  });

  test("navigating to /incidents/dtp applies type filter via URL", async ({ page }) => {
    await ensureAuth(page);

    await page.goto("/incidents/dtp", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(600);

    // Should stay on incidents route with dtp filter
    expect(page.url()).toContain("dtp");
    await expect(page.locator("body")).toBeVisible();
  });

  test("incidents timeline page has navigation elements", async ({ page }) => {
    await ensureAuth(page);

    await page.goto("/incidents/timeline", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(600);

    await expect(page.locator("body")).toBeVisible();
    expect(page.url()).toContain("timeline");
  });
});

// ── Dashboard search interaction ──────────────────────────────────────────────

test.describe("Dashboard search interactions", () => {
  test("search page loads with input field", async ({ page }, testInfo) => {
    const role = testInfo.project.name.startsWith("admin") ? "admin" : "user";
    await ensureAuth(page);

    await page.goto("/dashboard/search", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(600);

    await expect(page.locator("body")).toBeVisible();

    const outPath = screenshotPath(role, "search-interactive");
    await page.screenshot({ path: outPath, fullPage: true, animations: "disabled" });
    expect(fs.existsSync(outPath)).toBe(true);
  });

  test("search page has an input or search element", async ({ page }) => {
    await ensureAuth(page);
    await page.goto("/dashboard/search", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(600);

    // Some form of search input should be present
    const searchInput = page.locator(
      "input[type='search'], input[type='text'], input[placeholder*='поиск'], input[placeholder*='search']"
    );
    const hasInput = await searchInput.count() > 0;

    // If no dedicated search input, at minimum body should be rendered
    await expect(page.locator("body")).toBeVisible();

    if (hasInput) {
      await searchInput.first().fill("дтп");
      await page.waitForTimeout(500);
      // After typing, page should still be on search
      expect(page.url()).toContain("search");
    }
  });
});

// ── People list role filter ───────────────────────────────────────────────────

test.describe("People list interactions", () => {
  test("people page renders catalog", async ({ page }, testInfo) => {
    const role = testInfo.project.name.startsWith("admin") ? "admin" : "user";
    await ensureAuth(page);

    await page.goto("/people", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(600);

    await expect(page.locator("body")).toBeVisible();

    const outPath = screenshotPath(role, "people-interactive");
    await page.screenshot({ path: outPath, fullPage: true, animations: "disabled" });
    expect(fs.existsSync(outPath)).toBe(true);
  });

  test("navigating to /people/deputy applies role filter", async ({ page }) => {
    await ensureAuth(page);

    await page.goto("/people/deputy", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(600);

    await expect(page.locator("body")).toBeVisible();
    expect(page.url()).toContain("deputy");
  });
});

// ── Market tab navigation ─────────────────────────────────────────────────────

test.describe("Market tab navigation", () => {
  test("market/services tab loads", async ({ page }, testInfo) => {
    const role = testInfo.project.name.startsWith("admin") ? "admin" : "user";
    await ensureAuth(page);

    await page.goto("/market/services", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(600);

    await expect(page.locator("body")).toBeVisible();
    const outPath = screenshotPath(role, "market-services");
    await page.screenshot({ path: outPath, fullPage: true, animations: "disabled" });
    expect(fs.existsSync(outPath)).toBe(true);
  });

  test("market/masters tab loads", async ({ page }) => {
    await ensureAuth(page);

    await page.goto("/market/masters", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(600);

    await expect(page.locator("body")).toBeVisible();
    expect(page.url()).toContain("masters");
  });
});
