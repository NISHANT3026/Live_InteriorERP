import { defineConfig, devices } from "@playwright/test";

const frontendUrl = process.env.E2E_FRONTEND_URL || "http://localhost:3000";
const backendUrl = process.env.E2E_BACKEND_URL || "http://localhost:3001";

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 60_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"]],
  use: {
    baseURL: frontendUrl,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure"
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] }
    }
  ],
  webServer: [
    {
      command: "npm --workspace backend run start",
      url: `${backendUrl}/health`,
      reuseExistingServer: true,
      timeout: 120_000,
      env: {
        ...process.env,
        PORT: "3001",
        FRONTEND_URL: frontendUrl,
        STORAGE_DRIVER: process.env.STORAGE_DRIVER || "local",
        PAYMENT_GATEWAY: process.env.PAYMENT_GATEWAY || "manual"
      }
    },
    {
      command: "npm --workspace frontend run dev:no-open -- --hostname localhost",
      url: frontendUrl,
      reuseExistingServer: true,
      timeout: 120_000,
      env: {
        ...process.env,
        NEXT_PUBLIC_API_URL: backendUrl
      }
    }
  ]
});
