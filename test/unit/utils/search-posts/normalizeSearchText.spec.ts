import { describe, expect, it } from 'vitest'

import { normalizeSearchText } from '@/utils/search-posts/normalizeSearchText'

describe('normalizeSearchText', () => {
  it('strips accents, lowercases and trims the query', () => {
    expect(normalizeSearchText('  Reutilização  ')).toBe('reutilizacao')
  })

  it('keeps an already normalized string', () => {
    expect(normalizeSearchText('mcp')).toBe('mcp')
  })
})
