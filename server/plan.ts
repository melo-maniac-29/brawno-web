// A published plan as a readable week. The format is the app's docs/plan-format.md.
import names from '../data/exercises.json';
import { APP_LINK_TEXT, RELEASE_OPENS_LINKS } from '../lib/site';
import { clean, escape, html, Html } from './html';

export interface Sets {
  count?: number;
  type?: 'normal' | 'warm-up' | 'drop' | 'failure';
  reps?: [number, number];
  seconds?: number;
  metres?: number;
  rest?: number;
}
export interface Plan {
  title: string;
  about?: string;
  place: 'gym' | 'dumbbells' | 'none';
  days: number;
  week?: (number | null)[];
  routines: { name: string; exercises: { id: string; sets: Sets[] }[] }[];
  exercises?: { id: string; name: string }[];
}
export interface Author {
  handle: string | null;
  name: string;
}
export interface PlanDetail {
  summary: { id: string; title: string; about: string; place: Plan['place']; days: number; author: Author };
  plan: Plan;
}

const exercises = new Map(Object.entries(names));

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
/** Where the days fall when a plan does not say, as in the app. */
const SPREAD = [[0], [0, 3], [0, 2, 4], [0, 1, 3, 4], [0, 1, 2, 3, 4], [0, 1, 2, 3, 4, 5], [0, 1, 2, 3, 4, 5, 6]];

export const PLACES = { gym: 'at the gym', dumbbells: 'with dumbbells', none: 'without equipment' } as const;

export function weekOf(plan: Plan): (number | null)[] {
  if (plan.week) return plan.week;
  const on = SPREAD[plan.days - 1] ?? [];
  return DAYS.map((_, day) => (on.includes(day) ? on.indexOf(day) % plan.routines.length : null));
}

function time(seconds: number): string {
  if (seconds < 120) return `${seconds} s`;
  const rest = seconds % 60;
  return rest ? `${Math.floor(seconds / 60)} min ${rest} s` : `${seconds / 60} min`;
}

export function describe(sets: Sets): string {
  const count = sets.count ?? 1;
  const parts: string[] = [];
  if (sets.reps) {
    const [low, high] = sets.reps;
    parts.push(low === high ? `${low} ${low === 1 ? 'time' : 'times'}` : `${low} to ${high} times`);
  }
  if (sets.seconds) parts.push(time(sets.seconds));
  if (sets.metres) parts.push(sets.metres < 1000 ? `${sets.metres} m` : `${sets.metres / 1000} km`);
  const kind = sets.type === 'warm-up' || sets.type === 'drop' || sets.type === 'failure' ? ` (${sets.type})` : '';
  const what = `${count} ${count === 1 ? 'set' : 'sets'}${kind}${parts.length ? ` of ${parts.join(', ')}` : ''}`;
  return sets.rest ? `${what}, rest ${time(sets.rest)}` : what;
}

/**
 * An exercise's sets, one to a line. Made as one piece: the largest plan has some 7,000 of them, and each on its
 * own cost a good part of the 10 ms a request may take. What [describe] says is escaped here, once.
 */
class Lines extends Html {
  constructor(sets: Sets[]) {
    let text = '';
    for (const s of sets) text += `${describe(s)}\n`;
    super(escape(text.trimEnd()));
  }
}

export function daysAWeek(days: number): string {
  return `${days} ${days === 1 ? 'day' : 'days'} a week`;
}

export function planBody({ summary, plan }: PlanDetail): Html {
  const own = new Map((plan.exercises ?? []).map((e) => [e.id, e.name]));
  const week = weekOf(plan);
  const author = summary.author;
  const routine = (r: Plan['routines'][number], at: number) => {
    const days = DAYS.filter((_, day) => week[day] === at);
    return html`<section class="day"><div><h2 class="t"><bdi>${r.name}</bdi></h2>
<p class="dim">${days.length ? days.join(', ') : 'Also in this plan'}</p></div>
<ul class="exercises">${r.exercises.map(
      (e) => html`<li><h3><bdi>${exercises.get(e.id) ?? own.get(e.id) ?? 'Another exercise'}</bdi></h3><p class="lines">${new Lines(e.sets)}</p></li>`,
    )}</ul></section>`;
  };
  return html`<div class="wrap page">
<h1 class="t"><bdi>${plan.title}</bdi></h1>
<p class="lead">${daysAWeek(plan.days)}, ${PLACES[plan.place] ?? ''}. A plan by ${author.handle ? html`<a href="/u/${author.handle}"><bdi>${author.name}</bdi></a>` : html`<bdi>${author.name}</bdi>`}.</p>
${clean(plan.about ?? '') !== '' && html`<p class="note"><bdi>${plan.about}</bdi></p>`}
<div class="actions"><a class="b main" href="brawno://plan/${summary.id}">Open in Brawno</a><a class="src" href="/">${APP_LINK_TEXT}</a></div>
${!RELEASE_OPENS_LINKS && html`<p class="note">The first release of Brawno cannot open this link. A version with online features can.</p>`}
<ol class="week plan">${DAYS.map((day, i) => {
    const at = week[i];
    const r = typeof at === 'number' ? plan.routines[at] : undefined;
    return html`<li class="${r ? 'has' : ''}"><div class="block" aria-hidden="true"><b>${r ? r.name : 'Rest'}</b></div><span class="day-name" aria-hidden="true">${day.slice(0, 3)}</span><span class="sr">${day}: ${r ? r.name : 'rest'}</span></li>`;
  })}</ol>
${plan.routines.map(routine)}
</div>`;
}
