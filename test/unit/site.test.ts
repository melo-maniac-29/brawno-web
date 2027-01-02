// The built site in out/: links that lead somewhere, preview tags, nothing inline and nothing from outside.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { RELEASE_URL, SECURITY_HEADERS } from '../../lib/site';

const read = (file: string) => readFileSync(`out/${file}`, 'utf8');
const pages = readdirSync('out').filter((f) => f.endsWith('.html'));
const served = (path: string) => path === '/' || [path, `${path}.html`].some((p) => existsSync(`out${p}`) && statSync(`out${p}`).isFile());

describe.each(pages)('%s', (file) => {
  const text = read(file);

  it('runs and styles nothing inline', () => {
    expect(text).not.toMatch(/<script(?![^>]*\ssrc="\/(?:link|theme|home)\.js")/);
    expect(text).not.toMatch(/<style|\sstyle="|\son[a-z]+="/);
  });

  it('loads nothing from another site', () => {
    expect(text).not.toMatch(/(<img|<script|<source)[^>]*\s(src|srcset)="(https?:)?\/\//i);
    expect(text).not.toMatch(/<link rel="(stylesheet|preload|icon)"[^>]*href="(https?:)?\/\//);
  });

  it('has no dead link or missing file', () => {
    const ids = (page: string) => new Set([...page.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
    for (const [, url = ''] of text.matchAll(/\s(?:href|src|srcset)="([^"]*)"/g)) {
      if (/^(https:\/\/|brawno:)/.test(url)) continue;
      expect(url, `empty link`).not.toBe('');
      const [path = '', anchor] = url.split('#');
      if (path) expect(served(path), url).toBe(true);
      if (anchor) expect(ids(path === '' ? text : read(path === '/' ? 'index.html' : `${path.slice(1)}.html`)), url).toContain(anchor);
    }
  });
});

it('shows "coming soon" and no download link while there is no release', () => {
  const home = read('index.html');
  if (RELEASE_URL) expect(home).toContain(`href="${RELEASE_URL}"`);
  else {
    expect(home).toContain('Coming soon');
    expect(home).not.toContain('Get it for Android');
  }
});

it.each([
  ['index.html', 'home'],
  ['t.html', 'team'],
  ['w.html', 'workout'],
])('%s has a title, a description and a picture for chats', (file, image) => {
  const text = read(file);
  expect(text).toMatch(/<meta property="og:title" content="[^"]+"/);
  expect(text).toMatch(/<meta property="og:description" content="[^"]+"/);
  expect(text).toContain(`<meta property="og:image" content="https://brawno.pages.dev/og/${image}.jpg"`);
  expect(existsSync(`out/og/${image}.jpg`)).toBe(true);
});

it('answers every invitation with its one page', () => {
  for (const line of ['/t/* /t 200', '/w/* /w 200', '/c/* /c 200']) expect(read('_redirects').split('\n')).toContain(line);
});

it('runs Functions only for profiles and plans', () => {
  expect(JSON.parse(read('_routes.json'))).toEqual({ version: 1, include: ['/u/*', '/p/*'], exclude: [] });
});

it('sends the security headers with static files', () => {
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) expect(read('_headers')).toContain(`  ${name}: ${value}`);
});

it('tells Android that this site belongs to the app', () => {
  const [statement] = JSON.parse(read('.well-known/assetlinks.json'));
  expect(statement.target.package_name).toBe('app.brawno');
  expect(statement.target.sha256_cert_fingerprints[0]).toMatch(/^([0-9A-F]{2}:){31}[0-9A-F]{2}$/);
});

it('has two fonts of 45 KB together at most, each with its licence on the licences page', () => {
  expect(readdirSync('out/fonts').sort()).toEqual(['OFL-bricolage.txt', 'OFL.txt', 'bricolage.woff2', 'geist.woff2']);
  expect(statSync('out/fonts/geist.woff2').size + statSync('out/fonts/bricolage.woff2').size).toBeLessThanOrEqual(45 * 1024);
  for (const name of ['Geist', 'Bricolage Grotesque']) expect(read('licences.html')).toContain(name);
});

// The font is cut to Latin; anything else in a heading would show in another face.
it.each(pages)('%s sets no heading in a character the heading font lacks', (file) => {
  for (const [, , heading = ''] of read(file).matchAll(/<(h1|h2)[^>]*class="[^"]*\bdisplay\b[^"]*"[^>]*>([\s\S]*?)<\/\1>/g)) {
    const words = heading.replace(/<[^>]+>/g, '').replace(/&#x27;|&quot;|&amp;/g, "'");
    expect(words).toMatch(/^[ -~\u2018\u2019\u201c\u201d\u2026]*$/);
  }
});

it.each(['privacy.html', 'licences.html', 'rules.html', 'delete-account.html', 't.html', 'w.html', 'open.html', '404.html'])(
  '%s has its title in the heading font',
  (file) => expect(read(file)).toMatch(/<h1 class="[^"]*\bdisplay\b/),
);
