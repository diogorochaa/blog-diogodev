import { describe, expect, it, vi } from 'vitest'

import type { BlogPost } from '@/models'

vi.mock('@/services', () => ({
  PostService: {
    getAllSlugs: vi.fn().mockResolvedValue(['rate-limiting']),
    getBySlug: vi.fn().mockResolvedValue({ slug: 'rate-limiting' }),
    getNeighbors: vi.fn().mockResolvedValue({ stage: 1 }),
  },
}))

const post: BlogPost = {
  slug: 'rate-limiting',
  readingTime: 5,
  body: [],
  frontmatter: {
    title: 'Rate Limiting',
    description: 'Como limitar',
    date: '2026-01-02',
    tags: ['backend'],
  },
}

describe('post.data', () => {
  it('builds static params, metadata, JSON-LD and neighbors', async () => {
    const {
      buildPostBreadcrumbJsonLd,
      buildPostJsonLd,
      buildPostMetadata,
      getPostBySlug,
      getPostNeighbors,
      getPostStaticParams,
    } = await import('@/app/blog/[slug]/post.data')

    await expect(getPostStaticParams()).resolves.toEqual([
      { slug: 'rate-limiting' },
    ])
    await expect(getPostBySlug('rate-limiting')).resolves.toEqual({
      slug: 'rate-limiting',
    })
    expect(buildPostMetadata(post).title).toBe('Rate Limiting')
    expect(buildPostJsonLd(post).headline).toBe('Rate Limiting')
    expect(buildPostBreadcrumbJsonLd(post)).toBeTruthy()
    await expect(getPostNeighbors('rate-limiting')).resolves.toEqual({
      stage: 1,
    })
  })
})
