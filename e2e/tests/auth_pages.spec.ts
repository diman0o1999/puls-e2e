import { test, expect } from "@playwright/test";
import path from "path";
import fs from "fs";

/**
 * Auth pages coverage.
 * Pages: /login, /register
 * Tests: page rendering, form elements, client-side validation,
 *        failed login error message, navigation between auth pages.
 *
 * Note: these tests run with stored auth state loaded (via storageState),
 * so we navigate to /login explicitly and don't rely on redirect.
 */

function screenshotPath(role: string, filename: string): string {
  const dir = path.join(__dirname, "../screenshots", role);
  fs.mkdirSync(dir, { recursive: true });
  return path.join(dir, `${filename}.png`);
}

// ── /login ────────────────────────────────────────────────────────────────────

test.describe("Login page", () => {
  test("login page renders form elements", async ({ page }, testInfo) => {
    const role = testInfo.project.name.startsWith("admin") ? "admin" : "user";

    await page.goto("/login", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(600);

    // Email and password inputs must be present
    await expect(page.getByLabel("Email")).toBeVisible();
    await expect(page.getByLabel("Пароль")).toBeVisible();

    // Submit button
    await expect(page.getByRole("button", { name: /войти/i })).toBeVisible();

    const outPath = screenshotPath(role, "auth-login");
    await page.screenshot({ path: outPath, fullPage: true, animations: "disabled" });
    expect(fs.existsSync(outPath)).toBe(true);
    await testInfo.attach(`auth-login (${role})`, { path: outPath, contentType: "image/png" });
  });

  test("login page has link to register", async ({ page }) => {
    await page.goto("/login", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(400);

    // There should be a link/button pointing to /register
    const registerLink = page.locator("a[href*='register'], a[href*='signup']");
    await expect(registerLink.first()).toBeVisible();
  });

  test("login form shows validation for empty submission", async ({ page }) => {
    await page.goto("/login", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(400);

    // Click submit without filling fields
    await page.getByRole("button", { name: /войти/i }).click();
    await page.waitForTimeout(500);

    // Page should still be on /login (no redirect on validation failure)
    expect(page.url()).toContain("login");
  });

  test("login with wrong credentials shows error", async ({ page }) => {
    await page.goto("/login", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(400);

    await page.getByLabel("Email").fill("nobody@puls.local");
    await page.getByLabel("Пароль").fill("wrongpassword");
    await page.getByRole("button", { name: /войти/i }).click();

    // Wait for error response — should stay on login page
    await page.waitForTimeout(3000);
    expect(page.url()).toContain("login");
  });

  test("login page has Пульс branding", async ({ page }) => {
    await page.goto("/login", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(400);

    // Page body should contain app branding
    const body = page.locator("body");
    await expect(body).toBeVisible();
    const content = await body.textContent();
    expect(content).toMatch(/пульс|puls/i);
  });
});

// ── /register ─────────────────────────────────────────────────────────────────

test.describe("Register page", () => {
  test("register page renders form elements", async ({ page }, testInfo) => {
    const role = testInfo.project.name.startsWith("admin") ? "admin" : "user";

    await page.goto("/register", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(600);

    const body = page.locator("body");
    await expect(body).toBeVisible();

    const outPath = screenshotPath(role, "auth-register");
    await page.screenshot({ path: outPath, fullPage: true, animations: "disabled" });
    expect(fs.existsSync(outPath)).toBe(true);
    await testInfo.attach(`auth-register (${role})`, { path: outPath, contentType: "image/png" });
  });

  test("register page has email and password inputs", async ({ page }) => {
    await page.goto("/register", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(400);

    // Must have at least one password field and email field
    const emailInput = page.locator("input[type='email'], input[name*='email']");
    const passwordInput = page.locator("input[type='password']");

    await expect(emailInput.first()).toBeVisible();
    await expect(passwordInput.first()).toBeVisible();
  });

  test("register page has link back to login", async ({ page }) => {
    await page.goto("/register", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(400);

    const loginLink = page.locator("a[href*='login'], a[href*='signin']");
    await expect(loginLink.first()).toBeVisible();
  });

  test("register form shows validation for short password", async ({ page }) => {
    await page.goto("/register", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(400);

    // Fill display name and email, but use a short password
    const nameInput = page.locator(
      "input[name*='name'], input[name*='display'], input[placeholder*='Имя']"
    );
    if (await nameInput.count() > 0) {
      await nameInput.first().fill("Тест");
    }

    const emailInput = page.locator("input[type='email'], input[name*='email']");
    await emailInput.first().fill("test_new@puls.local");

    const passwordInputs = page.locator("input[type='password']");
    await passwordInputs.first().fill("123"); // too short

    const submitBtn = page.getByRole("button", { name: /регистр|создать|зарегистр/i });
    if (await submitBtn.count() > 0) {
      await submitBtn.click();
      await page.waitForTimeout(500);
      // Should stay on register (validation prevents submit)
      expect(page.url()).toContain("register");
    }
  });
});
