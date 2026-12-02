import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test('control tower has no serious automated accessibility violations', async ({ page }) => {
  await page.goto('/consent.html')
  const results = await new AxeBuilder({ page }).analyze()
  const serious = results.violations.filter(item => ['critical', 'serious'].includes(item.impact ?? ''))
  expect(serious).toEqual([])
})

test('primary navigation remains usable at mobile width', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/consent.html')
  await page.getByRole('button', { name: /open menu/i }).click()
  await page.getByRole('button', { name: /voice experience/i }).click()
  await expect(page.getByRole('heading', { name: /assamese-first preparation/i })).toBeVisible()
})
