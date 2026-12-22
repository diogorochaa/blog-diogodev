import { expect, test } from '@playwright/test'

test.describe('Accessibility basics', () => {
  test('homepage has lang attribute', async ({ page }) => {
    await page.goto('/')
    const lang = await page.locator('html').getAttribute('lang')
    expect(lang).toBeTruthy()
  })

  test('all images have alt text', async ({ page }) => {
    await page.goto('/')
    const images = page.locator('img')
    const count = await images.count()

    for (let i = 0; i < count; i++) {
      const alt = await images.nth(i).getAttribute('alt')
      expect(alt, `Image ${i} missing alt`).not.toBeNull()
    }
  })

  test('page has no broken same-origin links', async ({ page }) => {
    await page.goto('/')
    const links = page.locator('a[href^="/"]')
    const count = await links.count()
    const checked = new Set<string>()

    for (let i = 0; i < Math.min(count, 10); i++) {
      const href = await links.nth(i).getAttribute('href')
      if (!href || checked.has(href)) continue
      checked.add(href)

      const response = await page.request.get(href)
      expect(
        response.status(),
        `Link ${href} returned ${response.status()}`,
      ).toBeLessThan(400)
    }
  })
})
