import { test as setup } from "@playwright/test";
import path from "path";
import { loginAs } from "../fixtures/auth";

const STORAGE_STATE = path.join(__dirname, "../.auth/user.json");

setup("authenticate as user", async ({ page }) => {
  await loginAs(page, "user");
  await page.context().storageState({ path: STORAGE_STATE });
});
