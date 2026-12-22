import { describe, expect, it } from 'vitest'

import { serializeJsonLd } from '@/components/JsonLd/serializeJsonLd'

describe('serializeJsonLd', () => {
  it('escapes HTML so CMS text cannot break out of the script tag', () => {
    const serialized = serializeJsonLd({
      headline: '</script><script>alert(1)</script>',
    })

    expect(serialized).toContain('\\u003c/script\\u003e')
    expect(serialized).not.toContain('</script>')
  })
})
