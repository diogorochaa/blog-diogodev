import * as prismic from '@prismicio/client'
import { afterEach, describe, expect, it, vi } from 'vitest'

const loadPortfolioService = async ({
  hasConfig,
  getSingle,
  getAllByType,
}: {
  hasConfig: boolean
  getSingle?: ReturnType<typeof vi.fn>
  getAllByType?: ReturnType<typeof vi.fn>
}) => {
  vi.resetModules()

  vi.doMock('react', async () => {
    const actual = await vi.importActual<typeof import('react')>('react')
    return {
      ...actual,
      cache: <T extends (...args: unknown[]) => unknown>(fn: T) => fn,
    }
  })

  vi.doMock('@/prismicio', () => ({
    hasPrismicConfig: hasConfig,
    createClient: () => ({
      getSingle: getSingle ?? vi.fn(),
      getAllByType: getAllByType ?? vi.fn().mockResolvedValue([]),
    }),
  }))

  return import('@/services/portfolio-service/portfolio-service')
}

describe('PortfolioService runtime', () => {
  afterEach(() => {
    vi.resetModules()
    vi.clearAllMocks()
    vi.unstubAllEnvs()
  })

  it('returns empty collections when Prismic is not configured', async () => {
    const { PortfolioService } = await loadPortfolioService({
      hasConfig: false,
    })

    await expect(PortfolioService.getProfile()).resolves.toBeNull()
    await expect(PortfolioService.getProjects()).resolves.toEqual([])
    await expect(PortfolioService.getCareer()).resolves.toEqual([])
    await expect(PortfolioService.getInterests()).resolves.toEqual([])
  })

  it('maps profile, projects, career and interests from CMS documents', async () => {
    const getSingle = vi.fn().mockResolvedValue({
      data: { name: 'Diogo Rocha', github_username: 'diogorochaa' },
    })
    const getAllByType = vi.fn().mockImplementation(async (type: string) => {
      if (type === 'project') {
        return [
          {
            uid: 'blog',
            data: { title: 'Blog', featured: true, order: 1 },
          },
          {
            uid: 'api',
            data: { title: 'API', featured: false, order: 2 },
          },
        ]
      }

      if (type === 'career') {
        return [
          {
            id: 'c1',
            data: {
              company: 'ACME',
              role: 'Engineer',
              active: true,
              is_current: true,
            },
          },
        ]
      }

      return [
        {
          id: 'i1',
          data: { title: 'Futebol', category: 'football', active: true },
        },
      ]
    })

    const { PortfolioService } = await loadPortfolioService({
      hasConfig: true,
      getSingle,
      getAllByType,
    })

    await expect(PortfolioService.getProfile()).resolves.toMatchObject({
      name: 'Diogo Rocha',
    })
    const projects = await PortfolioService.getProjects()
    expect(projects.map((project) => project.uid)).toEqual(['blog', 'api'])
    await expect(PortfolioService.getFeaturedProjects(1)).resolves.toHaveLength(
      1,
    )
    await expect(
      PortfolioService.getProjectByUID('api'),
    ).resolves.toMatchObject({ uid: 'api' })
    await expect(PortfolioService.getProjectUIDs()).resolves.toEqual([
      'blog',
      'api',
    ])
    await expect(PortfolioService.getCareer()).resolves.toHaveLength(1)
    await expect(PortfolioService.getInterests()).resolves.toHaveLength(1)
  })

  it('falls back when optional documents are missing', async () => {
    const getSingle = vi
      .fn()
      .mockRejectedValue(new prismic.NotFoundError('missing', '', ''))
    const getAllByType = vi
      .fn()
      .mockRejectedValue(new prismic.NotFoundError('missing', '', ''))
    const { PortfolioService } = await loadPortfolioService({
      hasConfig: true,
      getSingle,
      getAllByType,
    })

    await expect(PortfolioService.getProfile()).resolves.toBeNull()
    await expect(PortfolioService.getProjects()).resolves.toEqual([])
  })

  it('returns fallback on network errors outside production', async () => {
    vi.stubEnv('NODE_ENV', 'development')
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const getSingle = vi.fn().mockRejectedValue(new Error('fetch timeout'))
    const { PortfolioService } = await loadPortfolioService({
      hasConfig: true,
      getSingle,
    })

    await expect(PortfolioService.getProfile()).resolves.toBeNull()
    expect(warn).toHaveBeenCalled()
    warn.mockRestore()
  })

  it('rethrows network errors in production', async () => {
    vi.stubEnv('NODE_ENV', 'production')
    const getSingle = vi.fn().mockRejectedValue(new Error('fetch timeout'))
    const { PortfolioService } = await loadPortfolioService({
      hasConfig: true,
      getSingle,
    })

    await expect(PortfolioService.getProfile()).rejects.toThrow('fetch timeout')
  })

  it('uses all projects when none are featured', async () => {
    const getAllByType = vi.fn().mockResolvedValue([
      { uid: 'one', data: { title: 'One', featured: false } },
      { uid: 'two', data: { title: 'Two', featured: false } },
    ])
    const { PortfolioService } = await loadPortfolioService({
      hasConfig: true,
      getAllByType,
    })

    await expect(PortfolioService.getFeaturedProjects(1)).resolves.toHaveLength(
      1,
    )
  })

  it('keeps career entries that only have a role and projects without UID', async () => {
    const getAllByType = vi.fn().mockImplementation((type: string) => {
      if (type === 'project') {
        return Promise.resolve([{ data: { title: 'Sem UID' } }])
      }
      if (type === 'career') {
        return Promise.resolve([
          { data: { role: 'Dev', company: '', active: true } },
        ])
      }
      return Promise.resolve([])
    })
    const { PortfolioService } = await loadPortfolioService({
      hasConfig: true,
      getAllByType,
    })

    await expect(PortfolioService.getProjects()).resolves.toEqual([])
    await expect(PortfolioService.getCareer()).resolves.toEqual(
      expect.arrayContaining([expect.objectContaining({ role: 'Dev' })]),
    )
  })
})
