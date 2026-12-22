import { describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/player', () => ({
  getPlayerData: vi.fn().mockResolvedValue({ githubUsername: 'diogorochaa' }),
}))

vi.mock('@/services', () => ({
  GithubService: {
    getRepos: vi.fn().mockResolvedValue([{ name: 'repo' }]),
    getProfileUrl: vi.fn().mockReturnValue('https://github.com/diogorochaa'),
  },
  PortfolioService: {
    getProjects: vi.fn().mockResolvedValue([{ uid: 'blog' }]),
  },
}))

describe('projects.data', () => {
  it('loads projects, repos and the GitHub profile URL', async () => {
    const { getProjectsPageData, projectsMetadata } =
      await import('@/app/projects/projects.data')

    expect(projectsMetadata.title).toBeTruthy()
    await expect(getProjectsPageData()).resolves.toMatchObject({
      githubUrl: 'https://github.com/diogorochaa',
    })
  })
})
