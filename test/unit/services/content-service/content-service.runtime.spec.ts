import * as prismic from '@prismicio/client'
import { afterEach, describe, expect, it, vi } from 'vitest'

const loadContentService = async ({
  hasConfig,
  getSingle,
  getByUID,
  getAllByType,
}: {
  hasConfig: boolean
  getSingle?: ReturnType<typeof vi.fn>
  getByUID?: ReturnType<typeof vi.fn>
  getAllByType?: ReturnType<typeof vi.fn>
}) => {
  vi.resetModules()

  vi.doMock('react', async () => {
    const actual = await vi.importActual<typeof import('react')>('react')
    return {
      ...actual,
      cache: <T extends (...args: unknown[]) => unknown>(fn: T) => fn,
    }
  })

  vi.doMock('@/prismicio', () => ({
    hasPrismicConfig: hasConfig,
    createClient: () => ({
      getSingle: getSingle ?? vi.fn(),
      getByUID: getByUID ?? vi.fn(),
      getAllByType: getAllByType ?? vi.fn(),
    }),
  }))

  return import('@/services/content-service/content-service')
}

describe('ContentService runtime', () => {
  afterEach(() => {
    vi.resetModules()
    vi.clearAllMocks()
  })

  it('loads and maps the home singleton', async () => {
    const getSingle = vi.fn().mockResolvedValue({
      data: { title: 'Home CMS', featured_posts_limit: 3 },
    })
    const { ContentService } = await loadContentService({
      hasConfig: true,
      getSingle,
    })

    await expect(ContentService.getHomeContent()).resolves.toMatchObject({
      title: 'Home CMS',
      featuredPostsLimit: 3,
    })
    expect(getSingle).toHaveBeenCalledWith('home')
  })

  it('throws a clear error when the home singleton is missing', async () => {
    const getSingle = vi
      .fn()
      .mockRejectedValue(new prismic.NotFoundError('missing', '', ''))
    const { ContentService } = await loadContentService({
      hasConfig: true,
      getSingle,
    })

    await expect(ContentService.getHomeContent()).rejects.toThrow(
      'Required Prismic singleton "home" was not found',
    )
  })

  it('rethrows unexpected home loading errors', async () => {
    const getSingle = vi.fn().mockRejectedValue(new Error('network down'))
    const { ContentService } = await loadContentService({
      hasConfig: true,
      getSingle,
    })

    await expect(ContentService.getHomeContent()).rejects.toThrow(
      'network down',
    )
  })

  it('loads and maps the about singleton', async () => {
    const getSingle = vi.fn().mockResolvedValue({
      data: { title: 'Sobre CMS' },
    })
    const { ContentService } = await loadContentService({
      hasConfig: true,
      getSingle,
    })

    await expect(ContentService.getAboutContent()).resolves.toMatchObject({
      title: 'Sobre CMS',
    })
    expect(getSingle).toHaveBeenCalledWith('about')
  })

  it('rethrows unexpected about loading errors', async () => {
    const getSingle = vi.fn().mockRejectedValue(new Error('about offline'))
    const { ContentService } = await loadContentService({
      hasConfig: true,
      getSingle,
    })

    await expect(ContentService.getAboutContent()).rejects.toThrow(
      'about offline',
    )
  })

  it('throws a clear error when the about singleton is missing', async () => {
    const getSingle = vi
      .fn()
      .mockRejectedValue(new prismic.NotFoundError('missing', '', ''))
    const { ContentService } = await loadContentService({
      hasConfig: true,
      getSingle,
    })

    await expect(ContentService.getAboutContent()).rejects.toThrow(
      'Required Prismic singleton "about" was not found',
    )
  })

  it('returns undefined when page documents are unavailable', async () => {
    const { ContentService } = await loadContentService({ hasConfig: false })

    await expect(ContentService.getPageByUID('labs')).resolves.toBeUndefined()
    await expect(ContentService.getPageUIDs()).resolves.toEqual([])
    await expect(ContentService.getHeaderPages()).resolves.toEqual([])
    await expect(ContentService.getFooterPages()).resolves.toEqual([])
  })

  it('returns undefined when the page type is missing in the CMS', async () => {
    const getByUID = vi.fn().mockRejectedValue(
      Object.assign(new Error('api_parsing_error'), {
        response: {
          message:
            "[function at(..)] unexpected field 'my.page.uid' on line:1 col:6",
        },
      }),
    )
    const { ContentService } = await loadContentService({
      hasConfig: true,
      getByUID,
    })

    await expect(ContentService.getPageByUID('labs')).resolves.toBeUndefined()
  })

  it('rethrows unexpected page loading errors', async () => {
    const getByUID = vi.fn().mockRejectedValue(new Error('page timeout'))
    const { ContentService } = await loadContentService({
      hasConfig: true,
      getByUID,
    })

    await expect(ContentService.getPageByUID('labs')).rejects.toThrow(
      'page timeout',
    )
  })

  it('maps a page found by UID', async () => {
    const getByUID = vi.fn().mockResolvedValue({
      uid: 'labs',
      data: { title: 'Labs', show_in_header: true },
    })
    const { ContentService } = await loadContentService({
      hasConfig: true,
      getByUID,
    })

    await expect(ContentService.getPageByUID('labs')).resolves.toMatchObject({
      uid: 'labs',
      title: 'Labs',
      showInHeader: true,
    })
    expect(getByUID).toHaveBeenCalledWith('page', 'labs')
  })

  it('lists header and footer pages from published documents', async () => {
    const getAllByType = vi.fn().mockResolvedValue([
      {
        uid: 'zeta',
        data: {
          title: 'Zeta',
          show_in_header: true,
          nav_order: 2,
          show_in_footer: true,
          footer_order: 2,
          footer_label: 'Zeta',
        },
      },
      {
        uid: 'alpha',
        data: {
          title: 'Alpha',
          show_in_header: true,
          nav_order: 1,
          show_in_footer: true,
          footer_order: 2,
          footer_label: 'Alpha',
        },
      },
      {
        uid: 'beta',
        data: {
          title: 'Beta',
          show_in_header: false,
          show_in_footer: true,
          footer_order: 1,
          footer_label: 'Beta',
        },
      },
      {
        data: {
          title: 'Sem UID',
          show_in_header: true,
          nav_order: 0,
        },
      },
    ])
    const { ContentService } = await loadContentService({
      hasConfig: true,
      getAllByType,
    })

    const headerPages = await ContentService.getHeaderPages()
    const footerPages = await ContentService.getFooterPages()
    const uids = await ContentService.getPageUIDs()

    expect(headerPages.map((page) => page.uid)).toEqual(['alpha', 'zeta'])
    expect(footerPages.map((page) => page.uid)).toEqual([
      'beta',
      'alpha',
      'zeta',
    ])
    expect(uids).toEqual(['zeta', 'alpha', 'beta'])
    expect(getAllByType).toHaveBeenCalledWith('page')
  })

  it('returns no pages when the page type is missing in the CMS', async () => {
    const getAllByType = vi.fn().mockRejectedValue(
      Object.assign(new Error('api_parsing_error'), {
        response: {
          message:
            "[function at(..)] unexpected field 'my.page.uid' on line:1 col:6",
        },
      }),
    )
    const { ContentService } = await loadContentService({
      hasConfig: true,
      getAllByType,
    })

    await expect(ContentService.getPageUIDs()).resolves.toEqual([])
    await expect(ContentService.getHeaderPages()).resolves.toEqual([])
    await expect(ContentService.getFooterPages()).resolves.toEqual([])
  })

  it('rethrows unexpected page listing errors', async () => {
    const getAllByType = vi.fn().mockRejectedValue(new Error('list failed'))
    const { ContentService } = await loadContentService({
      hasConfig: true,
      getAllByType,
    })

    await expect(ContentService.getHeaderPages()).rejects.toThrow('list failed')
  })

  it('keeps the requested UID when the CMS document has none', async () => {
    const getByUID = vi.fn().mockResolvedValue({
      data: { title: 'Sem UID' },
    })
    const getAllByType = vi
      .fn()
      .mockResolvedValue([{ data: { title: 'Lista sem UID' } }])
    const { ContentService } = await loadContentService({
      hasConfig: true,
      getByUID,
      getAllByType,
    })

    await expect(ContentService.getPageByUID('labs')).resolves.toMatchObject({
      uid: 'labs',
      title: 'Sem UID',
    })
    await expect(ContentService.getHeaderPages()).resolves.toEqual([])
  })
})
