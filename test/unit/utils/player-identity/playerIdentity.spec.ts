import { describe, expect, it } from 'vitest'

import { mockProfile } from '@/storybook/mocks/portfolio'

import { buildPlayerIdentity } from '@/utils/player-identity/buildPlayerIdentity'
import { formatCareerPeriod } from '@/utils/player-identity/formatCareerPeriod'
import { getExperienceYears } from '@/utils/player-identity/getExperienceYears'

const github = {
  avatar_url: 'https://avatars.githubusercontent.com/u/1',
  name: 'Nome GitHub',
  company: null,
  location: 'Brasil',
  bio: null,
  public_repos: 1,
  followers: 1,
}

describe('buildPlayerIdentity', () => {
  it('uses GitHub data and fallback links while the profile is missing', () => {
    const identity = buildPlayerIdentity({
      profile: null,
      github,
      githubUrl: 'https://github.com/x',
      fallbackLinks: { linkedin: 'https://linkedin.com/in/x' },
    })

    expect(identity.name).toBe('Nome GitHub')
    expect(identity.avatarUrl).toBe(github.avatar_url)
    expect(identity.role).toBe('')
    expect(identity.specialties).toEqual([])
    expect(identity.location).toBe('Brasil')
    expect(identity.avatarAlt).toBe('Foto de Nome GitHub')
    expect(identity.shirtNumber).toBeNull()
    expect(identity.position).toBe('')
    expect(identity.playStyle).toBe('')
    expect(identity.formation).toBe('')
    expect(identity.links.map((link) => link.kind)).toEqual([
      'github',
      'linkedin',
    ])
    expect(identity.links.map((link) => link.label)).toEqual([
      'GitHub',
      'LinkedIn',
    ])
  })

  it('prefers Prismic profile data and links', () => {
    const identity = buildPlayerIdentity({
      profile: mockProfile,
      github,
      githubUrl: 'https://github.com/x',
      fallbackLinks: { instagram: 'https://instagram.com/fallback' },
    })

    expect(identity.name).toBe(mockProfile.name)
    expect(identity.role).toBe(mockProfile.role)
    expect(identity.specialties).toEqual(mockProfile.specialties)
    expect(identity.location).toBe(mockProfile.location)
    expect(identity.position).toBe(mockProfile.position)
    expect(identity.playStyle).toBe(mockProfile.playStyle)
    expect(identity.formation).toBe(mockProfile.formation)
    expect(identity.shirtNumber).toBe(10)
    expect(identity.links.map((link) => link.kind)).toEqual([
      'github',
      'linkedin',
    ])
  })

  it('falls back to GitHub when profile fields are empty', () => {
    const identity = buildPlayerIdentity({
      profile: {
        ...mockProfile,
        name: '',
        location: '',
        specialties: [],
        position: '',
        playStyle: '',
        formation: '',
        avatar: {},
        links: {
          github: '',
          linkedin: '',
          instagram: '',
          twitter: '',
          email: '',
        },
      },
      github,
      githubUrl: 'https://github.com/x',
      fallbackLinks: { instagram: 'https://instagram.com/fallback' },
    })

    expect(identity.name).toBe('Nome GitHub')
    expect(identity.location).toBe('Brasil')
    expect(identity.specialties).toEqual([])
    expect(identity.avatarUrl).toBe(github.avatar_url)
    expect(identity.avatarAlt).toBe('Foto de Nome GitHub')
    expect(identity.position).toBe('')
    expect(identity.playStyle).toBe('')
    expect(identity.formation).toBe('')
    expect(identity.links.map((link) => link.kind)).toEqual([
      'github',
      'instagram',
    ])
  })

  it('uses the profile avatar and alt text when they exist', () => {
    const identity = buildPlayerIdentity({
      profile: {
        ...mockProfile,
        avatar: {
          id: 'foto',
          url: 'https://images.prismic.io/blog/foto.png',
          alt: 'Retrato do jogador',
          dimensions: { width: 10, height: 10 },
          edit: { x: 0, y: 0, zoom: 1, background: 'transparent' },
          copyright: null,
        },
      },
      github,
      githubUrl: 'https://github.com/x',
      fallbackLinks: {},
    })

    expect(identity.avatarUrl).toBe('https://images.prismic.io/blog/foto.png')
    expect(identity.avatarAlt).toBe('Retrato do jogador')
  })

  it('builds social links from instagram, twitter or email alone', () => {
    const onlyEmail = buildPlayerIdentity({
      profile: {
        ...mockProfile,
        location: '',
        links: {
          github: '',
          linkedin: '',
          instagram: '',
          twitter: '',
          email: 'oi@example.com',
        },
      },
      github: { ...github, location: '' },
      githubUrl: 'https://github.com/x',
      fallbackLinks: {},
    })

    expect(onlyEmail.location).toBe('')
    expect(onlyEmail.links.map((link) => link.href)).toEqual([
      'https://github.com/x',
      'mailto:oi@example.com',
    ])

    const onlyInstagram = buildPlayerIdentity({
      profile: {
        ...mockProfile,
        links: {
          github: '',
          linkedin: '',
          instagram: 'https://instagram.com/x',
          twitter: '',
          email: '',
        },
      },
      github,
      githubUrl: 'https://github.com/x',
      fallbackLinks: {},
    })
    expect(onlyInstagram.links.map((link) => link.kind)).toContain('instagram')

    const onlyTwitter = buildPlayerIdentity({
      profile: {
        ...mockProfile,
        links: {
          github: '',
          linkedin: '',
          instagram: '',
          twitter: 'https://twitter.com/x',
          email: '',
        },
      },
      github,
      githubUrl: 'https://github.com/x',
      fallbackLinks: {},
    })
    expect(onlyTwitter.links.map((link) => link.kind)).toContain('twitter')
  })
})

describe('formatCareerPeriod', () => {
  it('formats past and current seasons', () => {
    expect(formatCareerPeriod('2020-01-01', '2022-12-31', false)).toBe(
      'jan 2020 — dez 2022',
    )
    expect(formatCareerPeriod('2024-03-01', '', true)).toBe('mar 2024 — atual')
    expect(formatCareerPeriod('', '', false)).toBe('')
  })
})

describe('getExperienceYears', () => {
  it('counts years since the earliest technology', () => {
    expect(
      getExperienceYears(
        [
          {
            name: 'A',
            startYear: 2018,
            color: '#fff',
            category: 'frontend',
            iconKey: 'Code',
          },
          {
            name: 'B',
            startYear: 2021,
            color: '#fff',
            category: 'backend',
            iconKey: 'Code',
          },
        ],
        2026,
      ),
    ).toBe(8)
    expect(getExperienceYears([], 2026)).toBe(0)
  })
})
