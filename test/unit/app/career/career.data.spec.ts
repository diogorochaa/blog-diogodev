import { describe, expect, it, vi } from 'vitest'

vi.mock('@/services', () => ({
  PortfolioService: {
    getCareer: vi.fn().mockResolvedValue([]),
  },
}))

describe('career.data', () => {
  it('exposes career metadata and JSON-LD with or without current roles', async () => {
    const { buildCareerJsonLd, careerMetadata, getCareerPageData } =
      await import('@/app/career/career.data')

    expect(careerMetadata.title).toBeTruthy()
    await expect(getCareerPageData()).resolves.toEqual([])
    expect(buildCareerJsonLd([]).mainEntity.worksFor).toBeUndefined()
    expect(
      buildCareerJsonLd([
        {
          id: '1',
          company: 'ACME',
          role: 'Dev',
          stageLabel: '',
          startDate: '2020-01-01',
          endDate: '',
          isCurrent: true,
          description: [],
          responsibilities: [],
          highlights: [],
          technologies: [],
          order: 1,
        },
      ]).mainEntity.worksFor,
    ).toEqual([{ '@type': 'Organization', name: 'ACME' }])
  })
})
