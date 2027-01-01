// An example year of 52 weeks: a bar for each week, as high as the workouts in it. The black room of the page.
import type { ReactNode } from 'react';

const WEEKS = Array.from({ length: 52 }, (_, i) => [3, 3, 2, 3, 3, 1, 3, 3, 3, 2, 3, 3, 0][(i * 5 + 2) % 13]!);
const WORKOUTS = WEEKS.reduce((a, b) => a + b);

export const Year = ({ children }: { children: ReactNode }) => (
  <section className="sec night" id="year" data-room="black" aria-labelledby="h-year">
    <div className="total">
      <p className="sum">
        <span data-count>{WORKOUTS}</span>
        <small>
          workouts<span className="sr"> in the example year</span>
        </small>
      </p>
      <div data-in>
        <h2 className="display flow" id="h-year">
          <span className="l">Does it add up </span>
          <span className="l">to anything?</span>
        </h2>
        <p>
          Two or three times a week is about 130 workouts in a year. Brawno shows each week you went, and leaves out the ones
          you did not.
        </p>
      </div>
    </div>
    <svg className="bars" viewBox="0 0 1344 102" preserveAspectRatio="none" role="img" aria-label="The example year, week by week: most weeks two or three workouts, some one or none.">
      {WEEKS.map((n, i) => (
        <rect key={i} x={(i * 1330) / 51} y={n ? 102 - n * 34 : 100} width={14} height={n ? n * 34 : 2} data-n={n}>
          <title>
            Week {i + 1}: {n} {n === 1 ? 'workout' : 'workouts'}
          </title>
        </rect>
      ))}
    </svg>
    <p className="months" aria-hidden="true">
      {[...'JFMAMJJASOND'].map((m, i) => (
        <span key={i}>{m}</span>
      ))}
    </p>
    <p className="small">An example year. Each bar is a week.</p>
    {children}
  </section>
);
