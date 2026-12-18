import { isExternalHref, toSafeHref } from '@/utils'

type SafeEmbedProps = {
  embedUrl?: string | null
  title?: string | null
  providerName?: string | null
}

/**
 * Prismic's default embed serializer injects oEmbed HTML. Render a safe link
 * instead, and never trust third-party markup from the CMS.
 */
export const SafeEmbed = ({
  embedUrl,
  title,
  providerName,
}: SafeEmbedProps) => {
  const href = toSafeHref(embedUrl, '')

  if (!href || !isExternalHref(href)) {
    return null
  }

  const label = title?.trim() || providerName?.trim() || 'Abrir conteúdo'

  return (
    <p className="rich-text my-6">
      <a
        className="font-medium text-accent-soft underline decoration-2 underline-offset-4 hover:text-accent"
        href={href}
        target="_blank"
        rel="noopener noreferrer"
      >
        {label}
      </a>
    </p>
  )
}
