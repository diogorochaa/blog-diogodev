import type { Route } from 'next'
import NextLink from 'next/link'

import { toSafeHref } from '@/utils'

import type { PixelButtonProps, PixelButtonVariant } from './PixelButton.types'

const baseClassName =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-6 py-3 text-base font-medium transition-[transform,background-color,color,box-shadow] duration-500 ease-(--ease-apple) hover:scale-[1.03] active:scale-[0.98] motion-reduce:transition-none motion-reduce:hover:scale-100'

const variantClassNames: Record<PixelButtonVariant, string> = {
  primary: 'bg-accent text-bg hover:bg-accent-soft hover:shadow-pixel-accent',
  secondary:
    'border border-line-strong bg-surface-2 text-ink hover:border-accent hover:text-accent',
  ghost: 'text-accent hover:text-accent-soft',
}

export const PixelButton = ({
  href,
  children,
  variant = 'primary',
  external = false,
  className = '',
  ariaLabel,
}: PixelButtonProps) => {
  const classes = [baseClassName, variantClassNames[variant], className]
    .filter(Boolean)
    .join(' ')

  if (external) {
    const safeHref = toSafeHref(href, '')

    if (!safeHref) {
      return <span className={classes}>{children}</span>
    }

    return (
      <a
        className={classes}
        href={safeHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={ariaLabel}
      >
        {children}
      </a>
    )
  }

  const safeHref = toSafeHref(href, '')

  if (!safeHref) {
    return <span className={classes}>{children}</span>
  }

  return (
    <NextLink
      className={classes}
      href={safeHref as Route}
      aria-label={ariaLabel}
    >
      {children}
    </NextLink>
  )
}
