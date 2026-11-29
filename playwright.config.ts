import { defineConfig, devices } from '@playwright/test';

// Set BASE_URL to run against a deployed environment; otherwise the built site is served locally.
const baseURL = process.env.BASE_URL ?? 'http://localhost:4321';
const isCI = Boolean(process.env.CI);

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI ? [['github'], ['list']] : 'list',
  use: { baseURL, trace: 'off' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  ...(process.env.BASE_URL
    ? {}
    : {
        webServer: {
          command: 'npx astro preview --port 4321 --ignore-lock',
          url: baseURL,
          reuseExistingServer: !isCI,
        },
      }),
});
