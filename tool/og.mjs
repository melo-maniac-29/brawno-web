// Draws the pictures a shared link shows in a chat, into public/og: node tool/og.mjs
// Type, the logo and the week. Needs Google Chrome (or `npx playwright install chromium` and CHANNEL=chromium).
import { mkdir, readFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { colours } from '../lib/colours.ts';

const { dark: c } = colours();

const data = async (file, type) => `data:${type};base64,${(await readFile(file)).toString('base64')}`;
const font = await data('public/fonts/hanken-italic.woff2', 'font/woff2');
const plain = await data('public/fonts/hanken.woff2', 'font/woff2');
const logo = await data('public/img/icon.svg', 'image/svg+xml');

const pictures = {
  home: ['Walk in knowing<br>what to do.', 'A plan, every exercise, what you lifted. Free.'],
  plan: ['A training<br>plan.', 'Shared with you on Brawno'],
  profile: ['A profile<br>on Brawno.', 'Walk in knowing what to do'],
  team: ['Train<br>together.', 'You are invited to a team workout'],
};

await mkdir('public/og', { recursive: true });
const browser = await chromium.launch({ channel: process.env.CHANNEL ?? 'chrome' });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const [name, [title, line]] of Object.entries(pictures)) {
  await page.setContent(`<!doctype html><style>
@font-face{font-family:H;src:url(${font});font-weight:100 900;font-style:italic}
@font-face{font-family:H;src:url(${plain});font-weight:100 900}
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;background:${c.bg};color:${c.ink};font-family:H;padding:56px 72px;overflow:hidden;position:relative}
.brand{display:flex;align-items:center;gap:16px;font:italic 850 40px H;letter-spacing:-.035em}.brand img{width:64px;height:64px;border-radius:14px}
h1{font:italic 850 128px/.95 H;letter-spacing:-.045em;margin-top:56px}
p{font-size:32px;color:${c.quiet};margin-top:32px}
.week{position:absolute;right:-12px;bottom:0;display:flex;gap:18px;align-items:flex-end}.week i{width:46px;height:150px;background:${c.control};transform:skewX(-14deg);transform-origin:bottom}.week .d{background:${c.done}}.week .h{background:${c.planned}}
</style><body><span class="brand"><img src="${logo}">Brawno</span><h1>${title}</h1><p>${line}</p><span class="week"><i class="d"></i><i></i><i class="h"></i><i></i><i class="h"></i><i></i><i></i></span></body>`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `public/og/${name}.jpg`, quality: 88 });
}
await browser.close();
