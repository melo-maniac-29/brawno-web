// Brings the app's screens to the home page. In the app: PICTURES=<folder> flutter test test/pictures_test.dart
// Then here: node tool/app-pictures.mjs <folder>
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';

const folder = process.argv[2];
if (!folder) throw new Error('Usage: node tool/app-pictures.mjs <folder of PNG files>');
await mkdir('public/img/app', { recursive: true });
const names = ['today', 'explore', 'progress', 'friends'].flatMap((n) => [`${n}-light`, `${n}-dark`]).concat('done');
for (const n of names) await sharp(`${folder}/${n}.png`).webp({ quality: 82, effort: 6 }).toFile(`public/img/app/${n}.webp`);
