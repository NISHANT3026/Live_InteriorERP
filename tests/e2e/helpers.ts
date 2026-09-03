import { expect, type Page } from "@playwright/test";
import { execSync } from "node:child_process";
import { existsSync, writeFileSync } from "node:fs";
import path from "node:path";

export const frontendUrl = process.env.E2E_FRONTEND_URL || "http://localhost:3000";
export const backendUrl = process.env.E2E_BACKEND_URL || "http://localhost:3001";

export function seedDatabase() {
  execSync("npm run prisma:seed", {
    cwd: path.resolve(__dirname, "../.."),
    stdio: "inherit",
    env: process.env
  });
}

export async function loginAsAdmin(page: Page) {
  await page.goto(`${frontendUrl}/login`, { waitUntil: "networkidle" });
  await page.locator('input[type="email"]').fill("admin@interiorerp.com");
  await page.locator('input[type="password"]').fill("Admin@12345");
  await page.getByRole("button", { name: /Access Workspace System/i }).click({ force: true });
  await page.waitForURL(/\/dashboard/, { timeout: 30_000 });
  await expect(page.getByText(/Workspace Hub Console/i)).toBeVisible();
}

export async function openDashboardTab(page: Page, pathName: string, heading: RegExp | string) {
  await page.goto(`${frontendUrl}/dashboard/${pathName}`, { waitUntil: "networkidle" });
  await expect(page.getByText(heading)).toBeVisible();
}

export async function expectNoRuntimeErrors(page: Page, errors: string[]) {
  await expect(page.getByText(/\b1 issue\b|Application error|Unhandled Runtime Error|Attendance update failed/i)).toHaveCount(0);
  const relevant = errors.filter((entry) => !/Download the React DevTools/i.test(entry));
  expect(relevant).toEqual([]);
}

export function createTinyPdf(filePath: string) {
  writeFileSync(filePath, Buffer.from("%PDF-1.4\n% InteriorERP E2E\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF\n"));
  expect(existsSync(filePath)).toBeTruthy();
}
