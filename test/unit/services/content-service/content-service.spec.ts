import { describe, expect, it } from 'vitest'

import {
  mapAboutContent,
  mapHomeContent,
  mapPageContent,
  selectNavigationPages,
} from '@/services/content-service/content-service'

describe('ContentService mappers', () => {
  it('maps home singleton data with rich text subtitle', () => {
    const content = mapHomeContent({
      hero_badge: 'Blog técnico',
      title: 'Conteúdo editável',
      subtitle: [{ type: 'paragraph', text: 'Texto do Prismic', spans: [] }],
      description: 'Descrição SEO',
      featured_posts_limit: 4,
      og_title: 'OG Home',
      og_description: 'Descrição OG',
    })

    expect(content).toEqual({
      heroBadge: 'Blog técnico',
      title: 'Conteúdo editável',
      subtitle: 'Texto do Prismic',
      description: 'Descrição SEO',
      featuredPostsLimit: 4,
      slices: [],
      ogTitle: 'OG Home',
      ogDescription: 'Descrição OG',
    })
  })

  it('normalizes empty home content without local fallbacks', () => {
    const content = mapHomeContent({
      title: '',
      featured_posts_limit: 0,
    })

    expect(content.title).toBe('')
    expect(content.featuredPostsLimit).toBe(1)
    expect(content.slices).toEqual([])
    expect(content.subtitle).toBe('')
  })

  it('defaults the featured posts limit when the CMS omits it', () => {
    expect(mapHomeContent({}).featuredPostsLimit).toBe(10)
  })

  it('maps about singleton data and sanitizes invalid experience values', () => {
    const content = mapAboutContent({
      title: 'Sobre',
      greeting: 'Oi',
      intro: [{ type: 'paragraph', text: 'Intro editável', spans: [] }],
      experiences: [
        {
          name: 'TypeScript',
          start_year: 2020,
          category: 'frontend',
          icon_key: 'FileTsIcon',
          color: '#3178c6',
        },
        {
          name: 'Inválido',
          start_year: 'abc',
          category: 'mobile',
          icon_key: 'RocketLaunchIcon',
          color: 'blue',
        },
      ],
    })

    expect(content.title).toBe('Sobre')
    expect(content.greeting).toBe('Oi')
    expect(content.intro).toBe('Intro editável')
    expect(content.slices).toEqual([])
    expect(content.experiences[0]).toEqual({
      name: 'TypeScript',
      startYear: 2020,
      category: 'frontend',
      iconKey: 'FileTsIcon',
      color: '#3178c6',
    })
    expect(content.experiences[1]).toEqual({
      name: 'Inválido',
      startYear: new Date().getFullYear(),
      category: 'frontend',
      iconKey: 'RocketLaunchIcon',
      color: '#22d3ee',
    })
  })

  it('maps the remaining about fields and experience fallbacks', () => {
    const content = mapAboutContent({
      title: 'Sobre',
      greeting: 'Oi',
      avatar_alt: 'Foto',
      repos_label: 'Repos',
      followers_label: 'Seguidores',
      experience_heading: 'Experiencia',
      experience_description: 'Descricao',
      projects_heading: 'Projetos',
      empty_projects_text: 'Vazio',
      github_link_label: 'GitHub',
      seo_title: 'SEO',
      seo_description: 'SEO desc',
      og_title: 'OG',
      og_description: 'OG desc',
      experiences: [
        {
          name: 'Node',
          category: 'backend',
          color: '  #0af  ',
        },
        {
          name: 'Sem icone',
          category: 12 as never,
          color: '#ggghhh',
        },
      ],
    })

    expect(content).toMatchObject({
      avatarAlt: 'Foto',
      reposLabel: 'Repos',
      followersLabel: 'Seguidores',
      experienceHeading: 'Experiencia',
      experienceDescription: 'Descricao',
      projectsHeading: 'Projetos',
      emptyProjectsText: 'Vazio',
      githubLinkLabel: 'GitHub',
      seoTitle: 'SEO',
      seoDescription: 'SEO desc',
      ogTitle: 'OG',
      ogDescription: 'OG desc',
    })
    expect(content.experiences[0]).toEqual({
      name: 'Node',
      startYear: new Date().getFullYear(),
      category: 'backend',
      iconKey: 'CodeIcon',
      color: '#0af',
    })
    expect(content.experiences[1]).toMatchObject({
      name: 'Sem icone',
      category: 'frontend',
      iconKey: 'CodeIcon',
      color: '#22d3ee',
    })
  })

  it('rejects hex colors with extra characters', () => {
    const content = mapAboutContent({
      experiences: [
        { name: 'Prefixo', color: 'x#22d3ee' },
        { name: 'Sufixo', color: '#22d3ee00' },
      ],
    })

    expect(content.experiences.map((item) => item.color)).toEqual([
      '#22d3ee',
      '#22d3ee',
    ])
  })

  it('maps page data with safe navigation and footer defaults', () => {
    const content = mapPageContent('labs', {
      title: 'Labs',
      description: 'Experimentos do blog',
      show_in_header: true,
      nav_label: '',
      nav_order: 2.9,
      show_in_footer: 'yes',
      footer_label: 'Rodapé Labs',
      footer_order: '3',
      slices: [{ slice_type: 'rich_text_section' }, { invalid: true }] as never,
    })

    expect(content).toEqual({
      uid: 'labs',
      title: 'Labs',
      description: 'Experimentos do blog',
      showInHeader: true,
      navLabel: 'Labs',
      navOrder: 2,
      showInFooter: false,
      footerLabel: 'Rodapé Labs',
      footerOrder: 3,
      slices: [{ slice_type: 'rich_text_section' }],
    })
  })

  it('filters inactive experiences from about content', () => {
    const content = mapAboutContent({
      experiences: [
        { name: 'Active', start_year: 2020, active: true },
        { name: 'Inactive', start_year: 2020, active: false },
        { name: '', start_year: 2020, active: true },
      ],
    })

    expect(content.experiences).toHaveLength(1)
    expect(content.experiences[0].name).toBe('Active')
  })

  it('handles empty experiences array', () => {
    const content = mapAboutContent({ experiences: [] })
    expect(content.experiences).toEqual([])
  })

  it('handles non-array experiences', () => {
    const content = mapAboutContent({
      experiences: 'invalid' as never,
    })
    expect(content.experiences).toEqual([])
  })

  it('clamps experience level to 0-99 range', () => {
    const content = mapAboutContent({
      experiences: [
        { name: 'High', start_year: 2020, level: 150 },
        { name: 'Low', start_year: 2020, level: -10 },
      ],
    })

    expect(content.experiences[0].level).toBe(99)
    expect(content.experiences[1].level).toBe(0)
  })

  it('maps page content without data using safe defaults', () => {
    const content = mapPageContent('test-uid')

    expect(content.uid).toBe('test-uid')
    expect(content.title).toBe('Página')
    expect(content.navLabel).toBe('Página')
    expect(content.showInHeader).toBe(false)
    expect(content.showInFooter).toBe(false)
    expect(content.slices).toEqual([])
  })

  it('truncates nav and footer order to integers', () => {
    const content = mapPageContent('p', {
      title: 'T',
      nav_order: 2.7,
      footer_order: 3.1,
    })

    expect(content.navOrder).toBe(2)
    expect(content.footerOrder).toBe(3)
  })

  it('defaults navigation order when the CMS omits it', () => {
    const content = mapPageContent('p', { title: 'T' })

    expect(content.navOrder).toBe(100)
    expect(content.footerOrder).toBe(100)
  })

  it('filters non-slice objects from slices array', () => {
    const content = mapHomeContent({
      slices: [
        { slice_type: 'valid' },
        null,
        42,
        'string',
        { no_type: true },
      ] as never,
    })

    expect(content.slices).toHaveLength(1)
    expect(content.slices[0]).toEqual({ slice_type: 'valid' })
  })

  it('selects visible navigation pages sorted by order and label', () => {
    const pages = [
      mapPageContent('hidden', {
        title: 'Hidden',
        show_in_header: false,
        nav_order: 1,
      }),
      mapPageContent('zeta', {
        title: 'Zeta',
        show_in_header: true,
        nav_order: 2,
      }),
      mapPageContent('alpha', {
        title: 'Alpha',
        show_in_header: true,
        nav_order: 2,
      }),
      mapPageContent('', {
        title: 'Empty UID',
        show_in_header: true,
        nav_order: 0,
      }),
    ]

    const visiblePages = selectNavigationPages(pages, {
      isVisible: (page) => page.showInHeader,
      getLabel: (page) => page.navLabel,
      getOrder: (page) => page.navOrder,
    })

    expect(visiblePages.map((page) => page.uid)).toEqual(['alpha', 'zeta'])
  })

  it('sorts by navigation order before the label', () => {
    const pages = [
      mapPageContent('alpha', {
        title: 'Alpha',
        nav_label: 'Alpha',
        show_in_header: true,
        nav_order: 2,
      }),
      mapPageContent('zeta', {
        title: 'Zeta',
        nav_label: 'Zeta',
        show_in_header: true,
        nav_order: 1,
      }),
    ]

    const visiblePages = selectNavigationPages(pages, {
      isVisible: (page) => page.showInHeader,
      getLabel: (page) => page.navLabel,
      getOrder: (page) => page.navOrder,
    })

    expect(visiblePages.map((page) => page.uid)).toEqual(['zeta', 'alpha'])
  })
})
