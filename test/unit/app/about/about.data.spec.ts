import { describe, expect, it, vi } from 'vitest'

vi.mock('@/services', () => ({
  ContentService: {
    getAboutContent: vi.fn().mockResolvedValue({
      seoTitle: 'Sobre',
      seoDescription: 'Bio',
      ogTitle: 'Sobre',
    }),
  },
  GithubService: {
    getRepos: vi.fn().mockResolvedValue([]),
    getProfileUrl: vi.fn().mockReturnValue('https://github.com/diogorochaa'),
  },
}))

vi.mock('@/lib/player', () => ({
  getPlayerData: vi.fn().mockResolvedValue({
    githubUsername: 'diogorochaa',
    identity: {
      name: 'Diogo Rocha',
      role: 'Dev',
      location: 'Brasil',
      links: [
        { kind: 'github', label: 'GitHub', href: 'https://github.com/x' },
      ],
    },
    github: { location: 'Brasil', bio: 'Bio GitHub' },
    profile: { bio: [] },
  }),
}))

describe('about.data', () => {
  it('builds about metadata, page data and person JSON-LD', async () => {
    const { buildAboutMetadata, buildPersonJsonLd, getAboutPageData } =
      await import('@/app/about/about.data')

    await expect(buildAboutMetadata()).resolves.toMatchObject({
      title: 'Sobre',
    })
    await expect(getAboutPageData()).resolves.toMatchObject({
      githubUrl: 'https://github.com/diogorochaa',
    })

    const jsonLd = buildPersonJsonLd({
      profile: { bio: [] } as never,
      github: { location: 'Brasil', bio: 'Bio GitHub' } as never,
      identity: {
        name: '',
        role: '',
        location: '',
        links: [
          { kind: 'github', label: 'GitHub', href: 'https://github.com/x' },
          { kind: 'email', label: 'Email', href: 'mailto:a@b.c' },
        ],
      } as never,
    })

    expect(jsonLd.name).toBe('Diogo Rocha')
    expect(jsonLd.sameAs).toEqual(['https://github.com/x'])
  })
})
