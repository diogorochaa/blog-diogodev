import { describe, expect, it, vi } from 'vitest'

import type { Project } from '@/models'

vi.mock('@/services', () => ({
  PortfolioService: {
    getProjectUIDs: vi.fn().mockResolvedValue(['blog']),
    getProjectByUID: vi.fn().mockResolvedValue({ uid: 'blog' }),
  },
}))

const project: Project = {
  uid: 'blog',
  title: 'Blog',
  shortDescription: '',
  description: [],
  coverImage: {} as Project['coverImage'],
  gallery: [],
  status: 'completed',
  featured: true,
  order: 1,
  category: '',
  technologies: ['Next.js'],
  githubUrl: 'https://github.com/diogorochaa/blog',
  demoUrl: '',
  problem: [],
  solution: [],
  architecture: [],
  technicalDecisions: [],
  technicalChallenges: [],
  learnings: [],
}

describe('project.data', () => {
  it('builds params, metadata and JSON-LD for a project', async () => {
    const {
      buildProjectJsonLd,
      buildProjectMetadata,
      getProjectByUID,
      getProjectStaticParams,
    } = await import('@/app/projects/[uid]/project.data')

    await expect(getProjectStaticParams()).resolves.toEqual([{ uid: 'blog' }])
    await expect(getProjectByUID('blog')).resolves.toEqual({ uid: 'blog' })
    expect(buildProjectMetadata(project).description).toContain('Blog')
    expect(buildProjectJsonLd(project).codeRepository).toContain('github.com')
    expect(
      buildProjectMetadata({
        ...project,
        shortDescription: 'Resumo',
        coverImage: {
          url: 'https://images.prismic.io/blog/capa.png',
          alt: 'Capa',
        } as Project['coverImage'],
        githubUrl: '',
        category: 'Backend',
      }).title,
    ).toBe('Blog')
    expect(
      buildProjectJsonLd({
        ...project,
        coverImage: {
          url: 'https://images.prismic.io/blog/capa.png',
        } as Project['coverImage'],
      }).image,
    ).toContain('capa.png')
  })
})
