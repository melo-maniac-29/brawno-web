// Every page in a real browser, served as Cloudflare Pages serves it.
import plans from '../../data/plans.json' with { type: 'json' };
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import sharp from 'sharp';
import { HOSTILE_ID, PLAN_ID } from '../fixtures';

// The loader shows once a visit. Its own tests see to it; the others look at the page.
const seen = () => sessionStorage.setItem('seen', '1');
test.beforeEach(async ({ page }, info) => {
  if (!info.title.startsWith('the loader')) await page.addInitScript(seen);
});

const missing = ['/u/nobody', '/p/x', '/nothing-here'];
const pages = ['/', '/privacy', '/rules', '/terms', '/delete-account', '/licences', '/u/meera_p', '/u/nobody', `/p/${PLAN_ID}`, `/p/${HOSTILE_ID}`, '/p/x', '/t/ABCD2345', '/t/nope', '/w/ABC234XYZ', '/w/nope', '/open', '/nothing-here'];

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

  for (const [width, text] of [[320, 100], [320, 200], [768, 100], [1280, 100], [2560, 100]] as const) {
    test(`${path} fits ${width} px with ${text}% text`, async ({ page }) => {
      await page.setViewportSize({ width, height: 700 });
      await page.goto(path);
      // Through the object model: the content security policy refuses a style element.
      await page.evaluate((size) => (document.documentElement.style.fontSize = `${size}%`), text);
      const spill = await page.evaluate(() =>
        [...document.querySelectorAll('body *')]
          .filter((e) => !e.closest('.sr, .skip, .strip, [aria-hidden]') && e.getBoundingClientRect().right > document.documentElement.clientWidth + 1)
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

const HEADINGS = [
  'For people who keep meaning to go to the gym.',
  'I walk in and have no idea what to do.', 'What did I lift last time?', 'How long do I wait now?', 'Was that any good?',
  'I missed Monday, and then the whole week.',
  'Does it add up to anything?',
  'Am I actually getting stronger?',
  'I have 3 days a week.',
  'I don’t know what half of these machines are for.',
  'I go when someone is waiting.',
  'What is the catch?',
  'How do I get it on my phone?',
  'For people who keep meaning to go to the gym.',
];

test('the home page is eleven sections, each with its one thought', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('main > section')).toHaveCount(11);
  const headings = await page.locator('main :is(h1, h2.display)').allInnerTexts();
  expect(headings.map((h) => h.replace(/\s+/g, ' ').trim())).toEqual(HEADINGS);
});

test('the first screen of a phone says what it is and offers the app', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  for (const part of [page.getByRole('heading', { level: 1 }), page.locator('main').getByRole('link', { name: 'Get it for Android' }).first()]) {
    await expect(part).toBeInViewport();
  }
});

const into = (page: Page, selector: string) => page.locator(selector).evaluate((e) => scrollTo({ top: e.getBoundingClientRect().top + scrollY, behavior: 'instant' }));

// The look is clean: the app in its phones and the code for one are the only pictures.
test('the home page has no picture but the app in its phones and the code for one', async ({ page }) => {
  await page.goto('/');
  expect(await page.locator('img').evaluateAll((all) => all.filter((i) => !i.closest('.shot, .code-to-phone, .who')).length)).toBe(0);
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`orange is for the main action alone, ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.goto('/');
    const orange = await page.evaluate(() =>
      [...document.querySelectorAll('body *')].flatMap((e) =>
        e.closest('.loader, .logo, .point, .moved i')
          ? []
          : ['', '::before', '::after'].flatMap((part) => {
              const s = getComputedStyle(e, part);
              // Orange: far more red than green, and far more green than blue or none at all.
              return [s.backgroundColor, part ? '' : s.color, s.borderTopWidth !== '0px' ? s.borderTopColor : ''].some((c) => {
                const [r, g, b, a = 1] = (c.match(/[\d.]+/g) ?? []).map(Number);
                return a > 0 && r! > 150 && r! - g! > 60 && g! >= b!;
              }) && !e.matches('.b.main')
                ? [`${e.tagName}.${e.className}${part}`]
                : [];
            }),
      ),
    );
    expect(orange).toEqual([]);
  });
}

/** Scrolls so that the reader is at this moment of the day, 0 to 3. */
const moment = (page: Page, i: number) => page.locator(`#m${i + 1}`).evaluate((e) => e.scrollIntoView({ behavior: 'instant' }));
/** What the pinned day shows: the moments whose words are there, the phone on top and the count. */
const now = (page: Page) =>
  page.evaluate(() => {
    const there = (e: Element) => +getComputedStyle(e).opacity > 0.99;
    // A phone screen is there once it has slid all the way up over the one before.
    const up = (e: Element) => parseFloat(getComputedStyle(e.querySelector('img.light')!).translate.split(' ')[1] ?? '0') === 0;
    return {
      text: [...document.querySelectorAll('.moment .text')].flatMap((e, i) => (there(e) ? [i] : [])),
      phone: [...document.querySelectorAll('.moment .shot')].flatMap((e, i) => (up(e) ? [i] : [])).pop(),
      count: [...document.querySelectorAll('.count > span')].flatMap((e, i) => (there(e) ? [i] : [])).pop(),
    };
  });

test('on a computer the day holds still, and the row one reads turns to ink, opens, and changes the phone', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  for (const i of [0, 1, 2, 3, 1]) {
    await moment(page, i);
    await expect.poll(() => now(page), { message: `${i}` }).toEqual({ text: [i], phone: i, count: i });
    const text = (await page.locator('.moment .text').nth(i).boundingBox())!;
    // The open words lie between their heading and the next.
    expect(text.y).toBeGreaterThanOrEqual((await page.locator('.moment h2').nth(i).boundingBox())!.y + 50);
    if (i < 3) expect(text.y + text.height).toBeLessThan((await page.locator('.moment h2').nth(i + 1).boundingBox())!.y);
    else expect(text.y + text.height).toBeLessThan(900);
    const phone = (await page.locator('.moment .shot').nth(i).boundingBox())!;
    expect(phone.y).toBeGreaterThanOrEqual(80);
    expect(phone.y + phone.height).toBeLessThanOrEqual(900);
  }
});

test('the clock beside a moment is a link to it', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await moment(page, 0);
  await page.getByRole('link', { name: '18:08' }).click();
  await expect.poll(async () => (await now(page)).count).toBe(2);
});

for (const [width, height, motion] of [[390, 844, 'no-preference'], [1440, 900, 'reduce'], [768, 1024, 'no-preference']] as const) {
  test(`without a pinned day every moment is open with its phone, ${width} ${motion}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: motion });
    await page.setViewportSize({ width, height });
    await page.goto('/');
    for (const text of await page.locator('.moment .text').all()) await expect(text).toHaveCSS('opacity', '1');
    const tops = await page.locator('.moment .shot').evaluateAll((all) => all.map((e) => e.getBoundingClientRect().top + scrollY));
    expect(new Set(tops.map(Math.round)).size).toBe(4);
  });
}

/** How much of the bar can be seen. */
const barShows = (page: Page) => page.locator('header.site').evaluate((e) => Math.round(e.getBoundingClientRect().bottom));

test('the top bar is roomy at the top and compact once one reads, leaves on the way down and returns on the way up', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  expect(await barShows(page)).toBe(96);
  // The bar's ends are the page's ends.
  expect((await page.locator('header.site .brand').boundingBox())!.x).toBe(48);
  await into(page, '#yours');
  await expect.poll(() => barShows(page)).toBeLessThanOrEqual(0);
  await page.mouse.wheel(0, -100);
  await expect.poll(() => barShows(page)).toBe(64);
});

test('the button in the bar is quiet while another orange one is in view, and orange after that', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const get = page.locator('header.site .k');
  await expect(get).not.toHaveClass(/main/);
  await into(page, '#missed');
  await expect(get).toHaveClass(/main/);
  await into(page, '#end');
  await expect(get).not.toHaveClass(/main/);
});

test('the bar marks the part one is reading, and a part jumped to is not covered by it', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const current = page.locator('header.site .wrap > nav [aria-current]');
  await expect(current).toHaveCount(0);
  for (const name of ['What is the catch?', 'Plans']) {
    await page.locator('header.site .wrap > nav').getByRole('link', { name }).click();
    await expect(current).toHaveText(name);
    const heading = await page.locator(name === 'Plans' ? '#plans h2' : '#yours h2').boundingBox();
    expect(heading!.y).toBeGreaterThanOrEqual(await barShows(page));
    await page.mouse.wheel(0, -10);
  }
});

test('a phone has a menu that opens, leads to a part and closes, also from the keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/');
  const open = page.getByRole('button', { name: 'Menu' });
  const menu = page.locator('#menu');
  await open.press('Enter');
  await expect(menu).toBeVisible();
  await expect(menu.getByRole('link')).toHaveText(['A day with it', 'A missed day', 'Plans', 'With someone', 'What is the catch?', 'How to get it', 'Get it for Android']);
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await open.click();
  await menu.getByRole('button', { name: 'Close' }).click();
  await expect(menu).toBeHidden();
  await open.click();
  await menu.getByRole('link', { name: 'Plans' }).click();
  await expect(menu).toBeHidden();
  await expect(page.locator('#plans')).toBeInViewport();
});

test('the menu keeps the keyboard and the page still, gives both back, and Back closes it', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/privacy');
  await page.goto('/');
  const open = page.getByRole('button', { name: 'Menu' });
  const menu = page.locator('#menu');
  await open.press('Enter');
  await expect(menu.getByRole('button', { name: 'Close' })).toBeFocused();
  for (let i = 0; i < 14; i++) {
    await page.keyboard.press('Tab');
    // Past the last control the browser's own bar may have the keyboard; the page behind never does.
    expect(await page.evaluate(() => document.activeElement === document.body || !!document.activeElement!.closest('#menu'))).toBe(true);
  }
  await page.mouse.wheel(0, 800);
  await page.waitForTimeout(200);
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await page.keyboard.press('Escape');
  await expect(open).toBeFocused();
  await open.click();
  await menu.locator('[data-switch]').click();
  await expect(menu.locator('[data-switch]')).toHaveText(/Switch to (light|dark)/);
  await page.goBack();
  await expect(menu).toBeHidden();
  await expect(page).toHaveURL(/\/$/);
  // Closing it left no step behind: one Back now leaves the page.
  await open.click();
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);
  await page.goBack();
  await expect(page).toHaveURL(/privacy/);
});

test('the missed workout can be put on another free day', async ({ page }) => {
  await page.goto('/');
  await into(page, '#missed');
  await expect(page.getByRole('radio', { name: 'Tuesday' })).toBeChecked();
  const moved = page.locator('.moved');
  const place = async () => {
    const box = (await moved.boundingBox())!;
    return box.x + box.y;
  };
  const before = await place();
  await page.getByRole('radio', { name: 'Tuesday' }).press('ArrowRight');
  await expect(page.getByRole('radio', { name: 'Thursday' })).toBeChecked();
  await expect(page.locator('.says')).toContainText('on Thursday', { useInnerText: true });
  await expect.poll(place).toBeGreaterThan(before + 40);
});

test('the year grows as it is read to, and the number counts what is shown', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await expect(page.locator('[data-count]')).toHaveText('0');
  await expect(page.locator('.bars rect.wait')).toHaveCount(52);
  await into(page, '#year');
  await expect(page.locator('.bars rect.wait')).toHaveCount(0);
  await expect(page.locator('[data-count]')).toHaveText('128');
});

test('a cheer rises beside the friend and leaves', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-cheer]').first().click();
  await expect(page.locator('.cheer')).toHaveText('Go!');
  await expect(page.locator('.cheer')).toHaveCount(0);
});

test('the words arrive when reached, and nothing waits for who asks for less movement', async ({ page }) => {
  await page.goto('/');
  const words = page.locator('#stronger .head');
  await expect(words).toHaveCSS('opacity', '0');
  await into(page, '#stronger');
  await expect(words).toHaveCSS('opacity', '1');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  for (const part of await page.locator('[data-in]').all()) await expect(part).toHaveCSS('opacity', '1');
});

test('the phones show the app in the chosen light or dark, and only that picture', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('.shot')).toHaveCount(5);
  const shown = () => page.locator('.shot img:visible').evaluateAll((all) => all.map((i) => i.getAttribute('src')));
  expect(await shown()).toEqual(['today', 'today', 'set', 'rest', 'done'].map((s) => `/app/${s}-light.webp`));
  await page.locator('header.site [data-switch]:visible').click();
  await expect.poll(shown).toEqual(['today', 'today', 'set', 'rest', 'done'].map((s) => `/app/${s}-dark.webp`));
});

test('choosing another exercise moves nothing below it', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const names = page.locator('#first input');
  const heights = new Set<number>();
  for (let i = 0; i < 6; i++) {
    await names.nth(i).evaluate((e) => (e as HTMLInputElement).click());
    heights.add(await page.locator('#first').evaluate((e) => (e as HTMLElement).offsetHeight));
  }
  expect(heights.size).toBe(1);
});

test('one exercise at a time says how, also from the keyboard', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await into(page, '#first');
  const names = page.locator('#first input');
  await expect(names).toHaveCount(6);
  await expect(page.locator('.notes:visible')).toHaveCount(1);
  await names.nth(1).press('ArrowRight');
  await expect(names.nth(2)).toBeChecked();
  await expect(page.locator('.notes:visible')).toContainText('Watch for');
  const name = (await page.locator('.strip label').nth(2).boundingBox())!;
  expect(Math.abs(name.x + name.width / 2 - page.viewportSize()!.width / 2)).toBeLessThan(8);
});

test('every choice of days and place shows the ready plans for it, and every plan can be found', async ({ page }) => {
  await page.goto('/');
  const seen = new Set<string>();
  for (let days = 1; days <= 6; days++) {
    await page.locator(`label[for=d${days}]`).click();
    for (const kind of ['new', 'lift', 'db', 'none', 'gentle']) {
      await page.locator(`label[for=k-${kind}]`).click();
      const titles = await page.locator('.choice:visible h3').allInnerTexts();
      const none = await page.locator('.choice.none-ready:visible').count();
      expect(titles.length > 0).toBe(none === 0);
      expect(none).toBeLessThanOrEqual(1);
      for (const title of titles) seen.add(title);
      for (const card of await page.locator('article.choice:visible').all()) await expect(card.locator('.days > li.on')).toHaveCount(days);
    }
  }
  expect([...seen].sort()).toEqual(plans.map((p) => p.title).sort());
});

test('a first visit on a phone is under 300 KB before it scrolls far', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const sizes: Promise<number>[] = [];
  page.on('response', (r) => sizes.push(r.body().then((b) => b.length)));
  await page.goto('/', { waitUntil: 'networkidle' });
  expect((await Promise.all(sizes)).reduce((a, b) => a + b, 0)).toBeLessThan(300_000);
});

test('the delete page has no button until deleting on the web works', async ({ page }) => {
  await page.goto('/delete-account');
  // The one button of this page is the light switch in the header and the footer.
  await expect(page.locator('main button')).toHaveCount(0);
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

test('one switch in the bar says what it will do, follows the device until chosen, and the choice stays', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('footer.site [data-switch]')).toHaveCount(0);
  const ground = () => page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor);
  const light = await ground();
  const button = page.locator('header.site .wrap > [data-switch]');
  const box = (await button.boundingBox())!;
  expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(48);
  await expect(button).toHaveAccessibleName('Switch to dark');
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await expect(button).toHaveAccessibleName('Switch to light');
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await button.click();
  await expect(button).toHaveAccessibleName('Switch to light');
  expect(await ground()).not.toBe(light);
  await page.goto('/privacy');
  expect(await ground()).not.toBe(light);
  expect(await page.locator('meta[name=theme-color]').first().getAttribute('content')).toBe('#0e0e0e');
  await button.press('Enter');
  await expect.poll(ground).toBe(light);
});

test('another tab follows the switch', async ({ page, context }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  const other = await context.newPage();
  await other.emulateMedia({ colorScheme: 'light' });
  await other.goto('/privacy');
  await page.locator('header.site .wrap > [data-switch]').click();
  await expect(other.locator('html')).toHaveCSS('color-scheme', 'dark');
  await expect(other.locator('html')).toHaveCSS('background-color', 'rgb(14, 14, 14)');
});

test.describe('without scripts', () => {
  test.use({ javaScriptEnabled: false });
  test('there is no switch and no loader, and the page is whole', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('[data-switch]').first()).toBeHidden();
    await expect(page.locator('.loader')).toBeHidden();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });
});

/** Holds the letters back, as a slow line would. */
const slow = (page: Page) => page.route('**/fonts/geist.woff2', async (route) => (await new Promise((r) => setTimeout(r, 1500)), route.continue()));

test('the loader shows only when the letters are slow, leaves with them, and not again in the visit', async ({ page }) => {
  await slow(page);
  await page.goto('/', { waitUntil: 'commit' });
  await expect(page.locator('.loader')).toBeVisible();
  await expect(page.locator('.loader')).toBeHidden({ timeout: 4000 });
  await page.reload({ waitUntil: 'commit' });
  await page.waitForTimeout(600);
  expect(await page.locator('.loader').isVisible()).toBe(false);
});

test('a quick page has no loader at all', async ({ page }) => {
  await page.goto('/');
  await page.waitForTimeout(500);
  expect(await page.locator('.loader').isVisible()).toBe(false);
});

test('the loader ends at once on a key, and is never shown to who asks for less movement', async ({ page }) => {
  await slow(page);
  await page.goto('/', { waitUntil: 'commit' });
  await expect(page.locator('.loader')).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.locator('.loader')).toBeHidden({ timeout: 100 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.evaluate(() => sessionStorage.clear());
  await page.reload({ waitUntil: 'commit' });
  await page.waitForTimeout(600);
  expect(await page.locator('.loader').isVisible()).toBe(false);
});

test('the footer of every page leads to the app, the project and the small print', async ({ page }) => {
  for (const path of ['/', '/privacy', '/u/meera_p']) {
    await page.goto(path);
    for (const name of ['How to install', 'Releases', 'Source code', 'Report a problem', 'Contribute', 'Privacy', 'Delete account', 'Licences']) {
      await expect(page.locator('footer.site').getByRole('link', { name })).toBeVisible();
    }
  }
});

test('past either end of a page is the colour that is at that end, in light and dark', async ({ page }) => {
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    for (const path of ['/', '/privacy', '/u/meera_p']) {
      await page.goto(path);
      const colour = (selector: string) => page.locator(selector).evaluate((e) => getComputedStyle(e).backgroundColor);
      expect(await colour('html')).toBe(await colour('header.site'));
      expect(await colour('html')).toBe(await colour('footer.site'));
      await expect(page.locator('html')).toHaveCSS('overscroll-behavior-y', 'none');
    }
  }
});

test('the week shows the chosen days, and a day shows its exercises', async ({ page }) => {
  await page.goto('/');
  const card = page.locator('.choice:visible').first();
  await expect(card.locator('.days > li')).toHaveCount(7);
  await expect(card.locator('.days > li.on')).toHaveCount(3);
  const second = card.locator('.days > li.on').nth(1);
  await second.locator('label').click();
  const list = card.locator('.lists > div:visible');
  await expect(list).toHaveCount(1);
  await expect(list.locator('li').first()).toBeVisible();
  await expect(card.getByText('Machine horizontal leg press')).toHaveCount(0);
  await page.locator('label[for=d2]').click();
  await expect(page.locator('.choice:visible').first().locator('.days > li.on')).toHaveCount(2);
});

// The owner's rule: no blue anywhere.
test.describe('colour', () => {
  // For the one style that hides the app's pictures.
  test.use({ bypassCSP: true });
  for (const colorScheme of ['light', 'dark'] as const) {
    test(`no pixel of the home page is blue, ${colorScheme}`, async ({ page }) => {
      test.setTimeout(120_000);
      await page.emulateMedia({ colorScheme });
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto('/');
      await page.waitForTimeout(1200);
      const to = await page.evaluate(() => document.body.scrollHeight - innerHeight);
      const found: string[] = [];
      for (let i = 0; i < 24; i++) {
        await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), (to * i) / 23);
        // The app's pictures show its 3D figures, which are not ours to colour.
        const data = await sharp(await page.screenshot({ style: '.shot img { visibility: hidden }' })).removeAlpha().raw().toBuffer();
        let blue = 0;
        for (let p = 0; p < data.length; p += 3) if (data[p + 2]! > data[p]! + 12) blue++;
        if (blue) found.push(`position ${i}: ${blue} pixels`);
      }
      expect(found).toEqual([]);
    });
  }
});

test('the rules are in the footer, and nothing links to the draft terms', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('footer').getByRole('link', { name: 'Rules' })).toHaveAttribute('href', '/rules');
  await expect(page.locator('a[href="/terms"]')).toHaveCount(0);
});

test('on a computer the choices and the week are side by side, each day with its minutes', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const picks = (await page.locator('.days-pick').boundingBox())!;
  const week = (await page.locator('.choice:visible').first().boundingBox())!;
  expect(week.x).toBeGreaterThan(picks.x + picks.width);
  await expect(page.locator('.choice:visible .days em').first()).toHaveText(/^about \d+ min$/);
  await page.setViewportSize({ width: 320, height: 640 });
  const boxes = await Promise.all((await page.locator('.days-pick label').all()).map(async (l) => (await l.boundingBox())!));
  expect(new Set(boxes.map((b) => Math.round(b.y))).size).toBe(1);
  for (const box of boxes) expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
});

for (const width of [320, 390, 768, 1024, 1440, 1920]) {
  test(`no heading of the home page breaks inside a written line or leaves a word alone at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const wrong = await page.locator('main h2.display').evaluateAll((all) =>
      all.flatMap((h) => {
        // The words on each line as the browser has set them.
        const lines = new Map<number, string[]>();
        for (const line of h.querySelectorAll('.l')) {
          const text = line.firstChild as Text;
          for (const word of text.data.matchAll(/\S+/g)) {
            const range = document.createRange();
            range.setStart(text, word.index);
            range.setEnd(text, word.index + word[0].length);
            const top = Math.round(range.getBoundingClientRect().top);
            lines.set(top, [...(lines.get(top) ?? []), word[0]]);
          }
        }
        const written = h.querySelectorAll('.l').length;
        const wide = !h.classList.contains('flow') && innerWidth >= 390;
        // A line written as one word may stand alone.
        const single = new Set([...h.querySelectorAll('.l')].map((l) => l.textContent!.trim()));
        const alone = [...lines.values()].some((words) => words.length === 1 && !single.has(words[0]!));
        return (wide && lines.size > written) || (h.classList.contains('flow') && alone) ? [`${h.textContent}: ${[...lines.values()].map((w) => w.join(' ')).join(' / ')}`] : [];
      }),
    );
    expect(wrong).toEqual([]);
  });
}
