import { describe, expect, it, vi } from 'vitest'

const getSearchIndexWithContent = vi.fn()

vi.mock('@/services', () => ({
  PostService: {
    getSearchIndexWithContent,
  },
}))

describe('GET /api/search-index', () => {
  it('returns the searchable article index', async () => {
    getSearchIndexWithContent.mockResolvedValue([
      {
        slug: 'rate-limiting',
        title: 'Rate Limiting',
        description: 'Como proteger APIs.',
        tags: ['arquitetura'],
        date: '2026-07-01',
        readingTime: 8,
        text: 'token bucket',
      },
    ])

    const { GET } = await import('@/app/api/search-index/route')
    const response = await GET()
    const payload = await response.json()

    expect(response.status).toBe(200)
    expect(payload.items).toHaveLength(1)
    expect(payload.items[0]?.text).toBe('token bucket')
    expect(response.headers.get('Cache-Control')).toContain('s-maxage=60')
  })
})
