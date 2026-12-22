/** @type {import('@stryker-mutator/api/core').PartialStrykerOptions} */
export default {
  $schema: '../node_modules/@stryker-mutator/core/schema/stryker-schema.json',
  testRunner: 'vitest',
  plugins: ['@stryker-mutator/vitest-runner'],
  vitest: {
    configFile: 'test/vitest.config.stryker.ts',
    related: true,
  },
  mutate: [
    'src/utils/**/*.ts',
    'src/services/prismic-helpers.ts',
    'src/services/content-service/content-service.ts',
    'src/services/portfolio-service/portfolio-service.mappers.ts',
    'src/lib/player/buildPlayerCardStats.ts',
    '!src/**/*.stories.*',
    '!src/**/*.types.*',
    '!src/**/index.ts',
  ],
  ignorePatterns: [
    '.next',
    '.cache',
    'storybook-static',
    'test/coverage',
    'test/e2e-results',
    'test/playwright-report',
    'test/allure-results',
    'test/allure-report',
    'test/mutation-report',
  ],
  reporters: ['clear-text', 'html', 'json'],
  tempDirName: 'test/.stryker-tmp',
  htmlReporter: {
    fileName: 'test/mutation-report/index.html',
  },
  jsonReporter: {
    fileName: 'test/mutation-report/mutation-report.json',
  },
  thresholds: {
    high: 80,
    low: 60,
    break: null,
  },
  timeoutMS: 5000,
  concurrency: '100%',
  ignoreStatic: true,
  incremental: true,
  incrementalFile: 'test/stryker-incremental.json',
}
