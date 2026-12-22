import { describe, expect, it, vi } from 'vitest'

import { buildPlayerCardStats } from '@/lib/player/buildPlayerCardStats'

vi.mock('@/utils', () => ({
  formatYears: (years: number) => `${years} ano${years !== 1 ? 's' : ''}`,
  getYearsSince: (startYear: number) => 2026 - startYear,
}))

describe('buildPlayerCardStats', () => {
  it('uses profile playerStats when available', () => {
    const result = buildPlayerCardStats(
      {
        playerStats: [
          { label: 'Backend', value: 90 },
          { label: 'Frontend', value: 80 },
        ],
        overall: 85,
      } as never,
      [],
    )

    expect(result.title).toBe('Atributos')
    expect(result.overall).toBe(85)
    expect(result.stats).toHaveLength(2)
    expect(result.stats[0]).toEqual({
      label: 'Backend',
      valueLabel: '90',
      percent: 90,
    })
  })

  it('computes average when profile has no overall', () => {
    const result = buildPlayerCardStats(
      {
        playerStats: [
          { label: 'A', value: 80 },
          { label: 'B', value: 60 },
        ],
        overall: null,
      } as never,
      [],
    )

    expect(result.overall).toBe(70)
  })

  it('falls back to experience-based stats when playerStats is empty', () => {
    const result = buildPlayerCardStats(null, [
      {
        name: 'TypeScript',
        startYear: 2020,
        color: '#3178c6',
        category: 'frontend',
        iconKey: 'FileTsIcon',
      },
      {
        name: 'React',
        startYear: 2021,
        color: '#61dafb',
        category: 'frontend',
        iconKey: 'ReactIcon',
      },
    ])

    expect(result.title).toBe('Anos por tecnologia')
    expect(result.stats).toHaveLength(2)
    expect(result.stats[0].label).toBe('TypeScript')
    expect(result.stats[0].valueLabel).toBe('6 anos')
    expect(result.overall).toBeNull()
  })

  it('uses level as percent when provided', () => {
    const result = buildPlayerCardStats(null, [
      {
        name: 'Go',
        startYear: 2024,
        color: '#00add8',
        category: 'backend',
        iconKey: 'GoIcon',
        level: 42,
      },
    ])

    expect(result.stats[0].percent).toBe(42)
  })

  it('limits experience stats to MAX_SKILLS (8)', () => {
    const experiences = Array.from({ length: 12 }, (_, i) => ({
      name: `Tech${i}`,
      startYear: 2010 + i,
      color: '#000',
      category: 'frontend' as const,
      iconKey: 'Icon',
    }))

    const result = buildPlayerCardStats(null, experiences)

    expect(result.stats).toHaveLength(8)
  })
})
