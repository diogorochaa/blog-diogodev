import type { Route } from 'next'
import NextLink from 'next/link'

import { Reveal } from '@/components/Reveal'

import type { GameSectionProps } from './GameSection.types'

export const GameSection = ({
  id,
  label,
  title,
  index,
  description,
  action,
  headingLevel = 'h2',
  className = '',
  children,
}: GameSectionProps) => {
  const titleId = `${id}-title`
  const Heading = headingLevel

  return (
    <section
      id={id}
      aria-labelledby={titleId}
      className={['scroll-mt-28', className].filter(Boolean).join(' ')}
    >
      <Reveal>
        <header className="mb-8 flex flex-col gap-3 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-3">
            <p className="flex items-center gap-2 text-sm font-semibold text-accent">
              {index ? <span className="text-muted">{index}</span> : null}
              <span>{label}</span>
            </p>
            <Heading
              id={titleId}
              className="text-3xl font-bold tracking-tight text-ink sm:text-5xl"
            >
              {title}
            </Heading>
            {description ? (
              <p className="max-w-2xl text-lg leading-relaxed text-muted">
                {description}
              </p>
            ) : null}
          </div>

          {action ? (
            <NextLink
              href={action.href as Route}
              className="inline-flex min-h-11 items-center gap-1 self-start text-base text-accent transition-opacity hover:opacity-80 sm:self-auto"
            >
              {action.label}
              <span aria-hidden>›</span>
            </NextLink>
          ) : null}
        </header>
      </Reveal>

      <Reveal delay={100}>{children}</Reveal>
    </section>
  )
}
