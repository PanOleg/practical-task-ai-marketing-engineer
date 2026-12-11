// @ts-check
import { defineConfig } from 'astro/config';

// GitHub Pages project site: https://panoleg.github.io/practical-task-ai-marketing-engineer/
// https://docs.astro.build/en/guides/deploy/github/
export default defineConfig({
  site: 'https://panoleg.github.io',
  base: '/practical-task-ai-marketing-engineer',
  build: {
    // Inline all CSS: no render-blocking stylesheet request.
    inlineStylesheets: 'always',
  },
});
