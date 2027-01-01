// Light or dark. public/theme.js shows the button, says what it will do and keeps the choice; without it the
// device decides.
export const Switch = ({ words }: { words?: boolean }) => (
  <button className="switch" type="button" data-switch hidden>
    <svg className="moon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" />
    </svg>
    <svg className="sun" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="4.5" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" />
    </svg>
    {words && <span />}
  </button>
);
