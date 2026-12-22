import { render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { SliceRenderer } from '@/components/SliceRenderer/SliceRenderer'
import type { BlogPost } from '@/models'
import type { PrismicSlice } from '@/slices/slice.types'

const serviceMocks = vi.hoisted(() => ({
  getList: vi.fn(),
  getProfile: vi.fn(),
  getRepos: vi.fn(),
  getProfileUrl: vi.fn((user?: string) =>
    user ? `https://github.com/${user}` : 'https://github.com/diogorochaa',
  ),
}))

const playerMocks = vi.hoisted(() => ({
  getPlayerData: vi.fn(),
}))

vi.mock('@/lib/player', () => ({
  getPlayerData: playerMocks.getPlayerData,
}))

vi.mock('@/services', () => ({
  GithubService: {
    getProfile: serviceMocks.getProfile,
    getRepos: serviceMocks.getRepos,
    getProfileUrl: serviceMocks.getProfileUrl,
  },
  PostService: {
    getList: serviceMocks.getList,
  },
}))

vi.mock('@/slices', () => ({
  components: {
    about_intro_stats: () => <section>About intro</section>,
    card_grid: () => <section>Card grid</section>,
    github_projects: ({ repos }: { repos: Array<{ name: string }> }) => (
      <section>{repos.map((repo) => repo.name).join(', ')}</section>
    ),
    posts_feed: ({ posts }: { posts: BlogPost[] }) => (
      <section>
        {posts.map((post) => (
          <span key={post.slug}>{post.frontmatter.title}</span>
        ))}
      </section>
    ),
    profile_hero: () => <section>Profile hero</section>,
    recommended_posts: ({ posts }: { posts: BlogPost[] }) => (
      <section>
        {posts.map((post) => (
          <span key={post.slug}>{post.frontmatter.title}</span>
        ))}
      </section>
    ),
    rich_text_section: () => <section>Rich text</section>,
    table_section: () => <section>Table section</section>,
    technical_experience: () => <section>Technical experience</section>,
  },
}))

const makePost = (slug: string, title: string, tags: string[]): BlogPost => ({
  slug,
  readingTime: 3,
  body: [{ type: 'paragraph', text: title, spans: [] }],
  frontmatter: {
    title,
    description: `${title} description`,
    date: '2026-01-01',
    tags,
  },
})

describe('SliceRenderer', () => {
  beforeEach(() => {
    playerMocks.getPlayerData.mockResolvedValue({
      githubUsername: 'octocat',
      github: {
        avatar_url: '',
        name: 'Octocat',
        company: null,
        location: null,
        bio: null,
        public_repos: 2,
        followers: 3,
      },
    })
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  it('returns null for empty slices', async () => {
    expect(await SliceRenderer({ slices: [] })).toBeNull()
  })

  it('renders editorial slices without fetching dynamic services', async () => {
    const slices: PrismicSlice[] = [
      { slice_type: 'rich_text_section' },
      { slice_type: 'table_section' },
    ]

    render(await SliceRenderer({ slices }))

    expect(screen.getByText('Rich text')).toBeInTheDocument()
    expect(screen.getByText('Table section')).toBeInTheDocument()
    expect(serviceMocks.getList).not.toHaveBeenCalled()
    expect(serviceMocks.getProfile).not.toHaveBeenCalled()
    expect(serviceMocks.getRepos).not.toHaveBeenCalled()
    expect(playerMocks.getPlayerData).not.toHaveBeenCalled()
  })

  it('filters post slices by tag ignoring case and respects limit', async () => {
    serviceMocks.getList.mockResolvedValue([
      makePost('react-a', 'React A', ['React']),
      makePost('node', 'Node', ['Node']),
      makePost('react-b', 'React B', ['react']),
    ])
    const slices: PrismicSlice[] = [
      {
        slice_type: 'posts_feed',
        primary: {
          source: 'tag',
          tag: 'REACT',
          limit: 1,
        },
      },
    ]

    render(await SliceRenderer({ slices }))

    expect(screen.getByText('React A')).toBeInTheDocument()
    expect(screen.queryByText('React B')).not.toBeInTheDocument()
    expect(screen.queryByText('Node')).not.toBeInTheDocument()
    expect(serviceMocks.getList).toHaveBeenCalledOnce()
  })

  it('uses provided repos without fetching GitHub repos again', async () => {
    const slices: PrismicSlice[] = [
      {
        slice_type: 'github_projects',
        primary: {
          max_projects: 1,
        },
      },
    ]

    render(
      await SliceRenderer({
        slices,
        repos: [
          {
            id: 1,
            name: 'repo-a',
            description: null,
            html_url: 'https://github.com/a',
            language: 'TypeScript',
            stargazers_count: 1,
            forks_count: 0,
          },
          {
            id: 2,
            name: 'repo-b',
            description: null,
            html_url: 'https://github.com/b',
            language: 'TypeScript',
            stargazers_count: 1,
            forks_count: 0,
          },
        ],
      }),
    )

    expect(screen.getByText('repo-a')).toBeInTheDocument()
    expect(screen.queryByText('repo-b')).not.toBeInTheDocument()
    expect(serviceMocks.getRepos).not.toHaveBeenCalled()
    expect(playerMocks.getPlayerData).toHaveBeenCalledOnce()
  })

  it('loads GitHub repos for the profile username and CMS limit', async () => {
    serviceMocks.getRepos.mockResolvedValue([
      {
        id: 1,
        name: 'repo-a',
        description: null,
        html_url: 'https://github.com/octocat/repo-a',
        language: 'TypeScript',
        stargazers_count: 1,
        forks_count: 0,
      },
    ])

    render(
      await SliceRenderer({
        slices: [
          {
            slice_type: 'github_projects',
            primary: {
              max_projects: 8,
            },
          },
        ],
      }),
    )

    expect(serviceMocks.getRepos).toHaveBeenCalledWith('octocat', 8)
    expect(screen.getByText('repo-a')).toBeInTheDocument()
  })

  it('renders the remaining slice types and ignores unknown ones', async () => {
    const slices: PrismicSlice[] = [
      { slice_type: 'profile_hero' },
      { slice_type: 'card_grid' },
      { slice_type: 'about_intro_stats' },
      { slice_type: 'technical_experience' },
      { slice_type: 'recommended_posts' },
      { slice_type: 'desconhecido' },
    ]

    render(
      await SliceRenderer({
        slices,
        profile: {
          avatar_url: '',
          name: 'Octocat',
          company: null,
          location: null,
          bio: null,
          public_repos: 1,
          followers: 1,
        },
        posts: [makePost('rate', 'Rate Limiting', ['backend'])],
      }),
    )

    expect(screen.getByText('Profile hero')).toBeInTheDocument()
    expect(screen.getByText('Card grid')).toBeInTheDocument()
    expect(screen.getByText('About intro')).toBeInTheDocument()
    expect(screen.getByText('Technical experience')).toBeInTheDocument()
    expect(screen.getByText('Rate Limiting')).toBeInTheDocument()
    expect(serviceMocks.getList).not.toHaveBeenCalled()
    expect(playerMocks.getPlayerData).not.toHaveBeenCalled()
  })
})
