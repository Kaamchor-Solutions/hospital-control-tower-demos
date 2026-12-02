import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  page.on('request', request => {
    const url = new URL(request.url())
    if (['http:', 'https:'].includes(url.protocol)) {
      expect(['127.0.0.1', 'localhost']).toContain(url.hostname)
    }
  })
  await page.goto('/discharge.html')
})

test('guided discharge demo runs from queue to the impact reveal', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'Discharge Command Center' })).toBeVisible()
  await page.getByRole('button', { name: /start guided demo/i }).click()

  // Three automatic beats: queue → case → agents (clearances + discrepancy) → gate.
  await page.getByRole('button', { name: /^next/i }).click()
  await page.getByRole('button', { name: /^next/i }).click()
  await page.getByRole('button', { name: /^next/i }).click()

  // The doctor sign-off is a human click, even in guided mode.
  await expect(page.getByRole('heading', { name: /approve the discharge packet/i })).toBeVisible()
  await page.getByRole('button', { name: /sign off & release bill/i }).click()

  // The patient payment is the second human click.
  await expect(page.getByRole('button', { name: /pay .* with upi/i })).toBeVisible()
  await page.getByRole('button', { name: /pay .* with upi/i }).click()
  await expect(page.getByRole('heading', { name: /digital gate pass/i })).toBeVisible()

  // Final automatic beat: the impact reveal and pilot proposal.
  await page.getByRole('button', { name: /^next/i }).click()
  await expect(page.getByRole('heading', { name: /hours become minutes/i })).toBeVisible()
  await expect(page.getByRole('button', { name: /approve focused discovery/i })).toBeVisible()
})

test('doctor query safe branch escalates after the second query', async ({ page }) => {
  await page.getByRole('button', { name: /open the ready case/i }).click()
  await page.getByRole('button', { name: /start ai clearance/i }).click()
  await page.getByRole('button', { name: /fix & notify billing/i }).click()

  await page.getByRole('button', { name: /return with query/i }).click()
  await expect(page.getByRole('heading', { name: /revised — please re-review/i })).toBeVisible()

  await page.getByRole('button', { name: /return with query/i }).click()
  await expect(page.getByRole('heading', { name: /escalated to a person/i })).toBeVisible()
})

test('patient phone stays in preparing state before doctor sign-off', async ({ page }) => {
  await page.getByRole('button', { name: /open the ready case/i }).click()
  await page.getByRole('button', { name: /start ai clearance/i }).click()
  await page.getByRole('button', { name: /fix & notify billing/i }).click()

  const menu = page.getByRole('button', { name: /open menu/i })
  if (await menu.isVisible()) await menu.click()
  await page.getByRole('button', { name: /patient phone/i }).click()

  await expect(page.getByText(/your discharge is being prepared/i)).toBeVisible()
  await expect(page.getByRole('button', { name: /pay .* with upi/i })).toHaveCount(0)
})
