import { expect, test, type Page } from '@playwright/test';
import config from '../../site.config';
import { resumeLink } from '../../src/lib/resume';

const activePanel = (page: Page) => page.locator('.panel:not([inert])');
const expectPanel = async (page: Page, id: string) => {
  await expect(activePanel(page)).toHaveCount(1);
  await expect(activePanel(page)).toHaveAttribute('data-section', id);
};
/** Load a page and wait until the deck is live (its listeners attach just before). */
const open = async (page: Page, path = '/') => {
  await page.goto(path);
  await expect(page.locator('.panel[data-active]')).toHaveCount(1);
};
const heroRole = (page: Page, name: string) =>
  page.getByRole('radiogroup', { name: "Roles I'm open to" }).getByRole('radio', { name });

test('opens on Home with one live panel', async ({ page }) => {
  await open(page, '/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('From prompt');
  await expectPanel(page, 'home');
  await expect(page).toHaveTitle(/Ajay Kathwate/);
});

test('keys move one panel at a time and keep the URL in step', async ({ page }) => {
  await open(page, '/');
  await page.keyboard.press('ArrowRight');
  await expectPanel(page, 'about');
  await expect(page).toHaveURL(/#about$/);
  await expect(page).toHaveTitle('About · Ajay Kathwate');
  await page.keyboard.press('End');
  await expectPanel(page, 'contact');
  await page.keyboard.press('Home');
  await expectPanel(page, 'home');
  await expect(page).not.toHaveURL(/#/);
});

test('one wheel flick moves one panel', async ({ page }) => {
  await open(page, '/');
  await page.mouse.move(300, 400);
  await page.mouse.wheel(0, 120);
  await page.waitForTimeout(100);
  await page.mouse.wheel(0, 120);
  await expectPanel(page, 'about');
  await page.waitForTimeout(1200);
  await page.mouse.wheel(0, 120);
  await expectPanel(page, 'experience');
});

test('every panel fits without scrolling', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); // final layout: no entrance offsets
  await open(page, '/');
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  const over = await page
    .locator('.panel-inner')
    .evaluateAll((els) =>
      els
        .filter((el) => el.scrollHeight > el.clientHeight + 1)
        .map((el) => `${el.closest('.panel')?.getAttribute('data-section')} +${el.scrollHeight - el.clientHeight}px`),
    );
  expect(over).toEqual([]);
});

test('a deep link opens its panel', async ({ page }) => {
  await open(page, '/#skills');
  await expectPanel(page, 'skills');
  await expect(page.locator('.rail-node[aria-current="step"]')).toContainText('Skills');
});

test('the rail and the header jump anywhere', async ({ page }) => {
  await open(page, '/');
  await page.locator('.rail-node', { hasText: 'Work' }).click();
  await expectPanel(page, 'work');
  await page
    .getByRole('navigation', { name: 'Sections' })
    .getByRole('button', { name: /Experience/ })
    .click();
  await expectPanel(page, 'experience');
});

test('the role chips turn the dial', async ({ page }) => {
  await open(page, '/');
  await heroRole(page, 'Forward Deployed Engineer').click();
  await expect(page.locator('.dial-title')).toHaveText('Forward Deployed Engineer');
  await page.keyboard.press('ArrowRight');
  await expect(heroRole(page, 'Software Engineer')).toBeFocused();
  await expect(page.locator('.dial-title')).toHaveText('Software Engineer');
  await expectPanel(page, 'home'); // the arrows stayed with the chips
});

test('experience tabs switch roles', async ({ page }) => {
  await open(page, '/#experience');
  await expect(page.locator('.xp-card')).toHaveCount(6);
  await page.getByRole('tab', { name: /Associate Software Engineer/ }).click();
  await expect(page.locator('.xp-card')).toHaveCount(4);
  await expect(page.getByRole('tabpanel')).toContainText('FHIR/HL7');
});

test('skills filter lights what was used there', async ({ page }) => {
  await open(page, '/#skills');
  await page.getByRole('radio', { name: /Previa/ }).click();
  await expect(page.locator('.key[data-lit]')).toHaveCount(5);
  await expect(page.locator('.skill-card')).toContainText('Previa');
});

test('contact copies the email address', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await open(page, '/#contact');
  await page.getByRole('button', { name: /Copy/ }).click();
  await expect(page.getByRole('button', { name: /Copied/ })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('ajay.kathwatee@gmail.com');
});

test('the header offers the résumé set in site.config.ts', async ({ page }) => {
  await open(page, '/');
  const header = page.getByRole('banner');
  const link = header.getByRole('link', { name: 'Résumé' });
  const resume = resumeLink(config.resume);
  if (!resume) {
    await expect(link).toHaveCount(0);
    return;
  }
  await expect(link).toHaveAttribute('href', resume.href);
  await expect(header.getByRole('button', { name: /Let's talk/ })).toBeVisible();
});

test('nothing runs while the page sits idle', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { __raf: number };
    w.__raf = 0;
    const raf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (cb) => {
      w.__raf++;
      return raf(cb);
    };
  });
  await open(page, '/');
  await page.waitForTimeout(3500); // entrance animations and count-ups finish
  const before = await page.evaluate(() => (window as unknown as { __raf: number }).__raf);
  await page.waitForTimeout(1500);
  const after = await page.evaluate(() => (window as unknown as { __raf: number }).__raf);
  expect(after - before).toBe(0);
  const running = await page.evaluate(() =>
    document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.getTiming().iterations === Infinity),
  );
  expect(running).toHaveLength(0);
});

test('reduced motion shows everything at once', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, '/');
  await expect(page.locator('.lead').first()).toHaveCSS('opacity', '1');
  await page.keyboard.press('ArrowRight');
  await expectPanel(page, 'about');
  await expect(page.locator('[data-section="about"] .pillars')).toHaveCSS('opacity', '1');
});

test('never shows the phone number', async ({ page }) => {
  await open(page, '/');
  const text = await page.locator('body').innerText();
  expect(text).not.toMatch(/\+91|(?<!\d)[6-9]\d{4}[\s-]?\d{5}(?!\d)/);
});

test('@phone the buttons move the deck and panels scroll', async ({ page }) => {
  await open(page, '/');
  await expectPanel(page, 'home');
  expect(await page.locator('.header').evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  await page.getByRole('button', { name: 'Next section' }).click();
  await expectPanel(page, 'about');
  const inner = page.locator('[data-section="about"] .panel-inner');
  expect(await inner.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);
});
