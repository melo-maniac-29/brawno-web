// Copies what the website says and shows out of a checkout of the app: node tool/sync-app.mjs <path to the app>
// The results are committed, so building the site needs no app checkout. Run again after the app's
// exercises, ready plans or privacy notice change.
import { access, copyFile, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const app = process.argv[2];
if (!app) throw new Error('Usage: node tool/sync-app.mjs <path to the app checkout>');
const from = (...p) => join(app, ...p);
// --draft leaves public/app.json alone, for a version that is not published yet.
const draft = process.argv.includes('--draft');

// Exercise names, for shared plans.
const catalog = JSON.parse(await readFile(from('assets/catalog.json'), 'utf8'));
const names = Object.fromEntries(catalog.map((e) => [e.id, e.name]).sort(([a], [b]) => (a < b ? -1 : 1)));
await writeFile('data/exercises.json', JSON.stringify(names, null, 1) + '\n');

await copyFile(from('PRIVACY.md'), 'data/privacy.md');

// What the app reads to say that a newer version is ready. Deploy it only after that version is published.
const version = (await readFile(from('pubspec.yaml'), 'utf8')).match(/^version: (\d+\.\d+\.\d+)\+/m)[1];
const apk = `https://github.com/melo-maniac-29/brawno/releases/download/v${version}/brawno-${version}.apk`;
// The app fetches this file and compares it, so both are read from the published release itself.
const published = async (url, method) => {
  const answer = await fetch(url, { method });
  if (!answer.ok) throw new Error(`${url} is not published: ${answer.status}`);
  return answer;
};
if (!draft) {
  const sha256 = (await (await published(`${apk}.sha256`)).text()).split(/\s/)[0];
  const bytes = Number((await published(apk, 'HEAD')).headers.get('content-length'));
  if (!/^[0-9a-f]{64}$/.test(sha256) || !(bytes > 1e6)) throw new Error(`The release ${version} has no proper checksum or size`);
  await writeFile('public/app.json', JSON.stringify({ version, apk, sha256, bytes }) + '\n');
}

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
  const main = plan.routines[0].exercises.filter((e) => !e.part);
  const pictures = [];
  for (const { id } of main.length ? main : plan.routines[0].exercises) {
    const has = await access(from('assets/thumbs', `${id}.webp`)).then(() => true, () => false);
    if (has && !pictures.includes(id) && pictures.length < 4) pictures.push(id);
  }
  plans.push({
    id: file.replace('.json', ''),
    pictures,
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

// The small pictures of those exercises, and of the set to try.
await rm('public/img/ex', { recursive: true, force: true });
await mkdir('public/img/ex', { recursive: true });
for (const id of new Set(['lat-pulldown', ...plans.flatMap((p) => p.pictures)])) await copyFile(from('assets/thumbs', `${id}.webp`), `public/img/ex/${id}.webp`);
