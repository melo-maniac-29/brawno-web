// The touch icon from the logo (public/img/icon.svg). A phone rounds the corners itself, so they are filled.
import sharp from 'sharp';
import { colours } from '../lib/colours.ts';

await sharp('public/img/icon.svg', { density: 300 }).resize(180, 180).flatten({ background: colours().dark.bg }).png().toFile('public/img/touch.png');
