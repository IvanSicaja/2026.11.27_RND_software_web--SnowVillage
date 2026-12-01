// Abnahmetests mit Playwright. Website muss laufen: BASE_URL (Standard http://localhost:3000).
// Browser: einmal "npx playwright install chromium" – oder CHROME_PATH auf ein installiertes Chrome setzen.
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  outputDir: './results/artifacts',
  reporter: [['list'], ['html', { outputFolder: 'results/html', open: 'never' }]],
  timeout: 30_000,
  expect: { timeout: 10_000 },
  use: {
    baseURL: process.env.BASE_URL || 'http://localhost:3000',
    locale: 'de-CH',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chrome-desktop',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 900 },
        launchOptions: process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {},
      },
    },
  ],
});
