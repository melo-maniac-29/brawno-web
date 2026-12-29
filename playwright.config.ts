import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'test/browser',
  forbidOnly: !!process.env.CI,
  use: {
    baseURL: 'http://127.0.0.1:8788',
    // The installed Chrome on a developer's computer; CI installs Playwright's own.
    channel: process.env.CI ? undefined : 'chrome',
  },
  webServer: { command: 'test/serve.sh', url: 'http://127.0.0.1:8788', reuseExistingServer: false },
});
