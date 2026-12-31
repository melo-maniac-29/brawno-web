// Every page in a real browser, served as Cloudflare Pages serves it.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { HOSTILE_ID, PLAN_ID } from '../fixtures';

const missing = ['/u/nobody', '/p/x', '/nothing-here'];
const pages = ['/', '/privacy', '/delete-account', '/licences', '/u/meera_p', '/u/nobody', `/p/${PLAN_ID}`, `/p/${HOSTILE_ID}`, '/p/x', '/t/ABCD2345', '/t/nope', '/w/ABC234XYZ', '/w/nope', '/open', '/nothing-here'];

/** Errors and requests to anywhere else, collected while a page is used. */
function watch(page: Page, origin: string) {
  const wrong: string[] = [];
  page.on('pageerror', (e) => wrong.push(e.message));
  page.on('console', (m) => m.type() === 'error' && !/status of (404|503)/.test(m.text()) && wrong.push(m.text()));
  page.on('request', (r) => !r.url().startsWith(origin) && !r.url().startsWith('data:') && wrong.push(`outside: ${r.url()}`));
  return wrong;
}

for (const path of pages) {
  for (const colorScheme of ['dark', 'light'] as const) {
    test(`${path} is accessible, ${colorScheme}`, async ({ page, baseURL }) => {
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      const wrong = watch(page, baseURL!);
      expect((await page.goto(path))?.status()).toBe(missing.includes(path) ? 404 : 200);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
      expect(wrong).toEqual([]);
      expect(await page.context().cookies()).toEqual([]);
    });
  }

  for (const [width, text] of [[320, 100], [320, 200], [1280, 100]] as const) {
    test(`${path} fits ${width} px with ${text}% text`, async ({ page }) => {
      await page.setViewportSize({ width, height: 700 });
      await page.goto(path);
      // Through the object model: the content security policy refuses a style element.
      await page.evaluate((size) => (document.documentElement.style.fontSize = `${size}%`), text);
      const spill = await page.evaluate(() =>
        [...document.querySelectorAll('body *')]
          .filter((e) => !e.closest('.sr, .skip') && e.getBoundingClientRect().right > document.documentElement.clientWidth + 1)
          .map((e) => `${e.tagName} ${e.className}`),
      );
      expect(spill).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    });
  }
}

test('a team link shows its code and opens the app', async ({ page }) => {
  await page.goto('/t/ABCD2345');
  await expect(page.getByText('ABCD2345')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Open in Brawno' })).toHaveAttribute('href', 'brawno://join/ABCD2345');
});

test('a team link that is cut off or odd offers no way into the app', async ({ page }) => {
  for (const path of ['/t/ABC', '/t/abcd2345', '/t/ABCD2345x', '/t/%3Cscript%3E', '/t/ABCD234O']) {
    await page.goto(path);
    await expect(page.getByText('This link is not complete')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Open in Brawno' })).toBeHidden();
  }
});

test('the first screen of a phone says what it is, offers the app and the code, and shows the week', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/');
  for (const part of [page.getByRole('heading', { level: 1 }), page.getByRole('link', { name: 'Download for Android' }).first(), page.getByText('For Android 12 or newer').first(), page.getByRole('link', { name: 'See the source code' }).first(), page.locator('.hero .now b'), page.locator('.hero .day-name').first()]) {
    await expect(part).toBeInViewport();
  }
});

test('the week shows the tick and today in full without any movement', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const [width, names] of [[360, ['Back and biceps']], [1440, ['Chest and shoulders', 'Back and biceps', 'Legs']]] as const) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    await expect(page.locator('.hero .done-mark')).toBeVisible();
    await expect(page.locator('.hero .week b:visible')).toHaveText([...names]);
    // No name is cut off by its block.
    expect(await page.locator('.hero .week b:visible').evaluateAll((all) => all.filter((b) => b.scrollWidth > b.clientWidth + 1).length)).toBe(0);
  }
});

test('the week moves once, shifts nothing, and ends as the still page', async ({ page }) => {
  await page.goto('/');
  const today = page.locator('.hero .now b');
  // Complete from the first frame: the tick and today's name do not wait for the movement.
  await expect(page.locator('.hero .done-mark')).toHaveCSS('opacity', '1');
  await expect(today).toHaveCSS('opacity', '1');
  const at = await today.boundingBox();
  expect(await page.evaluate(() => document.getAnimations().length)).toBeGreaterThan(0);
  await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.timeline === document.timeline).map((a) => a.finished)));
  expect(await today.boundingBox()).toEqual(at);
});

test('nothing moves for someone who asks for less movement', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
});

test('a workout link shows its code in threes and opens the app', async ({ page }) => {
  await page.goto('/w/ABC234XYZ');
  await expect(page.locator('[data-code] span')).toHaveText(['ABC', '234', 'XYZ']);
  await expect(page.getByRole('link', { name: 'Open in Brawno' })).toHaveAttribute('href', 'brawno://w/ABC234XYZ');
});

test('a workout link that is cut off or odd offers no way into the app', async ({ page }) => {
  for (const path of ['/w/ABC234XY', '/w/abc234xyz', '/w/ABC234XYZW', '/w/ABC234XYO', '/w/%3Cscript%3E']) {
    await page.goto(path);
    await expect(page.getByText('This link is not complete')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Open in Brawno' })).toBeHidden();
  }
});

/** How much of each screen of the story can be seen: true when nothing cuts it away. */
const whole = (page: Page) => page.locator('.story .screen').evaluateAll((all) => all.map((e) => getComputedStyle(e).clipPath === 'none'));

test('without movement the story is four whole screens, each beside its words', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    expect(await whole(page)).toEqual([true, true, true, true]);
    const tops = await page.locator('.story .screen').evaluateAll((all) => all.map((e) => e.getBoundingClientRect().top));
    expect([...tops].sort((a, b) => a - b)).toEqual(tops);
    expect(new Set(tops).size).toBe(4);
  }
});

test('on a wide screen the stage stays and the screen changes as the words pass', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const second = page.locator('.story .screen').nth(1);
  const clip = () => second.evaluate((e) => getComputedStyle(e).clipPath);
  await page.locator('.story .words').first().evaluate((e) => e.scrollIntoView({ block: 'center' }));
  expect(await clip()).toContain('58% 0%');
  await page.locator('.story .words').nth(1).evaluate((e) => e.scrollIntoView({ block: 'center' }));
  await expect.poll(clip).toContain('0% 0%');
  // Pinned: the screen is where it was while the next words passed.
  const at = (await second.boundingBox())!.y;
  await page.mouse.wheel(0, 200);
  await page.waitForTimeout(200);
  expect((await second.boundingBox())!.y).toBeCloseTo(at, 0);
});

test('the day of the story fills red and gets its tick at the end', async ({ page }) => {
  await page.goto('/');
  const block = page.locator('.story .week li:nth-child(3) .block');
  await block.evaluate((e) => e.scrollIntoView({ block: 'center' }));
  await page.mouse.wheel(0, 300);
  await expect.poll(() => block.evaluate((e) => getComputedStyle(e, '::before').backgroundColor)).toMatch(/^rgb\(2[24]\d, /);
  await expect(page.locator('.story .week li:nth-child(3) .done-mark')).toBeVisible();
});

test('every ready plan is named, and there is no picture but the logo', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.plans-list li')).toHaveCount(24);
  await expect(page.getByText('Gentle start, 3 days')).toBeVisible();
  expect(await page.locator('img').evaluateAll((all) => all.map((i) => i.getAttribute('src')))).toEqual(['/img/icon.svg']);
});

test('the home page of a first visit on a phone is under 200 KB', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const sizes: Promise<number>[] = [];
  page.on('response', (r) => sizes.push(r.body().then((b) => b.length)));
  await page.goto('/', { waitUntil: 'networkidle' });
  expect((await Promise.all(sizes)).reduce((a, b) => a + b, 0)).toBeLessThan(200_000);
});

test('the delete page has no button until deleting on the web works', async ({ page }) => {
  await page.goto('/delete-account');
  await expect(page.getByRole('button')).toHaveCount(0);
});

// The stand-in has this profile only the first time it is asked.
test('a removed profile is gone when the edge copy has run out', async ({ page, request }) => {
  test.setTimeout(200_000);
  test.skip(!process.env.SLOW, 'waits two minutes: SLOW=1 npm run test:browser');
  expect((await request.get('/u/goes_away')).status()).toBe(200);
  // Removed by now, and the copy at the edge still answers.
  expect((await request.get('/u/goes_away')).status()).toBe(200);
  await page.waitForTimeout(125_000);
  expect((await request.get('/u/goes_away')).status()).toBe(404);
});

test('the headers are the ones we mean', async ({ request }) => {
  for (const path of ['/', '/u/meera_p', '/.well-known/assetlinks.json']) {
    const headers = (await request.get(path)).headers();
    expect(headers['content-security-policy']).toContain("default-src 'none'");
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['set-cookie']).toBeUndefined();
  }
  expect((await request.get('/.well-known/assetlinks.json')).headers()['content-type']).toContain('application/json');
});
