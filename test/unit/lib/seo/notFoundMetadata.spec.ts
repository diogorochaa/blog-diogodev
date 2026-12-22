import { describe, expect, it } from 'vitest'

import {
  notFoundMetadata,
  slugNotFoundMetadata,
} from '@/lib/seo/notFoundMetadata'

describe('notFoundMetadata', () => {
  it('marks missing pages as not indexable', () => {
    expect(notFoundMetadata.robots).toEqual({ index: false, follow: false })
    expect(slugNotFoundMetadata.title).toBe('Post não encontrado')
  })
})
