import { afterEach, describe, expect, it, vi } from 'vitest'

describe('data branch fill', () => {
  afterEach(() => {
    vi.resetModules()
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    vi.clearAllMocks()
  })

  it('creates a Prismic client in development and production', async () => {
    vi.stubEnv('PRISMIC_REPOSITORY_NAME', 'blog-diodev')
    vi.doMock('@prismicio/client', () => ({
      createClient: vi.fn(() => ({ id: 'client' })),
    }))
    vi.doMock('@prismicio/next', () => ({
      enableAutoPreviews: vi.fn(),
    }))

    vi.stubEnv('NODE_ENV', 'development')
    const dev = await import('@/prismicio')
    expect(dev.createClient()).toEqual({ id: 'client' })

    vi.resetModules()
    vi.stubEnv('NODE_ENV', 'production')
    const prod = await import('@/prismicio')
    expect(prod.createClient()).toEqual({ id: 'client' })
  })

  it('loads home data without optional trophies and with fallback metadata', async () => {
    vi.doMock('@/services', () => ({
      ContentService: {
        getHomeContent: vi.fn().mockResolvedValue({
          ogTitle: 'Diogo FC | Diogo Rocha',
          description: '',
          featuredPostsLimit: 2,
        }),
        getAboutContent: vi.fn().mockResolvedValue({ experiences: [] }),
      },
      GithubService: {
        getRepos: vi.fn().mockResolvedValue([]),
      },
      PortfolioService: {
        getProjects: vi.fn().mockResolvedValue([]),
        getFeaturedProjects: vi.fn().mockResolvedValue([]),
        getCareer: vi
          .fn()
          .mockResolvedValue([{ isCurrent: false, company: 'ACME' }]),
        getInterests: vi.fn().mockResolvedValue([]),
      },
      PostService: {
        getAll: vi.fn().mockResolvedValue({ posts: [], totalPosts: 0 }),
      },
    }))
    vi.doMock('@/lib/player', () => ({
      getPlayerData: vi.fn().mockResolvedValue({
        identity: { name: 'Diogo' },
        profile: null,
        githubUsername: 'diogorochaa',
      }),
      buildPlayerCardStats: () => ({
        title: 'Atributos',
        stats: [],
        overall: null,
        note: '',
      }),
    }))
    vi.doMock('@/lib/blog', () => ({
      getArchiveTags: vi.fn().mockResolvedValue([]),
    }))

    const home = await import('@/app/home.data')
    const metadata = await home.buildHomeMetadata()
    const data = await home.getHomePageData()

    expect(metadata.title).toBeUndefined()
    expect(data.trophies).toEqual([])
    expect(data.currentSeason).toBeNull()
    expect(
      home.buildWebsiteJsonLd({ description: '' } as never).description,
    ).toBeTruthy()
    expect(
      home.buildBlogJsonLd([], {
        description: '',
        featuredPostsLimit: 1,
      } as never).blogPost,
    ).toEqual([])
  })

  it('builds paged blog params for a single page and for several pages', async () => {
    const getAll = vi.fn()
    vi.doMock('@/services', () => ({
      PostService: { getAll },
    }))

    const pageData = await import('@/app/blog/page/[page]/page.data')
    getAll.mockResolvedValue({ numbPages: 1 })
    await expect(pageData.getPagedPostsStaticParams()).resolves.toEqual([])
    getAll.mockResolvedValue({ numbPages: 3 })
    await expect(pageData.getPagedPostsStaticParams()).resolves.toEqual([
      { page: '2' },
      { page: '3' },
    ])
    expect(pageData.buildPagedPostsMetadata('2').title).toContain('2')
  })

  it('covers GitHub payload fallbacks and username validation', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    const { GithubService, buildGithubStats } =
      await import('@/services/github-service/github-service')

    fetchMock.mockResolvedValueOnce({ ok: false, json: async () => ({}) })
    await expect(GithubService.getProfile('bad user')).resolves.toMatchObject({
      public_repos: 0,
    })

    fetchMock.mockRejectedValueOnce(new Error('offline'))
    await expect(GithubService.getRepos(undefined, 0)).resolves.toEqual([])

    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ name: 1 }),
    })
    await expect(GithubService.getProfile()).resolves.toMatchObject({
      followers: 0,
    })

    expect(
      buildGithubStats(null, [
        {
          id: 1,
          name: 'fork',
          description: null,
          html_url: 'https://github.com/x/fork',
          language: null,
          stargazers_count: 9,
          forks_count: 9,
          fork: true,
        },
      ]).totalStars,
    ).toBe(0)
  })
})
