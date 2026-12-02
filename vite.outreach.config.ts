import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  root: 'outreach',
  base: './',
  plugins: [react()],
  server: { port: 4174 },
  preview: { port: 4174 },
  build: {
    outDir: '../dist-outreach',
    emptyOutDir: true,
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    exclude: ['tests/e2e/**', '../node_modules/**', '../dist-outreach/**', '../.worktrees/**'],
    css: true,
  },
})
