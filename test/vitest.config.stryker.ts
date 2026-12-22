import { fileURLToPath } from 'node:url'

import { defineConfig } from 'vitest/config'

const srcPath = fileURLToPath(new URL('../src', import.meta.url))

export default defineConfig({
  publicDir: 'public',
  esbuild: {
    jsx: 'automatic',
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['test/vitest.setup.ts'],
    reporters: ['dot'],
    include: [
      'test/unit/utils/player-identity/playerIdentity.spec.ts',
      'test/unit/utils/search-posts/**/*.spec.ts',
      'test/unit/utils/slugify/**/*.spec.ts',
      'test/unit/utils/pagination-posts/**/*.spec.ts',
      'test/unit/utils/pagination-pages/**/*.spec.ts',
      'test/unit/utils/safe-href/**/*.spec.ts',
      'test/unit/services/content-service/**/*.spec.ts',
      'test/unit/services/portfolio-service/**/*.spec.ts',
      'test/unit/services/prismic-helpers.spec.ts',
      'test/unit/lib/blog/archive.spec.ts',
      'test/unit/lib/player/buildPlayerCardStats.spec.ts',
      'test/unit/branch-close.spec.tsx',
    ],
  },
  resolve: {
    alias: {
      '@': srcPath,
    },
  },
})
