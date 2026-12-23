import { existsSync, readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { CODE_FILE } from '../../biodata/tools/sources';

/** The real code is only on Ajay's computer; the tests that need it are skipped elsewhere. */
const code = existsSync(CODE_FILE) ? readFileSync(CODE_FILE, 'utf8').trim() : '';

const running = (page: Page) =>
  page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length);

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  return errors;
}

test.describe('biodata @phone', () => {
  test('without a code it shows nothing personal and fetches nothing', async ({ page }) => {
    // Data fetches only: in dev, Vite also serves the file's address as a tiny script, which is not the file.
    const fetched: string[] = [];
    page.on('request', (r) => {
      if (r.resourceType() === 'fetch' || r.resourceType() === 'xhr') fetched.push(r.url());
    });
    await page.goto('/biodata/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('A personal page');
    await expect(page.locator('img')).toHaveCount(0);
    expect(fetched).toEqual([]);
  });

  test('a wrong code opens nothing', async ({ page }) => {
    await page.goto('/biodata/?code=not-the-code');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('This link didn’t open the page');
    await expect(page.locator('img')).toHaveCount(0);
    await expect(page.locator('[data-cover]')).toHaveCount(0);
  });

  test('the doors open by themselves, every section shows, then the page goes quiet', async ({ page }) => {
    test.skip(!code, 'needs the plain sources in .local/');
    const errors = collectErrors(page);
    await page.goto(`/biodata/?code=${code}`);
    await expect(page.locator('[data-cover]')).toBeVisible();
    await expect(page.locator('html')).toHaveClass(/\bcovered\b/);
    // Shri Ganesha draws himself, then the doors swing open and take themselves away.
    await expect(page.locator('[data-cover]')).toHaveCount(0, { timeout: 8000 });
    await expect(page.locator('html')).not.toHaveClass(/\bcovered\b/);
    await expect(page.locator('#app')).toHaveClass(/\bready\b/);

    await expect(page.locator('h1.name')).not.toBeEmpty();
    const photos = page.locator('.slide img');
    expect(await photos.count()).toBeGreaterThan(0);
    await expect
      .poll(() => photos.evaluateAll((imgs) => imgs.every((i) => (i as HTMLImageElement).naturalWidth > 0)))
      .toBe(true);
    expect(await page.evaluate('document.documentElement.scrollWidth - innerWidth')).toBeLessThanOrEqual(0);

    for (const part of await page.locator('.reveal').all()) {
      await part.scrollIntoViewIfNeeded();
      await expect(part).toHaveClass(/\bin\b/);
    }

    const whatsapp = page.locator('a.wa');
    await expect(whatsapp).toHaveAttribute('href', /^https:\/\/wa\.me\/\d{10,15}(\?text=.+)?$/);
    await expect(whatsapp).toHaveAttribute('rel', /noopener/);

    // A tap on the diya showers petals, and the petals clear themselves away.
    await page.locator('[data-diya]').click();
    await expect(page.locator('.shower')).toHaveCount(1);
    await expect(page.locator('.shower')).toHaveCount(0, { timeout: 8000 });

    await expect.poll(() => running(page), { timeout: 15_000 }).toBe(0);
    expect(errors).toEqual([]);
  });

  test('a tap opens the doors straight away', async ({ page }) => {
    test.skip(!code, 'needs the plain sources in .local/');
    await page.goto(`/biodata/?code=${code}`);
    await page.locator('[data-cover]').click();
    await expect(page.locator('#app')).toHaveClass(/\bready\b/);
    await expect(page.locator('[data-cover]')).toHaveCount(0, { timeout: 2500 });
  });

  test('with reduced motion there are no doors and nothing moves', async ({ page }) => {
    test.skip(!code, 'needs the plain sources in .local/');
    const errors = collectErrors(page);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(`/biodata/?code=${code}`);
    await expect(page.locator('h1.name')).toBeVisible();
    await expect(page.locator('[data-cover]')).toHaveCount(0);
    for (const part of await page.locator('.reveal').all()) await expect(part).toHaveClass(/\bin\b/);
    await page.locator('[data-diya]').click();
    await expect(page.locator('.shower')).toHaveCount(0);
    expect(await running(page)).toBe(0);
    expect(errors).toEqual([]);
  });
});
