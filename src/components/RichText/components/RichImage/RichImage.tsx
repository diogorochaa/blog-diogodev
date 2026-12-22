import { isExternalHref, toSafeHref } from '@/utils'

import type { RichImageProps } from './RichImage.types'

const ALLOWED_IMAGE_HOSTS = new Set(['images.prismic.io'])

/**
 * Only CMS images over HTTPS. Animated GIFs lose frames when the CDN
 * re-encodes them (auto=format), so GIF URLs drop that parameter.
 */
export const toRichImageSrc = (url: string) => {
  try {
    const parsed = new URL(url)

    if (
      parsed.protocol !== 'https:' ||
      parsed.username ||
      parsed.password ||
      !ALLOWED_IMAGE_HOSTS.has(parsed.hostname)
    ) {
      return ''
    }

    if (parsed.pathname.toLowerCase().endsWith('.gif')) {
      parsed.searchParams.delete('auto')
    }

    return parsed.toString()
  } catch {
    return ''
  }
}

export const RichImage = ({
  url,
  alt,
  copyright,
  width,
  height,
  linkHref,
}: RichImageProps) => {
  const src = toRichImageSrc(url)

  if (!src) {
    return null
  }

  // Plain <img> on purpose: next/image would optimise away GIF animation.
  const image = (
    // Keep animated GIFs animated.
    // oxlint-disable-next-line next/no-img-element
    <img
      src={src}
      alt={alt ?? ''}
      width={width}
      height={height}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      className="mx-auto h-auto max-w-full border-2 border-line bg-surface"
    />
  )

  const safeLink = linkHref ? toSafeHref(linkHref, '') : ''

  return (
    <figure className="rich-text my-8 w-full">
      {safeLink ? (
        <a
          href={safeLink}
          target={isExternalHref(safeLink) ? '_blank' : undefined}
          rel={isExternalHref(safeLink) ? 'noopener noreferrer' : undefined}
          className="block"
        >
          {image}
        </a>
      ) : (
        image
      )}
      {copyright ? (
        <figcaption className="mt-2 text-center text-sm text-muted">
          {copyright}
        </figcaption>
      ) : null}
    </figure>
  )
}
