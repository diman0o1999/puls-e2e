import { test, expect, type Page } from "@playwright/test";
import path from "path";
import fs from "fs";

// ─── Types ────────────────────────────────────────────────────────────────────

type Role = "user" | "admin";

interface PageScenario {
  /** Human-readable label, used as test name. */
  name: string;
  /** Route relative to baseURL (e.g. "/dashboard"). */
  route: string;
  /** Output filename without extension (saved under e2e/screenshots/{role}/). */
  filename: string;
  /** When true the screenshot is taken without auth state. */
  public?: boolean;
  /** Optional actions to perform before taking the screenshot. */
  setup?: (page: Page) => Promise<void>;
}

// ─── Page inventory ───────────────────────────────────────────────────────────

/**
 * Authenticated pages — rendered inside the (app)/ layout with sidebar nav.
 * Both user-tests and admin-tests projects will visit all of these.
 */
const AUTHENTICATED_PAGES: PageScenario[] = [
  {
    name: "Dashboard (map + NearbyFeed)",
    route: "/dashboard",
    filename: "dashboard",
  },
  {
    name: "People catalog",
    route: "/people",
    filename: "people",
  },
  {
    name: "Events calendar",
    route: "/events",
    filename: "events",
  },
  {
    name: "Market – services tab",
    route: "/market",
    filename: "market-services",
    setup: async (page) => {
      // The market page defaults to the first tab; confirm "services" is visible
      await page
        .getByRole("tab", { name: /услуги|service/i })
        .first()
        .click()
        .catch(() => {
          /* tab may already be active */
        });
    },
  },
  {
    name: "Market – listings tab",
    route: "/market",
    filename: "market-listings",
    setup: async (page) => {
      await page
        .getByRole("tab", { name: /объявления|listing/i })
        .first()
        .click()
        .catch(() => {});
      await page.waitForTimeout(600);
    },
  },
  {
    name: "Market – masters tab",
    route: "/market/masters",
    filename: "market-masters",
  },
  {
    name: "Community (groups)",
    route: "/community",
    filename: "community",
  },
  {
    name: "Buildings map",
    route: "/buildings",
    filename: "buildings",
  },
  {
    name: "Places",
    route: "/places",
    filename: "places",
  },
  {
    name: "Timeline (chronology)",
    route: "/timeline",
    filename: "timeline",
  },
  {
    name: "Profile – user info + sources",
    route: "/profile",
    filename: "profile",
  },
];

/**
 * Public pages — no authentication required, visited with an empty browser
 * context (the public project does not load any storageState).
 */
const PUBLIC_PAGES: PageScenario[] = [
  {
    name: "Public map",
    route: "/map",
    filename: "map",
    public: true,
  },
  {
    name: "Login page",
    route: "/login",
    filename: "login",
    public: true,
  },
  {
    name: "Register page",
    route: "/register",
    filename: "register",
    public: true,
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Derive the current role from the Playwright project name:
 *   "user-tests"  → "user"
 *   "admin-tests" → "admin"
 *
 * For public pages the role defaults to "public".
 */
function roleFromProjectName(projectName: string): Role {
  if (projectName.startsWith("admin")) return "admin";
  return "user";
}

/**
 * Ensure the output directory exists and return the full path to the PNG file.
 */
function screenshotPath(role: string, filename: string): string {
  const dir = path.join(__dirname, "../screenshots", role);
  fs.mkdirSync(dir, { recursive: true });
  return path.join(dir, `${filename}.png`);
}

/**
 * Navigate to a page, wait for it to be visually stable, optionally run a
 * setup callback, then capture a full-page screenshot.
 *
 * Waits used:
 *   - networkidle   : Apollo queries and map tile fetches have settled
 *   - domcontentloaded fallback: for pages that never reach networkidle
 *     (e.g. WebSocket keeps connection open)
 */
async function captureScreenshot(
  page: Page,
  scenario: PageScenario,
  outputPath: string,
): Promise<void> {
  await page.goto(scenario.route, {
    waitUntil: "domcontentloaded",
    timeout: 30_000,
  });

  // Give Apollo, map tiles, and animations time to settle
  await page
    .waitForLoadState("networkidle", { timeout: 10_000 })
    .catch(() => {
      // networkidle is acceptable to miss on pages with persistent WebSocket
    });

  // Run any scenario-specific setup (tab switching, etc.)
  if (scenario.setup) {
    await scenario.setup(page);
  }

  // Extra settle time for CSS animations / map renders
  await page.waitForTimeout(800);

  await page.screenshot({
    path: outputPath,
    fullPage: true,
    animations: "disabled",
  });
}

// ─── Authenticated page tests ─────────────────────────────────────────────────

/**
 * These tests run inside both `user-tests` and `admin-tests` projects.
 * The storage state (localStorage tokens) is already loaded by Playwright
 * before the browser context is created, so the app's AuthProvider hydrates
 * automatically without triggering a redirect to /login.
 */
for (const scenario of AUTHENTICATED_PAGES) {
  test(scenario.name, async ({ page }, testInfo) => {
    const role = roleFromProjectName(testInfo.project.name);
    const outputPath = screenshotPath(role, scenario.filename);

    // Verify the user is authenticated by checking localStorage before
    // navigating to the target route
    await page.goto("/dashboard", { waitUntil: "domcontentloaded" });
    await page.waitForFunction(
      () => !!localStorage.getItem("access_token"),
      undefined,
      { timeout: 10_000 },
    );

    await captureScreenshot(page, scenario, outputPath);

    // Soft assertion: file should now exist and be non-empty
    expect(fs.existsSync(outputPath)).toBe(true);
    expect(fs.statSync(outputPath).size).toBeGreaterThan(0);

    // Attach screenshot to the HTML report for easy visual review
    await testInfo.attach(`${scenario.filename} (${role})`, {
      path: outputPath,
      contentType: "image/png",
    });
  });
}

// ─── Public page tests ────────────────────────────────────────────────────────

/**
 * Public pages are grouped in a separate describe block.
 * They run in both projects (user-tests and admin-tests) but since the pages
 * require no authentication the screenshots should be identical across roles.
 * We save them under e2e/screenshots/public/ to avoid duplication.
 */
test.describe("Public pages (no auth required)", () => {
  for (const scenario of PUBLIC_PAGES) {
    test(scenario.name, async ({ page }, testInfo) => {
      const outputPath = screenshotPath("public", scenario.filename);

      // Clear any existing tokens to simulate an unauthenticated visitor
      await page.goto("/login", { waitUntil: "commit" });
      await page.evaluate(() => {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
      });

      await captureScreenshot(page, scenario, outputPath);

      expect(fs.existsSync(outputPath)).toBe(true);
      expect(fs.statSync(outputPath).size).toBeGreaterThan(0);

      await testInfo.attach(`${scenario.filename} (public)`, {
        path: outputPath,
        contentType: "image/png",
      });
    });
  }
});
