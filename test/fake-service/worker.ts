// Stands in for brawno-service on this computer. The profile "goes_away" is there the first time it is asked for
// and gone after that.
import { HOSTILE_ID, hostilePlan, hostileProfile, plan, PLAN_ID, profile } from '../fixtures';

let asked = false;

export default {
  fetch(request: Request): Response {
    const path = new URL(request.url).pathname;
    const listed = [{ id: PLAN_ID, title: plan.plan.title, place: 'gym', days: 3 }];
    const found: Record<string, unknown> = {
      '/v1/profiles/meera_p': profile,
      '/v1/profiles/meera_p/plans': { items: listed, next: null },
      '/v1/profiles/goes_away': { ...profile, handle: 'goes_away' },
      '/v1/profiles/goes_away/plans': { items: [], next: null },
      '/v1/profiles/hostile': hostileProfile,
      '/v1/profiles/hostile/plans': { items: [], next: null },
      [`/v1/plans/${PLAN_ID}`]: plan,
      [`/v1/plans/${HOSTILE_ID}`]: hostilePlan,
    };
    if (path === '/v1/profiles/broken') return new Response('{}', { status: 500 });
    let value = found[path];
    if (path === '/v1/profiles/goes_away') {
      if (asked) value = undefined;
      asked = true;
    }
    if (value === undefined) {
      return Response.json({ error: { code: 'not_found', message: 'There is nothing here' } }, { status: 404 });
    }
    return Response.json(value);
  },
};
