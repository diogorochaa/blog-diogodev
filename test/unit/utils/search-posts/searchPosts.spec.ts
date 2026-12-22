import { describe, expect, it } from 'vitest'

import type { PostSearchItem } from '@/models/post-search'

import { searchPosts } from '@/utils/search-posts/searchPosts'

const sampleItems: PostSearchItem[] = [
  {
    slug: 'mcp-integracao',
    title: 'MCP: O Próximo Passo para Integrar IA',
    description:
      'O que é MCP e por que desenvolvedores estão falando sobre isso.',
    tags: ['mcp', 'ia'],
    date: '2026-06-10',
    readingTime: 3,
    text: 'O protocolo conecta agentes a ferramentas externas.',
  },
  {
    slug: 'reutilizacao-apis',
    title: 'Reutilização de APIs em sistemas distribuídos',
    description: 'Padrões para reduzir acoplamento entre serviços.',
    tags: ['arquitetura'],
    date: '2026-05-01',
    readingTime: 5,
  },
  {
    slug: 'nextjs-prismic',
    title: 'Next.js + Prismic na prática',
    description: 'Como publicar conteúdo com MCP e integrações modernas.',
    tags: ['nextjs', 'prismic'],
    date: '2026-04-12',
    readingTime: 6,
  },
  {
    slug: 'rate-limiting',
    title: 'Rate Limiting: como proteger APIs',
    description: 'Como controlar o consumo de recursos.',
    tags: ['arquitetura'],
    date: '2026-07-01',
    readingTime: 8,
    text: 'O algoritmo token bucket libera um novo pedido a cada intervalo.',
  },
]

const makeItem = (
  overrides: Partial<PostSearchItem> & Pick<PostSearchItem, 'slug'>,
): PostSearchItem => ({
  title: 'Titulo generico',
  description: 'Descricao generica',
  tags: ['geral'],
  date: '2026-01-01',
  readingTime: 1,
  text: '',
  ...overrides,
})

describe('searchPosts', () => {
  it('returns empty array for empty query', () => {
    expect(searchPosts(sampleItems, '')).toEqual([])
    expect(searchPosts(sampleItems, '   ')).toEqual([])
  })

  it('ignores queries shorter than two characters', () => {
    expect(searchPosts(sampleItems, 'a')).toEqual([])
    expect(searchPosts(sampleItems, 'x')).toEqual([])
  })

  it('accepts a two-character query', () => {
    const items = [
      makeItem({
        slug: 'modelos-ia',
        title: 'Modelos locais',
        tags: ['ia'],
      }),
    ]

    expect(searchPosts(items, 'ia').map((item) => item.slug)).toEqual([
      'modelos-ia',
    ])
  })

  it('matches title without accents', () => {
    const results = searchPosts(sampleItems, 'reutilizacao')

    expect(results).toHaveLength(1)
    expect(results[0]?.slug).toBe('reutilizacao-apis')
  })

  it('matches a token inside a longer word of a multi-word title', () => {
    const results = searchPosts(sampleItems, 'limit')

    expect(results.map((item) => item.slug)).toEqual(['rate-limiting'])
  })

  it('matches description and tags', () => {
    expect(searchPosts(sampleItems, 'acoplamento')[0]?.slug).toBe(
      'reutilizacao-apis',
    )
    expect(searchPosts(sampleItems, 'prismic')[0]?.slug).toBe('nextjs-prismic')
  })

  it('matches every query word even when they are not side by side', () => {
    const results = searchPosts(sampleItems, 'mcp ia')

    expect(results).toHaveLength(1)
    expect(results[0]?.slug).toBe('mcp-integracao')
  })

  it('splits query tokens on repeated separators', () => {
    const results = searchPosts(sampleItems, 'mcp,,,ia')

    expect(results[0]?.slug).toBe('mcp-integracao')
  })

  it('finds a term that only appears in the article text', () => {
    const results = searchPosts(sampleItems, 'token bucket')

    expect(results).toHaveLength(1)
    expect(results[0]?.slug).toBe('rate-limiting')
  })

  it('still matches when the optional article text is missing', () => {
    expect(searchPosts(sampleItems, 'acoplamento')[0]?.text).toBeUndefined()
  })

  it('ignores common Portuguese stopwords', () => {
    const results = searchPosts(sampleItems, 'o que e mcp')

    expect(results[0]?.slug).toBe('mcp-integracao')
  })

  it('does not require stopwords to appear in the post', () => {
    const items = [makeItem({ slug: 'mcp-only', title: 'MCP' })]

    expect(searchPosts(items, 'que mcp').map((item) => item.slug)).toEqual([
      'mcp-only',
    ])
  })

  it('returns empty array when the query has only stopwords', () => {
    expect(searchPosts(sampleItems, 'o que e')).toEqual([])
  })

  it('prioritizes title matches over description matches', () => {
    const results = searchPosts(sampleItems, 'mcp')

    expect(results[0]?.slug).toBe('mcp-integracao')
  })

  it('ranks a title hit above a description-only hit', () => {
    const items = [
      makeItem({
        slug: 'descricao',
        title: 'Outro assunto',
        description: 'Guia de graphql no backend',
      }),
      makeItem({
        slug: 'titulo',
        title: 'GraphQL na pratica',
        description: 'Guia de APIs',
      }),
    ]

    expect(searchPosts(items, 'graphql').map((item) => item.slug)).toEqual([
      'titulo',
      'descricao',
    ])
  })

  it('ranks a tag hit above a description-only hit', () => {
    const items = [
      makeItem({
        slug: 'descricao',
        title: 'Outro assunto',
        description: 'Como usar prisma no projeto',
        tags: ['backend'],
      }),
      makeItem({
        slug: 'tag',
        title: 'Outro assunto',
        description: 'Guia de APIs',
        tags: ['prisma'],
      }),
    ]

    expect(searchPosts(items, 'prisma').map((item) => item.slug)).toEqual([
      'tag',
      'descricao',
    ])
  })

  it('ranks an exact title phrase above scattered tokens', () => {
    const items = [
      makeItem({
        slug: 'espalhado',
        title: 'Limiting the request rate',
      }),
      makeItem({
        slug: 'frase',
        title: 'Rate limiting nas APIs',
      }),
    ]

    expect(
      searchPosts(items, 'rate limiting').map((item) => item.slug),
    ).toEqual(['frase', 'espalhado'])
  })

  it('ranks an exact tag phrase above a partial tag match', () => {
    const items = [
      makeItem({
        slug: 'parcial',
        title: 'Post parcial',
        tags: ['rate'],
        description: 'limiting aplicado no gateway',
      }),
      makeItem({
        slug: 'frase-tag',
        title: 'Post com tag',
        tags: ['rate limiting'],
        description: 'controle de consumo',
      }),
    ]

    expect(
      searchPosts(items, 'rate limiting').map((item) => item.slug),
    ).toEqual(['frase-tag', 'parcial'])
  })

  it('ranks an exact description phrase above scattered tokens', () => {
    const items = [
      makeItem({
        slug: 'espalhado',
        title: 'Post A',
        description: 'bucket isolado',
        text: 'token liberado',
      }),
      makeItem({
        slug: 'frase',
        title: 'Post B',
        description: 'algoritmo token bucket no gateway',
      }),
    ]

    expect(searchPosts(items, 'token bucket').map((item) => item.slug)).toEqual(
      ['frase', 'espalhado'],
    )
  })

  it('ranks an exact text phrase above scattered tokens', () => {
    const items = [
      makeItem({
        slug: 'espalhado',
        title: 'Post A',
        description: 'controle de consumo',
        text: 'cada token chega e o bucket depois',
      }),
      makeItem({
        slug: 'frase',
        title: 'Post B',
        description: 'controle de consumo',
        text: 'o token bucket libera pedidos',
      }),
    ]

    expect(searchPosts(items, 'token bucket').map((item) => item.slug)).toEqual(
      ['frase', 'espalhado'],
    )
  })

  it('falls back to loose matching and ranks by matched tokens', () => {
    const items = [
      makeItem({
        slug: 'um-token',
        title: 'Alpha sozinho',
      }),
      makeItem({
        slug: 'dois-tokens',
        title: 'Alpha com beta',
      }),
    ]

    expect(
      searchPosts(items, 'alpha beta gamma').map((item) => item.slug),
    ).toEqual(['dois-tokens', 'um-token'])
  })

  it('keeps newer posts first when the score is tied', () => {
    const items = [
      makeItem({
        slug: 'antigo',
        title: 'GraphQL antigo',
        date: '2024-01-01',
      }),
      makeItem({
        slug: 'novo',
        title: 'GraphQL novo',
        date: '2026-08-01',
      }),
    ]

    expect(searchPosts(items, 'graphql').map((item) => item.slug)).toEqual([
      'novo',
      'antigo',
    ])
  })

  it('limits results', () => {
    expect(searchPosts(sampleItems, 'de', 2)).toEqual([])
    expect(searchPosts(sampleItems, 'api', 2)).toHaveLength(2)
  })

  it('uses six results as the default limit', () => {
    const items = Array.from({ length: 7 }, (_, index) =>
      makeItem({
        slug: `unico-${index}`,
        title: `Unico ${index}`,
        date: `2026-01-0${index + 1}`,
      }),
    )

    expect(searchPosts(items, 'unico')).toHaveLength(6)
  })

  it('returns empty array when nothing matches', () => {
    expect(searchPosts(sampleItems, 'graphql')).toEqual([])
  })
})
