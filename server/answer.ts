// What the two Functions share: asking the service, the whole page, and keeping it at the edge.
import { SECURITY_HEADERS, SITE_URL } from '../lib/site';
import { clean, html, type Html } from './html';
import { BUILD, SHELL } from './shell.generated';

export interface Env {
  /** The service's Worker, bound directly: such a call is not another request of the daily 100,000. */
  SERVICE?: { fetch(request: Request): Promise<Response> };
  /** The service's address, only to reach it without the binding. Set, it wins (.dev.vars.example). */
  SERVICE_URL?: string;
}

/** How long a page is kept at the edge, in seconds, and in the browser. A removed profile is gone
 * from here after the two together at the latest. */
export const KEEP = { found: 120, gone: 60, browser: 60 };

export class Gone extends Error {}

/** JSON from the service. Throws [Gone] if it is not there, and anything else if it cannot be asked. */
export async function ask<T>(env: Env, visitor: Request, path: string): Promise<T> {
  const headers = new Headers({ Accept: 'application/json' });
  // The service limits how much one address may ask; without this, all visitors would be one.
  const address = visitor.headers.get('CF-Connecting-IP');
  const bound = env.SERVICE_URL ? undefined : env.SERVICE;
  if (bound && address) headers.set('CF-Connecting-IP', address);
  // A bound Worker reads only the path, so the host is a name and no more.
  const url = new URL(path, env.SERVICE_URL || 'https://brawno-service');
  const request = new Request(url, { headers, redirect: 'manual', signal: AbortSignal.timeout(5000) });
  const response = await (bound ? bound.fetch(request) : fetch(request));
  if (response.status === 404) throw new Gone();
  if (!response.ok) throw new Error(`service ${response.status}`);
  return (await response.json()) as T;
}

export interface Page {
  title: string;
  description: string;
  /** A picture in public/og. */
  image: string;
  path: string;
  body: Html;
  /** False when a part could not be had. */
  whole?: boolean;
}

function short(text: string): string {
  const one = clean(text).replace(/\s+/g, ' ');
  const points = [...one];
  return points.length > 200 ? `${points.slice(0, 199).join('')}…` : one;
}

export function document(page: Page): string {
  const title = short(page.title);
  const description = short(page.description);
  const head = html`<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} · Brawno</title><meta name="description" content="${description}"><meta name="robots" content="noindex">
<meta property="og:type" content="website"><meta property="og:site_name" content="Brawno"><meta property="og:title" content="${title}">
<meta property="og:description" content="${description}"><meta property="og:url" content="${SITE_URL + page.path}">
<meta property="og:image" content="${SITE_URL}/og/${page.image}.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">`;
  return `<!DOCTYPE html><html lang="en"><head>${head.text}${SHELL.head}</head><body>${SHELL.before}${page.body.text}${SHELL.after}</body></html>`;
}

function respond(status: number, text: string, cache: string): Response {
  return new Response(text, {
    status,
    headers: { ...SECURITY_HEADERS, 'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex', 'Cache-Control': cache },
  });
}

function sorry(path: string, title: string, text: string): string {
  return document({
    title,
    description: text,
    image: 'home',
    path,
    body: html`<div class="wrap page"><h1 class="t">${title}</h1><p class="lead">${text}</p><div class="actions"><a class="b" href="/">Go to Brawno</a></div></div>`,
  });
}

interface Context {
  request: Request;
  env: Env;
  waitUntil(promise: Promise<unknown>): void;
}

/**
 * Answers one of the dynamic pages from the edge if it is kept there, and otherwise makes it.
 * `make` gives the page, or throws [Gone].
 */
export async function answer(
  context: Context,
  path: string,
  gone: { title: string; text: string },
  make: () => Promise<Page>,
): Promise<Response> {
  const { request } = context;
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
  }
  const browser = `public, max-age=${KEEP.browser}`;
  const cache = (caches as unknown as { default: Cache }).default;
  // Without the query, so that no added "?x" asks the service again. With the build, so that a new
  // release of the site does not serve pages that name old files.
  const key = new Request(`${new URL(request.url).origin}${path}?build=${BUILD}`);
  const kept = await cache.match(key);
  if (kept) {
    const response = new Response(kept.body, kept);
    response.headers.set('Cache-Control', browser);
    return response;
  }
  let status = 200;
  let text: string;
  try {
    const page = await make();
    text = document(page);
    // A part that could not be had may be there in a minute: this page is not kept.
    if (page.whole === false) return respond(200, text, 'no-store');
  } catch (error) {
    if (!(error instanceof Gone)) {
      // Never the path: it can hold a handle.
      console.error(error instanceof Error ? error.message : 'failed');
      const response = respond(503, sorry(path, 'This cannot be shown right now', 'Try again in a minute.'), 'no-store');
      response.headers.set('Retry-After', '60');
      return response;
    }
    status = 404;
    text = sorry(path, gone.title, gone.text);
  }
  const keep = status === 200 ? KEEP.found : KEEP.gone;
  context.waitUntil(cache.put(key, respond(status, text, `public, max-age=${keep}`)));
  return respond(status, text, browser);
}
