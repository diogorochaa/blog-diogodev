import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { useBackToTop } from '@/components/BackToTop/useBackToTop'

describe('useBackToTop', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('keeps a single scroll listener while scrolling', () => {
    const addEventListenerSpy = vi.spyOn(window, 'addEventListener')
    const removeEventListenerSpy = vi.spyOn(window, 'removeEventListener')

    const { result, unmount } = renderHook(() => useBackToTop())

    expect(result.current.show).toBe(false)
    expect(addEventListenerSpy).toHaveBeenCalledTimes(1)

    act(() => {
      Object.defineProperty(window, 'scrollY', {
        value: 120,
        configurable: true,
      })
      window.dispatchEvent(new Event('scroll'))
      Object.defineProperty(window, 'scrollY', {
        value: 80,
        configurable: true,
      })
      window.dispatchEvent(new Event('scroll'))
    })

    expect(result.current.show).toBe(true)
    expect(addEventListenerSpy).toHaveBeenCalledTimes(1)

    unmount()

    expect(removeEventListenerSpy).toHaveBeenCalledWith(
      'scroll',
      expect.any(Function),
    )
  })
})
