// Turns Next's export into the site that is deployed:
// 1. Every page is text and pictures, so Next's scripts and their data are taken out. That is what makes
//    the pages light, and lets the content security policy refuse anything inline.
// 2. The header and footer of the pages the Functions fill in are taken from the /shell page.
// 3. Cloudflare's _headers, _redirects and _routes.json are written.
import { createHash } from 'node:crypto';
import { readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { SECURITY_HEADERS } from '../lib/site.ts';

const OUT = 'out';
const files = await readdir(OUT, { recursive: true });

// React writes some preloads twice.
const once = (page: string) => {
  const seen = new Set<string>();
  return page.replace(/<link rel="preload"[^>]*href="([^"]+)"[^>]*>/g, (tag, href: string) => (seen.has(href) ? '' : (seen.add(href), tag)));
};
const strip = (page: string) =>
  once(page)
    // Our own scripts are the ones that stay.
    .replace(/<script(?![^>]*src="\/(?:link|theme|home)\.js")[^>]*>[\s\S]*?<\/script>/g, '')
    .replace(/<link[^>]*as="script"[^>]*>/g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<meta name="next-size-adjust"[^>]*>/g, '')
    // Last in the head: it reads the style sheet, and runs before anything is painted.
    .replace('</head>', '<script src="/theme.js"></script></head>');

for (const file of files.filter((f) => f.endsWith('.html'))) {
  await writeFile(join(OUT, file), strip(await readFile(join(OUT, file), 'utf8')));
}

const shell = await readFile(join(OUT, 'shell.html'), 'utf8');
const head = shell.match(/<head>([\s\S]*?)<\/head>/)?.[1] ?? '';
const body = shell.match(/<body>([\s\S]*?)<\/body>/)?.[1] ?? '';
const [before, after] = body.split('__CONTENT__');
if (before === undefined || after === undefined) throw new Error('The shell page has no place for content');
const links = (head.match(/<(link|meta name="theme-color")[^>]*>|<script src="\/theme\.js"><\/script>/g) ?? []).join('');
if (!links.includes('rel="stylesheet"')) throw new Error('The shell page has no style sheet');
const parts = { head: links, before, after };
const build = createHash('sha256').update(JSON.stringify(parts)).update(await readFile('data/exercises.json')).digest('hex').slice(0, 12);
await writeFile(
  'server/shell.generated.ts',
  `// Written by tool/postbuild.ts.\nexport const SHELL = ${JSON.stringify(parts)};\nexport const BUILD = '${build}';\n`,
);

// Next's scripts, the data they would load, and the shell.
for (const file of files) {
  const name = file.split('/').pop() ?? '';
  if (/\.(js|map|txt)$/.test(name) && !['robots.txt', 'link.js', 'theme.js', 'home.js', 'fonts/OFL.txt'].includes(file) && !name.startsWith('OFL')) {
    await rm(join(OUT, file), { force: true });
  }
}
await rm(join(OUT, 'shell.html'));
for (const directory of ['shell', '_not-found']) await rm(join(OUT, directory), { recursive: true, force: true });
await rm(join(OUT, '_not-found.html'), { force: true });

const lines = (headers: Record<string, string>) => Object.entries(headers).map(([k, v]) => `  ${k}: ${v}`).join('\n');
await writeFile(
  join(OUT, '_headers'),
  `/*
${lines(SECURITY_HEADERS)}

/_next/static/*
  Cache-Control: public, max-age=31536000, immutable

/fonts/*
  Cache-Control: public, max-age=31536000, immutable

/img/*
  Cache-Control: public, max-age=86400

/.well-known/assetlinks.json
  Content-Type: application/json
`,
);
// /p and /u are Functions. Their rules here count only when those are used up and the project fails open.
await writeFile(join(OUT, '_redirects'), '/t/* /t 200\n/w/* /w 200\n/p/* /open 200\n/u/* /open 200\n');
await writeFile(join(OUT, '_routes.json'), JSON.stringify({ version: 1, include: ['/u/*', '/p/*'], exclude: [] }) + '\n');
