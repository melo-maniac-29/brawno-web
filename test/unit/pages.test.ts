// The Functions, with a stand-in for the service and for Cloudflare's cache. Needs `npm run build` first,
// which writes the header and footer the pages use.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SECURITY_HEADERS } from '../../lib/site';
import { KEEP, type Env } from '../../server/answer';
import { clean, html } from '../../server/html';
import { describe as sets, weekOf } from '../../server/plan';
import { link } from '../../server/profile';
import { planPage, profilePage } from '../../server/routes';
import service from '../fake-service/worker';
import { HOSTILE_ID, PLAN_ID } from '../fixtures';

const stored = new Map<string, Response>();
const cache = {
  match: async (request: Request) => stored.get(request.url)?.clone(),
  put: async (request: Request, response: Response) => void stored.set(request.url, response),
};
beforeEach(() => {
  stored.clear();
  vi.stubGlobal('caches', { default: cache });
});

let asked: Request[] = [];
const env: Env = {
  SERVICE: { fetch: async (request) => (asked.push(request), service.fetch(request)) },
};
beforeEach(() => (asked = []));

async function get(page: typeof planPage, params: Record<string, string>, url = 'https://brawno.pages.dev/x', init?: RequestInit) {
  const waiting: Promise<unknown>[] = [];
  const response = await page({ request: new Request(url, init), env, params, waitUntil: (p) => void waiting.push(p) });
  await Promise.all(waiting);
  return { response, text: await response.text() };
}
const profile = (handle: string, url = `https://brawno.pages.dev/u/${handle}`) => get(profilePage, { handle }, url);
const plan = (id: string) => get(planPage, { id }, `https://brawno.pages.dev/p/${id}`);
const meta = (text: string, name: string) => text.match(new RegExp(`<meta (?:property|name)="${name}" content="([^"]*)"`))?.[1];

describe('a profile', () => {
  it('shows what is public, with a preview for chats, and is not indexed', async () => {
    const { response, text } = await profile('meera_p');
    expect(response.status).toBe(200);
    for (const part of ['Meera Pillai', '@meera_p on Brawno', 'Kochi', 'Learning to squat', `href="/p/${PLAN_ID}"`]) expect(text).toContain(part);
    expect(meta(text, 'og:title')).toBe('Meera Pillai (@meera_p)');
    expect(meta(text, 'og:description')).toBe('Learning to squat. One rep at a time.');
    expect(meta(text, 'og:image')).toBe('https://brawno.pages.dev/og/profile.jpg');
    expect(meta(text, 'og:url')).toBe('https://brawno.pages.dev/u/meera_p');
    expect(meta(text, 'robots')).toBe('noindex');
    expect(response.headers.get('X-Robots-Tag')).toBe('noindex');
  });

  it('opens in the app', async () => {
    const { text } = await profile('meera_p');
    expect(text).toContain('href="brawno://u/meera_p"');
    expect(text).not.toContain('cannot open');
  });

  it('is sent with the same security headers as the other pages', async () => {
    const { response } = await profile('meera_p');
    for (const [name, value] of Object.entries(SECURITY_HEADERS)) expect(response.headers.get(name)).toBe(value);
  });

  it('is friendly when it is not there', async () => {
    const { response, text } = await profile('nobody');
    expect(response.status).toBe(404);
    expect(text).toContain('This profile is not here');
  });

  it('does not ask the service about a handle that cannot be one', async () => {
    for (const handle of ['ab', 'A_B', '1abc', '../me', 'a%2f..', 'x'.repeat(31), '<script>', 'meera_p\n', 'undefined?', '']) {
      expect((await profile(handle, 'https://brawno.pages.dev/u/odd')).response.status, handle).toBe(404);
    }
    expect(asked).toHaveLength(0);
  });

  it('says to try again, and keeps nothing, when the service fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { response } = await profile('broken');
    expect(response.status).toBe(503);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect(response.headers.get('Retry-After')).toBe('60');
    expect(stored.size).toBe(0);
  });

  it('asks the service once for a popular link, whatever is added to the address', async () => {
    await profile('meera_p');
    const again = await profile('meera_p', 'https://brawno.pages.dev/u/meera_p?cache=bust');
    expect(again.response.status).toBe(200);
    expect(asked).toHaveLength(2);
    expect(again.response.headers.get('Cache-Control')).toBe(`public, max-age=${KEEP.browser}`);
  });

  it('keeps a page only for minutes, so that a removed profile goes', async () => {
    await profile('meera_p');
    expect([...stored.values()][0]?.headers.get('Cache-Control')).toBe(`public, max-age=${KEEP.found}`);
    expect(KEEP.found + KEEP.browser).toBeLessThanOrEqual(5 * 60);
  });

  it('is shown without its plans, and not kept, when only their list fails', async () => {
    const fetch = async (request: Request) => (request.url.includes('/plans') ? new Response('', { status: 503 }) : service.fetch(request));
    const half = await profilePage({ request: new Request('https://brawno.pages.dev/u/meera_p'), env: { SERVICE: { fetch } } as Env, params: { handle: 'meera_p' }, waitUntil: () => {} });
    expect(half.status).toBe(200);
    expect(half.headers.get('cache-control')).toBe('no-store');
    expect(stored.size).toBe(0);
  });

  it('passes the visitor address on to the bound service, for its limits', async () => {
    await get(profilePage, { handle: 'meera_p' }, 'https://brawno.pages.dev/u/meera_p', { headers: { 'CF-Connecting-IP': '203.0.113.9' } });
    expect(asked[0]?.headers.get('CF-Connecting-IP')).toBe('203.0.113.9');
  });

  it('can ask the service at an address instead, without passing the visitor on', async () => {
    vi.stubGlobal('fetch', async (request: Request) => (asked.push(request), service.fetch(request)));
    const waiting: Promise<unknown>[] = [];
    const response = await profilePage({
      request: new Request('https://brawno.pages.dev/u/meera_p', { headers: { 'CF-Connecting-IP': '203.0.113.9' } }),
      env: { ...env, SERVICE_URL: 'https://service.example' },
      params: { handle: 'meera_p' },
      waitUntil: (p) => void waiting.push(p),
    });
    vi.unstubAllGlobals();
    expect(response.status).toBe(200);
    expect(asked[0]?.url).toBe('https://service.example/v1/profiles/meera_p');
    expect(asked[0]?.headers.get('CF-Connecting-IP')).toBeNull();
  });

  it('answers only GET and HEAD', async () => {
    const { response } = await get(profilePage, { handle: 'meera_p' }, 'https://brawno.pages.dev/u/meera_p', { method: 'POST' });
    expect(response.status).toBe(405);
    expect(asked).toHaveLength(0);
  });
});

describe('a shared plan', () => {
  it('is a week with exercises, and opens in the app', async () => {
    const { response, text } = await plan(PLAN_ID);
    expect(response.status).toBe(200);
    for (const part of ['Barbell bench press', 'Towel hang', 'Monday: Chest, shoulders and triceps', 'Tuesday: rest', '3 sets of 6 to 10 times, rest 2 min 30 s']) expect(text).toContain(part);
    expect(text).toContain(`href="brawno://plan/${PLAN_ID}"`);
    expect(text).not.toContain('cannot open');
    expect(meta(text, 'og:title')).toBe('Build muscle, 3 days, a training plan');
    expect(meta(text, 'og:description')).toBe('3 days a week at the gym, by Meera Pillai: Chest, shoulders and triceps, Back and biceps, Legs and glutes.');
    expect(meta(text, 'og:image')).toBe('https://brawno.pages.dev/og/plan.jpg');
  });

  it('gives each kind of set its own line', async () => {
    expect((await plan(PLAN_ID)).text).toContain('1 set (warm-up) of 8 times, rest 60 s\n3 sets of 6 to 10 times, rest 2 min 30 s</p>');
  });

  it('is friendly when it was taken down or the id is not one', async () => {
    for (const id of ['a'.repeat(32), 'x', PLAN_ID.toUpperCase()]) {
      const { response, text } = await plan(id);
      expect(response.status).toBe(404);
      expect(text).toContain('This plan is not there');
    }
    expect(asked).toHaveLength(1);
  });
});

describe('what people typed', () => {
  it.each([
    ['profile', () => profile('hostile')],
    ['plan', () => plan(HOSTILE_ID)],
  ])('is escaped everywhere on a %s', async (_, make) => {
    const { text } = await make();
    // The one script is ours.
    expect(text.replace('<script src="/theme.js"></script>', '')).not.toMatch(/<script|<img src=x|onerror=alert\(\d\)>|[\u202a-\u202e]/);
    expect(text).not.toMatch(/="[^"]*"onmouseover/);
    expect(text).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
  });

  it('gets only https links, shown by their host', async () => {
    const { text } = await profile('hostile');
    const hrefs = [...text.matchAll(/<li><a href="([^"]*)" rel/g)].map((m) => m[1]);
    expect(hrefs).toEqual(['https://ok.example/%22onmouseover=%22x']);
  });

});

describe('the parts', () => {
  it('escapes values and keeps its own HTML', () => {
    expect(html`<p>${'<a>'}${html`<b>${'&'}</b>`}${false}${[1, '"']}</p>`.text).toBe('<p>&lt;a&gt;<b>&amp;</b>1&quot;</p>');
  });
  it('takes out characters that reorder or break text', () => {
    expect(clean('a\u202eb\u0000c\nd')).toBe('a b c d');
  });
  it('refuses links that are not plain https', () => {
    for (const url of ['javascript:x', 'http://a.example', 'https://u@a.example', 'data:text/html,x', 'nonsense']) expect(link(url), url).toBeNull();
    expect(link('https://www.a.example/x')).toEqual({ href: 'https://www.a.example/x', host: 'a.example' });
  });
  it('spreads the days as the app does when a plan says none', () => {
    const routines = [{ name: 'A', exercises: [] }, { name: 'B', exercises: [] }];
    expect(weekOf({ title: '', place: 'gym', days: 3, routines })).toEqual([0, null, 1, null, 0, null, null]);
  });
  it('says sets in plain words', () => {
    expect(sets({ reps: [5, 5] })).toBe('1 set of 5 times');
    expect(sets({ count: 2, seconds: 40, metres: 1200, rest: 60, type: 'drop' })).toBe('2 sets (drop) of 40 s, 1.2 km, rest 60 s');
  });
});
