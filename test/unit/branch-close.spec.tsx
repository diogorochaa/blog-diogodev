import { render, renderHook, screen } from '@testing-library/react'
import type { Route } from 'next'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { AboutPageContent } from '@/app/about/AboutPageContent'
import { buildPersonJsonLd } from '@/app/about/about.data'
import { PostPageContent } from '@/app/blog/[slug]/PostPageContent'
import { CareerPageContent } from '@/app/career/CareerPageContent'
import { HomePageContent } from '@/app/HomePageContent'
import { ProjectPageContent } from '@/app/projects/[uid]/ProjectPageContent'
import {
  buildProjectJsonLd,
  buildProjectMetadata,
} from '@/app/projects/[uid]/project.data'
import { ProjectsPageContent } from '@/app/projects/ProjectsPageContent'
import { PostWithToc } from '@/components/docs/post-with-toc'
import { ReadingProgress } from '@/components/docs/reading-progress'
import { useToc } from '@/components/docs/use-toc'
import { Grid } from '@/components/Grid'
import { repoToMatchCard } from '@/components/MatchCard'
import { Pagination } from '@/components/Pagination'
import { RichText } from '@/components/RichText'
import { RichImage } from '@/components/RichText/components/RichImage'
import { SafeEmbed } from '@/components/RichText/components/SafeEmbed'
import type { AboutContent, BlogPost, Project } from '@/models'
import { createUniqueSlug } from '@/utils/slugify'
import { getHeadingHtmlTag } from '@/utils/toc/extractTocFromRichText'

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/',
}))

vi.mock('@/components/GitHubStats', () => ({
  GitHubStats: () => <div>GitHub stats</div>,
  GitHubStatsSkeleton: () => <div>Carregando GitHub</div>,
}))

vi.mock('@/components/SliceRenderer', () => ({
  SliceRenderer: () => <div>Slices</div>,
}))

vi.mock('@prismicio/next', () => ({
  PrismicNextImage: ({ field }: { field: { alt?: string } }) => (
    // Test double for next/image.
    // oxlint-disable-next-line next/no-img-element
    <img alt={field.alt ?? ''} src="https://images.prismic.io/blog/foto.png" />
  ),
}))

const identity = {
  name: 'Diogo',
  role: 'Dev',
  specialties: [],
  location: 'Brasil',
  avatarUrl: '',
  avatarAlt: '',
  shirtNumber: null,
  position: '',
  playStyle: '',
  formation: '',
  links: [{ kind: 'email' as const, label: 'Email', href: 'mailto:a@b.c' }],
}

const jsonLd = {
  websiteJsonLd: {
    '@context': 'https://schema.org' as const,
    '@type': 'WebSite' as const,
    name: 'Blog',
    url: 'https://example.com',
    inLanguage: 'pt-BR' as const,
    description: 'Blog',
  },
  blogJsonLd: {
    '@context': 'https://schema.org' as const,
    '@type': 'Blog' as const,
    name: 'Blog',
    url: 'https://example.com/blog',
    description: 'Blog',
    inLanguage: 'pt-BR' as const,
    blogPost: [],
  },
}

const aboutContent: AboutContent = {
  title: 'Sobre',
  greeting: 'Olá',
  intro: 'Intro',
  avatarAlt: '',
  reposLabel: 'Repos',
  followersLabel: 'Seguidores',
  experienceHeading: 'Experiência',
  experienceDescription: '',
  projectsHeading: 'Projetos',
  emptyProjectsText: 'Sem repositórios',
  githubLinkLabel: 'GitHub',
  seoTitle: '',
  seoDescription: '',
  ogTitle: '',
  ogDescription: '',
  experiences: [
    {
      name: 'React',
      startYear: 2018,
      color: '#fff',
      category: 'frontend',
      iconKey: 'AtomIcon',
    },
  ],
  slices: [{ slice_type: 'card_grid', primary: {}, items: [] } as never],
}

const sparseProject = (overrides: Partial<Project> = {}): Project => ({
  uid: 'api',
  title: 'API',
  shortDescription: '',
  description: [],
  coverImage: {} as Project['coverImage'],
  gallery: [],
  status: 'completed',
  featured: false,
  order: 1,
  category: '',
  technologies: [],
  githubUrl: '',
  demoUrl: '',
  problem: [],
  solution: [],
  architecture: [],
  technicalDecisions: [],
  technicalChallenges: [],
  learnings: [],
  ...overrides,
})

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

describe('remaining coverage branches', () => {
  afterEach(() => {
    window.localStorage.clear()
    vi.restoreAllMocks()
  })

  it('renders featured projects and sparse home season fields', () => {
    render(
      <HomePageContent
        {...jsonLd}
        homeContent={{
          heroBadge: 'Blog',
          title: 'Home',
          subtitle: 'Texto',
          description: 'Desc',
          featuredPostsLimit: 3,
          slices: [
            { slice_type: 'card_grid', primary: {}, items: [] } as never,
          ],
          ogTitle: '',
          ogDescription: '',
        }}
        identity={identity}
        githubUsername="diogorochaa"
        profile={
          {
            currentlyStudying: [],
            education: [],
            tactics: [{ line: 'ataque', label: 'Frontend', detail: 'Next' }],
            tacticsTitle: '',
            tacticsPrinciples: undefined,
          } as never
        }
        playerCard={{ title: 'Atributos', stats: [], overall: null, note: '' }}
        currentSeason={{
          id: '1',
          company: '',
          role: 'Engineer',
          stageLabel: '',
          startDate: '2022-01-01',
          endDate: '',
          isCurrent: true,
          description: [],
          responsibilities: [],
          highlights: [],
          technologies: [],
          order: 1,
        }}
        featuredProjects={[sparseProject({ title: 'Blog' })]}
        friendlyRepos={[]}
        career={[]}
        careerOffset={0}
        trophies={[]}
        interests={[]}
        latestPosts={[post]}
        totalPosts={1}
        topics={[]}
      />,
    )

    expect(screen.getByText('Partidas em destaque')).toBeInTheDocument()
    expect(screen.getByText('Quadro tático')).toBeInTheDocument()
    expect(screen.getByText('Slices')).toBeInTheDocument()
  })

  it('shows training goals without academic education', () => {
    render(
      <AboutPageContent
        aboutContent={aboutContent}
        personJsonLd={{ '@type': 'Person' } as never}
        profile={
          {
            bio: [],
            goals: [{ type: 'paragraph', text: 'Meta', spans: [] }],
            currentlyStudying: ['Arquitetura'],
            education: [],
          } as never
        }
        github={{
          avatar_url: '',
          name: 'Diogo',
          company: null,
          location: 'Brasil',
          bio: '',
          public_repos: 1,
          followers: 1,
        }}
        identity={identity}
        repos={[
          {
            id: 1,
            name: 'repo',
            description: null,
            html_url: 'https://github.com/diogorochaa/repo',
            language: null,
            stargazers_count: 1,
            forks_count: 0,
          },
        ]}
        githubUrl="https://github.com/diogorochaa"
      />,
    )

    expect(screen.getByText('Treino e objetivos')).toBeInTheDocument()
    expect(screen.getByText('Meta')).toBeInTheDocument()
    expect(
      buildPersonJsonLd({
        profile: null,
        github: { location: '', bio: '' } as never,
        identity: {
          name: 'Diogo',
          role: 'Dev',
          location: '',
          links: [],
        } as never,
      }).address.addressLocality,
    ).toBe('Brasil')
  })

  it('renders a filled project page and fallback project metadata', () => {
    const project = sparseProject({
      shortDescription: 'Resumo',
      description: [{ type: 'paragraph', text: 'Descrição', spans: [] }],
      coverImage: {
        url: 'https://images.prismic.io/blog/capa.png',
        alt: 'Capa',
        dimensions: { width: 800, height: 400 },
      } as Project['coverImage'],
      gallery: [
        {
          image: {
            url: 'https://images.prismic.io/blog/g1.png',
            alt: 'Um',
            dimensions: { width: 400, height: 200 },
          } as Project['coverImage'],
          caption: 'Legenda',
        },
        {
          image: {
            dimensions: { width: 400, height: 200 },
          } as Project['coverImage'],
          caption: '',
        },
      ],
      category: 'Backend',
      technologies: ['Node'],
      githubUrl: 'https://github.com/diogorochaa/api',
      demoUrl: 'https://example.com',
      problem: [{ type: 'paragraph', text: 'Problema', spans: [] }],
    })

    render(
      <ProjectPageContent
        project={project}
        projectJsonLd={buildProjectJsonLd(project)}
      />,
    )

    expect(screen.getByText('Backend')).toBeInTheDocument()
    expect(screen.getByText('Legenda')).toBeInTheDocument()
    expect(buildProjectMetadata(project).description).toBe('Resumo')
    expect(buildProjectMetadata(sparseProject()).description).toContain('API')
    expect(buildProjectJsonLd(sparseProject()).image).toBeUndefined()
  })

  it('renders empty and filled project lists and a career timeline', () => {
    render(
      <ProjectsPageContent
        projects={[]}
        repos={[]}
        githubUrl="https://github.com/diogorochaa"
      />,
    )
    expect(
      screen.getByText('Nenhuma partida documentada ainda'),
    ).toBeInTheDocument()

    render(
      <ProjectsPageContent
        projects={[sparseProject()]}
        repos={[
          {
            id: 2,
            name: 'repo',
            description: 'Repo',
            html_url: 'https://github.com/x/repo',
            language: 'TS',
            stargazers_count: 1,
            forks_count: 0,
          },
        ]}
        githubUrl="https://github.com/diogorochaa"
      />,
    )
    expect(screen.getByText('Amistosos no GitHub')).toBeInTheDocument()

    render(
      <CareerPageContent
        careerJsonLd={{ '@type': 'ProfilePage' } as never}
        entries={[
          {
            id: '1',
            company: 'ACME',
            role: 'Engineer',
            stageLabel: 'Temporada 1',
            startDate: '2022-01-01',
            endDate: '',
            isCurrent: true,
            description: [],
            responsibilities: [],
            highlights: [],
            technologies: [],
            order: 1,
          },
        ]}
      />,
    )
    expect(screen.getByText(/ACME/)).toBeInTheDocument()
  })

  it('hides stage navigation when a post has no published stage', () => {
    render(
      <PostPageContent
        post={post}
        postJsonLd={{ '@type': 'BlogPosting' } as never}
        neighbors={{ stage: 0, total: 1, previous: null, next: null }}
      />,
    )

    expect(screen.getAllByText('Rate Limiting').length).toBeGreaterThan(0)
    expect(screen.queryByText(/Fase/)).not.toBeInTheDocument()
  })

  it('covers rich text tables, embeds and external images', () => {
    render(
      <RichText
        field={
          [
            { type: 'heading4', text: 'Quatro', spans: [] },
            { type: 'heading5', text: 'Cinco', spans: [] },
            {
              type: 'paragraph',
              text: 'forte',
              spans: [{ type: 'strong', start: 0, end: 5 }],
            },
            {
              type: 'embed',
              oembed: {
                embed_url: 'https://www.youtube.com/watch?v=abc',
                title: '',
                provider_name: 'YouTube',
              },
            },
            {
              type: 'table',
              data: {
                body: {
                  rows: [
                    {
                      cells: [
                        {
                          content: [
                            {
                              type: 'paragraph',
                              text: 'Celula',
                              spans: [
                                { type: 'strong', start: 0, end: 3 },
                                { type: 'em', start: 3, end: 6 },
                              ],
                            },
                          ],
                        },
                      ],
                    },
                  ],
                },
              },
            },
          ] as never
        }
      />,
    )

    expect(screen.getByText('Quatro')).toBeInTheDocument()
    expect(screen.getByText('Cinco')).toBeInTheDocument()

    render(
      <RichImage
        url="https://images.prismic.io/blog/foto.png"
        alt="Foto"
        linkHref="https://example.com/foto"
      />,
    )
    expect(screen.getByRole('link', { name: 'Foto' })).toHaveAttribute(
      'target',
      '_blank',
    )

    render(<SafeEmbed embedUrl="https://example.com/embed" />)
    expect(screen.getByText('Abrir conteúdo')).toBeInTheDocument()
    render(
      <SafeEmbed embedUrl="https://example.com/embed" providerName="YouTube" />,
    )
    expect(screen.getAllByText('YouTube').length).toBeGreaterThan(1)
  })

  it('covers grid, pagination, toc fallback and reading progress', () => {
    render(
      <Grid xl={3} xxl={4} gap={0}>
        item
      </Grid>,
    )
    expect(screen.getByText('item')).toBeInTheDocument()

    render(
      <Pagination
        currentPage={1}
        numbPages={1}
        totalPosts={0}
        postsPerPage={10}
        prevPage={'/blog' as Route}
        nextPage={'/blog/page/2' as Route}
      />,
    )
    expect(screen.getByText('Mostrando 0-0 de 0 artigos')).toBeInTheDocument()

    document.body.innerHTML = '<article id="post-content"></article>'
    const { result } = renderHook(() =>
      useToc({ items: [{ id: 'sumido', text: 'Sumido', level: 2 }] }),
    )
    expect(result.current).toHaveLength(1)

    const container = document.getElementById('post-content') as HTMLElement
    Object.defineProperty(window, 'innerHeight', {
      configurable: true,
      value: 400,
    })
    vi.spyOn(container, 'getBoundingClientRect').mockReturnValue({
      top: -200,
      height: 1400,
    } as DOMRect)
    render(<ReadingProgress />)
    expect(screen.getByRole('progressbar')).toHaveAttribute(
      'aria-valuenow',
      '20',
    )

    window.localStorage.setItem('blog:reader-mode', '0')
    render(
      <PostWithToc items={[{ id: 'a', text: 'A', level: 2 }]}>
        <p>Curto</p>
      </PostWithToc>,
    )
    expect(screen.getByText('Curto')).toBeInTheDocument()
  })

  it('covers identity and slug fallbacks', () => {
    expect(createUniqueSlug('!!!', new Map())).toBe('section')
    expect(getHeadingHtmlTag('heading-desconhecido')).toBe('h2')
    expect(
      repoToMatchCard({
        id: 1,
        name: 'repo',
        description: null,
        html_url: 'https://github.com/x/repo',
        language: null,
        stargazers_count: 0,
        forks_count: 0,
      }).tags,
    ).toEqual([])
  })
})
