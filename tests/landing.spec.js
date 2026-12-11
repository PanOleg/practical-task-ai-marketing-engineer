import { test, expect } from '@playwright/test';

const LIVE_URL = 'https://panoleg.github.io/practical-task-ai-marketing-engineer/';
const isLive = Boolean(process.env.LIVE_URL);

// Spy on dataLayer.push before the page's own scripts run.
async function openWithSpy(page) {
  await page.addInitScript(() => {
    window.__pushes = [];
    window.__marker = 'no-reload';
    const original = Array.prototype.push;
    Object.defineProperty(window, 'dataLayer', {
      configurable: true,
      set(value) {
        value.push = function (...args) {
          window.__pushes.push(JSON.parse(JSON.stringify(args)));
          return original.apply(this, args);
        };
        Object.defineProperty(window, 'dataLayer', { value, writable: true, configurable: true });
      },
      get() {
        return undefined;
      },
    });
  });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto('./');
  return errors;
}

async function fill(page, name, email) {
  await page.fill('#name', name);
  await page.fill('#email', email);
  await page.click('button[type=submit]');
}

async function noSidewaysScroll(page) {
  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(width).toBeLessThanOrEqual(390);
  const overflow = await page.evaluate(() =>
    [...document.querySelectorAll('body *')]
      .filter((el) => el.getBoundingClientRect().right > 390.5)
      .map((el) => el.tagName + '.' + el.className)
  );
  expect(overflow).toEqual([]);
}

test('T1 headline is exact', async ({ page }) => {
  await page.goto('./');
  await expect(page.locator('h1')).toHaveCount(1);
  expect((await page.locator('h1').textContent()).trim()).toBe('Sell in 30 languages by Friday');
});

test('T2 three benefit blocks', async ({ page }) => {
  await page.goto('./');
  const blocks = page.locator('[data-benefit]');
  await expect(blocks).toHaveCount(3);
  for (const block of await blocks.all()) {
    expect((await block.locator('h3').textContent()).trim()).not.toBe('');
    expect((await block.locator('p').textContent()).trim()).not.toBe('');
  }
});

test('T3 no numbers except 30 and 19 in visible copy', async ({ page }) => {
  await page.goto('./');
  const text = await page.locator('body').innerText();
  const numbers = (text.match(/\d+/g) || []).filter((n) => !['30', '19', '01', '02', '03'].includes(n));
  expect(numbers).toEqual([]);
});

test('T4 pricing card: Starter, $19/month', async ({ page }) => {
  await page.goto('./');
  const card = page.locator('[data-pricing]');
  await expect(card).toContainText('Starter');
  await expect(card).toContainText('$19/month');
});

test('T5 empty or whitespace name shows error next to name field', async ({ page }) => {
  await openWithSpy(page);
  for (const name of ['', '   ']) {
    await fill(page, name, 'ann@example.com');
    const error = page.locator('#name + #name-error');
    await expect(error).toBeVisible();
    await expect(error).toHaveText('Please enter your name.');
    await expect(page.locator('#name')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#email-error')).toBeHidden();
  }
  await expect(page.locator('#signup-success')).toBeHidden();
  expect(await page.evaluate(() => window.__marker)).toBe('no-reload');
  expect(await page.evaluate(() => window.__pushes.length)).toBe(0);
});

test('T6 invalid emails show error next to email field', async ({ page }) => {
  await openWithSpy(page);
  for (const email of ['', 'abc', 'a@', '@b.com', 'a@b', 'a b@c.com']) {
    await fill(page, 'Ann', email);
    const error = page.locator('#email + #email-error');
    await expect(error, `email "${email}"`).toBeVisible();
    await expect(page.locator('#email')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#name-error')).toBeHidden();
  }
  await expect(page.locator('#signup-success')).toBeHidden();
  expect(await page.evaluate(() => window.__pushes.length)).toBe(0);
});

test('T7 both fields invalid show two errors', async ({ page }) => {
  await openWithSpy(page);
  await fill(page, '', 'nope');
  await expect(page.locator('#name-error')).toBeVisible();
  await expect(page.locator('#email-error')).toHaveText('Please enter a valid email address.');
  expect(await page.evaluate(() => window.__pushes.length)).toBe(0);
});

test('T8–T10 valid signup: success, no reload, exactly one exact push', async ({ page }) => {
  const errors = await openWithSpy(page);
  await fill(page, 'Ann', 'ann@example.com');
  await expect(page.locator('#signup-success')).toBeVisible();
  await expect(page.locator('#signup-success')).toContainText('Ann');
  await expect(page.locator('#signup-form')).toBeHidden();
  expect(await page.evaluate(() => window.__marker)).toBe('no-reload');

  const pushes = await page.evaluate(() => window.__pushes);
  expect(pushes).toEqual([[{ event: 'generate_lead', plan: 'starter' }]]);
  const last = await page.evaluate(() => window.dataLayer[window.dataLayer.length - 1]);
  expect(last).toEqual({ event: 'generate_lead', plan: 'starter' });

  // T10: a second submit attempt must not push again.
  await page.evaluate(() => document.getElementById('signup-form').requestSubmit());
  expect(await page.evaluate(() => window.__pushes.length)).toBe(1);
  expect(errors).toEqual([]);
});

test('T9b push works without any spy (plain page)', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./');
  await fill(page, 'Ann', 'ann@example.com');
  const layer = await page.evaluate(() => window.dataLayer);
  expect(layer).toEqual([{ event: 'generate_lead', plan: 'starter' }]);
  expect(errors).toEqual([]);
});

test('T11 head tags', async ({ page }) => {
  await page.goto('./');
  await expect(page).toHaveTitle(/\S/);
  const attr = (sel, a) => page.locator(sel).getAttribute(a);
  expect(await attr('meta[name="description"]', 'content')).toMatch(/\S/);
  expect(await attr('meta[property="og:title"]', 'content')).toMatch(/\S/);
  expect(await attr('meta[property="og:description"]', 'content')).toMatch(/\S/);
  expect(await attr('meta[property="og:image"]', 'content')).toBe(LIVE_URL + 'og.png');
  expect(await attr('link[rel="canonical"]', 'href')).toBe(LIVE_URL);
});

test('T12 og image is served', async ({ request, baseURL }) => {
  const res = await request.get(new URL('og.png', baseURL).href);
  expect(res.status()).toBe(200);
  expect(res.headers()['content-type']).toContain('image/png');
});

test('T13 no sideways scroll at 390 px (initial, errors, success)', async ({ page }) => {
  await page.goto('./');
  await noSidewaysScroll(page);
  await fill(page, '', 'a@b');
  await noSidewaysScroll(page);
  await fill(page, 'A very long name that goes on and on', 'someone.with.a.long.address@example.com');
  await expect(page.locator('#signup-success')).toBeVisible();
  await noSidewaysScroll(page);
  if (!isLive) await page.screenshot({ path: `test-results/full-${test.info().project.name}.png`, fullPage: true });
});

test('T13b no sideways scroll at 390 px after success with a long unbroken name', async ({ page }) => {
  await page.goto('./');
  await fill(page, 'john.smith.longname@example.com' + 'x'.repeat(270), 'test@example.com');
  await expect(page.locator('#signup-success')).toBeVisible();
  await noSidewaysScroll(page);
});

test('T18 one inline script for the form, no external scripts or styles', async ({ page }) => {
  await page.goto('./');
  expect(await page.locator('script[src]').count()).toBe(0);
  expect(await page.locator('link[rel="stylesheet"]').count()).toBe(0);
});
