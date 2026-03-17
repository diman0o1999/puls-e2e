import type { Page } from "@playwright/test";

export type UserRole = "admin" | "user";

export const USERS: Record<UserRole, { email: string; password: string }> = {
  admin: { email: "admin@puls.local", password: "password123" },
  user:  { email: "user@puls.local",  password: "password123" },
};

export async function loginAs(page: Page, role: UserRole): Promise<void> {
  const { email, password } = USERS[role];

  await page.goto("/login", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(3000);

  // Fill form — visible labels "Email" and "Пароль"
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Пароль").fill(password);

  // Submit
  await page.getByRole("button", { name: /войти/i }).click();

  // Wait for redirect away from /login
  await page.waitForURL((url) => !url.pathname.includes("/login"), {
    timeout: 20_000,
  });
  await page.waitForTimeout(2000);
}
