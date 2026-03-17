import { test as setup } from "@playwright/test";
import path from "path";
import { loginAs } from "../fixtures/auth";

const STORAGE_STATE = path.join(__dirname, "../.auth/admin.json");

setup("authenticate as admin", async ({ page }) => {
  await loginAs(page, "admin");
  await page.context().storageState({ path: STORAGE_STATE });
});
