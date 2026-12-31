// The logo, in one place so that it can be swapped: this, lib/word.ts, public/img/icon.svg and docs/logo*.svg.
import { RAWNO } from '../../lib/word';

export const Logo = () => (
  <svg viewBox="19 13 313 72" width="139" height="32" role="img" aria-label="Brawno">
    <rect x="21" y="15" width="15" height="68" rx="7.5" />
    <circle cx="55" cy="60" r="23" />
    <path d={RAWNO} />
  </svg>
);
