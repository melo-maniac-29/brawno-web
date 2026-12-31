// Draws the pictures a shared link shows in a chat, into public/og: node tool/og.mjs
// The word, a headline and one idea made of circles. Needs Google Chrome (or `npx playwright install chromium` and
// CHANNEL=chromium).
import { mkdir, readFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { colours } from '../lib/colours.ts';

const { dark: c } = colours();
const font = `data:font/woff2;base64,${(await readFile('public/fonts/hanken.woff2')).toString('base64')}`;
const word = (await readFile('docs/logo-word.svg', 'utf8')).replace('<svg ', '<svg height="56" ');
const circle = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;

const pictures = {
  // A sun.
  home: ['Walk in knowing<br>what to do.', 'A plan, every exercise, what you lifted. Free.', circle(1130, 690, 390, c.done)],
  // A week.
  plan: ['A training<br>plan.', 'Shared with you on Brawno', [0, 1, 2, 3, 4, 5, 6].map((d) => circle(120 + d * 160, 555, d % 2 || d > 5 ? 10 : 48, d % 2 || d > 5 ? c.control : c.planned)).join('')],
  // A person.
  profile: ['A profile<br>on Brawno.', 'Walk in knowing what to do', circle(990, 330, 190, c.control)],
  // Two people.
  team: ['Train<br>together.', 'You are invited to train with a friend', circle(900, 420, 170, c.planned) + circle(1090, 420, 170, c.done)],
  // A clock: a circle filled to a level.
  workout: ['A workout<br>together.', 'You are invited to train', `<clipPath id="l"><rect x="0" y="390" width="1200" height="240"/></clipPath>${circle(930, 390, 230, c.raised)}<circle cx="930" cy="390" r="230" fill="${c.done}" clip-path="url(#l)"/>`],
};

await mkdir('public/og', { recursive: true });
const browser = await chromium.launch({ channel: process.env.CHANNEL ?? 'chrome' });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const [name, [title, line, shapes]] of Object.entries(pictures)) {
  await page.setContent(`<!doctype html><style>
@font-face{font-family:H;src:url(${font});font-weight:100 900}
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;background:${c.bg};color:${c.ink};font-family:H;padding:64px 72px;overflow:hidden;position:relative}
.art{position:absolute;inset:0}.over{position:relative}svg{display:block}
h1{font:480 118px/.95 H;letter-spacing:-.05em;margin-top:72px}
p{font-size:32px;color:${c.quiet};margin-top:32px}
</style><body><svg class="art" width="1200" height="630">${shapes}</svg><div class="over">${word}<h1>${title}</h1><p>${line}</p></div>`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `public/og/${name}.jpg`, quality: 90 });
}
await browser.close();
