import { expect, test } from "@playwright/test";
import path from "node:path";
import { createTinyPdf, expectNoRuntimeErrors, loginAsAdmin, openDashboardTab, seedDatabase } from "./helpers";

test.describe.configure({ mode: "serial" });

test.beforeAll(() => {
  seedDatabase();
});

test("admin can verify core ERP production workflow", async ({ page }, testInfo) => {
  const consoleErrors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("pageerror", (error) => consoleErrors.push(error.message));

  await loginAsAdmin(page);

  await openDashboardTab(page, "leads", "Interactive CRM Lead Pipeline");
  await page.getByRole("button", { name: /Create Prospect/i }).click();
  await expect(page.getByText("Register Property Lead")).toBeVisible();
  await openDashboardTab(page, "leads", "Interactive CRM Lead Pipeline");

  await openDashboardTab(page, "labour", "Matrix Presence Logs");
  const rameshRow = page.getByRole("row").filter({ has: page.getByRole("cell", { name: "Ramesh Kumar" }) });
  await expect(rameshRow).toBeVisible();
  const attendanceCheckbox = rameshRow.locator('input[type="checkbox"]');
  if (await attendanceCheckbox.isChecked()) {
    await attendanceCheckbox.click();
    await expect(rameshRow.getByText("ABSENT")).toBeVisible();
  }
  await attendanceCheckbox.click();
  await expect(rameshRow.getByText("PRESENT")).toBeVisible();
  await openDashboardTab(page, "labour", "Matrix Presence Logs");
  const refreshedRamesh = page.getByRole("row").filter({ has: page.getByRole("cell", { name: "Ramesh Kumar" }) });
  await expect(refreshedRamesh.getByText("PRESENT")).toBeVisible();
  await expect(refreshedRamesh.locator('input[type="checkbox"]')).toBeChecked();

  await openDashboardTab(page, "quotations", "Smart Estimates & Quotations");
  await page.getByRole("button", { name: /New Quotation Builder/i }).click();
  await expect(page.getByText("Line-Item Quotation Creator")).toBeVisible();
  await openDashboardTab(page, "quotations", "Smart Estimates & Quotations");
  await page.locator('button[title="Download PDF"]').first().click();

  await openDashboardTab(page, "projects", "Enterprise Construction Projects");
  await page.getByRole("button", { name: /Launch Project Stage/i }).click();
  await expect(page.getByText("Launch Site Project")).toBeVisible();
  await page.getByRole("button", { name: "Cancel" }).click();

  await openDashboardTab(page, "tasks", "Supervisor Tasks & Goals Board");
  await page.getByRole("button", { name: /New Daily Goal/i }).click();
  await expect(page.getByText("Assign Site Assignment")).toBeVisible();
  await page.getByRole("button", { name: "Cancel" }).click();

  await openDashboardTab(page, "invoices", /Accounts.*Client Invoices/);
  await page.getByRole("button", { name: /Create New Invoice/i }).click();
  await expect(page.getByRole("heading", { name: "Spawn Customer Invoice" })).toBeVisible();
  await page.getByRole("button", { name: "Cancel" }).click();
  await page.getByRole("button", { name: /Receive Client Payment/i }).click();
  await expect(page.getByRole("heading", { name: "Register Payment Receipt" })).toBeVisible();
  await page.getByRole("button", { name: "Cancel" }).click();

  await openDashboardTab(page, "files", "System Elevation Drawings & Blueprints");
  const uploadName = `interiorerp-e2e-${Date.now()}.pdf`;
  const uploadPath = testInfo.outputPath(uploadName);
  createTinyPdf(uploadPath);
  await page.locator('input[type="file"]').setInputFiles(uploadPath);
  await expect(page.getByRole("heading", { name: uploadName })).toBeVisible({ timeout: 30_000 });
  const download = page.waitForEvent("download");
  await page
    .getByRole("heading", { name: uploadName })
    .locator('xpath=ancestor::div[contains(@class,"bg-white")][1]')
    .getByRole("button", { name: /Download File/i })
    .click();
  await download;

  await page.getByRole("button", { name: /Exit Workspace/i }).click();
  await page.waitForURL(/\/$/, { timeout: 30_000 });
  await expect(page.getByRole("heading", { name: "InteriorERP" })).toBeVisible();

  await expectNoRuntimeErrors(page, consoleErrors);
});
