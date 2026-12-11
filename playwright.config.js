import { defineConfig, devices } from '@playwright/test';

// Local: builds the site and serves it with `astro preview`.
// Live:  LIVE_URL=https://panoleg.github.io/practical-task-ai-marketing-engineer/ npx playwright test
const LIVE_URL = process.env.LIVE_URL;
const LOCAL_URL = 'http://localhost:4410/practical-task-ai-marketing-engineer/';
const phone = { viewport: { width: 390, height: 844 } };

export default defineConfig({
  testDir: 'tests',
  reporter: 'list',
  use: { baseURL: LIVE_URL || LOCAL_URL },
  projects: [
    { name: 'chromium-390', use: { ...devices['Desktop Chrome'], ...phone } },
    { name: 'webkit-390', use: { ...devices['Desktop Safari'], ...phone } },
  ],
  webServer: LIVE_URL
    ? undefined
    : {
        command: 'npm run build && npm run preview -- --port 4410 --ignore-lock',
        url: LOCAL_URL,
        reuseExistingServer: true,
      },
});
