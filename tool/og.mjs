// Draws the pictures a shared link shows in a chat, into public/og: node tool/og.mjs
// The word, a headline and one line. Needs Google Chrome (or `npx playwright install chromium` and
// CHANNEL=chromium).
import { mkdir, readFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { colours } from '../lib/colours.ts';

const { dark: c } = colours();
const font = async (name) => `data:font/woff2;base64,${(await readFile(`public/fonts/${name}.woff2`)).toString('base64')}`;
const word = (await readFile('docs/logo-word.svg', 'utf8')).replace('<svg ', '<svg height="56" ');
// Words alone: what is pictured on the site will change, and a chat's small picture is read, not looked at.
const pictures = {
  home: ['Go today.<br>Go again.', 'A plan for each day. Your weights remembered.'],
  plan: ['A training<br>plan.', 'Shared with you on Brawno'],
  profile: ['A profile<br>on Brawno.', 'Go today. Go again.'],
  team: ['Train<br>together.', 'You are invited to train with a friend'],
  workout: ['A workout<br>together.', 'You are invited to train'],
};

await mkdir('public/og', { recursive: true });
const browser = await chromium.launch({ channel: process.env.CHANNEL ?? 'chrome' });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const [name, [title, line]] of Object.entries(pictures)) {
  await page.setContent(`<!doctype html><style>
@font-face{font-family:H;src:url(${await font('hanken')});font-weight:100 900}
@font-face{font-family:D;src:url(${await font('bricolage')});font-weight:720}
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;background:${c.bg};color:${c.ink};font-family:H;padding:64px 72px;overflow:hidden;position:relative}
svg{display:block}
h1{font:720 150px/.9 D;letter-spacing:-.022em;margin-top:64px}
p{font-size:32px;color:${c.quiet};margin-top:32px}
</style><body>${word}<h1>${title}</h1><p>${line}</p>`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `public/og/${name}.jpg`, quality: 90 });
}
await browser.close();
