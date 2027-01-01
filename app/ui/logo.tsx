// The logo, in one place so that it can be swapped: this, public/img/icon.svg and docs/logo*.svg.
// The name in one round line; its o is a window on a sunset, the only one on the site. The letters take the text's colour.

const NAME = 'M15 8V110M56 69A41 41 0 1 1 56 151A41 41 0 1 1 56 69M135 69V151M135 108C135 82 147 69 165 69M228 69A41 41 0 1 1 228 151A41 41 0 1 1 228 69M269 69V151M307 69V120A29 31 0 0 0 365 120V69M365 120A29 31 0 0 0 423 120V69M461 69V151M461 101A30 32 0 0 1 521 101V151';

export const Logo = ({ id }: { id: string }) => (
  <svg className="logo" viewBox="-1 -8 660 175" role="img" aria-label="Brawno">
    <path d={NAME} fill="none" stroke="currentColor" strokeWidth="30" strokeLinecap="round" strokeLinejoin="round" />
    <clipPath id={id}>
      <circle cx="600" cy="110" r="56" />
    </clipPath>
    {/* On orange the sun would be lost: there the o is ink, like the other letters (app/globals.css). */}
    <circle className="o" cx="600" cy="110" r="41" fill="none" stroke="currentColor" strokeWidth="30" />
    <g className="sun" clipPath={`url(#${id})`}>
      <g transform="translate(600 110)">
        <rect x="-60" y="-60" width="120" height="120" fill="#ff7a45" />
        <g>
          <circle cx="6" cy="2" r="46" fill="#ff8a2b" />
          <circle cx="6" cy="2" r="34" fill="#ffb45c" />
          <circle cx="6" cy="2" r="22" fill="#fff0d9" />
        </g>
        <path d="M-60 14C-38-6-14 4 8 14S42 10 60 4V60H-60Z" fill="#f0522b" />
        <path d="M-60 34C-36 16-8 34 18 28S50 20 60 24V60H-60Z" fill="#262423" />
        <path d="M-60 46C-24 34 16 50 60 40V60H-60Z" fill="#1a1918" />
      </g>
    </g>
  </svg>
);
