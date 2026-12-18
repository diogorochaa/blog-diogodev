import * as prismic from '@prismicio/client'
import { describe, expect, it } from 'vitest'

import { isMissingPrismicTypeError } from './prismic-helpers'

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
})
