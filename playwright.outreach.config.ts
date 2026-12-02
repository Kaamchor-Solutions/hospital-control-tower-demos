import { defineConfig, devices } from '@playwright/test'

const defaultBaseURL = 'http://127.0.0.1:4174'
const baseURL = process.env.OUTREACH_BASE_URL ?? defaultBaseURL

export default defineConfig({
  testDir: './outreach/tests/e2e',
  fullyParallel: false,
  reporter: [['list']],
  use: {
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: process.env.OUTREACH_BASE_URL
    ? undefined
    : {
        command: 'npm run outreach:dev -- --host 127.0.0.1',
        url: defaultBaseURL,
        reuseExistingServer: true,
      },
})
