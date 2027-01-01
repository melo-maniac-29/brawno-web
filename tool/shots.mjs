// The app's screens for the phone frames: node tool/shots.mjs <folder with <screen>-light.png and <screen>-dark.png>
// Writes public/app/<screen>-<theme>.webp. The screens are those app/ui/shot.tsx names.
import sharp from 'sharp';
import { join } from 'node:path';

const from = process.argv[2];
if (!from) throw new Error('Usage: node tool/shots.mjs <folder>');
for (const screen of ['today', 'set', 'rest', 'done']) {
  for (const theme of ['light', 'dark']) {
    const name = `${screen}-${theme}`;
    await sharp(join(from, `${name}.png`)).resize(780, 1688, { fit: 'cover', position: 'top' }).webp({ quality: 82 }).toFile(`public/app/${name}.webp`);
  }
}
