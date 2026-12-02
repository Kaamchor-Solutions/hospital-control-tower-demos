import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test('discharge command center has no serious automated accessibility violations', async ({ page }) => {
  await page.goto('/discharge.html')
  const results = await new AxeBuilder({ page }).analyze()
  const serious = results.violations.filter(item => ['critical', 'serious'].includes(item.impact ?? ''))
  expect(serious).toEqual([])
})

test('primary navigation remains usable at mobile width', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/discharge.html')
  await page.getByRole('button', { name: /open menu/i }).click()
  await page.getByRole('button', { name: /ai orchestration/i }).click()
  await expect(page.getByRole('heading', { name: /six agents, working in parallel/i })).toBeVisible()
})
