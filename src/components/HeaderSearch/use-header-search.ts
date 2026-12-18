'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import type { PostSearchItem } from '@/models/post-search'
import { searchPosts } from '@/utils/search-posts'

const DEBOUNCE_MS = 200
const MIN_QUERY_LENGTH = 2

type UseHeaderSearchOptions = {
  items: PostSearchItem[]
  onNavigate: (slug: string) => void
}

const isPostSearchItem = (value: unknown): value is PostSearchItem => {
  if (!value || typeof value !== 'object') {
    return false
  }

  const item = value as Record<string, unknown>

  return (
    typeof item.slug === 'string' &&
    typeof item.title === 'string' &&
    typeof item.description === 'string' &&
    Array.isArray(item.tags) &&
    item.tags.every((tag) => typeof tag === 'string') &&
    typeof item.date === 'string' &&
    typeof item.readingTime === 'number' &&
    (item.text === undefined || typeof item.text === 'string')
  )
}

export const useHeaderSearch = ({
  items,
  onNavigate,
}: UseHeaderSearchOptions) => {
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const [searchItems, setSearchItems] = useState(items)
  const hasLoadedFullIndex = useRef(false)

  const results = useMemo(
    () => searchPosts(searchItems, debouncedQuery),
    [debouncedQuery, searchItems],
  )

  const showSuggestions = isOpen && debouncedQuery.length >= MIN_QUERY_LENGTH

  useEffect(() => {
    if (!hasLoadedFullIndex.current) {
      setSearchItems(items)
    }
  }, [items])

  const loadFullIndex = useCallback(async () => {
    if (hasLoadedFullIndex.current || typeof fetch !== 'function') {
      return
    }

    hasLoadedFullIndex.current = true

    try {
      const response = await fetch('/api/search-index')

      if (!response.ok) {
        hasLoadedFullIndex.current = false
        return
      }

      const payload: unknown = await response.json()

      if (
        !payload ||
        typeof payload !== 'object' ||
        !('items' in payload) ||
        !Array.isArray(payload.items)
      ) {
        hasLoadedFullIndex.current = false
        return
      }

      const nextItems = payload.items.filter(isPostSearchItem)

      if (nextItems.length > 0) {
        setSearchItems(nextItems)
      }
    } catch {
      hasLoadedFullIndex.current = false
    }
  }, [])

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedQuery(query.trim())
    }, DEBOUNCE_MS)

    return () => {
      window.clearTimeout(timeoutId)
    }
  }, [query])

  useEffect(() => {
    setActiveIndex(results.length > 0 ? 0 : -1)
  }, [results])

  useEffect(() => {
    if (isOpen || isMobileOpen) {
      void loadFullIndex()
    }
  }, [isMobileOpen, isOpen, loadFullIndex])

  const closeSearch = useCallback(() => {
    setIsOpen(false)
    setIsMobileOpen(false)
    setActiveIndex(-1)
  }, [])

  const openMobileSearch = useCallback(() => {
    setIsMobileOpen(true)
    setIsOpen(true)
  }, [])

  const selectResult = useCallback(
    (slug: string) => {
      onNavigate(slug)
      setQuery('')
      setDebouncedQuery('')
      closeSearch()
    },
    [closeSearch, onNavigate],
  )

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        setQuery('')
        setDebouncedQuery('')
        closeSearch()
        return
      }

      if (!showSuggestions || results.length === 0) {
        return
      }

      if (event.key === 'ArrowDown') {
        event.preventDefault()
        setActiveIndex((current) => (current + 1) % results.length)
        return
      }

      if (event.key === 'ArrowUp') {
        event.preventDefault()
        setActiveIndex((current) =>
          current <= 0 ? results.length - 1 : current - 1,
        )
        return
      }

      if (event.key === 'Enter' && activeIndex >= 0) {
        event.preventDefault()
        const selected = results[activeIndex]

        if (selected) {
          selectResult(selected.slug)
        }
      }
    },
    [activeIndex, closeSearch, results, selectResult, showSuggestions],
  )

  return {
    query,
    setQuery,
    results,
    isOpen,
    setIsOpen,
    isMobileOpen,
    setIsMobileOpen,
    activeIndex,
    setActiveIndex,
    showSuggestions,
    closeSearch,
    openMobileSearch,
    selectResult,
    handleKeyDown,
  }
}
