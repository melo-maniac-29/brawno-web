import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'test/browser',
  forbidOnly: !!process.env.CI,
  use: {
    baseURL: 'http://127.0.0.1:8788',
    // The installed Chrome on a developer's computer; CI installs Playwright's own. Named, or it would be the small
    // one without a window, which fetches pictures from much further down than a real browser.
    channel: process.env.CI ? 'chromium' : 'chrome',
    // On Linux letters get coloured edges, which the test of the colours would find.
    launchOptions: { args: ['--disable-lcd-text'] },
  },
  webServer: { command: 'test/serve.sh', url: 'http://127.0.0.1:8788', reuseExistingServer: false },
});
