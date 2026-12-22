import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  findTagBySlug: vi.fn(),
  getArchiveTags: vi.fn(),
  withStages: vi.fn(),
  getByTag: vi.fn(),
}))

vi.mock('@/lib/blog', () => ({
  findTagBySlug: mocks.findTagBySlug,
  getArchiveTags: mocks.getArchiveTags,
  withStages: mocks.withStages,
}))

vi.mock('@/services', () => ({
  PostService: {
    getByTag: mocks.getByTag,
  },
}))

describe('tag.data', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.getArchiveTags.mockResolvedValue([
      { name: 'Backend', slug: 'backend', count: 1 },
    ])
    mocks.withStages.mockResolvedValue([])
    mocks.getByTag.mockResolvedValue([])
  })

  it('builds tag params and metadata', async () => {
    const { buildTagMetadata, getTagStaticParams } =
      await import('@/app/blog/tag/[tag]/tag.data')

    await expect(getTagStaticParams()).resolves.toEqual([{ tag: 'backend' }])
    expect(buildTagMetadata('Backend', 'backend').title).toContain('Backend')
  })

  it('returns null for unknown tags and an archive for a known tag', async () => {
    const { getTagArchive } = await import('@/app/blog/tag/[tag]/tag.data')

    mocks.findTagBySlug.mockResolvedValue(null)
    await expect(getTagArchive('missing')).resolves.toBeNull()

    mocks.findTagBySlug.mockResolvedValue({
      name: 'Backend',
      slug: 'backend',
      count: 1,
    })
    await expect(getTagArchive('backend')).resolves.toMatchObject({
      title: 'Categoria: Backend',
      description: '1 artigo na categoria Backend.',
    })
  })
})
