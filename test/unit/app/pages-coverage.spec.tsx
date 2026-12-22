import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import type { BlogPost, PageContent, Project } from '@/models'

const navigation = vi.hoisted(() => ({
  notFound: vi.fn(() => {
    throw new Error('NEXT_NOT_FOUND')
  }),
  permanentRedirect: vi.fn(() => {
    throw new Error('NEXT_REDIRECT')
  }),
}))

const data = vi.hoisted(() => ({
  getHomePageData: vi.fn(),
  buildHomeMetadata: vi.fn(),
  getHomeContent: vi.fn(),
  getBlogArchivePage: vi.fn(),
  getPostBySlug: vi.fn(),
  getPostNeighbors: vi.fn(),
  getPostStaticParams: vi.fn(),
  getAboutContent: vi.fn(),
  getAboutPageData: vi.fn(),
  getCareerPageData: vi.fn(),
  getProjectsPageData: vi.fn(),
  getProjectByUID: vi.fn(),
  getProjectStaticParams: vi.fn(),
  getEditorialPageByUID: vi.fn(),
  getEditorialPageStaticParams: vi.fn(),
  getTagArchive: vi.fn(),
  findTagBySlug: vi.fn(),
  getBySlug: vi.fn(),
  getAll: vi.fn(),
}))

vi.mock('next/navigation', () => ({
  notFound: navigation.notFound,
  permanentRedirect: navigation.permanentRedirect,
  usePathname: () => '/',
  useRouter: () => ({ push: vi.fn() }),
}))

vi.mock('next/og', () => ({
  ImageResponse: class {
    element: unknown
    options: unknown
    constructor(element: unknown, options: unknown) {
      this.element = element
      this.options = options
    }
  },
}))

vi.mock('next/font/google', () => ({
  Manrope: () => ({ variable: '--font-manrope' }),
  Sora: () => ({ variable: '--font-sora' }),
}))

vi.mock('@/app/home.data', () => ({
  getHomePageData: data.getHomePageData,
  buildHomeMetadata: data.buildHomeMetadata,
  getHomeContent: data.getHomeContent,
  buildWebsiteJsonLd: () => ({ '@type': 'WebSite' }),
  buildBlogJsonLd: () => ({ '@type': 'Blog' }),
}))

vi.mock('@/app/blog/blog.data', () => ({
  blogMetadata: { title: 'Blog' },
  getBlogArchivePage: data.getBlogArchivePage,
}))

vi.mock('@/app/blog/[slug]/post.data', () => ({
  getPostBySlug: data.getPostBySlug,
  getPostNeighbors: data.getPostNeighbors,
  getPostStaticParams: data.getPostStaticParams,
  buildPostMetadata: (post: BlogPost) => ({ title: post.frontmatter.title }),
  buildPostJsonLd: () => ({ '@type': 'BlogPosting' }),
  buildPostBreadcrumbJsonLd: () => ({ '@type': 'BreadcrumbList' }),
}))

vi.mock('@/app/about/about.data', () => ({
  getAboutContent: data.getAboutContent,
  getAboutPageData: data.getAboutPageData,
  buildAboutMetadata: vi.fn(),
  buildPersonJsonLd: () => ({ '@type': 'Person' }),
}))

vi.mock('@/app/career/career.data', () => ({
  careerMetadata: { title: 'Carreira' },
  getCareerPageData: data.getCareerPageData,
  buildCareerJsonLd: () => ({ '@type': 'ProfilePage' }),
}))

vi.mock('@/app/projects/projects.data', () => ({
  projectsMetadata: { title: 'Projetos' },
  getProjectsPageData: data.getProjectsPageData,
}))

vi.mock('@/app/projects/[uid]/project.data', () => ({
  getProjectByUID: data.getProjectByUID,
  getProjectStaticParams: data.getProjectStaticParams,
  buildProjectMetadata: (project: Project) => ({ title: project.title }),
  buildProjectJsonLd: () => ({ '@type': 'CreativeWork' }),
}))

vi.mock('@/app/pages/[uid]/page.data', () => ({
  getEditorialPageByUID: data.getEditorialPageByUID,
  getEditorialPageStaticParams: data.getEditorialPageStaticParams,
  buildEditorialPageMetadata: (page: PageContent) => ({ title: page.title }),
  buildEditorialPageJsonLd: () => ({ '@type': 'WebPage' }),
}))

vi.mock('@/app/blog/tag/[tag]/tag.data', () => ({
  getTagArchive: data.getTagArchive,
  getTagStaticParams: vi.fn().mockResolvedValue([]),
  buildTagMetadata: () => ({ title: 'Categoria' }),
}))

vi.mock('@/lib/blog', async () => {
  const actual =
    await vi.importActual<typeof import('@/lib/blog')>('@/lib/blog')
  return {
    ...actual,
    findTagBySlug: data.findTagBySlug,
    withStages: async (posts: BlogPost[]) =>
      posts.map((post, index) => ({ post, stage: index + 1 })),
  }
})

vi.mock('@/services', () => ({
  PostService: {
    getBySlug: data.getBySlug,
    getAll: data.getAll,
  },
  ContentService: {
    getHeaderPages: vi.fn().mockResolvedValue([]),
    getFooterPages: vi.fn().mockResolvedValue([]),
  },
  GithubService: {
    getProfileUrl: () => 'https://github.com/diogorochaa',
  },
}))

vi.mock('@slicemachine/adapter-next/simulator', () => ({
  getSlices: () => [],
  SliceSimulator: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
}))

vi.mock('@/components/SliceRenderer', () => ({
  SliceRenderer: () => <div>Slices</div>,
}))

vi.mock('@/components/Header', () => ({
  Header: () => <header>Header</header>,
}))

vi.mock('@/components/Footer', () => ({
  Footer: () => <footer>Footer</footer>,
}))

vi.mock('@/components/GitHubStats', () => ({
  GitHubStats: () => <div>GitHub</div>,
  GitHubStatsSkeleton: () => <div>Carregando GitHub</div>,
}))

const post: BlogPost = {
  slug: 'rate-limiting',
  readingTime: 4,
  body: [{ type: 'heading2', text: 'Introdução', spans: [] }],
  frontmatter: {
    title: 'Rate Limiting',
    description: 'Como limitar',
    date: '2026-01-02',
    tags: ['backend'],
  },
}

const project: Project = {
  uid: 'blog',
  title: 'Blog',
  shortDescription: 'Site pessoal',
  description: [{ type: 'paragraph', text: 'Descrição', spans: [] }],
  coverImage: {} as Project['coverImage'],
  gallery: [],
  status: 'in_progress',
  featured: true,
  order: 1,
  category: 'Web',
  technologies: ['Next.js'],
  githubUrl: 'https://github.com/diogorochaa/blog',
  demoUrl: 'https://blog-diogodev.vercel.app',
  problem: [{ type: 'paragraph', text: 'Problema', spans: [] }],
  solution: [],
  architecture: [],
  technicalDecisions: [],
  technicalChallenges: [],
  learnings: [],
}

const editorial: PageContent = {
  uid: 'labs',
  title: 'Labs',
  description: 'Experimentos',
  showInHeader: false,
  navLabel: 'Labs',
  navOrder: 1,
  showInFooter: false,
  footerLabel: 'Labs',
  footerOrder: 1,
  slices: [],
}

const archive = {
  title: 'Blog',
  label: 'Arquivo',
  description: 'Artigos',
  breadcrumbs: [{ label: 'Blog' }],
  posts: [{ post, stage: 1 }],
  tags: [{ name: 'Backend', slug: 'backend', count: 1 }],
}

describe('app pages', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    data.getHomeContent.mockResolvedValue({
      ogTitle: 'Home OG',
      ogDescription: 'Desc',
      description: 'Desc',
    })
    data.getHomePageData.mockResolvedValue({
      homeContent: {
        heroBadge: '',
        title: 'Home',
        subtitle: '',
        description: '',
        featuredPostsLimit: 3,
        slices: [],
        ogTitle: '',
        ogDescription: '',
      },
      identity: {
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
      },
      profile: null,
      githubUsername: 'diogorochaa',
      playerCard: { title: 'Atributos', stats: [], overall: null, note: '' },
      currentSeason: null,
      featuredProjects: [],
      friendlyRepos: [],
      career: [],
      careerOffset: 0,
      trophies: [],
      interests: [],
      latestPosts: [],
      totalPosts: 0,
      topics: [],
    })
    data.buildHomeMetadata.mockResolvedValue({ title: 'Home' })
    data.getBlogArchivePage.mockResolvedValue(archive)
    data.getPostBySlug.mockResolvedValue(post)
    data.getPostNeighbors.mockResolvedValue({
      stage: 1,
      total: 1,
      previous: null,
      next: null,
    })
    data.getPostStaticParams.mockResolvedValue([{ slug: 'rate-limiting' }])
    data.getAboutContent.mockResolvedValue({
      ogTitle: 'Sobre',
      ogDescription: 'Perfil',
    })
    data.getCareerPageData.mockResolvedValue([])
    data.getProjectsPageData.mockResolvedValue({
      projects: [project],
      repos: [],
      githubUrl: 'https://github.com/diogorochaa',
    })
    data.getProjectByUID.mockResolvedValue(project)
    data.getProjectStaticParams.mockResolvedValue([{ uid: 'blog' }])
    data.getEditorialPageByUID.mockResolvedValue(editorial)
    data.getEditorialPageStaticParams.mockResolvedValue([{ uid: 'labs' }])
    data.getTagArchive.mockResolvedValue(archive)
    data.findTagBySlug.mockResolvedValue({
      name: 'Backend',
      slug: 'backend',
      count: 1,
    })
    data.getBySlug.mockResolvedValue(post)
    data.getAll.mockResolvedValue({ posts: [post] })
  })

  it('renders the main routes', async () => {
    const { default: Home, generateMetadata } = await import('@/app/page')
    render(await Home())
    expect(screen.getByText('Home')).toBeInTheDocument()
    await expect(generateMetadata()).resolves.toEqual({ title: 'Home' })

    const { default: BlogPage } = await import('@/app/blog/page')
    render(await BlogPage())
    expect(screen.getAllByText('Rate Limiting').length).toBeGreaterThan(0)

    const postPage = await import('@/app/blog/[slug]/page')
    await expect(postPage.generateStaticParams()).resolves.toEqual([
      { slug: 'rate-limiting' },
    ])
    await expect(
      postPage.generateMetadata({
        params: Promise.resolve({ slug: 'rate-limiting' }),
      } as never),
    ).resolves.toMatchObject({ title: 'Rate Limiting' })
    render(
      await postPage.default({
        params: Promise.resolve({ slug: 'rate-limiting' }),
      } as never),
    )

    const { default: CareerPage } = await import('@/app/career/page')
    render(await CareerPage())
    expect(screen.getByText('Temporadas em atualização')).toBeInTheDocument()

    const { default: ProjectsPage } = await import('@/app/projects/page')
    render(await ProjectsPage())
    expect(screen.getAllByText('Blog').length).toBeGreaterThan(0)

    const projectPage = await import('@/app/projects/[uid]/page')
    render(
      await projectPage.default({
        params: Promise.resolve({ uid: 'blog' }),
      } as never),
    )
    expect(screen.getByText('O problema')).toBeInTheDocument()

    const editorialPage = await import('@/app/pages/[uid]/page')
    render(
      await editorialPage.default({
        params: Promise.resolve({ uid: 'labs' }),
      } as never),
    )
    expect(screen.getAllByText('Labs').length).toBeGreaterThan(0)

    const tagPage = await import('@/app/blog/tag/[tag]/page')
    render(
      await tagPage.default({
        params: Promise.resolve({ tag: 'backend' }),
      } as never),
    )

    const paged = await import('@/app/blog/page/[page]/page')
    render(
      await paged.default({
        params: Promise.resolve({ page: '2' }),
      } as never),
    )
  }, 15_000)

  it('handles missing content and legacy redirects', async () => {
    data.getPostBySlug.mockResolvedValue(undefined)
    const postPage = await import('@/app/blog/[slug]/page')
    await expect(
      postPage.generateMetadata({
        params: Promise.resolve({ slug: 'missing' }),
      } as never),
    ).resolves.toMatchObject({ title: 'Post não encontrado' })
    await expect(
      postPage.default({
        params: Promise.resolve({ slug: 'missing' }),
      } as never),
    ).rejects.toThrow('NEXT_NOT_FOUND')

    data.getPostBySlug.mockResolvedValue({ ...post, slug: 'canonical' })
    await expect(
      postPage.default({
        params: Promise.resolve({ slug: 'old-id' }),
      } as never),
    ).rejects.toThrow('NEXT_REDIRECT')

    data.getBlogArchivePage.mockResolvedValue(null)
    const { default: BlogPage } = await import('@/app/blog/page')
    await expect(BlogPage()).rejects.toThrow('NEXT_NOT_FOUND')

    const paged = await import('@/app/blog/page/[page]/page')
    await expect(
      paged.generateMetadata({
        params: Promise.resolve({ page: '1' }),
      } as never),
    ).resolves.toMatchObject({ title: 'Página não encontrada' })
    await expect(
      paged.default({
        params: Promise.resolve({ page: '1' }),
      } as never),
    ).rejects.toThrow('NEXT_NOT_FOUND')

    data.findTagBySlug.mockResolvedValue(null)
    data.getTagArchive.mockResolvedValue(null)
    const tagPage = await import('@/app/blog/tag/[tag]/page')
    await expect(
      tagPage.generateMetadata({
        params: Promise.resolve({ tag: 'missing' }),
      } as never),
    ).resolves.toMatchObject({ title: 'Categoria não encontrada' })
    await expect(
      tagPage.default({
        params: Promise.resolve({ tag: 'missing' }),
      } as never),
    ).rejects.toThrow('NEXT_NOT_FOUND')

    data.getProjectByUID.mockResolvedValue(undefined)
    const projectPage = await import('@/app/projects/[uid]/page')
    await expect(
      projectPage.generateMetadata({
        params: Promise.resolve({ uid: 'missing' }),
      } as never),
    ).resolves.toMatchObject({ title: 'Projeto não encontrado' })

    data.getEditorialPageByUID.mockResolvedValue(undefined)
    const editorialPage = await import('@/app/pages/[uid]/page')
    await expect(
      editorialPage.generateMetadata({
        params: Promise.resolve({ uid: 'missing' }),
      } as never),
    ).resolves.toMatchObject({ title: 'Página não encontrada' })

    data.getBySlug.mockResolvedValue(null)
    const { default: Legacy } = await import('@/app/[slug]/page')
    await expect(
      Legacy({ params: Promise.resolve({ slug: 'missing' }) } as never),
    ).rejects.toThrow('NEXT_NOT_FOUND')

    data.getBySlug.mockResolvedValue(post)
    await expect(
      Legacy({ params: Promise.resolve({ slug: 'rate-limiting' }) } as never),
    ).rejects.toThrow('NEXT_REDIRECT')
  })

  it('renders error, not found, icons and open graph images', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    const { default: ErrorPage } = await import('@/app/error')
    render(<ErrorPage error={new Error('falha')} reset={vi.fn()} />)
    consoleError.mockRestore()
    expect(screen.getByText('Algo deu errado')).toBeInTheDocument()

    const { default: NotFound } = await import('@/app/not-found')
    render(<NotFound />)
    expect(screen.getByText('Página não encontrada')).toBeInTheDocument()

    const { default: SlugNotFound } =
      await import('@/app/blog/[slug]/not-found')
    render(await SlugNotFound())
    expect(screen.getByText('Artigo não encontrado')).toBeInTheDocument()

    const { default: Icon } = await import('@/app/icon')
    const { default: AppleIcon } = await import('@/app/apple-icon')
    expect(Icon()).toBeTruthy()
    expect(AppleIcon()).toBeTruthy()

    const homeOg = await import('@/app/opengraph-image')
    const blogOg = await import('@/app/blog/opengraph-image')
    const aboutOg = await import('@/app/about/opengraph-image')
    const postOg = await import('@/app/blog/[slug]/opengraph-image')
    const pageOg = await import('@/app/blog/page/[page]/opengraph-image')
    const twitter = await import('@/app/twitter-image')
    expect(await homeOg.default()).toBeTruthy()
    expect(blogOg.default()).toBeTruthy()
    expect(await aboutOg.default()).toBeTruthy()
    expect(
      await postOg.default({
        params: Promise.resolve({ slug: 'rate-limiting' }),
      }),
    ).toBeTruthy()
    data.getPostBySlug.mockResolvedValue(undefined)
    expect(
      await postOg.default({
        params: Promise.resolve({ slug: 'missing' }),
      }),
    ).toBeTruthy()
    expect(
      await pageOg.default({ params: Promise.resolve({ page: '2' }) }),
    ).toBeTruthy()
    expect(await twitter.default()).toBeTruthy()
  })

  it('renders layout constants and the slice simulator outside production', async () => {
    const layoutConstants = await import('@/app/layout.constants')
    expect(layoutConstants.rootHtmlClassName).toContain('--font-manrope')

    const { default: RootLayout } = await import('@/app/layout')
    render(
      <RootLayout>
        <p>Miolo</p>
      </RootLayout>,
    )
    expect(screen.getByText('Miolo')).toBeInTheDocument()

    vi.stubEnv('NODE_ENV', 'development')
    const { default: Simulator } = await import('@/app/slice-simulator/page')
    render(
      await Simulator({
        searchParams: Promise.resolve({ state: '{}' }),
      } as never),
    )
    expect(screen.getByText('Slices')).toBeInTheDocument()
    vi.unstubAllEnvs()
  })
})
