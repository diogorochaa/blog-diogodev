import { render, screen } from '@testing-library/react'
import type { Route } from 'next'
import { describe, expect, it, vi } from 'vitest'
import { ArticleCard } from '@/components/ArticleCard'
import { BackToTop } from '@/components/BackToTop'
import { BlogArchive } from '@/components/BlogArchive'
import { CareerTimeline } from '@/components/CareerTimeline'
import { CompactRichText } from '@/components/CompactRichText'
import { GameOver } from '@/components/GameOver'
import { GitHubStats, GitHubStatsSkeleton } from '@/components/GitHubStats'
import { Grid } from '@/components/Grid'
import { HomeHero } from '@/components/HomeHero'
import { InterestCard } from '@/components/InterestCard'
import { Layout } from '@/components/Layout'
import { Logo } from '@/components/Logo'
import { Pagination } from '@/components/Pagination'
import { PixelButton } from '@/components/PixelButton'
import { Post } from '@/components/Post'
import { PostsCarousel } from '@/components/PostsCarousel'
import { PostsList } from '@/components/PostsList'
import { RetroEmptyState } from '@/components/RetroEmptyState'
import { StageNav } from '@/components/StageNav'
import { TacticsBoard } from '@/components/TacticsBoard'
import { TrophyCard } from '@/components/TrophyCard'
import type { BlogPost, CareerEntry, Interest } from '@/models'

vi.mock('@/services', () => ({
  GithubService: {
    getStats: vi.fn().mockResolvedValue({
      isAvailable: true,
      publicRepos: 4,
      followers: 2,
      totalStars: 3,
      totalForks: 1,
      topLanguages: [{ name: 'TypeScript', repos: 2 }],
    }),
    getProfileUrl: () => 'https://github.com/diogorochaa',
  },
}))

const post: BlogPost = {
  slug: 'rate-limiting',
  readingTime: 4,
  body: [{ type: 'paragraph', text: 'Texto', spans: [] }],
  frontmatter: {
    title: 'Rate Limiting',
    description: 'Como limitar',
    date: '2026-01-02',
    tags: ['backend'],
  },
}

const career: CareerEntry = {
  id: '1',
  company: 'ACME',
  role: 'Engineer',
  stageLabel: 'Atual',
  startDate: '2022-01-01',
  endDate: '',
  isCurrent: true,
  description: [{ type: 'paragraph', text: 'Descricao', spans: [] }],
  responsibilities: [{ type: 'paragraph', text: 'Cuidar da API', spans: [] }],
  highlights: ['Entrega'],
  technologies: ['TypeScript'],
  order: 1,
}

const interest: Interest = {
  id: 'i1',
  title: 'Futebol',
  category: 'football',
  description: [],
  image: {} as Interest['image'],
  order: 1,
}

describe('presentational components', () => {
  it('renders article, post and stage navigation', () => {
    render(<ArticleCard post={post} stage={3} />)
    expect(screen.getByText('Rate Limiting')).toBeInTheDocument()

    render(
      <Post
        post={post}
        titleId="title"
        headingIdsInOrder={[]}
        stage={3}
        totalStages={10}
      />,
    )
    expect(screen.getAllByText('Rate Limiting').length).toBeGreaterThan(0)

    render(<StageNav stage={3} previous={post} next={post} />)
    expect(screen.getByText('Voltar ao blog')).toBeInTheDocument()
  })

  it('renders hero, buttons, logo and pagination states', () => {
    render(
      <HomeHero
        identity={{
          name: 'Diogo',
          role: 'Dev',
          specialties: [],
          location: '',
          avatarUrl: '',
          avatarAlt: '',
          shirtNumber: 10,
          position: '',
          playStyle: '',
          formation: '',
          links: [
            {
              kind: 'github',
              label: 'GitHub',
              href: 'https://github.com/diogorochaa',
            },
          ],
        }}
        badge="Blog"
        title="Diogo FC"
        subtitle="Engenharia"
        menuItems={[{ label: 'Blog', hint: 'Artigos', href: '/blog' }]}
        featured={{
          title: 'Rate Limiting',
          description: 'Como limitar',
          href: '/blog/rate-limiting',
          readingTime: 4,
          tag: 'backend',
        }}
      />,
    )
    expect(screen.getByText('Diogo FC')).toBeInTheDocument()

    render(
      <HomeHero
        identity={{
          name: 'Diogo',
          role: 'Dev',
          specialties: [],
          location: '',
          avatarUrl: '',
          avatarAlt: '',
          shirtNumber: null,
          position: '',
          playStyle: '',
          formation: '',
          links: [],
        }}
        badge=""
        title=""
        subtitle=""
        menuItems={[]}
      />,
    )

    render(
      // Intentional XSS test.
      // oxlint-disable-next-line no-script-url
      <PixelButton href="javascript:alert(1)" external>
        Inseguro
      </PixelButton>,
    )
    render(<PixelButton href="/blog">Blog</PixelButton>)
    render(<Logo />)
    render(
      <Pagination
        currentPage={1}
        numbPages={2}
        totalPosts={12}
        postsPerPage={10}
        prevPage={'/blog' as Route}
        nextPage={'/blog/page/2' as Route}
      />,
    )
    render(
      <Pagination
        currentPage={2}
        numbPages={2}
        totalPosts={12}
        postsPerPage={10}
        prevPage={'/blog' as Route}
        nextPage={'/blog/page/2' as Route}
      />,
    )
    expect(screen.getByText('2 de 2')).toBeInTheDocument()
  })

  it('renders archive, career, tactics, trophy and interest cards', () => {
    render(
      <BlogArchive
        title="Blog"
        label="Arquivo"
        description="Artigos"
        breadcrumbs={[{ label: 'Blog' }]}
        posts={[{ post, stage: 1 }]}
        tags={[{ name: 'Backend', slug: 'backend', count: 1 }]}
        pagination={{
          currentPage: 1,
          numbPages: 2,
          totalPosts: 12,
          postsPerPage: 10,
          prevPage: '/blog' as Route,
          nextPage: '/blog/page/2' as Route,
        }}
      />,
    )
    expect(screen.getByText('Selecionar categoria')).toBeInTheDocument()

    render(
      <BlogArchive
        title="Vazio"
        label="Arquivo"
        description="Artigos"
        breadcrumbs={[{ label: 'Blog' }]}
        posts={[]}
        tags={[]}
      />,
    )
    expect(screen.getByText('Nenhum artigo por aqui')).toBeInTheDocument()

    render(<CareerTimeline entries={[career]} variant="full" />)
    expect(screen.getByText('Destaques')).toBeInTheDocument()

    render(
      <TacticsBoard
        items={[{ line: 'ataque', label: 'Frontend', detail: 'Next.js' }]}
        principles={['Testar']}
      />,
    )
    expect(screen.getByText('Princípios de jogo')).toBeInTheDocument()

    render(
      <TrophyCard
        title="Artigos"
        value={28}
        description="Publicados"
        year="2026"
      />,
    )
    render(<InterestCard interest={interest} />)
    render(<RetroEmptyState sprite="book" title="Vazio" description="Nada" />)
    render(<GameOver title="Fora de campo" description="Página ausente" />)
    render(
      <CompactRichText
        field={[{ type: 'paragraph', text: 'Nota', spans: [] }]}
      />,
    )
    render(
      <Layout>
        <p>Miolo</p>
      </Layout>,
    )
    render(
      <Grid>
        <p>Grade</p>
      </Grid>,
    )
    render(<GitHubStatsSkeleton />)
    render(<PostsList posts={[post]} />)
    render(<PostsCarousel posts={[post]} />)
  })

  it('renders GitHub stats and back to top', async () => {
    const ui = await GitHubStats({ username: 'diogorochaa' })
    render(ui)
    expect(screen.getByText('TypeScript')).toBeInTheDocument()

    render(<BackToTop />)
  })
})
