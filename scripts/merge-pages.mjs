// Copies the outreach build into dist/outreach/ so one folder holds all three demos.
import { cpSync, existsSync, rmSync } from 'node:fs'

if (!existsSync('dist/index.html')) throw new Error('dist/ is missing: run npm run build first')
if (!existsSync('dist-outreach/index.html')) throw new Error('dist-outreach/ is missing: run npm run outreach:build first')
rmSync('dist/outreach', { recursive: true, force: true })
cpSync('dist-outreach', 'dist/outreach', { recursive: true })
console.log('dist/ now holds index.html, consent.html, discharge.html, and outreach/')
