const MAILTO_PATTERN = /^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/i

const isHttpUrl = (value: string) => {
  try {
    const url = new URL(value)
    return (
      (url.protocol === 'http:' || url.protocol === 'https:') &&
      !url.username &&
      !url.password
    )
  } catch {
    return false
  }
}

/**
 * Allow only http(s), mailto, hash and same-origin paths from CMS links.
 * Blocks javascript:, data:, credentials in URLs and protocol-relative URLs.
 */
export const toSafeHref = (
  value: string | null | undefined,
  fallback = '#',
) => {
  const href = value?.trim() ?? ''

  if (!href) {
    return fallback
  }

  if (href.startsWith('#')) {
    return href
  }

  if (href.startsWith('/') && !href.startsWith('//')) {
    return href
  }

  if (MAILTO_PATTERN.test(href) || isHttpUrl(href)) {
    return href
  }

  return fallback
}

export const isExternalHref = (href: string) => /^https?:\/\//i.test(href)
