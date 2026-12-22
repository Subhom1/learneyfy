import { defineConfig, devices } from '@playwright/test';
const existing = process.env.PLAYWRIGHT_BASE_URL;
export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.spec.ts',
  workers: 2,
  use: {
    baseURL: existing ?? 'http://127.0.0.1:3210',
    trace: 'retain-on-failure',
    launchOptions: process.env.CHROMIUM_PATH
      ? { executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox'] }
      : {},
  },
  webServer: existing
    ? undefined
    : {
        command: 'npm run dev -- --hostname 127.0.0.1 --port 3210',
        url: 'http://127.0.0.1:3210',
        timeout: 90000,
        reuseExistingServer: !process.env.CI,
      },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'tablet', use: { ...devices['iPad Mini'], defaultBrowserType: 'chromium' } },
    { name: 'mobile layout', use: { ...devices['iPhone 13'], defaultBrowserType: 'chromium' } },
  ],
});
