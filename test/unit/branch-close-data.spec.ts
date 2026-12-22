import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('next/font/google', () => ({
  Manrope: () => ({ variable: '--font-manrope' }),
  Sora: () => ({ variable: '--font-sora' }),
}))

describe('environment fallbacks', () => {
  afterEach(() => {
    vi.resetModules()
    vi.unstubAllEnvs()
  })

  it('falls back when the public site URL and Prismic repo are missing', async () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', undefined)
    vi.stubEnv('PRISMIC_REPOSITORY_NAME', undefined)
    delete process.env.NEXT_PUBLIC_SITE_URL
    delete process.env.PRISMIC_REPOSITORY_NAME

    const site = await import('@/config/site')
    const layout = await import('@/app/layout.constants')
    const prismicio = await import('@/prismicio')

    expect(site.siteConfig.url).toBe('http://localhost:3000')
    expect(layout.prismicScriptSrc).toBeNull()
    expect(prismicio.hasPrismicConfig).toBe(true)
  })
})
