import { expect, test } from '@playwright/test'

test.describe('Homepage', () => {
  test('loads and shows the main heading', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('h1').first()).toBeVisible()
  })

  test('has a navigation header', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('banner')).toBeVisible()
  })

  test('has valid meta title', async ({ page }) => {
    await page.goto('/')
    const title = await page.title()
    expect(title.length).toBeGreaterThan(0)
  })

  test('links to the about page', async ({ page }) => {
    await page.goto('/')
    const aboutLink = page.locator('a[href="/about"], a[href*="about"]').first()

    if (await aboutLink.isVisible()) {
      await aboutLink.click()
      await expect(page).toHaveURL(/about/)
    }
  })
})
