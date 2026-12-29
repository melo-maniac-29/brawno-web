// The touch icon from the logo (public/img/icon.svg, the app's docs/design/logo/icon.svg).
import sharp from 'sharp';

await sharp('public/img/icon.svg').resize(180, 180).png().toFile('public/img/touch.png');
