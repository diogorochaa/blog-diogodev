/** @type {import('@stryker-mutator/api/core').PartialStrykerOptions} */
export default {
  $schema: '../node_modules/@stryker-mutator/core/schema/stryker-schema.json',
  testRunner: 'vitest',
  plugins: ['@stryker-mutator/vitest-runner'],
  vitest: {
    configFile: 'test/vitest.config.stryker.ts',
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
  timeoutMS: 30000,
  concurrency: 2,
}
