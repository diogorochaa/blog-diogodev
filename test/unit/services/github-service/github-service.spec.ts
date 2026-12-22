import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  buildGithubStats,
  GithubService,
} from '@/services/github-service/github-service'
import { profileFallback } from '@/services/github-service/github-service.constants'

describe('GithubService', () => {
  const fetchMock = vi.fn()

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.clearAllMocks()
  })

  it('returns profile when github responds with valid data', async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        avatar_url: 'https://github.com/avatar.png',
        name: 'Diogo Rocha',
        company: 'ACME',
        location: 'Brasil',
        bio: 'Bio',
        public_repos: 10,
        followers: 20,
      }),
    })

    const profile = await GithubService.getProfile()

    expect(profile.name).toBe('Diogo Rocha')
    expect(profile.public_repos).toBe(10)
  })

  it('accepts a GitHub profile whose display name is null', async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        avatar_url: 'https://github.com/avatar.png',
        name: null,
        company: null,
        location: 'Brasil',
        bio: null,
        public_repos: 4,
        followers: 2,
      }),
    })

    const profile = await GithubService.getProfile()

    expect(profile.name).toBe('')
    expect(profile.public_repos).toBe(4)
    expect(profile.location).toBe('Brasil')
  })

  it('returns fallback profile when github responds with invalid data', async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ invalid: true }),
    })

    const profile = await GithubService.getProfile()

    expect(profile).toEqual(profileFallback)
  })

  it('returns fallback profile when github request fails', async () => {
    fetchMock.mockRejectedValueOnce(new Error('network error'))

    const profile = await GithubService.getProfile()

    expect(profile).toEqual(profileFallback)
  })

  it('returns repos when github responds with valid data', async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => [
        {
          id: 1,
          name: 'repo-teste',
          description: 'descricao',
          html_url: 'https://github.com/diogorochaa/repo-teste',
          language: 'TypeScript',
          stargazers_count: 1,
          forks_count: 2,
        },
      ],
    })

    const repos = await GithubService.getRepos()

    expect(repos).toHaveLength(1)
    expect(repos[0].name).toBe('repo-teste')
  })

  it('honors an explicit repo limit above the default recent list', async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () =>
        Array.from({ length: 8 }, (_, index) => ({
          id: index + 1,
          name: `repo-${index + 1}`,
          description: null,
          html_url: `https://github.com/diogorochaa/repo-${index + 1}`,
          language: 'TypeScript',
          stargazers_count: 1,
          forks_count: 0,
        })),
    })

    const repos = await GithubService.getRepos(undefined, 8)

    expect(repos).toHaveLength(8)
  })

  it('returns empty repos when github request fails', async () => {
    fetchMock.mockRejectedValueOnce(new Error('network error'))

    const repos = await GithubService.getRepos()

    expect(repos).toEqual([])
  })

  it('aggregates stars, forks and languages ignoring forked repos', () => {
    const stats = buildGithubStats(
      {
        avatar_url: '',
        name: 'Diogo Rocha',
        company: null,
        location: null,
        bio: null,
        public_repos: 11,
        followers: 14,
      },
      [
        {
          id: 1,
          name: 'a',
          description: null,
          html_url: 'https://github.com/x/a',
          language: 'TypeScript',
          stargazers_count: 5,
          forks_count: 1,
        },
        {
          id: 2,
          name: 'b',
          description: null,
          html_url: 'https://github.com/x/b',
          language: 'TypeScript',
          stargazers_count: 2,
          forks_count: 0,
        },
        {
          id: 3,
          name: 'c',
          description: null,
          html_url: 'https://github.com/x/c',
          language: 'Python',
          stargazers_count: 1,
          forks_count: 0,
        },
        {
          id: 4,
          name: 'fork',
          description: null,
          html_url: 'https://github.com/x/fork',
          language: 'Go',
          stargazers_count: 100,
          forks_count: 100,
          fork: true,
        },
      ],
    )

    expect(stats).toEqual({
      isAvailable: true,
      publicRepos: 11,
      followers: 14,
      totalStars: 8,
      totalForks: 1,
      topLanguages: [
        { name: 'TypeScript', repos: 2 },
        { name: 'Python', repos: 1 },
      ],
    })
  })

  it('ignores unsafe github usernames and keeps requests on api.github.com', async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        avatar_url: 'https://avatars.githubusercontent.com/u/1',
        name: 'Diogo Rocha',
        company: null,
        location: null,
        bio: null,
        public_repos: 1,
        followers: 1,
      }),
    })

    await GithubService.getProfile('../evil')

    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.github.com/users/diogorochaa',
      expect.any(Object),
    )
    expect(GithubService.getProfileUrl('javascript:alert(1)')).toBe(
      'https://github.com/diogorochaa',
    )
  })

  it('treats an unexpected repo payload as an empty list', async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ invalid: true }),
    })

    await expect(GithubService.getRepos()).resolves.toEqual([])
  })

  it('counts missing stars and forks as zero and sorts equal languages', () => {
    const stats = buildGithubStats(null, [
      {
        id: 1,
        name: 'ruby',
        description: null,
        html_url: 'https://github.com/x/ruby',
        language: 'Ruby',
      } as never,
      {
        id: 2,
        name: 'python',
        description: null,
        html_url: 'https://github.com/x/python',
        language: 'Python',
        stargazers_count: 1,
        forks_count: 1,
      },
    ])

    expect(stats.totalStars).toBe(1)
    expect(stats.totalForks).toBe(1)
    expect(stats.topLanguages.map((item) => item.name)).toEqual([
      'Python',
      'Ruby',
    ])
  })

  it('flags stats as unavailable when the profile request fails', async () => {
    fetchMock.mockRejectedValue(new Error('network error'))

    const stats = await GithubService.getStats()

    expect(stats.isAvailable).toBe(false)
    expect(stats.publicRepos).toBe(0)
    expect(stats.topLanguages).toEqual([])
  })
})
