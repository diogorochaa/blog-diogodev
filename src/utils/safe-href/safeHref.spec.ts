import { describe, expect, it } from 'vitest'

import { isExternalHref, toSafeHref } from './safeHref'

describe('toSafeHref', () => {
  it('keeps http, mailto, hash and path links', () => {
    expect(toSafeHref('https://diogo.dev')).toBe('https://diogo.dev')
    expect(toSafeHref('mailto:contato@example.com')).toBe(
      'mailto:contato@example.com',
    )
    expect(toSafeHref('/blog')).toBe('/blog')
    expect(toSafeHref('#conteudo')).toBe('#conteudo')
  })

  it('rejects unsafe protocols', () => {
    expect(toSafeHref('javascript:alert(1)')).toBe('#')
    expect(toSafeHref('data:text/html,hi')).toBe('#')
    expect(toSafeHref('//evil.example')).toBe('#')
    expect(toSafeHref('https://user:pass@evil.example')).toBe('#')
    expect(toSafeHref('https:javascript:alert(1)')).toBe('#')
  })
})

describe('isExternalHref', () => {
  it('detects http links', () => {
    expect(isExternalHref('https://github.com')).toBe(true)
    expect(isExternalHref('/blog')).toBe(false)
  })
})
