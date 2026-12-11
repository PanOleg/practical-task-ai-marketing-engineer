# Versalo — landing page

One-page landing page for Versalo, a fictional product that translates Shopify stores into 30 languages in one click.

Live: https://panoleg.github.io/practical-task-ai-marketing-engineer/

## Stack

- [Astro](https://astro.build) 7, static output, no UI framework
- Plain JavaScript (one inline script for the signup form)
- GitHub Pages via GitHub Actions (`.github/workflows/deploy.yml`)

## Commands

Requires Node.js 22.23.4 or newer (see `.nvmrc`).

| Command | What it does |
|---------|--------------|
| `npm install` | Install dependencies |
| `npm run dev` | Dev server |
| `npm run build` | Build to `dist/` |
| `npm run og` | Re-render `public/og.png` (1200×630) |
| `npx playwright install chromium webkit` | Install test browsers |
| `npm test` | Browser tests at 390 px (Chromium + WebKit) against a local build |
| `npm run test:live` | Same tests against the live site |
