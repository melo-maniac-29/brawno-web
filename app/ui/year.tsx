// An example year of 52 weeks: a bar for each week, as high as the workouts in it. The black room of the page.
import type { ReactNode } from 'react';

const WEEKS = Array.from({ length: 52 }, (_, i) => [3, 3, 2, 3, 3, 1, 3, 3, 3, 2, 3, 3, 0][(i * 5 + 2) % 13]!);
const WORKOUTS = WEEKS.reduce((a, b) => a + b);

export const Year = ({ children }: { children: ReactNode }) => (
  <section className="sec night" id="year" data-room="black" aria-labelledby="h-year">
    <div>
      <h2 className="display" id="h-year">
        It adds up.
      </h2>
      <p>Two or three times a week is about 130 workouts a year. See every one, and every kilo more.</p>
      <p className="sum">
        <span data-count>{WORKOUTS}</span>
        <span className="sr"> workouts in the example year</span>
      </p>
      <svg className="bars" viewBox="0 0 1344 102" preserveAspectRatio="none" role="img" aria-label="The example year, week by week: most weeks two or three workouts, some one or none.">
        {WEEKS.map((n, i) => (
          <rect key={i} x={(i * 1330) / 51} y={n ? 102 - n * 34 : 100} width={14} height={n ? n * 34 : 2} data-n={n} />
        ))}
      </svg>
      <p className="small">An example year. Each bar is a week, as high as its workouts.</p>
    </div>
    {children}
  </section>
);
