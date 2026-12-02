import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  page.on('request', request => {
    const url = new URL(request.url())
    if (['http:', 'https:'].includes(url.protocol)) {
      expect(['127.0.0.1', 'localhost']).toContain(url.hostname)
    }
  })
  await page.goto('/consent.html')
})

test('guided leadership demo closes the evidence loop', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'Consent Control Tower' })).toBeVisible()
  await page.getByRole('button', { name: /start guided demo/i }).click()

  for (let step = 0; step < 6; step += 1) {
    await page.getByRole('button', { name: /^next/i }).click()
  }

  await expect(page.getByRole('heading', { name: 'Evidence loop closed' })).toBeVisible()
  await expect(page.getByRole('button', { name: /approve focused discovery/i })).toBeVisible()
})

test('guided leadership demo can step backward deterministically', async ({ page }) => {
  await page.getByRole('button', { name: /start guided demo/i }).click()
  await page.getByRole('button', { name: /^next/i }).click()
  await page.getByRole('button', { name: /^next/i }).click()
  await expect(page.getByRole('heading', { name: /automation with visible human control/i })).toBeVisible()

  await page.getByRole('button', { name: 'Back' }).click()
  await expect(page.getByRole('heading', { name: /neurosurgery consent journey/i })).toBeVisible()
})

test('manual flow gates patient details behind identity', async ({ page }) => {
  await page.getByRole('button', { name: /review case/i }).click()
  await page.getByRole('button', { name: /prepare response with ai/i }).click()
  await page.getByRole('button', { name: /approve preparation/i }).click()
  await page.getByRole('button', { name: /open patient preview/i }).click()

  await expect(page.getByText('No clinical details yet')).toBeVisible()
  await page.getByRole('button', { name: /confirm identity/i }).click()
  await expect(page.getByText(/Prototype translation/i)).toBeVisible()
})

test('template publishing requires clinical and legal approval', async ({ page }) => {
  const mobileMenu = page.getByRole('button', { name: /open menu/i })
  if (await mobileMenu.isVisible()) await mobileMenu.click()
  await page.getByRole('button', { name: 'Templates' }).click()

  const publish = page.getByRole('button', { name: /publish governed v3.3/i })
  await expect(publish).toBeDisabled()

  await page.getByText('CLINICAL OWNER').locator('..').locator('..').getByRole('button', { name: 'Approve' }).click()
  await expect(publish).toBeDisabled()

  await page.getByText('LEGAL COMPLIANCE').locator('..').locator('..').getByRole('button', { name: 'Approve' }).click()
  await expect(publish).toBeEnabled()
  await publish.click()

  await expect(page.getByRole('status').filter({ hasText: 'v3.3 published' })).toBeVisible()
})
