import { beforeEach, describe, expect, it, vi } from 'vitest'

import type { BlogPost, HomeContent } from '@/models'

const mocks = vi.hoisted(() => ({
  getHomeContent: vi.fn(),
  getAboutContent: vi.fn(),
  getPlayerData: vi.fn(),
  getAll: vi.fn(),
  getProjects: vi.fn(),
  getFeaturedProjects: vi.fn(),
  getCareer: vi.fn(),
  getInterests: vi.fn(),
  getArchiveTags: vi.fn(),
  getRepos: vi.fn(),
}))

vi.mock('@/services', () => ({
  ContentService: {
    getHomeContent: mocks.getHomeContent,
    getAboutContent: mocks.getAboutContent,
  },
  GithubService: {
    getRepos: mocks.getRepos,
  },
  PortfolioService: {
    getProjects: mocks.getProjects,
    getFeaturedProjects: mocks.getFeaturedProjects,
    getCareer: mocks.getCareer,
    getInterests: mocks.getInterests,
  },
  PostService: {
    getAll: mocks.getAll,
  },
}))

vi.mock('@/lib/player', () => ({
  getPlayerData: mocks.getPlayerData,
  buildPlayerCardStats: () => ({
    title: 'Atributos',
    stats: [],
    overall: 80,
    note: '',
  }),
}))

vi.mock('@/lib/blog', () => ({
  getArchiveTags: mocks.getArchiveTags,
}))

const homeContent: HomeContent = {
  heroBadge: 'Blog',
  title: 'Diogo',
  subtitle: 'Texto',
  description: 'Descricao',
  featuredPostsLimit: 2,
  slices: [],
  ogTitle: 'OG',
  ogDescription: 'OG desc',
}

const post: BlogPost = {
  slug: 'rate-limiting',
  readingTime: 4,
  body: [],
  frontmatter: {
    title: 'Rate Limiting',
    description: 'Limite',
    date: '2026-01-01',
    tags: ['backend'],
  },
}

describe('home.data', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.getHomeContent.mockResolvedValue(homeContent)
    mocks.getAboutContent.mockResolvedValue({ experiences: [] })
    mocks.getPlayerData.mockResolvedValue({
      identity: { name: 'Diogo', role: 'Dev', links: [] },
      profile: { trophies: [], currentlyStudying: [], education: [] },
      githubUsername: 'diogorochaa',
    })
    mocks.getAll.mockResolvedValue({ posts: [post], totalPosts: 1 })
    mocks.getProjects.mockResolvedValue([])
    mocks.getFeaturedProjects.mockResolvedValue([])
    mocks.getCareer.mockResolvedValue([])
    mocks.getInterests.mockResolvedValue([])
    mocks.getArchiveTags.mockResolvedValue([])
    mocks.getRepos.mockResolvedValue([{ name: 'repo' }])
  })

  it('builds home metadata and JSON-LD from CMS content', async () => {
    const { buildBlogJsonLd, buildHomeMetadata, buildWebsiteJsonLd } =
      await import('@/app/home.data')

    const metadata = await buildHomeMetadata()
    expect(metadata.title).toBe('OG')
    expect(buildWebsiteJsonLd(homeContent)['@type']).toBe('WebSite')
    expect(buildBlogJsonLd([post], homeContent).blogPost).toHaveLength(1)
  })

  it('loads GitHub repos when there are no featured projects', async () => {
    const { getHomePageData } = await import('@/app/home.data')
    const data = await getHomePageData()

    expect(mocks.getRepos).toHaveBeenCalled()
    expect(data.friendlyRepos).toHaveLength(1)
    expect(data.latestPosts).toHaveLength(1)
  })

  it('builds trophies from experience years and documented projects', async () => {
    mocks.getHomeContent.mockResolvedValue({
      ...homeContent,
      ogTitle: '',
    })
    mocks.getAboutContent.mockResolvedValue({
      experiences: [
        {
          name: 'React',
          startYear: 2018,
          color: '#fff',
          category: 'frontend',
          iconKey: 'AtomIcon',
        },
      ],
    })
    mocks.getProjects.mockResolvedValue([{ uid: 'blog' }])
    const { buildHomeMetadata, getHomePageData } =
      await import('@/app/home.data')

    const metadata = await buildHomeMetadata()
    expect(metadata.openGraph?.images).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ alt: 'Diogo FC | Diogo Rocha' }),
      ]),
    )
    const data = await getHomePageData()
    expect(data.trophies.map((trophy) => trophy.title)).toEqual([
      'Artigos publicados',
      'Anos em campo',
      'Tecnologias no elenco',
      'Partidas documentadas',
    ])
  })

  it('skips GitHub repos when featured projects exist', async () => {
    mocks.getFeaturedProjects.mockResolvedValue([{ uid: 'blog' }])
    const { getHomePageData } = await import('@/app/home.data')
    const data = await getHomePageData()

    expect(mocks.getRepos).not.toHaveBeenCalled()
    expect(data.featuredProjects).toHaveLength(1)
  })
})
