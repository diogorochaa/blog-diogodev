import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { storybookTest } from '@storybook/addon-vitest/vitest-plugin'
import { playwright } from '@vitest/browser-playwright'
import { defineConfig } from 'vitest/config'

const srcPath = fileURLToPath(new URL('../src', import.meta.url))
const localPlaywrightLibsPath = fileURLToPath(
  new URL(
    '../.cache/playwright-libs/usr/lib/x86_64-linux-gnu',
    import.meta.url,
  ),
)

if (process.platform === 'linux' && existsSync(localPlaywrightLibsPath)) {
  process.env.LD_LIBRARY_PATH = [
    localPlaywrightLibsPath,
    process.env.LD_LIBRARY_PATH,
  ]
    .filter(Boolean)
    .join(':')
}

export default defineConfig({
  publicDir: 'public',
  esbuild: {
    jsx: 'automatic',
  },
  test: {
    reporters: process.env.CI
      ? [
          'default',
          'junit',
          'json',
          ...(process.env.GITHUB_ACTIONS === 'true'
            ? [
                ['github-actions', { jobSummary: { enabled: false } }] as [
                  'github-actions',
                  { jobSummary: { enabled: false } },
                ],
              ]
            : []),
          ['allure-vitest/reporter', { resultsDir: 'test/allure-results' }],
        ]
      : ['default'],
    outputFile: process.env.CI
      ? {
          junit: 'test/test-results/junit.xml',
          json: 'test/test-results/results.json',
        }
      : undefined,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'json-summary'],
      reportsDirectory: 'test/coverage',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/**/*.stories.*', 'src/slices/**', 'src/storybook/**'],
      thresholds: {
        lines: 90,
        branches: 90,
        functions: 90,
        statements: 90,
      },
    },
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          environment: 'jsdom',
          setupFiles: ['test/vitest.setup.ts'],
          include: ['test/unit/**/*.spec.ts', 'test/unit/**/*.spec.tsx'],
        },
      },
      {
        extends: true,
        plugins: [
          storybookTest({
            configDir: '.storybook',
            storybookScript: 'npm run storybook -- --ci',
            storybookUrl: 'http://localhost:6006',
          }),
        ],
        test: {
          name: 'storybook',
          setupFiles: ['./.storybook/vitest.setup.ts'],
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [
              {
                browser: 'chromium',
                viewport: {
                  width: 1440,
                  height: 1024,
                },
              },
            ],
          },
        },
      },
    ],
  },
  resolve: {
    alias: {
      '@': srcPath,
    },
  },
})
