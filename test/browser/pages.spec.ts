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
          .filter((e) => !e.closest('.sr, .skip, [aria-hidden]') && e.getBoundingClientRect().right > document.documentElement.clientWidth + 1)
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
  'Done.',
  'I walk in and have no idea what to do.',
  'I missed Monday, and then the whole week.',
  'I go when someone is waiting.',
  'Does it add up to anything?',
  'Am I actually getting stronger?',
  'I have 3 days a week.',
  'What is the catch?',
  'How do I get it on my phone?',
];

test('the home page is eight sections, each with its one thought', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('main > section')).toHaveCount(8);
  const headings = await page.locator('main :is(h1, h2.display)').evaluateAll((all) => all.map((h) => (h as HTMLElement).innerText || h.textContent!));
  expect(headings.map((h) => h.replace(/\s+/g, ' ').trim())).toEqual(HEADINGS);
});

test('the first screen of a phone says what it is, offers the app and has the set with its Done', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const main = page.locator('main');
  for (const part of [page.getByRole('heading', { level: 1 }), main.getByRole('link', { name: 'Get it for Android' }).first(), page.locator('#kg'), main.getByRole('button', { name: /Done/ })]) {
    await expect(part).toBeInViewport({ ratio: 1 });
  }
});

for (const { width, height } of [{ width: 1024, height: 768 }, { width: 1280, height: 720 }, { width: 1366, height: 768 }]) {
  test(`the set, the rest and Done each fit a low window of ${width} by ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const band = page.locator('.hero > .band:visible');
    const fits = async (...parts: string[]) => {
      for (const part of [band, ...parts.map((s) => page.locator(s))]) await expect(part).toBeInViewport({ ratio: 1 });
      // Nothing of the room lies under the bar.
      expect(await page.evaluate(() => scrollY)).toBe(0);
    };
    await fits('.hero h1', '.say .go', '#kg', '#reps');
    await band.click();
    await fits('.inroom .name', '.then', '#clock', '.clock p:last-child');
    for (let i = 0; i < 4; i++) await band.click();
    await fits('.fin h2', '.fin .sum', '.figs', '.again');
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
        if (!n.textContent!.trim() || e.closest('.sr, .days li:not(.on)') || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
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

test('the exercises of the example are called as the app calls them', async ({ page }) => {
  // Both files are copied from the app by tool/sync-app.mjs: the full names, and the short ones its plans show.
  const known = new Set([...Object.values(exercises), ...plans.flatMap((p) => p.week.flatMap((d) => d.exercises))]);
  await page.goto('/');
  const shown = await page.locator('.rows5 b, .then li, .lifts b, .inroom .name, [data-now=anu]').evaluateAll((all) => all.map((e) => (e.firstChild as Text).data.split(',')[0]!.trim()));
  expect(shown.length).toBeGreaterThan(12);
  expect(shown.filter((name) => !known.has(name))).toEqual([]);
});

/** The ground of the first screen and of the bar above it. */
const grounds = (page: Page) =>
  page.evaluate(() => {
    const hero = document.querySelector<HTMLElement>('.hero')!, room = hero.dataset.room;
    // A room is a colour risen over the first screen; without one the page shows through.
    const risen = getComputedStyle(hero, room === 'orange' ? '::after' : '::before');
    return [room && risen.transform === 'none' ? risen.backgroundColor : getComputedStyle(document.body).backgroundColor, getComputedStyle(document.querySelector('header.site')!).backgroundColor];
  });
const BLACK = { light: 'rgb(14, 14, 14)', dark: 'rgb(0, 0, 0)' }, ORANGE = { light: 'rgb(240, 83, 31)', dark: 'rgb(255, 122, 69)' };

for (const colorScheme of ['light', 'dark'] as const) {
  test(`doing the set leads from the page into the black room and ends in orange, ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    const home = await grounds(page);
    const done = page.locator('.hero').getByRole('button', { name: /Done/ });
    await page.getByRole('button', { name: 'More weight' }).click();
    await expect(page.locator('#kg')).toHaveText('47.5');
    await done.click();
    // Resting, in the room: the clock runs, and the band no longer says Done.
    await expect.poll(() => grounds(page)).toEqual([BLACK[colorScheme], BLACK[colorScheme]]);
    expect(home).not.toContain(BLACK[colorScheme]);
    await expect(page.getByRole('timer')).toHaveText('2:00');
    await expect(page.getByRole('timer')).toHaveText('1:59');
    await expect(page.locator('.log li').first()).toHaveText('Set 1 47.5 kg, 10 times, done');
    await expect(page.getByRole('heading', { level: 1 })).toBeAttached();
    const skip = page.getByRole('button', { name: /Skip rest/ });
    await expect(skip).toBeInViewport({ ratio: 1 });
    await skip.click();
    await expect(page.locator('[data-no]')).toHaveText('Set 2 of 3');
    await done.click();
    await skip.click();
    await done.click();
    await expect.poll(() => grounds(page)).toEqual([ORANGE[colorScheme], ORANGE[colorScheme]]);
    await expect(page.getByRole('heading', { name: 'Done.' })).toBeFocused();
    await expect(page.locator('.fin')).toContainText('Next time: 50 kg. You did all 10, three times.');
    await expect(page.locator('.figs')).toHaveText('3 sets30 times47.5 kg');
    await expect(page.locator('.hero a.band')).toHaveAttribute('href', /releases/);
    await expect(page.locator('.hero a.band')).toBeInViewport({ ratio: 1 });
    // Further down, Today has what was lifted.
    await expect(page.locator('.rows5 li').first()).toContainText('47.5 kg');
    await page.getByRole('button', { name: 'Do it again' }).click();
    await expect.poll(() => grounds(page)).toEqual(home);
    await expect(done).toBeFocused();
  });
}

test('the set is done from the keyboard, and is told to a screen reader', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'One time less' }).press('Enter');
  const done = page.locator('.hero').getByRole('button', { name: /Done/ });
  await done.press('Enter');
  await expect(page.getByRole('status').first()).toHaveText('Set 1 saved: 45 kg, 9 times. Rest, 2 minutes.');
  // The same button stays under the finger and the keyboard.
  await expect(page.locator('.band.do')).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Enter');
  await expect(page.locator('.fin')).toContainText('Next time your numbers are already filled in.');
  await expect(page.locator('.did li')).toHaveText(['Set 1 45 kg, 9 times', 'Set 2 45 kg, 9 times', 'Set 3 45 kg, 9 times']);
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
  await expect(page.locator('.nums')).toContainText('1time');
});

test('a room at the top of the page is also what shows when the page is pulled down, and the bar leaves it with the room', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await page.goto('/');
  await page.locator('.band.do').click();
  await expect(page.locator('html')).toHaveCSS('background-color', 'rgb(14, 14, 14)');
  await expect(page.locator('meta[name=theme-color]').first()).toHaveAttribute('content', '#0e0e0e');
  await into(page, '#missed');
  await expect(page.locator('html')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await expect(page.locator('header.site')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await into(page, '#year');
  await page.mouse.wheel(0, 40);
  await expect(page.locator('header.site')).toHaveCSS('background-color', 'rgb(14, 14, 14)');
});

const into = (page: Page, selector: string) => page.locator(selector).evaluate((e) => scrollTo({ top: e.getBoundingClientRect().top + scrollY, behavior: 'instant' }));

// The look is clean: three small faces and the code for a phone are the only pictures.
test('the home page has no picture but three faces and the code for a phone', async ({ page }) => {
  await page.goto('/');
  expect(await page.locator('img').evaluateAll((all) => all.filter((i) => !i.closest('.code-to-phone, .who')).length)).toBe(0);
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`orange is for the action alone until the set is done, ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.goto('/');
    const orange = await page.evaluate(() =>
      [...document.querySelectorAll('body *')].flatMap((e) =>
        e.closest('.loader, .logo, .rest-line')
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
  await into(page, '#missed');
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
  await expect(menu.getByRole('link')).toHaveText(['Today', 'A missed day', 'With someone', 'Your year', 'Plans', 'What is the catch?', 'How to get it', 'Get it for Android']);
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

test('a workout one cannot go to moves to the next empty day, and the week can be started again', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const day = (name: string) => page.locator(`.week7 li[data-day="${['Mon', 'Tue', 'Wed', 'Thu'].indexOf(name)}"]`);
  await expect(day('Tue')).not.toContainText('Back and biceps');
  await page.getByRole('button', { name: 'I can’t go on Monday' }).press('Enter');
  await expect(day('Tue')).toContainText('Back and bicepsfrom Monday');
  await expect(day('Mon')).toContainText('Back and biceps, not done');
  await expect(page.locator('.says')).toContainText('Back and biceps is on Tuesday now. The app says: You can still do Monday’s workout.');
  // The keyboard stays with the workout.
  await expect(page.getByRole('button', { name: 'I can’t go on Tuesday' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(day('Thu')).toContainText('Back and bicepsfrom Monday');
  // Only where an empty day follows.
  for (let i = 0; i < 6; i++) await page.locator('.week7 button:visible').last().click();
  await expect(page.locator('.week7 button:visible')).toHaveCount(0);
  await expect(page.locator('.week7 .what')).toHaveCount(3);
  await page.getByRole('button', { name: 'Start the week again' }).click();
  await expect(day('Mon')).toContainText('Back and biceps');
  await expect(page.locator('.week7 .gone')).toHaveCount(0);
  await expect(page.locator('.says')).toHaveText('An example week: three workouts, four empty days.');
});

test('the week is this week, and today is marked', async ({ page }) => {
  await page.clock.install({ time: new Date('2027-03-04T10:00:00') });
  await page.goto('/');
  await expect(page.locator('.week7 li > b')).toHaveText(['1', '2', '3', '4', '5', '6', '7']);
  await expect(page.locator('.week7 li.now')).toContainText('Thu');
  await expect(page.locator('.days7 li.now')).toHaveText('T4');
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
  await page.getByRole('button', { name: 'Send “Go!” to Anu' }).click();
  await expect(page.locator('.cheer')).toHaveText('Go!');
  await expect(page.locator('#sent')).toHaveText('“Go!” sent. Anu sees it between sets.');
  await expect(page.locator('.cheer')).toHaveCount(0);
});

test('the words arrive when reached, and nothing waits for who asks for less movement', async ({ page }) => {
  await page.goto('/');
  const words = page.locator('#missed .head');
  await expect(words).toHaveCSS('opacity', '0');
  await into(page, '#missed');
  await expect(words).toHaveCSS('opacity', '1');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  for (const part of await page.locator('[data-in]').all()) await expect(part).toHaveCSS('opacity', '1');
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
    // Nothing that would do nothing: the set and the week are examples, and the way to the app is there.
    for (const dead of ['.band.do', '.pm', '.week7 button', '.hero .fin']) await expect(page.locator(dead).first()).toBeHidden();
    await expect(page.locator('[data-cheer]').first()).toBeDisabled();
    await expect(page.locator('.hero .fig').first()).toHaveText('45kg');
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
