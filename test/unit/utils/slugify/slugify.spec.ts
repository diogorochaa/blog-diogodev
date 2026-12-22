import { describe, expect, it } from 'vitest'

import { createUniqueSlug, slugify, toTagSlug } from '@/utils/slugify/slugify'

describe('slugify', () => {
  it('normalizes accents and spaces', () => {
    expect(slugify('Conceitos de MCP')).toBe('conceitos-de-mcp')
    expect(slugify('Camada de Dados')).toBe('camada-de-dados')
  })

  it('returns empty string for non-alphanumeric input', () => {
    expect(slugify('!!!')).toBe('')
  })

  it('trims, collapses spaces and strips leftover hyphens', () => {
    expect(slugify('  Conceitos   de   MCP  ')).toBe('conceitos-de-mcp')
    expect(slugify('camada---de---dados')).toBe('camada-de-dados')
    expect(slugify('-titulo-')).toBe('titulo')
  })
})

describe('createUniqueSlug', () => {
  it('deduplicates slugs with numeric suffix', () => {
    const used = new Map<string, number>()

    expect(createUniqueSlug('Conceitos de MCP', used)).toBe('conceitos-de-mcp')
    expect(createUniqueSlug('Conceitos de MCP', used)).toBe(
      'conceitos-de-mcp-2',
    )
  })
})

describe('toTagSlug', () => {
  it('slugifies tag labels', () => {
    expect(toTagSlug('Rate Limiting')).toBe('rate-limiting')
  })

  it('falls back when the tag has no letters or numbers', () => {
    expect(toTagSlug('!!!')).toBe('tag')
  })

  it('keeps already normalized tags', () => {
    expect(toTagSlug('arquitetura')).toBe('arquitetura')
  })
})
