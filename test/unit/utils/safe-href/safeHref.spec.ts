import { describe, expect, it } from 'vitest'

import { isExternalHref, toSafeHref } from '@/utils/safe-href/safeHref'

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

  it('returns fallback for null and undefined', () => {
    expect(toSafeHref(null)).toBe('#')
    expect(toSafeHref(undefined)).toBe('#')
  })

  it('returns fallback for empty and whitespace strings', () => {
    expect(toSafeHref('')).toBe('#')
    expect(toSafeHref('   ')).toBe('#')
  })

  it('uses custom fallback', () => {
    expect(toSafeHref(null, '/home')).toBe('/home')
    expect(toSafeHref('javascript:void(0)', '/safe')).toBe('/safe')
  })

  it('rejects invalid mailto addresses', () => {
    expect(toSafeHref('mailto:invalid')).toBe('#')
    expect(toSafeHref('mailto:')).toBe('#')
  })

  it('rejects mailto-like strings with prefix or suffix', () => {
    expect(toSafeHref('xmailto:a@b.com')).toBe('#')
    expect(toSafeHref('mailto:a@b.com extra')).toBe('#')
  })

  it('trims CMS values before validating them', () => {
    expect(toSafeHref('  /blog  ')).toBe('/blog')
    expect(toSafeHref('  https://diogo.dev  ')).toBe('https://diogo.dev')
    expect(toSafeHref('  #conteudo  ')).toBe('#conteudo')
  })

  it('rejects malformed URLs', () => {
    expect(toSafeHref('http://[')).toBe('#')
    expect(toSafeHref('https://')).toBe('#')
  })

  it('accepts valid http URLs', () => {
    expect(toSafeHref('http://example.com')).toBe('http://example.com')
  })

  it('rejects ftp URLs', () => {
    expect(toSafeHref('ftp://files.example.com')).toBe('#')
  })
})

describe('isExternalHref', () => {
  it('detects http links', () => {
    expect(isExternalHref('https://github.com')).toBe(true)
    expect(isExternalHref('http://example.com')).toBe(true)
    expect(isExternalHref('/blog')).toBe(false)
    expect(isExternalHref('#section')).toBe(false)
    expect(isExternalHref('mailto:a@b.com')).toBe(false)
  })

  it('rejects strings with http in the middle', () => {
    expect(isExternalHref('text https://evil.com')).toBe(false)
    expect(isExternalHref('javascript:https://evil.com')).toBe(false)
  })
})
