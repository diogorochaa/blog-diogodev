import type { Route } from 'next'
import NextLink from 'next/link'

import { RetroBadge } from '@/components/RetroBadge'
import { formatDate, toIsoDate } from '@/utils'

import type { ArticleCardProps } from './ArticleCard.types'

export const formatStage = (stage: number) => String(stage).padStart(2, '0')

export const ArticleCard = ({
  post,
  stage,
  headingLevel = 'h3',
}: ArticleCardProps) => {
  const Heading = headingLevel
  const { title, description, date, tags } = post.frontmatter

  return (
    <article className="pixel-frame-interactive group relative grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 gap-y-3 p-5 sm:grid-cols-[3.5rem_minmax(0,1fr)_auto] sm:items-center sm:gap-x-7 sm:p-7">
      <p className="flex flex-col items-start gap-0.5 sm:items-center">
        <span className="text-[11px] font-medium text-muted">Fase</span>
        <span className="text-2xl font-bold text-accent tabular-nums sm:text-3xl">
          {formatStage(stage)}
        </span>
      </p>

      <div className="flex min-w-0 flex-col gap-2">
        <Heading className="text-xl leading-snug font-semibold tracking-tight text-ink sm:text-2xl">
          <NextLink
            href={`/blog/${post.slug}` as Route}
            className="after:absolute after:inset-0 after:rounded-[24px] after:content-[''] focus-visible:outline-none"
          >
            {title}
          </NextLink>
        </Heading>
        <p className="line-clamp-2 text-base leading-relaxed text-muted">
          {description}
        </p>
        <p className="text-sm text-muted">
          <time dateTime={toIsoDate(date)}>{formatDate(date)}</time>
          <span aria-hidden> · </span>
          {post.readingTime} min de leitura
        </p>
      </div>

      <div className="col-span-2 flex items-center justify-between gap-3 sm:col-span-1 sm:flex-col sm:items-end">
        {tags[0] ? <RetroBadge>{tags[0]}</RetroBadge> : <span />}
        <span className="flex items-center gap-1 text-base text-accent transition-transform duration-500 group-hover:translate-x-1">
          Ler <span aria-hidden>›</span>
        </span>
      </div>
    </article>
  )
}
