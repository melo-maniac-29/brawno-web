// What the day is drawn from: a sun, three hills and, at night, one star for each workout of a year.

export const Hills = () => (
  <svg className="land" viewBox="0 0 1440 420" preserveAspectRatio="none" aria-hidden="true">
    <path className="h1" d="M0 210C110 190 170 130 270 140S430 220 540 190 700 70 820 80s150 100 260 90 190-110 360-120V420H0z" />
    <path className="h2" d="M0 300c120-20 190-90 300-80s170 80 290 60 190-110 310-100 170 90 280 80 150-60 260-70V420H0z" />
    <path className="h3" d="M0 350c160 10 250-60 400-50s230 60 380 40 220-70 360-60 200 40 300 20V420H0z" />
  </svg>
);

/** Three workouts a week for a year. */
export const WORKOUTS = 3 * 52;

// The same sky at every build: a fixed generator, and no star too close to another. Places are in percent, so
// every screen shows all of them, round.
function sky() {
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const stars: { x: number; y: number; r: number; tone: number }[] = [];
  while (stars.length < WORKOUTS) {
    const x = 2 + random() * 96;
    const y = 3 + random() * 94;
    if (stars.every((s) => ((s.x - x) * 14) ** 2 + ((s.y - y) * 3.3) ** 2 > 1500)) {
      const k = random();
      stars.push({ x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, r: Math.round((2 + k * k * 4) * 10) / 10, tone: k > 0.55 ? 1 : k > 0.25 ? 2 : 3 });
    }
  }
  return stars;
}

/** Lit month by month: thirteen groups of twelve, four weeks each. */
export function Stars() {
  const stars = sky();
  return (
    <svg className="stars" aria-hidden="true">
      {Array.from({ length: 13 }, (_, group) => (
        <g key={group}>
          {stars.slice(group * 12, group * 12 + 12).map((s) => (
            <circle key={`${s.x} ${s.y}`} cx={`${s.x}%`} cy={`${s.y}%`} r={s.r} className={`s${s.tone}`} />
          ))}
        </g>
      ))}
    </svg>
  );
}
