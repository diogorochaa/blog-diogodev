import type { RichTextField } from '@prismicio/client'
import {
  act,
  fireEvent,
  render,
  renderHook,
  screen,
} from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { AboutPageContent } from '@/app/about/AboutPageContent'
import { ProjectPageContent } from '@/app/projects/[uid]/ProjectPageContent'
import { AcademicRecord } from '@/components/AcademicRecord'
import { HeaderSearch } from '@/components/HeaderSearch'
import { useHeaderSearch } from '@/components/HeaderSearch/use-header-search'
import { RichText } from '@/components/RichText'
import { RichImage } from '@/components/RichText/components/RichImage'
import type { AboutContent, Project } from '@/models'

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
}))

vi.mock('@/components/SliceRenderer', () => ({
  SliceRenderer: () => <div>Slices</div>,
}))

const identity = {
  name: 'Diogo',
  role: 'Dev',
  specialties: [],
  location: 'Brasil',
  avatarUrl: '',
  avatarAlt: '',
  shirtNumber: null,
  position: '',
  playStyle: '',
  formation: '',
  links: [
    { kind: 'github' as const, label: 'GitHub', href: 'https://github.com/x' },
    { kind: 'email' as const, label: 'Email', href: 'mailto:a@b.c' },
  ],
}

const aboutContent: AboutContent = {
  title: 'Sobre',
  greeting: 'Olá',
  intro: 'Primeiro parágrafo\n\nSegundo parágrafo',
  avatarAlt: '',
  reposLabel: 'Repos',
  followersLabel: 'Seguidores',
  experienceHeading: 'Experiência',
  experienceDescription: '',
  projectsHeading: 'Projetos',
  emptyProjectsText: 'Sem repositórios',
  githubLinkLabel: 'GitHub',
  seoTitle: '',
  seoDescription: '',
  ogTitle: '',
  ogDescription: '',
  experiences: [],
  slices: [],
}

const personJsonLd = {
  '@context': 'https://schema.org' as const,
  '@type': 'Person' as const,
  name: 'Diogo',
  url: 'https://example.com',
  sameAs: [],
  jobTitle: 'Dev',
  description: 'Bio',
  address: {
    '@type': 'PostalAddress' as const,
    addressCountry: 'BR' as const,
    addressLocality: 'Brasil',
  },
}

describe('branch fill', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  it('renders the remaining rich text branches', () => {
    render(<RichText />)
    render(
      <RichText
        headingIdsInOrder={['um', 'dois']}
        field={
          [
            { type: 'heading1', text: 'Um', spans: [] },
            { type: 'heading3', text: 'Dois', spans: [] },
            { type: 'heading6', text: 'Seis', spans: [] },
            {
              type: 'paragraph',
              text: 'interno externo codigo outro',
              spans: [
                {
                  type: 'hyperlink',
                  start: 0,
                  end: 7,
                  data: { link_type: 'Web', url: '/blog' },
                },
                {
                  type: 'hyperlink',
                  start: 8,
                  end: 15,
                  data: { link_type: 'Web', url: 'https://example.com' },
                },
                {
                  type: 'label',
                  start: 16,
                  end: 22,
                  data: { label: 'codespan' },
                },
                { type: 'label', start: 23, end: 28, data: { label: 'outro' } },
                { type: 'em', start: 0, end: 7 },
              ],
            },
            {
              type: 'paragraph',
              text: 'nota',
              spans: [
                { type: 'label', start: 0, end: 4, data: { label: 'note' } },
              ],
            },
            { type: 'list-item', text: 'Item', spans: [] },
            { type: 'o-list-item', text: 'Passo', spans: [] },
            { type: 'preformatted', text: 'code', spans: [] },
            {
              type: 'image',
              url: 'https://images.prismic.io/blog/foto.png',
              alt: null,
              linkTo: { link_type: 'Web', url: '/about' },
            },
            {
              type: 'table',
              data: {
                head: {
                  rows: [
                    {
                      cells: [
                        {
                          content: [
                            { type: 'paragraph', text: 'H', spans: [] },
                          ],
                        },
                      ],
                    },
                  ],
                },
                body: { rows: [{ cells: [{}] }] },
              },
            },
            {
              type: 'paragraph',
              text: 'sem tabela\nso uma linha',
              spans: [],
            },
            {
              type: 'paragraph',
              text: '| a | b |\n| --- | --- |\n| 1 |',
              spans: [],
            },
          ] as unknown as RichTextField
        }
      />,
    )

    expect(screen.getByText('Um')).toBeInTheDocument()
    expect(screen.getByText('code')).toBeInTheDocument()
  })

  it('renders about and project pages in sparse and filled states', () => {
    const github = {
      avatar_url: '',
      name: 'Diogo',
      company: null,
      location: 'Brasil',
      bio: '',
      public_repos: 1,
      followers: 1,
    }

    render(
      <AboutPageContent
        aboutContent={aboutContent}
        personJsonLd={personJsonLd}
        profile={null}
        github={github}
        identity={{ ...identity, links: [] }}
        repos={[]}
        githubUrl="https://github.com/diogorochaa"
      />,
    )
    expect(screen.getByText('Sem repositórios')).toBeInTheDocument()

    render(
      <AboutPageContent
        aboutContent={{
          ...aboutContent,
          experiences: [
            {
              name: 'React',
              startYear: 2020,
              color: '#fff',
              category: 'frontend',
              iconKey: 'AtomIcon',
            },
          ],
          slices: [
            { slice_type: 'card_grid', primary: {}, items: [] } as never,
          ],
        }}
        personJsonLd={personJsonLd}
        profile={
          {
            bio: [{ type: 'paragraph', text: 'Bio CMS', spans: [] }],
            goals: [{ type: 'paragraph', text: 'Meta', spans: [] }],
            currentlyStudying: ['Arquitetura'],
            education: [
              {
                level: 'Graduação',
                course: 'SI',
                institution: 'UF',
                location: 'BR',
                startYear: 2018,
                endYear: 2022,
                inProgress: false,
              },
            ],
          } as never
        }
        github={github}
        identity={identity}
        repos={[
          {
            id: 1,
            name: 'repo',
            description: 'Repo',
            html_url: 'https://github.com/diogorochaa/repo',
            language: 'TS',
            stargazers_count: 1,
            forks_count: 0,
          },
        ]}
        githubUrl="https://github.com/diogorochaa"
      />,
    )
    expect(screen.getByText('Bio CMS')).toBeInTheDocument()
    expect(screen.getByText('Formação e treino')).toBeInTheDocument()

    const sparse: Project = {
      uid: 'api',
      title: 'API',
      shortDescription: '',
      description: [],
      coverImage: {} as Project['coverImage'],
      gallery: [],
      status: 'archived',
      featured: false,
      order: 2,
      category: '',
      technologies: [],
      githubUrl: '',
      demoUrl: '',
      problem: [],
      solution: [],
      architecture: [],
      technicalDecisions: [],
      technicalChallenges: [],
      learnings: [],
    }

    render(
      <ProjectPageContent
        project={sparse}
        projectJsonLd={{ '@type': 'CreativeWork' } as never}
      />,
    )
    expect(screen.getByText('Arquivado')).toBeInTheDocument()
  })

  it('covers academic record periods and rich image links', () => {
    render(
      <AcademicRecord
        items={[
          {
            level: 'Graduação',
            course: '',
            institution: '',
            location: '',
            startYear: null,
            endYear: null,
            inProgress: true,
          },
          {
            level: 'MBA',
            course: 'Gestão',
            institution: 'FGV',
            location: '',
            startYear: 2020,
            endYear: null,
            inProgress: true,
          },
          {
            level: 'Curso livre',
            course: 'Git',
            institution: '',
            location: 'Online',
            startYear: 2021,
            endYear: 2021,
            inProgress: false,
          },
        ]}
      />,
    )
    expect(screen.getAllByText('Em andamento').length).toBeGreaterThan(0)
    expect(screen.getByText('Concluído em 2021')).toBeInTheDocument()

    render(
      <RichImage
        url="https://images.prismic.io/blog/foto.png"
        alt="Foto"
        linkHref="/about"
      />,
    )
    expect(screen.getByRole('link')).toHaveAttribute('href', '/about')
  })

  it('handles search keyboard navigation and failed index loads', async () => {
    vi.useRealTimers()
    const onNavigate = vi.fn()
    const items = [
      {
        slug: 'a',
        title: 'Alpha um',
        description: 'alpha',
        tags: ['x'],
        date: '2026-01-01',
        readingTime: 1,
      },
      {
        slug: 'b',
        title: 'Alpha dois',
        description: 'alpha',
        tags: ['x'],
        date: '2026-01-02',
        readingTime: 1,
      },
    ]

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: false, json: async () => ({}) }),
    )

    const { result } = renderHook(() => useHeaderSearch({ items, onNavigate }))

    act(() => {
      result.current.setIsOpen(true)
      result.current.setQuery('alpha')
    })

    await vi.waitFor(() => {
      expect(result.current.results).toHaveLength(2)
    })

    const firstSlug = result.current.results[0]?.slug

    act(() => {
      result.current.handleKeyDown({
        key: 'ArrowDown',
        preventDefault: vi.fn(),
      } as never)
      result.current.handleKeyDown({
        key: 'ArrowUp',
        preventDefault: vi.fn(),
      } as never)
      result.current.handleKeyDown({
        key: 'Enter',
        preventDefault: vi.fn(),
      } as never)
    })

    expect(onNavigate).toHaveBeenCalledWith(firstSlug)

    render(<HeaderSearch items={items} />)
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true })
    fireEvent.keyDown(document, { key: 'Escape' })
  })
})
