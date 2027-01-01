// A phone with one of the app's real screens in it: a picture for light and one for dark, from public/app
// (tool/shots.mjs makes them). The style sheet shows one of the two; the other is never fetched.
export type Screen = 'today' | 'set' | 'rest' | 'done';

export const Shot = ({ screen, alt }: { screen: Screen; alt: string }) => (
  <div className="shot">
    {(['light', 'dark'] as const).map((theme) => (
      <img className={theme} src={`/app/${screen}-${theme}.webp`} alt={alt} width={780} height={1688} loading="lazy" decoding="async" key={theme} />
    ))}
  </div>
);
