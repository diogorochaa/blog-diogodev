import { describe, expect, it } from 'vitest'

import { toRichImageSrc } from '@/components/RichText/components/RichImage/RichImage'

describe('toRichImageSrc', () => {
  it('keeps Prismic GIFs and drops CDN re-encoding', () => {
    expect(
      toRichImageSrc(
        'https://images.prismic.io/blog/demo.gif?auto=format%2Ccompress&w=600',
      ),
    ).toBe('https://images.prismic.io/blog/demo.gif?w=600')
  })

  it('rejects images outside the CMS host', () => {
    expect(toRichImageSrc('https://evil.example/photo.png')).toBe('')
    expect(toRichImageSrc('http://images.prismic.io/blog/demo.gif')).toBe('')
    expect(toRichImageSrc('javascript:alert(1)')).toBe('')
    expect(toRichImageSrc('data:image/gif;base64,AAAA')).toBe('')
  })
})
