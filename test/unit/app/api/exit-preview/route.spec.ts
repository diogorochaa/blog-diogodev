import { describe, expect, it, vi } from 'vitest'

vi.mock('@prismicio/next', () => ({
  exitPreview: () => new Response(null, { status: 307 }),
}))

describe('GET /api/exit-preview', () => {
  it('delegates to the Prismic preview exit handler', async () => {
    const { GET } = await import('@/app/api/exit-preview/route')
    const response = await GET()

    expect(response.status).toBe(307)
  })
})
