import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { HomePageContent } from '@/app/HomePageContent'
import type { BlogPost } from '@/models'

vi.mock('@/components/GitHubStats', () => ({
  GitHubStats: () => <div>GitHub stats</div>,
  GitHubStatsSkeleton: () => <div>Carregando GitHub</div>,
}))

const post: BlogPost = {
  slug: 'rate-limiting',
  readingTime: 4,
  body: [],
  frontmatter: {
    title: 'Rate Limiting',
    description: 'Como limitar',
    date: '2026-01-02',
    tags: ['backend'],
  },
}

const identity = {
  name: 'Diogo',
  role: 'Dev',
  specialties: [],
  location: '',
  avatarUrl: '',
  avatarAlt: '',
  shirtNumber: 10,
  position: '',
  playStyle: '',
  formation: '',
  links: [],
}

const jsonLd = {
  websiteJsonLd: {
    '@context': 'https://schema.org' as const,
    '@type': 'WebSite' as const,
    name: 'Blog',
    url: 'https://example.com',
    inLanguage: 'pt-BR' as const,
    description: 'Blog',
  },
  blogJsonLd: {
    '@context': 'https://schema.org' as const,
    '@type': 'Blog' as const,
    name: 'Blog',
    url: 'https://example.com/blog',
    description: 'Blog',
    inLanguage: 'pt-BR' as const,
    blogPost: [],
  },
}

describe('HomePageContent', () => {
  it('renders the sparse home when optional sections are empty', () => {
    render(
      <HomePageContent
        {...jsonLd}
        homeContent={{
          heroBadge: '',
          title: 'Home',
          subtitle: '',
          description: '',
          featuredPostsLimit: 3,
          slices: [],
          ogTitle: '',
          ogDescription: '',
        }}
        identity={identity}
        profile={null}
        githubUsername="diogorochaa"
        playerCard={{ title: 'Atributos', stats: [], overall: null, note: '' }}
        currentSeason={null}
        featuredProjects={[]}
        friendlyRepos={[]}
        career={[]}
        careerOffset={0}
        trophies={[]}
        interests={[]}
        latestPosts={[]}
        totalPosts={0}
        topics={[]}
      />,
    )

    expect(screen.getByText('Ficha do jogador')).toBeInTheDocument()
  })

  it('renders filled home sections', () => {
    render(
      <HomePageContent
        {...jsonLd}
        homeContent={{
          heroBadge: 'Blog',
          title: 'Home',
          subtitle: 'Texto',
          description: 'Desc',
          featuredPostsLimit: 3,
          slices: [],
          ogTitle: '',
          ogDescription: '',
        }}
        identity={identity}
        githubUsername="diogorochaa"
        profile={
          {
            currentlyStudying: ['Arquitetura'],
            education: [
              {
                level: 'Graduação',
                course: 'SI',
                institution: 'UF',
                location: 'BR',
                startYear: 2018,
                endYear: 2022,
              },
            ],
            tactics: [{ line: 'ataque', label: 'Frontend', detail: 'Next' }],
            tacticsTitle: 'Quadro',
            tacticsDescription: 'Como jogo',
            tacticsPrinciples: ['Testar'],
          } as never
        }
        playerCard={{
          title: 'Atributos',
          stats: [{ label: 'Backend', valueLabel: '90', percent: 90 }],
          overall: 88,
          note: '',
        }}
        currentSeason={{
          id: '1',
          company: 'ACME',
          role: 'Engineer',
          stageLabel: '',
          startDate: '2022-01-01',
          endDate: '',
          isCurrent: true,
          description: [],
          responsibilities: [],
          highlights: [],
          technologies: ['TS'],
          order: 1,
        }}
        featuredProjects={[]}
        friendlyRepos={[
          {
            id: 1,
            name: 'repo',
            description: 'Repo',
            html_url: 'https://github.com/x/repo',
            language: 'TS',
            stargazers_count: 1,
            forks_count: 0,
          },
        ]}
        career={[
          {
            id: '1',
            company: 'ACME',
            role: 'Engineer',
            stageLabel: '',
            startDate: '2022-01-01',
            endDate: '',
            isCurrent: true,
            description: [],
            responsibilities: [],
            highlights: [],
            technologies: ['TS'],
            order: 1,
          },
        ]}
        careerOffset={0}
        trophies={[{ title: 'Artigos', value: 28 }]}
        interests={[
          {
            id: 'i1',
            title: 'Futebol',
            category: 'football',
            description: [],
            image: {} as never,
            order: 1,
          },
        ]}
        latestPosts={[post]}
        totalPosts={1}
        topics={[{ name: 'Backend', slug: 'backend', count: 1 }]}
      />,
    )

    expect(screen.getByText('Últimos artigos')).toBeInTheDocument()
    expect(screen.getByText('Trilhas por tema')).toBeInTheDocument()
    expect(screen.getByText('Sala de troféus')).toBeInTheDocument()
  })
})
