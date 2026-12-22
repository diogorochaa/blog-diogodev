import type { RichTextField } from '@prismicio/client'
import { describe, expect, it } from 'vitest'

import { buildPostTocItems } from '@/utils/toc/buildPostTocItems'
import { extractTocFromRichText } from '@/utils/toc/extractTocFromRichText'

const sampleBody: RichTextField = [
  { type: 'heading2', text: 'Conceitos de MCP', spans: [] },
  { type: 'heading3', text: 'Participantes', spans: [] },
  { type: 'heading3', text: 'Camadas', spans: [] },
  { type: 'heading4', text: 'Camada de dados', spans: [] },
  { type: 'paragraph', text: 'Texto', spans: [] },
  { type: 'heading2', text: 'Exemplo', spans: [] },
]

describe('extractTocFromRichText', () => {
  it('extracts heading hierarchy with unique ids', () => {
    const { bodyTocItems, headingIdsInOrder } =
      extractTocFromRichText(sampleBody)

    expect(bodyTocItems).toEqual([
      { id: 'conceitos-de-mcp', text: 'Conceitos de MCP', level: 3 },
      { id: 'participantes', text: 'Participantes', level: 4 },
      { id: 'camadas', text: 'Camadas', level: 4 },
      { id: 'camada-de-dados', text: 'Camada de dados', level: 4 },
      { id: 'exemplo', text: 'Exemplo', level: 3 },
    ])
    expect(headingIdsInOrder).toHaveLength(5)
  })

  it('returns empty arrays for empty field', () => {
    expect(extractTocFromRichText([])).toEqual({
      headingIdsInOrder: [],
      bodyTocItems: [],
    })
  })

  it('returns empty arrays for null and undefined', () => {
    expect(extractTocFromRichText(null)).toEqual({
      headingIdsInOrder: [],
      bodyTocItems: [],
    })
    expect(extractTocFromRichText(undefined)).toEqual({
      headingIdsInOrder: [],
      bodyTocItems: [],
    })
  })

  it('skips headings with empty text', () => {
    const field: RichTextField = [
      { type: 'heading2', text: '', spans: [] },
      { type: 'heading2', text: '   ', spans: [] },
      { type: 'heading2', text: 'Visible', spans: [] },
    ]

    const result = extractTocFromRichText(field)
    expect(result.bodyTocItems).toHaveLength(1)
    expect(result.bodyTocItems[0].text).toBe('Visible')
  })

  it('handles duplicate heading text with unique slugs', () => {
    const field: RichTextField = [
      { type: 'heading2', text: 'Setup', spans: [] },
      { type: 'heading2', text: 'Setup', spans: [] },
    ]

    const result = extractTocFromRichText(field)
    expect(result.headingIdsInOrder[0]).toBe('setup')
    expect(result.headingIdsInOrder[1]).toBe('setup-2')
  })

  it('maps heading1 to toc level 2', () => {
    const field: RichTextField = [
      { type: 'heading1', text: 'Main Title', spans: [] },
    ]

    const result = extractTocFromRichText(field)
    expect(result.bodyTocItems[0].level).toBe(2)
  })

  it('skips non-heading blocks', () => {
    const field: RichTextField = [
      { type: 'paragraph', text: 'Normal text', spans: [] },
      { type: 'list-item', text: 'List item', spans: [] },
      { type: 'heading2', text: 'Only Heading', spans: [] },
    ]

    const result = extractTocFromRichText(field)
    expect(result.bodyTocItems).toHaveLength(1)
  })
})

describe('buildPostTocItems', () => {
  it('prepends post title as level 1 using slug as id', () => {
    const result = buildPostTocItems({
      title: 'Escopo',
      slug: 'escopo',
      body: sampleBody,
    })

    expect(result.titleId).toBe('escopo')
    expect(result.items[0]).toEqual({
      id: 'escopo',
      text: 'Escopo',
      level: 1,
    })
    expect(result.items).toHaveLength(6)
  })

  it('generates title id from title when slug is empty', () => {
    const result = buildPostTocItems({
      title: 'Meu Artigo',
      slug: '',
      body: [],
    })

    expect(result.titleId).toBe('meu-artigo')
    expect(result.items).toHaveLength(1)
    expect(result.items[0].level).toBe(1)
  })

  it('returns heading ids in order separately from toc items', () => {
    const result = buildPostTocItems({
      title: 'Post',
      slug: 'post',
      body: sampleBody,
    })

    expect(result.headingIdsInOrder).toHaveLength(5)
    expect(result.headingIdsInOrder[0]).toBe('conceitos-de-mcp')
  })
})
