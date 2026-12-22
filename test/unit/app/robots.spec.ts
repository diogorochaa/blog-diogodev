import { describe, expect, it } from 'vitest'

import robots from '@/app/robots'

describe('robots', () => {
  it('allows the site and hides API and simulator routes', () => {
    const result = robots()

    expect(result.rules).toEqual([
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/slice-simulator'],
      },
    ])
    expect(result.sitemap).toContain('/sitemap.xml')
  })
})
