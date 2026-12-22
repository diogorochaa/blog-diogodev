import { expect, test } from '@playwright/test'

test.describe('Blog', () => {
  test('blog page lists articles', async ({ page }) => {
    await page.goto('/blog')
    const articles = page.locator(
      'article, [data-testid="article-card"], a[href*="/blog/"]',
    )
    await expect(articles.first()).toBeVisible({ timeout: 10_000 })
  })

  test('opening an article shows the title and content', async ({ page }) => {
    await page.goto('/blog')
    const firstArticleLink = page.locator('a[href*="/blog/"]').first()
    await expect(firstArticleLink).toBeVisible({ timeout: 10_000 })

    await firstArticleLink.click()
    await page.waitForLoadState('networkidle')

    await expect(page.locator('h1').first()).toBeVisible()
    await expect(page.locator('main, article').first()).toBeVisible()
  })

  test('returns 404 for non-existent article', async ({ page }) => {
    const response = await page.goto('/blog/this-article-does-not-exist-xyz')
    expect(response?.status()).toBe(404)
  })
})
