import { describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/blog', () => ({
  getArchiveTags: vi.fn().mockResolvedValue([{ slug: 'backend' }]),
}))

vi.mock('@/services', () => ({
  ContentService: {
    getPageUIDs: vi.fn().mockResolvedValue(['labs']),
  },
  PortfolioService: {
    getProjectUIDs: vi.fn().mockResolvedValue(['blog-app']),
  },
  PostService: {
    getAll: vi.fn().mockResolvedValue({ numbPages: 2 }),
    getAllSlugs: vi.fn().mockResolvedValue(['rate-limiting']),
  },
}))

describe('sitemap', () => {
  it('includes static, pagination, tag, post, project and page routes', async () => {
    const { default: sitemap } = await import('@/app/sitemap')
    const entries = await sitemap()
    const urls = entries.map((entry) => entry.url)

    expect(urls.some((url) => url.endsWith('/blog'))).toBe(true)
    expect(urls.some((url) => url.includes('/blog/page/2'))).toBe(true)
    expect(urls.some((url) => url.includes('/blog/tag/backend'))).toBe(true)
    expect(urls.some((url) => url.includes('/blog/rate-limiting'))).toBe(true)
    expect(urls.some((url) => url.includes('/projects/blog-app'))).toBe(true)
    expect(urls.some((url) => url.includes('/pages/labs'))).toBe(true)
  })
})
