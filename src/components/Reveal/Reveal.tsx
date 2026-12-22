'use client'

import { type CSSProperties, type ReactNode, useEffect, useRef } from 'react'

type RevealProps = {
  children: ReactNode
  /** Delay in ms, to stagger siblings. */
  delay?: number
  className?: string
  as?: 'div' | 'li' | 'section' | 'article'
}

/**
 * Fades, lifts and un-blurs its content when it scrolls into view.
 * Content below the fold starts hidden; anything already visible, or any
 * visitor with reduced motion, is never touched, so nothing flashes or stays
 * invisible if scripts fail.
 */
export const Reveal = ({
  children,
  delay = 0,
  className = '',
  as: Tag = 'div',
}: RevealProps) => {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const element = ref.current

    if (!element) {
      return
    }

    const prefersReducedMotion =
      typeof window.matchMedia !== 'function' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (
      prefersReducedMotion ||
      typeof IntersectionObserver === 'undefined' ||
      element.getBoundingClientRect().top < window.innerHeight
    ) {
      return
    }

    element.dataset.state = 'hidden'

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          element.dataset.state = 'shown'
          observer.disconnect()
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' },
    )

    observer.observe(element)

    return () => observer.disconnect()
  }, [])

  return (
    <Tag
      // Polymorphic ref for a fixed set of tags.
      // oxlint-disable-next-line typescript/no-explicit-any
      ref={ref as any}
      className={['reveal', className].filter(Boolean).join(' ')}
      style={{ '--reveal-delay': `${delay}ms` } as CSSProperties}
    >
      {children}
    </Tag>
  )
}
