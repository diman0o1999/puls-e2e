import { test, expect } from "@playwright/test";
import path from "path";
import fs from "fs";

/**
 * Dashboard admin/ops pages coverage.
 * Pages: /dashboard/admin, /dashboard/ai, /dashboard/feeds,
 *        /dashboard/import, /dashboard/knowledge, /dashboard/rss,
 *        /dashboard/status, /dashboard/telegram, /dashboard/territories,
 *        /dashboard/verify, /dashboard/workflows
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

test.describe("Dashboard AI pages", () => {
  test("AI overview page", async ({ page }, testInfo) => {
    const role = testInfo.project.name.startsWith("admin") ? "admin" : "user";
    await ensureAuth(page);

    await page.goto("/dashboard/ai", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(800);

    await expect(page.locator("body")).toBeVisible();
    const outPath = screenshotPath(role, "dashboard-ai");
    await page.screenshot({ path: outPath, fullPage: true, animations: "disabled" });
    expect(fs.existsSync(outPath)).toBe(true);
    await testInfo.attach(`dashboard-ai (${role})`, { path: outPath, contentType: "image/png" });
  });

  test("AI configs page", async ({ page }, testInfo) => {
    const role = testInfo.project.name.startsWith("admin") ? "admin" : "user";
    await ensureAuth(page);

    await page.goto("/dashboard/ai/configs", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(800);

    await expect(page.locator("body")).toBeVisible();
    const outPath = screenshotPath(role, "dashboard-ai-configs");
    await page.screenshot({ path: outPath, fullPage: true, animations: "disabled" });
    expect(fs.existsSync(outPath)).toBe(true);
    await testInfo.attach(`dashboard-ai-configs (${role})`, { path: outPath, contentType: "image/png" });
  });

  test("AI playground page", async ({ page }, testInfo) => {
    const role = testInfo.project.name.startsWith("admin") ? "admin" : "user";
    await ensureAuth(page);

    await page.goto("/dashboard/ai/playground", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(800);

    await expect(page.locator("body")).toBeVisible();
    const outPath = screenshotPath(role, "dashboard-ai-playground");
    await page.screenshot({ path: outPath, fullPage: true, animations: "disabled" });
    expect(fs.existsSync(outPath)).toBe(true);
    await testInfo.attach(`dashboard-ai-playground (${role})`, { path: outPath, contentType: "image/png" });
  });
});

test.describe("Dashboard ops pages", () => {
  test("feeds page", async ({ page }, testInfo) => {
    const role = testInfo.project.name.startsWith("admin") ? "admin" : "user";
    await ensureAuth(page);

    await page.goto("/dashboard/feeds", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(800);

    await expect(page.locator("body")).toBeVisible();
    const outPath = screenshotPath(role, "dashboard-feeds");
    await page.screenshot({ path: outPath, fullPage: true, animations: "disabled" });
    expect(fs.existsSync(outPath)).toBe(true);
    await testInfo.attach(`dashboard-feeds (${role})`, { path: outPath, contentType: "image/png" });
  });

  test("import page", async ({ page }, testInfo) => {
    const role = testInfo.project.name.startsWith("admin") ? "admin" : "user";
    await ensureAuth(page);

    await page.goto("/dashboard/import", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(800);

    await expect(page.locator("body")).toBeVisible();
    const outPath = screenshotPath(role, "dashboard-import");
    await page.screenshot({ path: outPath, fullPage: true, animations: "disabled" });
    expect(fs.existsSync(outPath)).toBe(true);
    await testInfo.attach(`dashboard-import (${role})`, { path: outPath, contentType: "image/png" });
  });

  test("status page", async ({ page }, testInfo) => {
    const role = testInfo.project.name.startsWith("admin") ? "admin" : "user";
    await ensureAuth(page);

    await page.goto("/dashboard/status", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(800);

    await expect(page.locator("body")).toBeVisible();
    const outPath = screenshotPath(role, "dashboard-status");
    await page.screenshot({ path: outPath, fullPage: true, animations: "disabled" });
    expect(fs.existsSync(outPath)).toBe(true);
    await testInfo.attach(`dashboard-status (${role})`, { path: outPath, contentType: "image/png" });
  });

  test("telegram page", async ({ page }, testInfo) => {
    const role = testInfo.project.name.startsWith("admin") ? "admin" : "user";
    await ensureAuth(page);

    await page.goto("/dashboard/telegram", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(800);

    await expect(page.locator("body")).toBeVisible();
    const outPath = screenshotPath(role, "dashboard-telegram");
    await page.screenshot({ path: outPath, fullPage: true, animations: "disabled" });
    expect(fs.existsSync(outPath)).toBe(true);
    await testInfo.attach(`dashboard-telegram (${role})`, { path: outPath, contentType: "image/png" });
  });

  test("RSS page", async ({ page }, testInfo) => {
    const role = testInfo.project.name.startsWith("admin") ? "admin" : "user";
    await ensureAuth(page);

    await page.goto("/dashboard/rss", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(800);

    await expect(page.locator("body")).toBeVisible();
    const outPath = screenshotPath(role, "dashboard-rss");
    await page.screenshot({ path: outPath, fullPage: true, animations: "disabled" });
    expect(fs.existsSync(outPath)).toBe(true);
    await testInfo.attach(`dashboard-rss (${role})`, { path: outPath, contentType: "image/png" });
  });
});

test.describe("Dashboard knowledge & territory pages", () => {
  test("knowledge overview", async ({ page }, testInfo) => {
    const role = testInfo.project.name.startsWith("admin") ? "admin" : "user";
    await ensureAuth(page);

    await page.goto("/dashboard/knowledge", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(800);

    await expect(page.locator("body")).toBeVisible();
    const outPath = screenshotPath(role, "dashboard-knowledge");
    await page.screenshot({ path: outPath, fullPage: true, animations: "disabled" });
    expect(fs.existsSync(outPath)).toBe(true);
    await testInfo.attach(`dashboard-knowledge (${role})`, { path: outPath, contentType: "image/png" });
  });

  test("knowledge graph", async ({ page }, testInfo) => {
    const role = testInfo.project.name.startsWith("admin") ? "admin" : "user";
    await ensureAuth(page);

    await page.goto("/dashboard/knowledge/graph", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(1000); // graph render time

    await expect(page.locator("body")).toBeVisible();
    const outPath = screenshotPath(role, "dashboard-knowledge-graph");
    await page.screenshot({ path: outPath, fullPage: true, animations: "disabled" });
    expect(fs.existsSync(outPath)).toBe(true);
    await testInfo.attach(`dashboard-knowledge-graph (${role})`, { path: outPath, contentType: "image/png" });
  });

  test("territories page", async ({ page }, testInfo) => {
    const role = testInfo.project.name.startsWith("admin") ? "admin" : "user";
    await ensureAuth(page);

    await page.goto("/dashboard/territories", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(800);

    await expect(page.locator("body")).toBeVisible();
    const outPath = screenshotPath(role, "dashboard-territories");
    await page.screenshot({ path: outPath, fullPage: true, animations: "disabled" });
    expect(fs.existsSync(outPath)).toBe(true);
    await testInfo.attach(`dashboard-territories (${role})`, { path: outPath, contentType: "image/png" });
  });
});

test.describe("Dashboard admin-only pages", () => {
  test("admin panel", async ({ page }, testInfo) => {
    const role = testInfo.project.name.startsWith("admin") ? "admin" : "user";
    await ensureAuth(page);

    await page.goto("/dashboard/admin", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(800);

    await expect(page.locator("body")).toBeVisible();
    const outPath = screenshotPath(role, "dashboard-admin");
    await page.screenshot({ path: outPath, fullPage: true, animations: "disabled" });
    expect(fs.existsSync(outPath)).toBe(true);
    await testInfo.attach(`dashboard-admin (${role})`, { path: outPath, contentType: "image/png" });
  });

  test("verify queue page", async ({ page }, testInfo) => {
    const role = testInfo.project.name.startsWith("admin") ? "admin" : "user";
    await ensureAuth(page);

    await page.goto("/dashboard/verify", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(800);

    await expect(page.locator("body")).toBeVisible();
    const outPath = screenshotPath(role, "dashboard-verify");
    await page.screenshot({ path: outPath, fullPage: true, animations: "disabled" });
    expect(fs.existsSync(outPath)).toBe(true);
    await testInfo.attach(`dashboard-verify (${role})`, { path: outPath, contentType: "image/png" });
  });

  test("workflows page", async ({ page }, testInfo) => {
    const role = testInfo.project.name.startsWith("admin") ? "admin" : "user";
    await ensureAuth(page);

    await page.goto("/dashboard/workflows", { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(800);

    await expect(page.locator("body")).toBeVisible();
    const outPath = screenshotPath(role, "dashboard-workflows");
    await page.screenshot({ path: outPath, fullPage: true, animations: "disabled" });
    expect(fs.existsSync(outPath)).toBe(true);
    await testInfo.attach(`dashboard-workflows (${role})`, { path: outPath, contentType: "image/png" });
  });
});
