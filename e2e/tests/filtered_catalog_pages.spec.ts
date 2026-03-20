import { test, expect } from "@playwright/test";
import path from "path";
import fs from "fs";

/**
 * Filtered catalog pages coverage.
 * Tests the [[...filter]] route variants for events, places, buildings,
 * and community — pages that take a slug/type filter in the URL.
 *
 * These are all uncovered by existing specs which only test the base routes.
 *
 * Pages:
 *   /events/concert         — filtered events
 *   /places/cafe            — filtered places by category
 *   /buildings/Ворошиловский — buildings filtered by district
 *   /community/building     — community filtered by type
 *   /market/listings        — market listings tab (different from masters/services)
 *   /incidents/fire         — incidents filtered by type (extends dtp coverage)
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
  await page.waitForTimeout(600);

  await expect(page.locator("body")).toBeVisible();

  const outPath = screenshotPath(role, label);
  await page.screenshot({ path: outPath, fullPage: true, animations: "disabled" });
  expect(fs.existsSync(outPath)).toBe(true);
  await testInfo.attach(`${label} (${role})`, { path: outPath, contentType: "image/png" });
}

// ── /events/[filter] ─────────────────────────────────────────────────────────

test.describe("Events filtered catalog", () => {
  test("events filtered by type: concert", async ({ page }, testInfo) => {
    await visitAndScreenshot(page, testInfo, "/events/concert", "events-filter-concert");
  });

  test("events filtered by type: sport", async ({ page }, testInfo) => {
    await visitAndScreenshot(page, testInfo, "/events/sport", "events-filter-sport");
  });

  test("events filtered page has body and no crash", async ({ page }) => {
    await ensureAuth(page);
    await page.goto("/events/community", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(400);

    // Page must not redirect to an error page
    await expect(page.locator("body")).toBeVisible();
    expect(page.url()).not.toContain("/_error");
    expect(page.url()).not.toContain("/500");
  });
});

// ── /places/[filter] ─────────────────────────────────────────────────────────

test.describe("Places filtered catalog", () => {
  test("places filtered by category: cafe", async ({ page }, testInfo) => {
    await visitAndScreenshot(page, testInfo, "/places/cafe", "places-filter-cafe");
  });

  test("places filtered by category: gym", async ({ page }, testInfo) => {
    await visitAndScreenshot(page, testInfo, "/places/gym", "places-filter-gym");
  });

  test("places filtered page renders without crash", async ({ page }) => {
    await ensureAuth(page);
    await page.goto("/places/park", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(400);

    await expect(page.locator("body")).toBeVisible();
    expect(page.url()).not.toContain("/_error");
    expect(page.url()).not.toContain("/500");
  });
});

// ── /buildings/[filter] ───────────────────────────────────────────────────────

test.describe("Buildings filtered catalog", () => {
  test("buildings filtered by district", async ({ page }, testInfo) => {
    // District name from factory default
    await visitAndScreenshot(
      page, testInfo,
      "/buildings/%D0%92%D0%BE%D1%80%D0%BE%D1%88%D0%B8%D0%BB%D0%BE%D0%B2%D1%81%D0%BA%D0%B8%D0%B9",
      "buildings-filter-district"
    );
  });

  test("buildings URL with filter segment loads body", async ({ page }) => {
    await ensureAuth(page);
    await page.goto("/buildings/Центр", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(400);

    await expect(page.locator("body")).toBeVisible();
  });
});

// ── /community/[filter] ───────────────────────────────────────────────────────

test.describe("Community filtered views", () => {
  test("community filtered by type: building", async ({ page }, testInfo) => {
    await visitAndScreenshot(page, testInfo, "/community/building", "community-filter-building");
  });

  test("community filtered by type: neighborhood", async ({ page }, testInfo) => {
    await visitAndScreenshot(page, testInfo, "/community/neighborhood", "community-filter-neighborhood");
  });
});

// ── /market/listings ─────────────────────────────────────────────────────────

test.describe("Market listings tab", () => {
  test("market listings page renders", async ({ page }, testInfo) => {
    await visitAndScreenshot(page, testInfo, "/market/listings", "market-listings");
  });

  test("market listings has body content", async ({ page }) => {
    await ensureAuth(page);
    await page.goto("/market/listings", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(400);

    await expect(page.locator("body")).toBeVisible();
    expect(page.url()).not.toContain("/_error");
    expect(page.url()).not.toContain("/500");
  });
});

// ── /incidents/[filter] other types ──────────────────────────────────────────

test.describe("Incidents filtered by type (extended)", () => {
  test("incidents filtered by type: fire", async ({ page }, testInfo) => {
    await visitAndScreenshot(page, testInfo, "/incidents/fire", "incidents-filter-fire");
  });

  test("incidents filtered by type: water_outage", async ({ page }, testInfo) => {
    await visitAndScreenshot(page, testInfo, "/incidents/water_outage", "incidents-filter-water-outage");
  });

  test("incidents filtered page has no crash on unknown type", async ({ page }) => {
    await ensureAuth(page);
    await page.goto("/incidents/unknown_type", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(400);

    // Should gracefully handle unknown filter — not redirect to error page
    await expect(page.locator("body")).toBeVisible();
    expect(page.url()).not.toContain("/_error");
    expect(page.url()).not.toContain("/500");
  });
});
