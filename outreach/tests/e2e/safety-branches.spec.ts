import { expect, test } from '@playwright/test'

test('offline and thin-pipe states do not imply completed guidance', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /^field preview$/i }).first().click()
  await page.getByRole('button', { name: /capture offline voice/i }).click()
  await expect(page.getByText(/waiting to upload/i).first()).toBeVisible()
  await expect(page.getByText(/no guidance has been generated/i)).toBeVisible()
  await page.getByRole('button', { name: /send low-bandwidth text/i }).click()
  await expect(page.getByText(/Roman transliteration retained/i)).toBeVisible()
  await expect(page.getByText(/58% confidence/i)).toBeVisible()
})

test('capacity exception stays owned and can recover', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /^referral operations$/i }).first().click()
  await page.getByRole('button', { name: /simulate capacity block/i }).click()
  await expect(page.getByText(/case remains unresolved/i)).toBeVisible()
  await expect(page.getByText(/Mina Deka/)).toBeVisible()
  await page.getByRole('button', { name: /recover with alternate facility/i }).click()
  await expect(page.getByText(/alternate facility accepted/i).first()).toBeVisible()
})
