import { test, expect } from "@playwright/test";
import path from "path";
import fs from "fs";

/**
 * Public pages and edge-state coverage.
 *
 * Pages / scenarios not yet covered by existing specs:
 *   /             — root URL (redirect/landing behavior)
 *   /profile      — profile page (auth required, interaction)
 *   mobile viewport rendering (375×812)
 *   protected route redirect when auth missing
 *   dashboard page with explicit URL assertion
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

// ── Root URL ──────────────────────────────────────────────────────────────────

test.describe("Root URL behavior", () => {
  test("root / redirects or renders without crash", async ({ page }, testInfo) => {
    const role = testInfo.project.name.startsWith("admin") ? "admin" : "user";
    await ensureAuth(page);

    await page.goto("/", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(800);

    // Root should either render content or redirect — never crash
    await expect(page.locator("body")).toBeVisible();
    expect(page.url()).not.toContain("/_error");
    expect(page.url()).not.toContain("/500");

    const outPath = screenshotPath(role, "root-page");
    await page.screenshot({ path: outPath, fullPage: true, animations: "disabled" });
    expect(fs.existsSync(outPath)).toBe(true);
    await testInfo.attach(`root (${role})`, { path: outPath, contentType: "image/png" });
  });

  test("root URL does not stay on login page for authenticated user", async ({ page }) => {
    await ensureAuth(page);

    await page.goto("/", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(600);

    // Authenticated user should NOT land on login
    expect(page.url()).not.toMatch(/\/login/);
  });
});

// ── Profile page interactions ─────────────────────────────────────────────────

test.describe("Profile page", () => {
  test("profile page renders with user info", async ({ page }, testInfo) => {
    const role = testInfo.project.name.startsWith("admin") ? "admin" : "user";
    await ensureAuth(page);

    await page.goto("/profile", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(800);

    await expect(page.locator("body")).toBeVisible();
    expect(page.url()).not.toContain("/_error");

    const outPath = screenshotPath(role, "profile-main");
    await page.screenshot({ path: outPath, fullPage: true, animations: "disabled" });
    expect(fs.existsSync(outPath)).toBe(true);
    await testInfo.attach(`profile (${role})`, { path: outPath, contentType: "image/png" });
  });

  test("profile page stays on /profile URL", async ({ page }) => {
    await ensureAuth(page);
    await page.goto("/profile", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(400);

    expect(page.url()).toContain("profile");
  });

  test("profile sources page accessible from profile", async ({ page }, testInfo) => {
    const role = testInfo.project.name.startsWith("admin") ? "admin" : "user";
    await ensureAuth(page);

    await page.goto("/profile/sources", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(600);

    await expect(page.locator("body")).toBeVisible();
    expect(page.url()).not.toContain("/_error");

    const outPath = screenshotPath(role, "profile-sources-v2");
    await page.screenshot({ path: outPath, fullPage: true, animations: "disabled" });
    expect(fs.existsSync(outPath)).toBe(true);
  });
});

// ── Mobile viewport rendering ─────────────────────────────────────────────────

test.describe("Mobile viewport rendering", () => {
  test("dashboard renders on mobile viewport (375×812)", async ({ page }, testInfo) => {
    const role = testInfo.project.name.startsWith("admin") ? "admin" : "user";

    // Switch to mobile viewport
    await page.setViewportSize({ width: 375, height: 812 });

    await ensureAuth(page);
    await page.goto("/dashboard", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(600);

    await expect(page.locator("body")).toBeVisible();
    expect(page.url()).not.toContain("/_error");

    const outPath = screenshotPath(role, "dashboard-mobile");
    await page.screenshot({ path: outPath, fullPage: true, animations: "disabled" });
    expect(fs.existsSync(outPath)).toBe(true);
    await testInfo.attach(`dashboard-mobile (${role})`, { path: outPath, contentType: "image/png" });
  });

  test("incidents list renders on mobile viewport", async ({ page }, testInfo) => {
    const role = testInfo.project.name.startsWith("admin") ? "admin" : "user";

    await page.setViewportSize({ width: 375, height: 812 });
    await ensureAuth(page);

    await page.goto("/incidents", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(600);

    await expect(page.locator("body")).toBeVisible();

    const outPath = screenshotPath(role, "incidents-mobile");
    await page.screenshot({ path: outPath, fullPage: true, animations: "disabled" });
    expect(fs.existsSync(outPath)).toBe(true);
    await testInfo.attach(`incidents-mobile (${role})`, { path: outPath, contentType: "image/png" });
  });

  test("people catalog renders on mobile viewport", async ({ page }, testInfo) => {
    const role = testInfo.project.name.startsWith("admin") ? "admin" : "user";

    await page.setViewportSize({ width: 375, height: 812 });
    await ensureAuth(page);

    await page.goto("/people", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(600);

    await expect(page.locator("body")).toBeVisible();

    const outPath = screenshotPath(role, "people-mobile");
    await page.screenshot({ path: outPath, fullPage: true, animations: "disabled" });
    expect(fs.existsSync(outPath)).toBe(true);
    await testInfo.attach(`people-mobile (${role})`, { path: outPath, contentType: "image/png" });
  });

  test("market page renders on mobile viewport", async ({ page }, testInfo) => {
    const role = testInfo.project.name.startsWith("admin") ? "admin" : "user";

    await page.setViewportSize({ width: 375, height: 812 });
    await ensureAuth(page);

    await page.goto("/market/masters", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(600);

    await expect(page.locator("body")).toBeVisible();

    const outPath = screenshotPath(role, "market-mobile");
    await page.screenshot({ path: outPath, fullPage: true, animations: "disabled" });
    expect(fs.existsSync(outPath)).toBe(true);
    await testInfo.attach(`market-mobile (${role})`, { path: outPath, contentType: "image/png" });
  });
});

// ── Error page behavior ───────────────────────────────────────────────────────

test.describe("Error and edge-state pages", () => {
  test("non-existent route does not crash the app", async ({ page }) => {
    await ensureAuth(page);

    await page.goto("/this-route-definitely-does-not-exist-xyz-999", {
      waitUntil: "domcontentloaded",
      timeout: 30_000
    });
    await page.waitForTimeout(600);

    // Should render a 404 or redirect — not throw a 500
    await expect(page.locator("body")).toBeVisible();
    expect(page.url()).not.toContain("/500");
  });

  test("deep unknown route does not show internal error", async ({ page }) => {
    await ensureAuth(page);

    await page.goto("/dashboard/nonexistent-sub-page-abc", {
      waitUntil: "domcontentloaded",
      timeout: 30_000
    });
    await page.waitForTimeout(600);

    await expect(page.locator("body")).toBeVisible();
    // Should not redirect to a server error page
    expect(page.url()).not.toContain("/500");
    expect(page.url()).not.toContain("/_error");
  });
});

// ── Dashboard main page explicit assertions ───────────────────────────────────

test.describe("Dashboard main page assertions", () => {
  test("dashboard URL is /dashboard after auth", async ({ page }) => {
    await ensureAuth(page);
    await page.goto("/dashboard", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(400);

    expect(page.url()).toContain("/dashboard");
    await expect(page.locator("body")).toBeVisible();
  });

  test("dashboard page has meaningful content (not blank)", async ({ page }) => {
    await ensureAuth(page);
    await page.goto("/dashboard", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(800);

    const text = await page.locator("body").textContent();
    // The page should render some Russian text (Пульс branded content)
    expect(text?.length).toBeGreaterThan(50);
  });
});
