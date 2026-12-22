import { NextRequest } from 'next/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const previewMocks = vi.hoisted(() => ({
  createClient: vi.fn(() => ({})),
  hasPrismicConfig: true,
  redirectToPreviewURL: vi.fn(),
}))

vi.mock('@prismicio/next', () => ({
  redirectToPreviewURL: previewMocks.redirectToPreviewURL,
}))

vi.mock('@/prismicio', () => ({
  createClient: previewMocks.createClient,
  get hasPrismicConfig() {
    return previewMocks.hasPrismicConfig
  },
}))

describe('GET /api/preview', () => {
  beforeEach(() => {
    previewMocks.hasPrismicConfig = true
    previewMocks.createClient.mockClear()
    previewMocks.redirectToPreviewURL.mockReset()
    previewMocks.redirectToPreviewURL.mockResolvedValue(
      new Response(null, { status: 307, headers: { location: '/about' } }),
    )
  })

  it('does not start preview mode without a Prismic token', async () => {
    const { GET } = await import('@/app/api/preview/route')
    const response = await GET(new NextRequest('http://localhost/api/preview'))

    expect(response.status).toBe(307)
    expect(response.headers.get('location')).toBe('http://localhost/')
    expect(previewMocks.redirectToPreviewURL).not.toHaveBeenCalled()
  })

  it('starts preview mode when Prismic sends a token', async () => {
    const { GET } = await import('@/app/api/preview/route')
    const request = new NextRequest(
      'http://localhost/api/preview?token=preview-token&documentId=abc',
    )
    const response = await GET(request)

    expect(previewMocks.redirectToPreviewURL).toHaveBeenCalledWith({
      client: {},
      request,
    })
    expect(response.status).toBe(307)
  })
})
