import { describe, expect, it } from 'vitest'

import {
  isActive,
  mapCareerEntry,
  mapInterest,
  mapProfileContent,
  mapProject,
  sortCareer,
  sortInterests,
  sortProjects,
} from '@/services/portfolio-service/portfolio-service.mappers'

describe('PortfolioService mappers', () => {
  it('maps profile data and drops invalid stats, links and tactics', () => {
    const profile = mapProfileContent({
      name: 'Diogo Rocha',
      role: 'Engenheiro de software',
      specialties: 'Fullstack · Arquitetura, IA',
      overall: 120,
      shirt_number: 10,
      player_stats: [
        { label: 'Backend', value: 94.4 },
        { label: '', value: 80 },
        { label: 'AI', value: null },
      ],
      tactics: [
        { line: 'ataque', label: 'Frontend', detail: 'Next.js' },
        { line: 'lateral', label: 'Backend', detail: '' },
        { line: 'defesa', label: '' },
      ],
      linkedin_url: 'javascript:alert(1)',
      instagram_url: { link_type: 'Web', url: 'https://instagram.com/x' },
      email: 'not-an-email',
    })

    expect(profile.specialties).toEqual(['Fullstack', 'Arquitetura', 'IA'])
    expect(profile.overall).toBe(99)
    expect(profile.shirtNumber).toBe(10)
    expect(profile.playerStats).toEqual([{ label: 'Backend', value: 94 }])
    expect(profile.tactics).toEqual([
      { line: 'ataque', label: 'Frontend', detail: 'Next.js' },
      { line: 'meio-campo', label: 'Backend', detail: '' },
    ])
    expect(profile.links.linkedin).toBe('')
    expect(profile.links.instagram).toBe('https://instagram.com/x')
    expect(profile.links.email).toBe('')
  })

  it('returns empty values for an empty profile without inventing data', () => {
    const profile = mapProfileContent({})

    expect(profile.name).toBe('')
    expect(profile.overall).toBeNull()
    expect(profile.shirtNumber).toBeNull()
    expect(profile.playerStats).toEqual([])
    expect(profile.trophies).toEqual([])
    expect(profile.education).toEqual([])
    expect(profile.avatar).toEqual({})
    expect(profile.links.github).toBe('')
    expect(profile.specialties).toEqual([])
  })

  it('maps trophies and drops entries without a title', () => {
    const profile = mapProfileContent({
      trophies: [
        { title: 'Campeao', description: 'Temporada', year: '2026' },
        { title: '', description: 'Ignorado', year: '2025' },
      ],
    })

    expect(profile.trophies).toEqual([
      { title: 'Campeao', description: 'Temporada', year: '2026' },
    ])
  })

  it('splits specialties on pipes and ignores empty segments', () => {
    const profile = mapProfileContent({
      specialties: 'Fullstack |  | IA',
    })

    expect(profile.specialties).toEqual(['Fullstack', 'IA'])
  })

  it('maps education, treating a missing end year as in progress', () => {
    const profile = mapProfileContent({
      education: [
        { level: 'Pós-graduação', institution: 'Instituição A' },
        {
          level: 'Desconhecido',
          course: 'Bacharelado X',
          start_year: 2018,
          end_year: 2024,
        },
        { level: 'MBA' },
      ],
    })

    expect(profile.education).toEqual([
      {
        level: 'Pós-graduação',
        course: '',
        institution: 'Instituição A',
        location: '',
        startYear: null,
        endYear: null,
        inProgress: true,
      },
      {
        level: 'Graduação',
        course: 'Bacharelado X',
        institution: '',
        location: '',
        startYear: 2018,
        endYear: 2024,
        inProgress: false,
      },
    ])
  })

  it('maps project data with safe defaults', () => {
    const project = mapProject('grazz-ia', {
      title: 'Grazz IA',
      status: 'unknown',
      technologies: [{ name: 'Python' }, { name: '' }, { name: 'Next.js' }],
      github_url: { link_type: 'Web', url: 'https://github.com/x/y' },
      gallery: [{ image: {}, caption: 'vazia' }],
    })

    expect(project.uid).toBe('grazz-ia')
    expect(project.status).toBe('in_progress')
    expect(project.technologies).toEqual(['Python', 'Next.js'])
    expect(project.githubUrl).toBe('https://github.com/x/y')
    expect(project.demoUrl).toBe('')
    expect(project.gallery).toEqual([])
    expect(project.featured).toBe(false)
  })

  it('keeps gallery images that have a URL', () => {
    const project = mapProject('galeria', {
      gallery: [
        {
          image: {
            url: 'https://images.prismic.io/blog/capa.png',
            alt: 'Capa',
            dimensions: { width: 10, height: 10 },
          },
          caption: 'Capa',
        },
        { image: {}, caption: 'vazia' },
      ],
    })

    expect(project.gallery).toEqual([
      {
        image: {
          url: 'https://images.prismic.io/blog/capa.png',
          alt: 'Capa',
          dimensions: { width: 10, height: 10 },
        },
        caption: 'Capa',
      },
    ])
  })

  it('sorts projects by order, then title', () => {
    const sorted = sortProjects([
      mapProject('c', { title: 'C' }),
      mapProject('b', { title: 'B', order: 2 }),
      mapProject('a', { title: 'A', order: 1 }),
    ])

    expect(sorted.map((project) => project.uid)).toEqual(['a', 'b', 'c'])
  })

  it('sorts projects without order by title', () => {
    const sorted = sortProjects([
      mapProject('zeta', { title: 'Zeta' }),
      mapProject('alpha', { title: 'Alpha' }),
    ])

    expect(sorted.map((project) => project.uid)).toEqual(['alpha', 'zeta'])
  })

  it('marks career entries without end date as the current season', () => {
    const current = mapCareerEntry('1', {
      company: 'ACME',
      start_date: '2024-01-01',
    })
    const past = mapCareerEntry('2', {
      company: 'Old Co',
      start_date: '2020-03-01',
      end_date: '2023-12-31',
    })

    expect(current.isCurrent).toBe(true)
    expect(past.isCurrent).toBe(false)
    expect(sortCareer([current, past]).map((entry) => entry.id)).toEqual([
      '2',
      '1',
    ])
  })

  it('falls back to a known interest category', () => {
    const interest = mapInterest('1', { title: 'Cozinha', category: 'chef' })

    expect(interest.category).toBe('technology')
  })

  it('sorts interests by order then category index', () => {
    const interests = [
      mapInterest('3', { title: 'C', category: 'sports' }),
      mapInterest('2', { title: 'B', category: 'technology', order: 1 }),
      mapInterest('1', { title: 'A', category: 'music' }),
    ]

    const sorted = sortInterests(interests)
    expect(sorted.map((i) => i.id)).toEqual(['2', '3', '1'])
  })

  it('keeps category order when interests have no explicit order', () => {
    const interests = [
      mapInterest('tech', { title: 'Tech', category: 'technology' }),
      mapInterest('ball', { title: 'Bola', category: 'football' }),
    ]

    expect(sortInterests(interests).map((interest) => interest.id)).toEqual([
      'ball',
      'tech',
    ])
  })

  it('isActive defaults to true when field is missing', () => {
    expect(isActive({})).toBe(true)
    expect(isActive({ active: true })).toBe(true)
    expect(isActive({ active: false })).toBe(false)
  })

  it('maps project with empty title to uid as fallback', () => {
    const project = mapProject('my-uid', { title: '' })

    expect(project.title).toBe('my-uid')
  })

  it('maps career entry with highlights and technologies', () => {
    const entry = mapCareerEntry('1', {
      company: 'Corp',
      role: 'Dev',
      start_date: '2023-06-01',
      highlights: [{ text: 'feat A' }, { text: '' }],
      technologies: [{ name: 'TS' }, { name: 'Go' }],
    })

    expect(entry.highlights).toEqual(['feat A'])
    expect(entry.technologies).toEqual(['TS', 'Go'])
  })

  it('validates github username format', () => {
    const valid = mapProfileContent({ github_username: 'diogorocha' })
    expect(valid.githubUsername).toBe('diogorocha')

    const hyphenated = mapProfileContent({ github_username: 'diogo-rocha' })
    expect(hyphenated.githubUsername).toBe('diogo-rocha')

    const invalid = mapProfileContent({ github_username: '-invalid' })
    expect(invalid.githubUsername).toBe('')

    const trailingHyphen = mapProfileContent({ github_username: 'invalid-' })
    expect(trailingHyphen.githubUsername).toBe('')

    const doubleHyphen = mapProfileContent({ github_username: 'diogo--rocha' })
    expect(doubleHyphen.githubUsername).toBe('')

    const tooLong = mapProfileContent({ github_username: 'a'.repeat(40) })
    expect(tooLong.githubUsername).toBe('')
  })

  it('handles profile with valid email', () => {
    const profile = mapProfileContent({ email: 'a@b.co' })
    expect(profile.links.email).toBe('a@b.co')
  })

  it('rejects emails with a prefix, suffix or missing domain', () => {
    expect(
      mapProfileContent({ email: 'contato test@example.com' }).links.email,
    ).toBe('')
    expect(
      mapProfileContent({ email: 'test@example.com extra' }).links.email,
    ).toBe('')
    expect(mapProfileContent({ email: 'test@example' }).links.email).toBe('')
    expect(mapProfileContent({ email: 'test@localhost' }).links.email).toBe('')
  })
})
