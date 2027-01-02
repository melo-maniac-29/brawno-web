// Every page in a real browser, served as Cloudflare Pages serves it.
import exercises from '../../data/exercises.json' with { type: 'json' };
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
const pages = ['/', '/privacy', '/rules', '/terms', '/delete-account', '/licences', '/u/meera_p', '/u/nobody', `/p/${PLAN_ID}`, `/p/${HOSTILE_ID}`, '/p/x', '/t/ABCD2345', '/c/ABCD234567', '/t/nope', '/w/ABC234XYZ', '/w/nope', '/open', '/nothing-here'];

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
          .filter((e) => !e.closest('.sr, .skip, [aria-hidden], .cards > li') && e.getBoundingClientRect().right > document.documentElement.clientWidth + 1)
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

test('a trainer’s link shows its code and opens the app', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/c/ABCD234567');
  await page.getByRole('button', { name: 'Copy the code' }).click();
  await expect(page.getByRole('button', { name: 'Copied' })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('ABCD234567');
  await expect(page.getByText('ABCD234567')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Open in Brawno' })).toHaveAttribute('href', 'brawno://coach/ABCD234567');
  await page.goto('/c/ABCD2345');
  await expect(page.getByText('This link is not complete')).toBeVisible();
});

const HEADINGS = ['Today’s workout is ready.', 'Pick a plan.', 'Lift. Tap.', 'Done.', 'How many days have you got?', 'It adds up.', 'Go together.', 'The catch?', 'How to get it'];

test('the home page is seven parts, each with its one thought', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('main > section')).toHaveCount(7);
  const headings = await page.locator('main :is(h1, h2)').allTextContents();
  expect(headings.map((h) => h.replace(/\s+/g, ' ').trim())).toEqual(HEADINGS);
});

for (const [width, height] of [[360, 640], [390, 844], [1024, 768], [1366, 768], [1440, 900]] as const) {
  test(`the first screen says what it is, shows the app and offers it at ${width} by ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeInViewport({ ratio: 1 });
    await expect(page.locator('.hero .band')).toBeInViewport({ ratio: 1 });
    await expect(page.locator('.hero .phone')).toBeInViewport({ ratio: 0.1 });
  });
}

for (const width of [768, 1024, 1280]) {
  test(`no words of the home page lie on other words or run out of the window at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const found = await page.evaluate(() => {
      const range = document.createRange(), words: { e: Element; t: string; r: DOMRect }[] = [];
      const walk = document.createTreeWalker(document.querySelector('main')!, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        const e = n.parentElement!;
        if (!n.textContent!.trim() || e.closest('.sr, .cards > li') || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
        range.selectNodeContents(n);
        for (const r of range.getClientRects()) {
          // The heavy letters stand in lines closer than their own box: count the middle of each line.
          const cut = r.height * 0.24;
          if (r.width > 1) words.push({ e, t: n.textContent!.trim().slice(0, 24), r: new DOMRect(r.x, r.y + cut, r.width, r.height - 2 * cut) });
        }
      }
      const on: string[] = [];
      for (const [i, a] of words.entries())
        for (const b of words.slice(i + 1))
          if (a.e !== b.e && Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left) > 2 && Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top) > 2) on.push(`${a.t} / ${b.t}`);
      return { on: [...new Set(on)].slice(0, 30), wide: document.documentElement.scrollWidth - innerWidth };
    });
    expect(found).toEqual({ on: [], wide: 0 });
  });
}

test('the exercise of the example is called as the app calls it', async ({ page }) => {
  // Copied from the app by tool/sync-app.mjs: the full names, and the short ones its plans show.
  const known = [...Object.values(exercises), ...plans.flatMap((p) => p.week.flatMap((d) => d.exercises))];
  await page.goto('/');
  expect(known).toContain(await page.locator('.try .ex b').innerText());
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`three sets lead from Done through the rest to orange, and back, ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    const box = page.locator('.try'), band = box.locator('.band');
    const ground = () => box.evaluate((e) => getComputedStyle(e).backgroundColor);
    const black = await ground(), { height } = (await box.boundingBox())!;
    await page.getByRole('button', { name: 'More weight' }).click();
    await expect(page.locator('#kg')).toHaveText('47.5');
    await expect(band).toHaveText('47.5 kg, 10 timesDone');
    await band.click();
    // Resting: the clock runs, and the band no longer says Done.
    await expect(page.getByRole('timer')).toHaveText('2:00');
    await expect(page.getByRole('timer')).toHaveText('1:59');
    await expect(band).toHaveText('Then set 2 of 3Skip');
    await expect(box.locator('.log li')).toHaveText(['Set 1 47.5 kg, 10 times', 'Set 2 next', 'Set 3 ']);
    await band.click();
    await expect(box.locator('.log li').nth(1)).toHaveText('Set 2 now');
    for (let i = 0; i < 3; i++) await band.click();
    const end = box.getByRole('heading', { name: 'Done.' });
    await expect(end).toBeFocused();
    await expect(box).toContainText('Next time: 50 kg. You did all 10, three times.');
    await expect(band).toBeHidden();
    await expect.poll(ground).toBe(colorScheme === 'light' ? 'rgb(240, 83, 31)' : 'rgb(255, 122, 69)');
    // Nothing under it moved.
    expect((await box.boundingBox())!.height).toBe(height);
    await page.getByRole('button', { name: 'Do it again' }).click();
    await expect.poll(ground).toBe(black);
    await expect(band).toBeFocused();
    await expect(box.locator('.log li').first()).toHaveText('Set 1 now');
  });
}

test('the set is done from the keyboard, and is told to a screen reader', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'One time less' }).press('Enter');
  const band = page.locator('.try .band');
  await band.press('Enter');
  await expect(page.locator('#said')).toHaveText('Set 1 saved: 45 kg, 9 times. Rest, 2 minutes.');
  // The same button stays under the finger and the keyboard.
  await expect(band).toBeFocused();
  for (let i = 0; i < 4; i++) await page.keyboard.press('Enter');
  await expect(page.locator('.try .fin')).toContainText('Next time your numbers are already filled in.');
});

test('the weight steps as the app steps it, and stops at the ends', async ({ page }) => {
  await page.goto('/');
  const less = page.getByRole('button', { name: 'Less weight' });
  for (let i = 0; i < 14; i++) await less.click();
  await expect(page.locator('#kg')).toHaveText('10');
  await less.click();
  await expect(page.locator('#kg')).toHaveText('9');
  for (let i = 0; i < 12; i++) await less.click();
  await expect(page.locator('#kg')).toHaveText('1');
  for (let i = 0; i < 12; i++) await page.getByRole('button', { name: 'One time less' }).click();
  await expect(page.locator('.try .nums')).toContainText('1time', { ignoreCase: true });
});

test('the bar takes the colour of the part under it, and gives it back', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await page.goto('/');
  const bar = page.locator('header.site');
  await expect(bar).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await into(page, '#year');
  await page.mouse.wheel(0, 40);
  await expect(bar).toHaveCSS('background-color', 'rgb(14, 14, 14)');
  await expect(page.locator('meta[name=theme-color]').first()).toHaveAttribute('content', '#0e0e0e');
  await into(page, '#yours');
  await page.mouse.wheel(0, 40);
  await expect(bar).toHaveCSS('background-color', 'rgb(255, 255, 255)');
});

const into = (page: Page, selector: string) => page.locator(selector).evaluate((e) => scrollTo({ top: e.getBoundingClientRect().top + scrollY, behavior: 'instant' }));

test('every picture of the home page is there, and the screens are those of the light or dark that is on', async ({ page }) => {
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.goto('/');
    const empty = await page.evaluate(async () => {
      const all = [...document.querySelectorAll('img')];
      for (const i of all) i.loading = 'eager';
      await Promise.all(all.map((i) => i.decode().catch(() => {})));
      return all.filter((i) => !i.naturalWidth).map((i) => i.src);
    });
    expect(empty).toEqual([]);
    const shown = await page.locator('.phone > img').evaluateAll((all) => all.filter((i) => i.checkVisibility()).map((i) => i.getAttribute('src')));
    expect(shown).toEqual(['today-', 'explore-', 'done', 'progress-', 'friends-'].map((n) => `/img/app/${n}${n === 'done' ? '' : colorScheme}.webp`));
  }
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`orange is for the action and for what is done, ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.goto('/');
    const orange = await page.evaluate(() =>
      [...document.querySelectorAll('body *')].flatMap((e) =>
        e.closest('.loader, .logo, .rest-line, [data-room=orange]')
          ? []
          : ['', '::before', '::after'].flatMap((part) => {
              const s = getComputedStyle(e, part);
              // Orange: far more red than green, and far more green than blue or none at all.
              return [s.backgroundColor, part ? '' : s.color, s.borderTopWidth !== '0px' ? s.borderTopColor : ''].some((c) => {
                const [r, g, b, a = 1] = (c.match(/[\d.]+/g) ?? []).map(Number);
                return a > 0 && r! > 150 && r! - g! > 60 && g! >= b!;
              }) && !e.matches('.b.main, .band')
                ? [`${e.tagName}.${e.className}${part}`]
                : [];
            }),
      ),
    );
    expect(orange).toEqual([]);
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
  await into(page, '#plans');
  await expect(get).toHaveClass(/main/);
  await page.locator('#install .band').scrollIntoViewIfNeeded();
  await expect(get).not.toHaveClass(/main/);
});

test('the bar marks the part one is reading, and a part jumped to is not covered by it', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const current = page.locator('header.site .wrap > nav [aria-current]');
  await expect(current).toHaveCount(0);
  for (const name of ['Questions', 'Plans']) {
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
  await expect(menu.getByRole('link')).toHaveText(['How it works', 'Plans', 'Your year', 'With friends', 'Questions', 'How to get it', 'Get it for Android']);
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

test('the year grows as it is read to, and the number counts what is shown', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await expect(page.locator('[data-count]')).toHaveText('0');
  await expect(page.locator('.bars rect.wait')).toHaveCount(52);
  await into(page, '#year');
  await expect(page.locator('.bars rect.wait')).toHaveCount(0);
  await expect(page.locator('[data-count]')).toHaveText('128');
});

test('a cheer says that it was sent', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Send “Go!”' }).click();
  await expect(page.locator('#sent')).toHaveText('“Go!” sent. Your friend sees it between sets.');
});

test('the words arrive when reached, and nothing waits for who asks for less movement', async ({ page }) => {
  await page.goto('/');
  const words = page.locator('#plans .head');
  await expect(words).toHaveCSS('opacity', '0');
  await into(page, '#plans');
  await expect(words).toHaveCSS('opacity', '1');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  for (const part of await page.locator('[data-in]').all()) await expect(part).toHaveCSS('opacity', '1');
});

test('each number of days shows its plans, and every plan can be found and opened', async ({ page }) => {
  await page.goto('/');
  const found: string[] = [];
  for (let days = 1; days <= 6; days++) {
    await page.locator(`label[for=d${days}]`).click();
    const titles = await page.locator('.card:visible h3').allInnerTexts();
    expect(titles.sort()).toEqual(plans.filter((p) => p.days === days).map((p) => p.title).sort());
    found.push(...titles);
  }
  expect(found.sort()).toEqual(plans.map((p) => p.title).sort());
  await page.locator('label[for=d3]').click();
  const card = page.locator('.card:visible').first();
  await card.getByText('What’s in it').click();
  await expect(card.locator('details h4')).toHaveCount(3);
  await expect(card.locator('details li').first()).toBeVisible();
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
    // Nothing that would do nothing: the set is an example, and the way to the app is there.
    for (const dead of ['.try .band', '.try .pm', '.try .fin']) await expect(page.locator(dead).first()).toBeHidden();
    await expect(page.locator('[data-cheer]').first()).toBeDisabled();
    await expect(page.locator('.try .fig').first()).toHaveText('45kg');
    await expect(page.locator('.hero').getByRole('link', { name: 'Get it for Android' })).toBeVisible();
    await expect(page.locator('[data-switch]').first()).toBeHidden();
    await expect(page.locator('.loader')).toBeHidden();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });
});

/** Holds the letters back, as a slow line would. */
const slow = (page: Page) => page.route('**/fonts/bricolage.woff2', async (route) => (await new Promise((r) => setTimeout(r, 1500)), route.continue()));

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

// The owner's rule: no blue anywhere. The mats in the pictures of exercises are the app's, and not counted.
test.describe('colour', () => {
  for (const colorScheme of ['light', 'dark'] as const) {
    test(`no pixel of the home page is blue, ${colorScheme}`, async ({ page }) => {
      test.setTimeout(120_000);
      await page.emulateMedia({ colorScheme });
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto('/');
      for (const image of await page.locator('main img').all()) await image.evaluate((e) => (e.style.visibility = 'hidden'));
      await page.waitForTimeout(1200);
      const to = await page.evaluate(() => document.body.scrollHeight - innerHeight);
      const found: string[] = [];
      for (let i = 0; i < 24; i++) {
        await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), (to * i) / 23);
        const data = await sharp(await page.screenshot()).removeAlpha().raw().toBuffer();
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

test('the days stand in one row on the narrowest phone, each large enough for a finger', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/');
  const boxes = await Promise.all((await page.locator('.days-pick label').all()).map(async (l) => (await l.boundingBox())!));
  expect(new Set(boxes.map((b) => Math.round(b.y))).size).toBe(1);
  for (const box of boxes) expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
});

for (const width of [320, 390, 768, 1024, 1440, 1920]) {
  test(`no heading of the home page leaves a short word alone on its last line at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const wrong = await page.locator('main :is(h1, h2).display').evaluateAll((all) =>
      all.flatMap((h) => {
        const text = h.firstChild as Text, words = [...text.data.matchAll(/\S+/g)];
        const top = (m: RegExpMatchArray) => {
          const range = document.createRange();
          range.setStart(text, m.index!);
          range.setEnd(text, m.index! + m[0].length);
          return Math.round(range.getBoundingClientRect().top);
        };
        const last = words.at(-1)!;
        return words.length > 2 && last[0].length < 6 && top(last) !== top(words.at(-2)!) ? [text.data] : [];
      }),
    );
    expect(wrong).toEqual([]);
  });
}
