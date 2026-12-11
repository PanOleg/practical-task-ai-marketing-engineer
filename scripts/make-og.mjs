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
    padding: 72px 80px; background: #faf7f2; color: #14110f;
    font-family: ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
    display: flex; flex-direction: column; justify-content: space-between;
  }
  .logo { font-size: 40px; font-weight: 800; letter-spacing: -0.02em; }
  h1 { margin: 0; font-size: 116px; line-height: 0.98; letter-spacing: -0.045em; font-weight: 800; }
  .accent { color: #c8361c; }
  .foot { font-size: 30px; color: #5c554f; border-top: 3px solid #14110f; padding-top: 24px; }
</style></head>
<body>
  <div class="logo">Versalo</div>
  <h1>Sell in <span class="accent">30</span> languages<br>by Friday</h1>
  <div class="foot">Shopify store translation in one click · Starter $19/month</div>
</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html);
await page.screenshot({ path: out, type: 'png' });
await browser.close();
console.log('Wrote', out);
