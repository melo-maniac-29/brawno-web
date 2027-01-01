// A public profile and the plans listed on it.
import { APP_LINK_TEXT, APP_OPENS_PROFILES, RELEASE_URL } from '../lib/site';
import { html, type Html } from './html';
import { daysAWeek, PLACES, type Plan } from './plan';

export interface Profile {
  handle: string | null;
  name: string;
  line: string;
  town: string;
  links: { url: string }[];
}
export interface Listed {
  id: string;
  title: string;
  place: Plan['place'];
  days: number;
}

/** A link as the app's rules have it: https, no name or password in it, shown by its host. */
export function link(url: string): { href: string; host: string } | null {
  try {
    const u = new URL(url);
    if (u.protocol !== 'https:' || u.username || u.password) return null;
    return { href: u.href, host: u.host.replace(/^www\./, '') };
  } catch {
    return null;
  }
}

export function profileBody(handle: string, profile: Profile, plans: Listed[]): Html {
  const links = profile.links.map((l) => link(l.url)).filter((l) => l !== null);
  return html`<div class="wrap page">
<h1 class="t"><bdi>${profile.name}</bdi></h1>
<p class="lead">@${handle} on Brawno</p>
${profile.line !== '' && html`<p class="lead"><bdi>${profile.line}</bdi></p>`}
${profile.town !== '' && html`<p class="note"><bdi>${profile.town}</bdi></p>`}
${links.length > 0 && html`<ul class="links">${links.map((l) => html`<li><a href="${l.href}" rel="nofollow ugc noopener noreferrer">${l.host}</a></li>`)}</ul>`}
<div class="actions">${APP_OPENS_PROFILES && html`<a class="b main" href="brawno://u/${handle}">Open in Brawno</a>`}<a class="${!APP_OPENS_PROFILES && RELEASE_URL ? 'b' : 'src'}" href="/">${APP_LINK_TEXT}</a></div>
${!APP_OPENS_PROFILES && html`<p class="note">Brawno cannot open a profile from a link yet.</p>`}
${plans.length > 0 && html`<section class="day"><div><h2 class="t">Plans</h2></div><ul class="plans">${plans.map(
    (p) => html`<li><a href="/p/${p.id}"><strong><bdi>${p.title}</bdi></strong><span>${daysAWeek(p.days)}, ${PLACES[p.place] ?? ''}</span></a></li>`,
  )}</ul></section>`}
</div>`;
}
