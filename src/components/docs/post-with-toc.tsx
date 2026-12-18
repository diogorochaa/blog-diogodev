'use client'

import { type ReactNode, useEffect, useState } from 'react'

import type { TocItem } from '@/utils/toc'
import { ReaderModeToggle } from './reader-mode-toggle'
import { ReadingProgress } from './reading-progress'
import { TableOfContents } from './table-of-contents'

type PostWithTocProps = {
  items: TocItem[]
  children: ReactNode
}

export const READER_MODE_STORAGE_KEY = 'blog:reader-mode'

const WIDE_SCREEN_QUERY = '(min-width: 1280px)'

/** Saved choice wins; with no choice, reader mode is on for wide screens. */
const readStoredReaderMode = () => {
  try {
    const stored = window.localStorage.getItem(READER_MODE_STORAGE_KEY)

    if (stored !== null) {
      return stored === '1'
    }
  } catch {
    // Fall through to the screen-size default.
  }

  return window.matchMedia(WIDE_SCREEN_QUERY).matches
}

export const PostWithToc = ({ items, children }: PostWithTocProps) => {
  const [readerMode, setReaderMode] = useState(false)
  const showToc = items.length >= 2

  useEffect(() => {
    setReaderMode(readStoredReaderMode())
  }, [])

  const handleToggle = () => {
    setReaderMode((current) => {
      const next = !current

      try {
        window.localStorage.setItem(READER_MODE_STORAGE_KEY, next ? '1' : '0')
      } catch {
        // Preference is optional; ignore storage failures (private mode).
      }

      return next
    })
  }

  const toggle = (
    <div className="mb-4 flex justify-end">
      <ReaderModeToggle active={readerMode} onToggle={handleToggle} />
    </div>
  )

  if (!showToc || readerMode) {
    return (
      <div className="mx-auto w-full max-w-4xl min-w-0 lg:max-w-5xl">
        <ReadingProgress />
        {toggle}
        {showToc ? <TableOfContents items={items} collapsed /> : null}
        {children}
      </div>
    )
  }

  return (
    <div className="w-full min-w-0">
      <ReadingProgress />
      {toggle}
      <div className="lg:grid lg:grid-cols-[220px_minmax(0,1fr)] lg:items-start lg:gap-8 xl:grid-cols-[240px_minmax(0,1fr)] xl:gap-10">
        <TableOfContents items={items} />
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  )
}
