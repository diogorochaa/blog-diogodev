import * as prismic from '@prismicio/client'
import { describe, expect, it } from 'vitest'

import {
  asBoolean,
  asDateString,
  asGroup,
  asHttpUrl,
  asImage,
  asNumber,
  asOneOf,
  asOptionalNumber,
  asOptionalString,
  asPositiveInteger,
  asRichText,
  asRichTextString,
  asString,
  asStringList,
  isMissingPrismicTypeError,
} from '@/services/prismic-helpers'

describe('isMissingPrismicTypeError', () => {
  it('treats not found as a missing optional document', () => {
    expect(
      isMissingPrismicTypeError(
        new prismic.NotFoundError('missing', '', ''),
        'page',
      ),
    ).toBe(true)
  })

  it('treats unpublished custom types as missing', () => {
    const error = Object.assign(new Error('api_parsing_error'), {
      response: {
        message:
          "[function at(..)] unexpected field 'my.page.uid' on line:1 col:6",
      },
    })

    expect(isMissingPrismicTypeError(error, 'page')).toBe(true)
    expect(isMissingPrismicTypeError(error, 'project')).toBe(false)
  })

  it('does not swallow unrelated Prismic failures', () => {
    expect(
      isMissingPrismicTypeError(new Error('network timeout'), 'page'),
    ).toBe(false)
  })

  it('returns false for non-object errors', () => {
    expect(isMissingPrismicTypeError(null, 'page')).toBe(false)
    expect(isMissingPrismicTypeError('string error', 'page')).toBe(false)
    expect(isMissingPrismicTypeError(42, 'page')).toBe(false)
  })
})

describe('asString', () => {
  it('returns trimmed string', () => {
    expect(asString('  hello  ', 'x')).toBe('hello')
  })

  it('returns fallback for empty string', () => {
    expect(asString('', 'fallback')).toBe('fallback')
    expect(asString('   ', 'fallback')).toBe('fallback')
  })

  it('returns fallback for non-string', () => {
    expect(asString(42, 'fallback')).toBe('fallback')
    expect(asString(null, 'fallback')).toBe('fallback')
    expect(asString(undefined, 'fallback')).toBe('fallback')
  })
})

describe('asOptionalString', () => {
  it('returns empty string for missing values', () => {
    expect(asOptionalString(null)).toBe('')
    expect(asOptionalString(undefined)).toBe('')
  })

  it('trims the value', () => {
    expect(asOptionalString('  test  ')).toBe('test')
  })
})

describe('asRichTextString', () => {
  it('extracts text from rich text field', () => {
    const field: prismic.RichTextField = [
      { type: 'paragraph', text: 'Hello world', spans: [] },
    ]
    expect(asRichTextString(field, 'default')).toBe('Hello world')
  })

  it('returns fallback for empty rich text', () => {
    expect(asRichTextString([], 'default')).toBe('default')
    expect(asRichTextString(undefined, 'default')).toBe('default')
  })

  it('handles plain string input', () => {
    expect(asRichTextString('plain text', 'default')).toBe('plain text')
    expect(asRichTextString('', 'default')).toBe('default')
  })
})

describe('asNumber', () => {
  it('returns valid numbers', () => {
    expect(asNumber(42, 0)).toBe(42)
    expect(asNumber('3.14', 0)).toBe(3.14)
  })

  it('returns fallback for non-finite values', () => {
    expect(asNumber('abc', 10)).toBe(10)
    expect(asNumber(Number.NaN, 10)).toBe(10)
    expect(asNumber(Number.POSITIVE_INFINITY, 10)).toBe(10)
  })

  it('keeps a real number without coercing it again', () => {
    expect(asNumber(0, 10)).toBe(0)
  })
})

describe('asOptionalNumber', () => {
  it('returns null for empty-ish values', () => {
    expect(asOptionalNumber(null)).toBeNull()
    expect(asOptionalNumber(undefined)).toBeNull()
    expect(asOptionalNumber('')).toBeNull()
  })

  it('returns null for non-finite values', () => {
    expect(asOptionalNumber('abc')).toBeNull()
  })

  it('converts valid string numbers', () => {
    expect(asOptionalNumber('42')).toBe(42)
    expect(asOptionalNumber(0)).toBe(0)
  })
})

describe('asPositiveInteger', () => {
  it('clamps to minimum 1', () => {
    expect(asPositiveInteger(0, 5)).toBe(1)
    expect(asPositiveInteger(-10, 5)).toBe(1)
  })

  it('truncates decimals', () => {
    expect(asPositiveInteger(3.9, 1)).toBe(3)
  })
})

describe('asBoolean', () => {
  it('returns boolean value directly', () => {
    expect(asBoolean(true)).toBe(true)
    expect(asBoolean(false)).toBe(false)
  })

  it('returns fallback for non-boolean', () => {
    expect(asBoolean('yes')).toBe(false)
    expect(asBoolean('yes', true)).toBe(true)
    expect(asBoolean(1)).toBe(false)
  })
})

describe('asRichText', () => {
  it('passes through arrays', () => {
    const field = [{ type: 'paragraph', text: 'x', spans: [] }]
    expect(asRichText(field)).toBe(field)
  })

  it('returns empty array for non-arrays', () => {
    expect(asRichText(null)).toEqual([])
    expect(asRichText('string')).toEqual([])
  })
})

describe('asHttpUrl', () => {
  it('accepts valid https URLs', () => {
    expect(asHttpUrl('https://example.com')).toBe('https://example.com')
  })

  it('rejects javascript: URLs', () => {
    expect(asHttpUrl('javascript:alert(1)')).toBe('')
  })

  it('rejects URLs with credentials', () => {
    expect(asHttpUrl('https://user:pass@example.com')).toBe('')
    expect(asHttpUrl('https://user@example.com')).toBe('')
  })

  it('trims string URLs and rejects malformed values', () => {
    expect(asHttpUrl('  https://example.com  ')).toBe('https://example.com')
    expect(asHttpUrl('http://[')).toBe('')
    expect(asHttpUrl('http://example.com')).toBe('http://example.com')
  })

  it('rejects non-string non-object values', () => {
    expect(asHttpUrl(null)).toBe('')
    expect(asHttpUrl(42)).toBe('')
  })

  it('handles Prismic link objects', () => {
    expect(asHttpUrl({ link_type: 'Web', url: 'https://example.com' })).toBe(
      'https://example.com',
    )
  })
})

describe('asGroup', () => {
  it('filters non-objects from arrays', () => {
    expect(asGroup([{ a: 1 }, null, 'str', { b: 2 }])).toEqual([
      { a: 1 },
      { b: 2 },
    ])
  })

  it('returns empty array for non-arrays', () => {
    expect(asGroup(null)).toEqual([])
    expect(asGroup('string')).toEqual([])
  })
})

describe('asStringList', () => {
  it('extracts field values from group', () => {
    expect(
      asStringList([{ name: 'A' }, { name: '' }, { name: 'B' }], 'name'),
    ).toEqual(['A', 'B'])
  })
})

describe('asOneOf', () => {
  it('returns value when in options', () => {
    expect(asOneOf('a', ['a', 'b', 'c'] as const, 'c')).toBe('a')
  })

  it('returns fallback for unknown value', () => {
    expect(asOneOf('x', ['a', 'b'] as const, 'a')).toBe('a')
    expect(asOneOf('a', ['b', 'c'] as const, 'b')).toBe('b')
  })

  it('returns fallback for non-string', () => {
    expect(asOneOf(42, ['a', 'b'] as const, 'b')).toBe('b')
  })
})

describe('remaining helper fallbacks', () => {
  it('falls back when rich text is only whitespace', () => {
    expect(
      asRichTextString(
        [{ type: 'paragraph', text: '   ', spans: [] }],
        'vazio',
      ),
    ).toBe('vazio')
  })

  it('keeps a filled image and drops an empty link field', () => {
    const image = {
      url: 'https://images.prismic.io/blog/foto.png',
      alt: 'Foto',
      dimensions: { width: 10, height: 10 },
    }
    expect(asImage(image)).toEqual(image)
    expect(asHttpUrl({ link_type: 'Web' })).toBe('')
    expect(asHttpUrl({})).toBe('')
  })

  it('reads a missing-type message from a plain object', () => {
    expect(
      isMissingPrismicTypeError(
        { response: { message: "unexpected field 'my.page.uid'" } },
        'page',
      ),
    ).toBe(true)
  })

  it('reads a missing-type message from the error itself', () => {
    expect(
      isMissingPrismicTypeError(
        new Error("unexpected field 'my.page.uid'"),
        'page',
      ),
    ).toBe(true)
  })

  it('ignores a non-object response payload', () => {
    expect(
      isMissingPrismicTypeError(
        { response: "unexpected field 'my.page.uid'" },
        'page',
      ),
    ).toBe(false)
  })
})

describe('asDateString', () => {
  it('returns first 10 chars of a valid date', () => {
    expect(asDateString('2024-01-15T10:00:00Z')).toBe('2024-01-15')
  })

  it('returns empty for non-date strings', () => {
    expect(asDateString('not a date')).toBe('')
    expect(asDateString(null)).toBe('')
    expect(asDateString(42)).toBe('')
    expect(asDateString('x2024-01-15')).toBe('')
    expect(asDateString('2024-01-1')).toBe('')
  })
})
