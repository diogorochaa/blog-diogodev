import { defineConfig, devices } from '@playwright/test'

const baseURL = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:3000'

export default defineConfig({
  testDir: './e2e',
  outputDir: './e2e-results/artifacts',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  timeout: 30_000,

  reporter: process.env.CI
    ? [
        ['html', { outputFolder: './e2e-results/html-report', open: 'never' }],
        ['json', { outputFile: './e2e-results/results.json' }],
        ['junit', { outputFile: './e2e-results/junit.xml' }],
        [
          'allure-playwright',
          { resultsDir: 'test/e2e-results/allure-results' },
        ],
      ]
    : [['html', { outputFolder: './playwright-report', open: 'on-failure' }]],

  use: {
    baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'on-first-retry',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

  webServer: process.env.CI
    ? undefined
    : {
        command: 'npm run dev',
        url: baseURL,
        reuseExistingServer: true,
        timeout: 60_000,
      },
})
