import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test('leadership and field previews have no serious axe violations', async ({ page }) => {
  await page.goto('/')
  let results = await new AxeBuilder({ page }).analyze()
  expect(results.violations.filter((v) => ['critical', 'serious'].includes(v.impact ?? ''))).toEqual([])
  await page.getByRole('button', { name: /^field preview$/i }).first().click()
  results = await new AxeBuilder({ page }).analyze()
  expect(results.violations.filter((v) => ['critical', 'serious'].includes(v.impact ?? ''))).toEqual([])
})
