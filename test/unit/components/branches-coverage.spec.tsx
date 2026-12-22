import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { CareerTimeline } from '@/components/CareerTimeline'
import { CompactRichText } from '@/components/CompactRichText'
import { GitHubProjectCard } from '@/components/GitHubProjectCard'
import { MatchCard } from '@/components/MatchCard'
import { Post } from '@/components/Post'
import { PostsCarousel } from '@/components/PostsCarousel'
import { PostsList } from '@/components/PostsList'
import { Reveal } from '@/components/Reveal'
import { Note } from '@/components/RichText/components/Note'
import { TacticsBoard } from '@/components/TacticsBoard'
import { buildPageMetadata } from '@/lib/seo/buildMetadata'
import { BrandOgImage } from '@/lib/seo/og-image'
import type { BlogPost } from '@/models'

const post = (slug: string): BlogPost => ({
  slug,
  readingTime: 3,
  body: [],
  frontmatter: {
    title: `Artigo ${slug}`,
    description: 'Resumo',
    date: '2026-01-01',
    tags: [],
  },
})

describe('remaining component branches', () => {
  it('covers rich text, notes, cards and empty carousel states', () => {
    render(
      <CompactRichText
        field={[
          {
            type: 'paragraph',
            text: 'Leia o guia',
            spans: [
              {
                type: 'hyperlink',
                start: 0,
                end: 4,
                data: { link_type: 'Web', url: 'https://example.com' },
              },
              { type: 'strong', start: 5, end: 9 },
            ],
          },
          { type: 'list-item', text: 'Item', spans: [] },
          { type: 'o-list-item', text: 'Passo', spans: [] },
          { type: 'preformatted', text: 'const x = 1', spans: [] },
        ]}
      />,
    )
    expect(screen.getByText('Item')).toBeInTheDocument()

    render(
      <Note type="warning">
        <p>Cuidado</p>
      </Note>,
    )
    render(
      <Note type="tip">
        <p>Dica útil</p>
      </Note>,
    )

    render(
      <GitHubProjectCard
        repo={{
          id: 1,
          name: 'repo',
          description: null,
          html_url: 'https://github.com/diogorochaa/repo',
          language: null,
          stargazers_count: 1,
          forks_count: 0,
        }}
      />,
    )
    expect(screen.getByText('Sem descrição disponível')).toBeInTheDocument()

    render(
      <MatchCard
        title="Partida"
        description=""
        tags={[]}
        href="/projects/blog"
        status={{ label: 'Ao vivo', tone: 'live' }}
        ctaLabel="Ver"
      />,
    )
    render(
      <MatchCard
        title="Externo"
        description="Texto"
        tags={['TS']}
        // Intentional XSS test.
        // oxlint-disable-next-line no-script-url
        href="javascript:alert(1)"
        external
        status={{ label: 'Fim', tone: 'final' }}
        ctaLabel="Abrir"
        meta="★ 1"
      />,
    )

    const { container } = render(<PostsCarousel posts={[]} />)
    expect(container).toBeEmptyDOMElement()

    HTMLElement.prototype.scrollBy = vi.fn()
    render(<PostsList posts={[post('a'), post('b')]} layout="home" />)
    fireEvent.click(screen.getAllByRole('button', { name: 'Próximo post' })[0])
    fireEvent.click(screen.getAllByRole('button', { name: 'Post anterior' })[0])

    render(
      <PostsList
        posts={[post('1'), post('2'), post('3'), post('4'), post('5')]}
        layout="home"
      />,
    )
    expect(screen.getByText('Mais artigos')).toBeInTheDocument()

    render(
      <Post post={post('sem-tag')} titleId="title" headingIdsInOrder={[]} />,
    )

    render(
      <CareerTimeline
        entries={[
          {
            id: 'old',
            company: '',
            role: 'Estágio',
            stageLabel: '',
            startDate: '2018-01-01',
            endDate: '2019-01-01',
            isCurrent: false,
            description: [],
            responsibilities: [],
            highlights: [],
            technologies: [],
            order: 1,
          },
        ]}
      />,
    )

    render(
      <TacticsBoard
        items={[{ line: 'defesa', label: 'Backend', detail: '' }]}
        principles={[]}
      />,
    )
  })

  it('reveals content below the fold and renders open graph variants', () => {
    const getBoundingClientRect = vi
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockReturnValue({
        top: 2000,
        bottom: 2100,
        left: 0,
        right: 100,
        width: 100,
        height: 100,
        x: 0,
        y: 2000,
        toJSON: () => ({}),
      })

    render(
      <Reveal as="section" className="bloco" delay={40}>
        <p>Abaixo</p>
      </Reveal>,
    )
    expect(screen.getByText('Abaixo').parentElement).toHaveAttribute(
      'data-state',
      'hidden',
    )
    getBoundingClientRect.mockRestore()

    render(
      <BrandOgImage
        badge="Blog"
        title={'Titulo '.repeat(20)}
        description={'Descricao '.repeat(30)}
        chips={['um', 'dois', 'tres', 'quatro']}
        footer="Rodape"
      />,
    )
    render(<BrandOgImage badge="Blog" title="Curto" />)

    const metadata = buildPageMetadata({
      description: 'Sem titulo',
      path: 'about',
    })
    expect(metadata.title).toBeUndefined()
    expect(metadata.alternates?.canonical).toBe('/about')
  })
})
