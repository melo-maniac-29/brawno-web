// Copies what the website says and shows out of a checkout of the app: node tool/sync-app.mjs <path to the app>
// The results are committed, so building the site needs no app checkout. Run again after the app's
// exercises, ready plans or privacy notice change.
import { copyFile, readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const app = process.argv[2];
if (!app) throw new Error('Usage: node tool/sync-app.mjs <path to the app checkout>');
const from = (...p) => join(app, ...p);

// Exercise names, for shared plans.
const catalog = JSON.parse(await readFile(from('assets/catalog.json'), 'utf8'));
const names = Object.fromEntries(catalog.map((e) => [e.id, e.name]).sort(([a], [b]) => (a < b ? -1 : 1)));
await writeFile('data/exercises.json', JSON.stringify(names, null, 1) + '\n');

await copyFile(from('PRIVACY.md'), 'content/privacy.md');

// The ready plans, for the home page: their days, names and lengths.
// A session's length is worked out as the app does it (lib/library/wording.dart); look there if these drift.
const wording = await readFile(from('lib/library/wording.dart'), 'utf8');
const oneSide = new RegExp(wording.match(/final _oneSide = RegExp\(\s*'([^']*)'\s*'([^']*)'/).slice(1).join(''));
const oneSideToo = new Set([...wording.match(/const _oneSideToo = \{([\s\S]*?)\};/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]));
const byId = new Map(catalog.map((e) => [e.id, e]));
const setUp = (equipment) =>
  ['Barbell', 'EZ bar', 'Trap bar', 'Rack', 'Landmine'].includes(equipment) ? 150
  : ['Machine', 'Cable', 'Smith machine', 'Sled'].includes(equipment) ? 120
  : equipment === 'No equipment' ? 30 : 60;
function minutes(routine) {
  let total = 0;
  for (const e of routine.exercises) {
    const equipment = byId.get(e.id).equipment;
    let work = 0, rest = 0;
    for (const s of e.sets) {
      const count = s.count ?? 1;
      const one = s.seconds ?? (s.reps ? Math.round(((s.reps[0] + s.reps[1]) * 3) / 2) : s.metres ? 60 : 30);
      work += count * one;
      rest += count * (s.rest ?? 0);
    }
    total += (equipment.length ? Math.max(...equipment.map(setUp)) : 60) + work * (oneSide.test(e.id) || oneSideToo.has(e.id) ? 2 : 1) + rest;
  }
  return Math.min(Math.max(Math.round(total / 300), 1), 1000) * 5;
}
// The app's short names for lists (lib/library/how.dart): the full one where two of a list would be called the same.
const how = JSON.parse(await readFile(from('assets/how.json'), 'utf8'));
const listName = (id) => how[id]?.short ?? names[id];
const nameAmong = (id, all) => (all.some((o) => o !== id && listName(o) === listName(id)) ? names[id] : listName(id));
// The exercises the home page shows one by one, with how to do them and what to watch for.
const shown = ['dumbbell-goblet-squat', 'barbell-bench-press', 'lat-pulldown', 'push-up', 'barbell-hip-thrust', 'front-plank-on-elbows', 'dumbbell-curl', 'bird-dog'];
await writeFile('data/see.json', JSON.stringify(shown.map((id) => ({ name: listName(id), how: how[id].how, watch: byId.get(id).mistakes.map((m) => m.label) }))) + '\n');
// Where the days fall when a plan does not say (docs/plan-format.md).
const spread = [[0], [0, 3], [0, 2, 4], [0, 1, 3, 4], [0, 1, 2, 3, 4], [0, 1, 2, 3, 4, 5], [0, 1, 2, 3, 4, 5, 6]];
// "3 sets of 10", "3 times, 20 seconds": what a person reads beside an exercise.
const setsOf = (sets) => {
  const n = sets.reduce((total, s) => total + (s.count ?? 1), 0);
  const [s] = sets;
  if (s.seconds) return `${n} ${n === 1 ? 'time' : 'times'}, ${s.seconds} seconds`;
  if (s.metres) return `${n} ${n === 1 ? 'time' : 'times'}, ${s.metres} metres`;
  const of = s.reps ? ` of ${s.reps[0] === s.reps[1] ? s.reps[0] : s.reps.join(' to ')}` : '';
  return `${n} ${n === 1 ? 'set' : 'sets'}${of}`;
};
const plans = [];
for (const file of (await readdir(from('assets/plans'))).sort()) {
  const plan = JSON.parse(await readFile(from('assets/plans', file), 'utf8'));
  const week = plan.week ?? Array.from({ length: 7 }, (_, day) => {
    const at = spread[plan.days - 1].indexOf(day);
    return at < 0 ? null : at % plan.routines.length;
  });
  plans.push({
    id: file.replace('.json', ''),
    title: plan.title,
    place: plan.place,
    days: plan.days,
    week: week.flatMap((r, day) => {
      if (r === null) return [];
      const routine = plan.routines[r];
      const main = routine.exercises.filter((e) => !e.part);
      const work = main.length ? main : routine.exercises;
      return [{ day, name: routine.name, exercises: work.map((e) => nameAmong(e.id, work.map((o) => o.id))), sets: work.map((e) => setsOf(e.sets)), minutes: minutes(routine) }];
    }),
  });
}
await writeFile('data/plans.json', JSON.stringify(plans) + '\n');
