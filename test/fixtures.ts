// What the stand-in service answers, shaped as service/src and rust/api say.
import type { PlanDetail } from '../server/plan';
import type { Profile } from '../server/profile';

export const PLAN_ID = '0123456789abcdef0123456789abcdef';
export const HOSTILE_ID = 'ffffffffffffffffffffffffffffffff';

export const profile: Profile & { id: string } = {
  id: 'a1',
  handle: 'meera_p',
  name: 'Meera Pillai',
  line: 'Learning to squat. One rep at a time.',
  town: 'Kochi',
  links: [{ url: 'https://www.instagram.com/meera.lifts' }],
};

export const plan: PlanDetail = {
  summary: {
    id: PLAN_ID,
    title: 'Build muscle, 3 days',
    about: 'For someone who has trained for a while. Also called push, pull, legs.',
    place: 'gym',
    days: 3,
    author: { handle: 'meera_p', name: 'Meera Pillai' },
  },
  plan: {
    title: 'Build muscle, 3 days',
    about: 'For someone who has trained for a while. Also called push, pull, legs.',
    place: 'gym',
    days: 3,
    week: [0, null, 1, null, 2, null, null],
    routines: [
      {
        name: 'Chest, shoulders and triceps',
        exercises: [
          { id: 'barbell-bench-press', sets: [{ type: 'warm-up', reps: [8, 8], rest: 60 }, { count: 3, reps: [6, 10], rest: 150 }] },
          { id: 'dumbbell-seated-overhead-press', sets: [{ count: 3, reps: [8, 12], rest: 90 }] },
          { id: 'dumbbell-lateral-raise', sets: [{ count: 3, reps: [12, 15], rest: 60 }] },
        ],
      },
      {
        name: 'Back and biceps',
        exercises: [
          { id: 'lat-pulldown', sets: [{ count: 3, reps: [8, 12], rest: 90 }] },
          { id: 'machine-seated-cable-row', sets: [{ count: 3, reps: [10, 12], rest: 90 }] },
          { id: 'own:0123456789abcdef0123456789abcdef', sets: [{ count: 2, seconds: 40, rest: 60 }] },
        ],
      },
      {
        name: 'Legs and glutes',
        exercises: [
          { id: 'barbell-squat', sets: [{ count: 4, reps: [5, 8], rest: 180 }] },
          { id: 'machine-leg-press', sets: [{ count: 3, reps: [10, 12], rest: 120 }] },
          { id: 'barbell-romanian-deadlift', sets: [{ count: 3, reps: [8, 10], rest: 120 }] },
        ],
      },
    ],
    exercises: [{ id: 'own:0123456789abcdef0123456789abcdef', name: 'Towel hang' }],
  },
};

const BAD = `"><script>alert(1)</script><img src=x onerror=alert(2)>'&`;
export const hostileProfile: Profile = {
  handle: 'hostile',
  name: `${BAD}\u202e`,
  line: BAD,
  town: BAD,
  links: [{ url: 'javascript:alert(1)' }, { url: 'http://plain.example' }, { url: 'https://user:pw@evil.example' }, { url: 'https://ok.example/"onmouseover="x' }],
};
export const hostilePlan: PlanDetail = {
  summary: { id: HOSTILE_ID, title: BAD, about: BAD, place: 'none', days: 1, author: { handle: null, name: BAD } },
  plan: {
    title: BAD,
    about: BAD,
    place: 'none',
    days: 1,
    routines: [{ name: BAD, exercises: [{ id: BAD, sets: [{ count: 1 }] }, { id: 'own:1', sets: [{ count: 1 }] }] }],
    exercises: [{ id: 'own:1', name: BAD }],
  },
};
