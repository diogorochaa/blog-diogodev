import { describe, expect, it, vi } from 'vitest'

vi.mock('@/services', () => ({
  PostService: {
    getAllTags: vi.fn().mockResolvedValue([
      { name: 'TypeScript', count: 5 },
      { name: 'React', count: 3 },
    ]),
    getAllSlugs: vi.fn().mockResolvedValue(['slug-c', 'slug-b', 'slug-a']),
  },
}))

vi.mock('@/utils', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/utils')>()
  return { ...actual }
})

import { findTagBySlug, getArchiveTags, withStages } from '@/lib/blog/archive'

describe('getArchiveTags', () => {
  it('returns tags with slugs', async () => {
    const tags = await getArchiveTags()

    expect(tags).toEqual([
      { name: 'TypeScript', count: 5, slug: 'typescript' },
      { name: 'React', count: 3, slug: 'react' },
    ])
  })
})

describe('findTagBySlug', () => {
  it('finds a tag by slug', async () => {
    const tag = await findTagBySlug('typescript')

    expect(tag).toEqual({ name: 'TypeScript', count: 5, slug: 'typescript' })
  })

  it('returns null for unknown slug', async () => {
    const tag = await findTagBySlug('unknown')

    expect(tag).toBeNull()
  })
})

describe('withStages', () => {
  it('assigns chronological stages to posts', async () => {
    const posts = [
      { slug: 'slug-a' } as never,
      { slug: 'slug-c' } as never,
      { slug: 'unknown-slug' } as never,
    ]

    const staged = await withStages(posts)

    expect(staged[0].stage).toBe(1)
    expect(staged[1].stage).toBe(3)
    expect(staged[2].stage).toBe(0)
  })
})
