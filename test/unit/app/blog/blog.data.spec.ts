import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  getAll: vi.fn(),
  getArchiveTags: vi.fn(),
  withStages: vi.fn(),
}))

vi.mock('@/services', () => ({
  PostService: {
    getAll: mocks.getAll,
  },
}))

vi.mock('@/lib/blog', () => ({
  getArchiveTags: mocks.getArchiveTags,
  withStages: mocks.withStages,
}))

describe('getBlogArchivePage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.getArchiveTags.mockResolvedValue([
      { name: 'Backend', slug: 'backend', count: 2 },
    ])
    mocks.withStages.mockImplementation(async (posts) =>
      posts.map((post: { slug: string }, index: number) => ({
        post,
        stage: index + 1,
      })),
    )
  })

  it('returns the first archive page with breadcrumbs', async () => {
    mocks.getAll.mockResolvedValue({
      posts: [{ slug: 'a' }],
      numbPages: 2,
      totalPosts: 7,
      postsPerPage: 6,
    })
    const { getBlogArchivePage } = await import('@/app/blog/blog.data')
    const page = await getBlogArchivePage(1)

    expect(page?.title).toBe('Blog')
    expect(page?.breadcrumbs).toEqual([
      { label: 'Início', href: '/' },
      { label: 'Blog' },
    ])
  })

  it('returns a later page title and rejects out-of-range pages', async () => {
    mocks.getAll.mockResolvedValue({
      posts: [{ slug: 'b' }],
      numbPages: 2,
      totalPosts: 7,
      postsPerPage: 6,
    })
    const { getBlogArchivePage } = await import('@/app/blog/blog.data')

    await expect(getBlogArchivePage(2)).resolves.toMatchObject({
      title: 'Blog · Página 2',
    })

    mocks.getAll.mockResolvedValue({
      posts: [],
      numbPages: 2,
      totalPosts: 7,
      postsPerPage: 6,
    })
    await expect(getBlogArchivePage(3)).resolves.toBeNull()
  })
})
