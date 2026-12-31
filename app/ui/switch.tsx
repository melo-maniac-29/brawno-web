// Light or dark. public/theme.js shows the button and keeps the choice; without it the device decides.
export const Switch = ({ words }: { words?: boolean }) => (
  <button className="switch" type="button" data-switch aria-pressed="false" aria-label={words ? undefined : 'Dark'} hidden>
    <span className="knob" aria-hidden="true">
      <svg viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="5" />
        <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" />
      </svg>
      <svg viewBox="0 0 24 24">
        <path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z" />
      </svg>
    </span>
    {words && (
      <span className="now">
        <span className="light">Light</span> / <span className="dark">Dark</span>
        <span className="sr when-light">, light is on</span>
        <span className="sr when-dark">, dark is on</span>
      </span>
    )}
  </button>
);
