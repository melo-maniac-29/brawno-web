// The colours are the custom properties at the top of app/globals.css, and nowhere else. This reads them for
// what cannot use CSS: the browser's bar and the pictures a shared link shows.
import { readFileSync } from 'node:fs';

export function colours() {
  const css = readFileSync('app/globals.css', 'utf8');
  const [dark = '', light = ''] = [...css.matchAll(/:root\{([^}]*)\}/g)].map((m) => m[1]);
  const read = (block: string) => Object.fromEntries([...block.matchAll(/--([\w-]+):(#[0-9a-f]+)/g)].map((m) => [m[1], m[2]!]));
  return { dark: read(dark), light: { ...read(dark), ...read(light) } };
}
