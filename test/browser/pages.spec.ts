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

test('without movement the story is four whole steps, one under the other', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const [width, height] of [[390, 844], [1440, 900]] as const) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    const steps = await page.locator('.moment').evaluateAll((all) =>
      all.map((e) => ({ position: getComputedStyle(e).position, top: e.getBoundingClientRect().top, bottom: e.getBoundingClientRect().bottom, spill: e.scrollHeight - e.clientHeight })),
    );
    expect(steps).toHaveLength(4);
    steps.forEach((step, i) => {
      expect(step.position).toBe('relative');
      // About one screen high, and nothing cut off.
      expect(step.bottom - step.top).toBeGreaterThan(height * 0.75);
      expect(step.bottom - step.top).toBeLessThan(height * 1.3);
      expect(step.spill).toBeLessThanOrEqual(1);
      if (i) expect(step.top).toBeCloseTo(steps[i - 1]!.bottom, 0);
    });
  }
});

test('each step of the story holds the whole screen until the next one covers it', async ({ page }) => {
  for (const [width, height] of [[1440, 900], [390, 700]] as const) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    const story = await page.locator('.story').evaluate((e) => e.getBoundingClientRect().top + scrollY);
    for (const [i, name] of ['open', 'lift', 'rest'].entries()) {
      await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), story + i * height * 1.4 + height * 0.2);
      const at = await page.evaluate(([w, h]) => [2, h! - 3].map((y) => document.elementFromPoint(w! / 2, y)?.closest('.moment')?.className), [width, height]);
      for (const top of at) expect(top).toContain(`s-${name}`);
    }
  }
});

test('the weight counts only through weights that exist, and ends on the one lifted', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const kg = () => page.locator('.story .kg').evaluate((e) => getComputedStyle(e, '::after').content);
  const story = await page.locator('.story').evaluate((e) => e.getBoundingClientRect().top + scrollY);
  const seen = new Set<string>();
  for (let y = 0; y <= 2000; y += 40) {
    await page.evaluate((to) => scrollTo({ top: to, behavior: 'instant' }), story + y);
    seen.add(await kg());
  }
  expect([...seen].filter((s) => !['"40"', '"42.5"', '"45"', '"47.5"'].includes(s))).toEqual([]);
  expect(seen.size).toBeGreaterThan(2);
  expect(await kg()).toBe('"47.5"');
});

test('the day of the story fills in and gets its tick at the end', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const day = page.locator('.story .week li:nth-child(3)');
  const filled = () => day.locator('.block').evaluate((e) => getComputedStyle(e, '::after').transform);
  const story = await page.locator('.story').evaluate((e) => e.getBoundingClientRect().top + scrollY);
  await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), story + 3 * 900 * 1.4 - 100);
  expect(await filled()).not.toMatch(/^(none|matrix\(1, 0, 0, 1, 0, 0\))$/);
  await page.locator('.story').evaluate((e) => scrollTo({ top: e.getBoundingClientRect().bottom + scrollY - innerHeight, behavior: 'instant' }));
  await expect.poll(filled).toMatch(/^(none|matrix\(1, 0, 0, 1, 0, 0\))$/);
  await expect(day.locator('.done-mark')).toHaveCSS('opacity', '1');
  await expect(page.locator('.s-done')).not.toContainText('of 6');
});

test('each kind of plan shows the days one can choose, and there is no picture but the logo', async ({ page }) => {
  await page.goto('/');
  const days = await page.locator('.days').evaluateAll((all) => all.map((u) => [...u.children].map((li) => li.textContent).join('')));
  expect(days).toEqual(['123456', '12345', '1234', '3']);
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
