// Copies what the website says and shows out of a checkout of the app: node tool/sync-app.mjs <path to the app>
// The results are committed, so building the site needs no app checkout. Run again after the app's
// exercises, logo or privacy notice change.
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const app = process.argv[2];
if (!app) throw new Error('Usage: node tool/sync-app.mjs <path to the app checkout>');
const from = (...p) => join(app, ...p);

// Exercise names, for shared plans.
const catalog = JSON.parse(await readFile(from('assets/catalog.json'), 'utf8'));
const names = Object.fromEntries(catalog.map((e) => [e.id, e.name]).sort(([a], [b]) => (a < b ? -1 : 1)));
await writeFile('data/exercises.json', JSON.stringify(names, null, 1) + '\n');

await copyFile(from('PRIVACY.md'), 'content/privacy.md');
// The logo: the site's header and icons, and the top of this repository's README.
await mkdir('docs', { recursive: true });
await copyFile(from('docs/design/logo/icon.svg'), 'public/img/icon.svg');
await copyFile(from('docs/design/logo/readme.svg'), 'docs/logo.svg');
