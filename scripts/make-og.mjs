// Renders public/og.png (1200x630) from inline HTML with Playwright.
// Run once: npm run og
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const out = fileURLToPath(new URL('../public/og.png', import.meta.url));

const html = `<!doctype html>
<html><head><style>
  html, body { margin: 0; }
  body {
    width: 1200px; height: 630px; box-sizing: border-box;
    background: #ffffff; color: #1d1d1f; text-align: center;
    font-family: -apple-system, BlinkMacSystemFont, system-ui, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
    -webkit-font-smoothing: antialiased;
    display: flex; flex-direction: column; justify-content: center; align-items: center;
  }
  .eyebrow { font-size: 34px; font-weight: 600; color: #6e6e73; margin-bottom: 18px; }
  h1 { margin: 0; font-size: 104px; line-height: 1.05; letter-spacing: -0.015em; font-weight: 700; }
  .accent { color: #0071e3; }
  .pill { margin-top: 44px; background: #0071e3; color: #fff; border-radius: 980px; padding: 18px 40px; font-size: 32px; }
</style></head>
<body>
  <div class="eyebrow">Versalo for Shopify store owners</div>
  <h1>Sell in <span class="accent">30</span> languages<br>by Friday</h1>
  <div class="pill">Starter $19/month</div>
</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html);
await page.screenshot({ path: out, type: 'png' });
await browser.close();
console.log('Wrote', out);
