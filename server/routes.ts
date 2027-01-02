// The two dynamic pages.
import { answer, ask, Gone, type Env } from './answer';
import { daysAWeek, PLACES, planBody, weekOf, type PlanDetail } from './plan';
import { profileBody, type Listed, type Profile } from './profile';

export interface Context {
  request: Request;
  env: Env;
  params: Record<string, string | string[]>;
  waitUntil(promise: Promise<unknown>): void;
}

// The service's own rules (service/src/check.rs): anything else is not there, and it is not asked.
const HANDLE = /^[a-z][a-z0-9_]{2,29}$/;
const PLAN_ID = /^[0-9a-f]{32}$/;

export function profilePage(context: Context): Promise<Response> {
  const handle = String(context.params.handle);
  const gone = { title: 'This profile is not here', text: 'Check the address.' };
  const path = HANDLE.test(handle) ? `/u/${handle}` : '/u/-';
  return answer(context, path, gone, async () => {
    if (!HANDLE.test(handle)) throw new Gone();
    const { env, request } = context;
    let whole = true;
    const [profile, plans] = await Promise.all([
      ask<Profile>(env, request, `/v1/profiles/${handle}`),
      // The profile is the page; without the list it is still a page.
      ask<{ items: Listed[] }>(env, request, `/v1/profiles/${handle}/plans`).catch(() => ((whole = false), { items: [] })),
    ]);
    return {
      title: `${profile.name} (@${handle})`,
      description: profile.line || `@${handle} on Brawno`,
      image: 'profile',
      path,
      body: profileBody(handle, profile, plans.items),
      whole,
    };
  });
}

export function planPage(context: Context): Promise<Response> {
  const id = String(context.params.id);
  const gone = { title: 'This plan is not there', text: 'It may have been taken down.' };
  const path = PLAN_ID.test(id) ? `/p/${id}` : '/p/-';
  return answer(context, path, gone, async () => {
    if (!PLAN_ID.test(id)) throw new Gone();
    const detail = await ask<PlanDetail>(context.env, context.request, `/v1/plans/${id}`);
    const { plan, summary } = detail;
    const week = weekOf(plan);
    const names = week.flatMap((r) => (r === null ? [] : [plan.routines[r]?.name ?? '']));
    return {
      title: `${plan.title}, a training plan`,
      description: `${daysAWeek(plan.days)} ${PLACES[plan.place] ?? ''}, by ${summary.author.name}: ${names.join(', ')}.`,
      image: 'plan',
      path,
      body: planBody(detail),
    };
  });
}
