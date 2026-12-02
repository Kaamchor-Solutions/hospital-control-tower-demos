import { expect, test } from '@playwright/test'

test('guided leadership story is deterministic and closes the loop', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: /see the pattern/i })).toBeVisible()
  await page.getByRole('button', { name: /start guided story/i }).click()
  await expect(page.getByText(/guided story · 1 \/ 7/i)).toBeVisible()
  for (let step = 0; step < 6; step += 1) await page.getByRole('button', { name: /^next/i }).click()
  await expect(page.getByText(/story complete/i)).toBeVisible()
  await expect(page.getByText('84%').first()).toBeVisible()
  await page.getByRole('button', { name: /previous guided step/i }).click()
  await expect(page.getByText(/outcome returns to intelligence/i)).toBeVisible()
  await page.getByRole('button', { name: /reset demo/i }).click()
  await expect(page.getByText('81%').first()).toBeVisible()
})

test('leadership view does not expose restricted audio metadata', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText(/SM-0207-community-report/)).toHaveCount(0)
  await page.getByRole('button', { name: /^doctor review$/i }).first().click()
  await expect(page.getByText(/SM-0207-community-report/).first()).toBeVisible()
})
