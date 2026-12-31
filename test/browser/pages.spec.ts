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

  for (const [width, text] of [[320, 100], [320, 200], [1280, 100]] as const) {
    test(`${path} fits ${width} px with ${text}% text`, async ({ page }) => {
      await page.setViewportSize({ width, height: 700 });
      await page.goto(path);
      // Through the object model: the content security policy refuses a style element.
      await page.evaluate((size) => (document.documentElement.style.fontSize = `${size}%`), text);
      const spill = await page.evaluate(() =>
        [...document.querySelectorAll('body *')]
          .filter((e) => !e.closest('.sr, .skip, .sun, [aria-hidden]') && e.getBoundingClientRect().right > document.documentElement.clientWidth + 1)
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

/** Scrolls so that the stage of the day is this far through, 0 to 100. */
const at = (page: Page, percent: number) =>
  page.evaluate((percent) => {
    const story = document.querySelector<HTMLElement>('.story')!;
    const stage = document.querySelector<HTMLElement>('.stage')!;
    scrollTo({ top: ((story.offsetHeight - stage.offsetHeight) * percent) / 100, behavior: 'instant' });
  }, percent);
const SCENES = ['dawn', 'morning', 'noon', 'dusk', 'done', 'night'];

test('the first screen of a phone says what it is, offers the app and shows the sun and the phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  for (const part of [page.getByRole('heading', { level: 1 }), page.getByRole('link', { name: 'Get Brawno' }).first(), page.getByText('For Android phones').first()]) {
    await expect(part).toBeInViewport();
  }
  await expect(page.locator('.dawn .phone')).toBeInViewport({ ratio: 0.3 });
  await page.waitForTimeout(1200);
  const sun = (await page.locator('.dawn > .sun').boundingBox())!;
  const phone = (await page.locator('.dawn .phone').boundingBox())!;
  expect(sun.x + sun.width).toBeGreaterThan(phone.x + phone.width + 20);
});

test('without movement each time of day is its own whole scene, one under the other', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const [width, height] of [[390, 844], [1440, 900]] as const) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    // The root's colour changes with the scroll; nothing moves.
    expect(await page.evaluate(() => document.getAnimations().filter((a) => (a as CSSAnimation).animationName !== 'canvas').length)).toBe(0);
    const scenes = await page.locator('.scene').evaluateAll((all) =>
      all.map((e) => ({ name: e.classList[1], position: getComputedStyle(e).position, top: e.getBoundingClientRect().top, bottom: e.getBoundingClientRect().bottom, spill: e.scrollHeight - e.clientHeight })),
    );
    expect(scenes.map((s) => s.name)).toEqual(SCENES);
    scenes.forEach((scene, i) => {
      expect(scene.position).toBe('relative');
      if (i) expect(scene.top).toBeCloseTo(scenes[i - 1]!.bottom, 0);
    });
    await expect(page.locator('.p-set .one .is')).toHaveCSS('opacity', '1');
    await expect(page.locator('.p-set .one .was')).toHaveCSS('opacity', '0');
  }
});

test('with movement one stage holds still and the day goes by on it, ending in the night', async ({ page }) => {
  for (const [width, height] of [[1440, 900], [390, 844]] as const) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    for (const [i, percent] of [0, 21, 40, 59, 77, 95].entries()) {
      await at(page, percent);
      await expect
        .poll(() =>
          page.evaluate(() => {
            const heading = [...document.querySelectorAll('.scene h1, .scene h2')].filter((h) => {
              const r = h.getBoundingClientRect();
              return h.closest('.scene')!.contains(document.elementFromPoint(r.left + 4, r.top + r.height / 2));
            });
            return heading.map((h) => h.closest('.scene')!.classList[1]).join();
          }),
        )
        .toBe(SCENES[i]);
    }
  }
});

test('the weight goes up, the set gets its tick, the clock runs out and the day is counted', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const content = (selector: string) => page.locator(selector).evaluate((e) => getComputedStyle(e, '::after').content);
  await at(page, 33);
  await expect(page.locator('.p-set .one .was')).toHaveCSS('opacity', '1');
  await at(page, 45);
  await expect(page.locator('.p-set .one .was')).toHaveCSS('opacity', '0');
  await expect(page.locator('.p-set .roll > span')).toHaveCSS('translate', /-/);
  await at(page, 52);
  await expect.poll(() => content('.p-rest .clock')).toContain('counter(m) ":"');
  const clock = () => page.locator('.p-rest .clock').evaluate((e) => getComputedStyle(e).getPropertyValue('--m') + ':' + getComputedStyle(e).getPropertyValue('--s'));
  expect(await clock()).toBe('1:30');
  await at(page, 66);
  await expect.poll(clock).toBe('0:0');
  await at(page, 79);
  await expect.poll(() => page.locator('.count').evaluateAll((all) => all.map((e) => getComputedStyle(e).getPropertyValue('--n')))).toEqual(['47', '17']);
});

test('there is one star for each workout of a year, and all are lit at the end', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.stars circle')).toHaveCount(156);
  await expect(page.getByText('a year has 156 of them')).toBeAttached();
  await at(page, 100);
  await expect.poll(() => page.locator('.stars g').evaluateAll((all) => all.filter((g) => getComputedStyle(g).opacity !== '1').length)).toBe(0);
});

test('every choice of days and place shows the ready plans for it, and every plan can be found', async ({ page }) => {
  await page.goto('/');
  const seen = new Set<string>();
  for (let days = 1; days <= 6; days++) {
    await page.locator(`label[for=d${days}]`).click();
    for (const kind of ['lift', 'new', 'db', 'none', 'gentle']) {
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

/** The words inside [places] that are too faint on what is really behind them, as the screen is now. */
async function faint(page: Page, places: string, where: string) {
  // The picture without any words is what is behind them.
  const behind = await page.screenshot({ style: `:is(${places}), :is(${places}) * { color: transparent !important; text-decoration-color: transparent !important; fill: transparent !important } .words .b::before { visibility: visible }` });
  return page.evaluate(
    async ([png, places, where]) => {
      const image = new Image();
      image.src = `data:image/png;base64,${png}`;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = innerWidth;
      canvas.height = innerHeight;
      const context = canvas.getContext('2d', { willReadFrequently: true })!;
      context.drawImage(image, 0, 0, innerWidth, innerHeight);
      const light = (r: number, g: number, b: number) => {
        const [x, y, z] = [r, g, b].map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
        return 0.2126 * x! + 0.7152 * y! + 0.0722 * z!;
      };
      const low: string[] = [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const element = node.parentElement!;
        if (!element.closest(places) || !node.textContent!.trim() || element.closest('.sr, svg')) continue;
        const style = getComputedStyle(element);
        const [r, g, b] = style.color.match(/[\d.]+/g)!.map(Number);
        const text = light(r!, g!, b!);
        const size = parseFloat(style.fontSize);
        const need = size >= 24 || (size >= 18.66 && +style.fontWeight >= 700) ? 3 : 4.5;
        const range = document.createRange();
        range.selectNodeContents(node);
        for (const rect of range.getClientRects()) {
          let bad = 0;
          let all = 0;
          let least = 21;
          for (let x = rect.left + 2; x < Math.min(rect.right, innerWidth); x += 7) {
            for (let y = rect.top + rect.height * 0.3; y < Math.min(rect.bottom - rect.height * 0.2, innerHeight); y += 5) {
              // Words something else has covered are not read. Nor is the very edge of the circle that covers them.
              const seen = [[0, 0], [4, 0], [-4, 0], [0, 4], [0, -4]].every(([dx, dy]) => {
                const top = y < 4 ? null : document.elementFromPoint(x + dx!, y + dy!);
                return top && (element.contains(top) || (top.contains(element) && top.closest('.scene') === element.closest('.scene')));
              });
              if (!seen) continue;
              const [pr, pg, pb] = context.getImageData(x, y, 1, 1).data;
              const back = light(pr!, pg!, pb!);
              const ratio = (Math.max(text, back) + 0.05) / (Math.min(text, back) + 0.05);
              all++;
              least = Math.min(least, ratio);
              if (ratio < need) bad++;
            }
          }
          // A speck, such as one star behind a letter, is not the ground of a word.
          if (bad > all * 0.03) low.push(`${where} ${least.toFixed(2)} "${node.textContent!.trim().slice(0, 30)}"`);
        }
      }
      return low;
    },
    [behind.toString('base64'), places, where] as const,
  );
}

test.describe('contrast', () => {
  test.use({ bypassCSP: true });
  for (const scheme of ['light', 'dark'] as const) {
    for (const [width, height] of [[1440, 900], [390, 844]] as const) {
      test(`all words of the day can be read at every point, ${scheme} ${width}`, async ({ page }) => {
        test.setTimeout(120_000);
        await page.emulateMedia({ colorScheme: scheme });
        await page.setViewportSize({ width, height });
        await page.goto('/');
        await page.waitForTimeout(1200);
        const worst: string[] = [];
        for (let percent = 0; percent <= 100; percent += 4) {
          await at(page, percent);
          worst.push(...(await faint(page, '.words, .side, header.site', `${percent}%`)));
        }
        expect(worst).toEqual([]);
      });

      test(`all words after the day can be read, ${scheme} ${width}`, async ({ page }) => {
        test.setTimeout(120_000);
        await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
        await page.setViewportSize({ width, height });
        await page.goto('/');
        const worst: string[] = [];
        const [from, to] = await page.evaluate(() => [document.querySelector('.choosing')!.getBoundingClientRect().top + scrollY, document.body.scrollHeight - innerHeight]);
        for (let y = from!; ; y += height * 0.8) {
          await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), Math.min(y, to!));
          worst.push(...(await faint(page, '.part, .end', `at ${Math.round(y)}`)));
          if (y >= to!) break;
        }
        expect(worst).toEqual([]);
      });
    }
  }
});

test('the home page of a first visit on a phone is under 300 KB and has no picture but the logo', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const sizes: Promise<number>[] = [];
  page.on('response', (r) => sizes.push(r.body().then((b) => b.length)));
  await page.goto('/', { waitUntil: 'networkidle' });
  expect((await Promise.all(sizes)).reduce((a, b) => a + b, 0)).toBeLessThan(300_000);
  await expect(page.locator('img')).toHaveCount(0);
});

test('the delete page has no button until deleting on the web works', async ({ page }) => {
  await page.goto('/delete-account');
  // The one button of this page is the light switch in the header and the footer.
  await expect(page.locator('button:not([data-switch])')).toHaveCount(0);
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

test('light or dark follows the device until chosen, and the choice stays on the next page', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await page.goto('/');
  const ground = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const light = await ground();
  const button = page.locator('header.site [data-switch]');
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  expect(await ground()).not.toBe(light);
  await expect(page.locator('footer.site [data-switch]')).toHaveAttribute('aria-pressed', 'true');
  await page.goto('/privacy');
  expect(await ground()).not.toBe(light);
  expect(await page.locator('meta[name=theme-color]').first().getAttribute('content')).toBe('#0c0b0b');
  await page.locator('header.site [data-switch]').press('Enter');
  expect(await ground()).toBe(light);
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

test('the loader shows once a visit, leaves by itself, and not again', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.loader')).toBeHidden({ timeout: 3000 });
  await page.reload();
  expect(await page.locator('.loader').isVisible()).toBe(false);
});

test('the loader ends at once on a key, and is never shown to who asks for less movement', async ({ page, browser }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.keyboard.press('Tab');
  expect(await page.locator('.loader').isVisible()).toBe(false);
  const still = await browser.newPage({ reducedMotion: 'reduce' });
  await still.goto('http://127.0.0.1:8788/', { waitUntil: 'domcontentloaded' });
  expect(await still.locator('.loader').isVisible()).toBe(false);
  await still.close();
});

test('the footer of every page leads to the app, the project and the small print', async ({ page }) => {
  for (const path of ['/', '/privacy', '/u/meera_p']) {
    await page.goto(path);
    for (const name of ['How to install', 'Releases', 'Source code', 'Report a problem', 'Contribute', 'Privacy', 'Delete account', 'Licences']) {
      await expect(page.locator('footer.site').getByRole('link', { name })).toBeVisible();
    }
  }
});

test('the weights of the hills only ever go where the numbers go', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.chart text')).toHaveText(['30 kg', '45 kg', '50 kg']);
});

test('past either end of a page is the colour that is at that end, in light and dark', async ({ page }) => {
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    for (const [path, first] of [['/', '.scene.dawn'], ['/privacy', 'body'], ['/u/meera_p', 'body']] as const) {
      await page.goto(path);
      const colour = (selector: string) => page.locator(selector).evaluate((e) => getComputedStyle(e).backgroundColor);
      expect(await colour('html')).toBe(await colour(first));
      await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
      await expect.poll(() => colour('html')).toBe(await colour('footer.site'));
      await expect(page.locator('html')).toHaveCSS('overscroll-behavior-y', 'none');
    }
  }
});

test('"See how it works" goes to the first step of the day', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.getByRole('link', { name: 'See how it works' }).click();
  await expect(page.getByRole('heading', { name: 'Your day is waiting.' })).toBeInViewport();
  await expect.poll(() => page.evaluate(() => document.querySelector('.scene.morning')!.contains(document.elementFromPoint(100, 450)))).toBe(true);
});

for (const [width, height] of [[1024, 768], [1280, 720], [1366, 768], [1440, 780], [1920, 1080]] as const) {
  test(`the headline is three lines below the logo at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    const [gap, lines] = await page.evaluate(() => {
      const h1 = document.querySelector('h1')!;
      const range = document.createRange();
      range.selectNodeContents(h1);
      return [
        h1.getBoundingClientRect().top - document.querySelector('header .logo')!.getBoundingClientRect().bottom,
        new Set([...range.getClientRects()].filter((r) => r.width > 1).map((r) => Math.round(r.top))).size,
      ];
    });
    expect(lines).toBe(3);
    // No words of the first screen lie under the phone.
    const phone = (await page.locator('.dawn .phone').boundingBox())!.x;
    const right = await page.locator('.dawn .words').evaluate((e) => Math.max(...[...e.querySelectorAll('h1, p, li')].flatMap((n) => {
      const range = document.createRange();
      range.selectNodeContents(n);
      return [...range.getClientRects()].map((r) => r.right);
    })));
    expect(right).toBeLessThan(phone);
    expect(gap).toBeGreaterThanOrEqual(32);
  });
}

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

// The owner's rule: no blue anywhere, also not between two colours while one scene becomes the next.
for (const colorScheme of ['light', 'dark'] as const) {
  test(`no pixel of the home page is blue, ${colorScheme}`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.emulateMedia({ colorScheme });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.waitForTimeout(1200);
    const found: string[] = [];
    for (let i = 0; i < 24; i++) {
      await at(page, (i * 100) / 23);
      const data = await sharp(await page.screenshot()).removeAlpha().raw().toBuffer();
      let blue = 0;
      for (let p = 0; p < data.length; p += 3) if (data[p + 2]! > data[p]! + 12) blue++;
      if (blue) found.push(`position ${i}: ${blue} pixels`);
    }
    expect(found).toEqual([]);
  });
}

for (const [width, height] of [[1440, 900], [1920, 1080], [2560, 1440]] as const) {
  test(`the iPhone line stays clear of the last hill at ${width}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width, height });
    await page.goto('/');
    const line = (await page.getByText('On an iPhone?').boundingBox())!;
    const hill = (await page.locator('.end .edge').boundingBox())!;
    expect(hill.y - (line.y + line.height)).toBeGreaterThanOrEqual(32);
  });
}

test('the rules are in the footer, and nothing links to the draft terms', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('footer').getByRole('link', { name: 'Rules' })).toHaveAttribute('href', '/rules');
  await expect(page.locator('a[href="/terms"]')).toHaveCount(0);
});
