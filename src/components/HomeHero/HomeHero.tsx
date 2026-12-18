import type { Route } from 'next'
import NextLink from 'next/link'

import { PixelButton } from '@/components/PixelButton'

import type { HomeHeroProps } from './HomeHero.types'

const HERO_LINK_KINDS = new Set(['github', 'linkedin'])

export const HomeHero = ({
  identity,
  badge,
  title,
  subtitle,
  menuItems,
  featured,
}: HomeHeroProps) => {
  const heroLinks = identity.links.filter((link) =>
    HERO_LINK_KINDS.has(link.kind),
  )
  const eyebrow = badge || identity.role
  const headline = title || identity.name

  return (
    <section
      aria-labelledby="hero-title"
      className="pitch-surface relative -mx-4 overflow-hidden px-4 pt-10 pb-6 text-center sm:-mx-6 sm:px-6 sm:pt-20"
    >
      <div className="mx-auto flex max-w-4xl flex-col items-center gap-6">
        {eyebrow ? (
          <p className="hero-rise text-sm font-semibold text-accent">
            {eyebrow}
          </p>
        ) : null}

        <h1
          id="hero-title"
          className="hero-rise bg-linear-to-b from-white from-30% to-neutral-500 bg-clip-text text-5xl leading-[1.04] font-bold tracking-tighter text-transparent [animation-delay:80ms] sm:text-7xl lg:text-8xl"
        >
          {headline}
        </h1>

        {subtitle ? (
          <p className="hero-rise max-w-2xl text-lg leading-snug text-muted [animation-delay:160ms] sm:text-2xl">
            {subtitle}
          </p>
        ) : null}

        <div className="hero-rise flex flex-wrap items-center justify-center gap-3 [animation-delay:240ms]">
          {featured ? (
            <PixelButton href={featured.href}>Ler o último artigo</PixelButton>
          ) : (
            <PixelButton href="#player-card">Começar</PixelButton>
          )}
          <PixelButton href="#topics" variant="ghost">
            Ver trilhas <span aria-hidden>›</span>
          </PixelButton>
          {heroLinks.map((link) => (
            <PixelButton
              key={link.kind}
              href={link.href}
              external
              variant="ghost"
            >
              {link.label}
              <span className="sr-only"> (abre em nova aba)</span>
            </PixelButton>
          ))}
        </div>
      </div>

      {featured ? (
        <NextLink
          href={featured.href as Route}
          className="hero-device mx-auto mt-12 block max-w-4xl rounded-[28px] border border-line-strong bg-linear-to-br from-surface-2 to-surface p-6 text-left shadow-pixel sm:mt-16 sm:p-10"
        >
          <span className="mb-4 inline-block rounded-md bg-accent px-2.5 py-1 text-xs font-bold text-bg">
            NOVO · {featured.readingTime} MIN
          </span>
          <span className="block text-2xl leading-tight font-bold tracking-tight text-ink sm:text-4xl">
            {featured.title}
          </span>
          <span className="mt-3 block max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            {featured.description}
          </span>
          <span className="mt-5 flex items-center gap-4 text-sm text-muted">
            {featured.tag ? <span>{featured.tag}</span> : null}
            <span className="text-accent">Ler agora ›</span>
          </span>
        </NextLink>
      ) : null}

      {menuItems.length > 0 ? (
        <nav
          aria-label="Atalhos da página inicial"
          className="mx-auto mt-10 max-w-4xl"
        >
          <ul className="flex flex-wrap items-center justify-center gap-2">
            {menuItems.map((item) => (
              <li key={item.href}>
                <NextLink
                  href={item.href as Route}
                  className="inline-flex min-h-11 items-center rounded-full border border-line px-4 text-sm text-muted transition-colors hover:border-accent hover:text-accent"
                >
                  {item.label}
                </NextLink>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </section>
  )
}
