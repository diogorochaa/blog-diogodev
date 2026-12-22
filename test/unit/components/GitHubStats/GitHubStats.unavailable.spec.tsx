import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

vi.mock('@/services', () => ({
  GithubService: {
    getStats: vi.fn().mockResolvedValue({
      isAvailable: false,
      publicRepos: 0,
      followers: 0,
      totalStars: 0,
      totalForks: 0,
      topLanguages: [],
    }),
    getProfileUrl: () => 'https://github.com/diogorochaa',
  },
}))

describe('GitHubStats unavailable', () => {
  it('shows the fallback when GitHub cannot be reached', async () => {
    const { GitHubStats } = await import('@/components/GitHubStats/GitHubStats')
    const ui = await GitHubStats({ username: 'diogorochaa' })
    render(ui)

    expect(screen.getByText('Sem sinal do GitHub')).toBeInTheDocument()
  })
})
