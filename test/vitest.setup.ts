import { cleanup } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { afterEach, vi } from 'vitest'

const localStorageStore = new Map<string, string>()

Object.defineProperty(window, 'localStorage', {
  configurable: true,
  value: {
    get length() {
      return localStorageStore.size
    },
    clear() {
      localStorageStore.clear()
    },
    getItem(key: string) {
      return localStorageStore.get(key) ?? null
    },
    key(index: number) {
      return [...localStorageStore.keys()][index] ?? null
    },
    removeItem(key: string) {
      localStorageStore.delete(key)
    },
    setItem(key: string, value: string) {
      localStorageStore.set(key, String(value))
    },
  },
})

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
})

class MockIntersectionObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

Object.defineProperty(window, 'IntersectionObserver', {
  writable: true,
  value: MockIntersectionObserver,
})

afterEach(() => {
  cleanup()
  localStorageStore.clear()
})
