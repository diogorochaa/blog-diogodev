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
    include: [
      'test/unit/utils/**/*.spec.ts',
      'test/unit/services/**/*.spec.ts',
      'test/unit/lib/**/*.spec.ts',
      'test/unit/branch-close.spec.tsx',
    ],
  },
  resolve: {
    alias: {
      '@': srcPath,
    },
  },
})
