import type { Metadata, Viewport } from 'next';
import { colours } from '../lib/colours';
import exercises from '../data/exercises.json';
import see from '../data/see.json';
import { CODE_URL, ISSUES_URL, RELEASE_URL, RELEASES_URL, SITE_CODE_URL, SITE_URL } from '../lib/site';
import { Edge, GitHubMark } from './ui/drawings';
import { Logo } from './ui/logo';
import { Done, OneSet, Rest, Today } from './ui/phone';
import { Choose, PLAN_COUNT } from './ui/plans';
import { Hills, Stars, WORKOUTS } from './ui/scenery';

const title = 'Brawno: know what to do at the gym';
export const viewport: Viewport = { themeColor: colours().dark.deep };
export const metadata: Metadata = {
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    siteName: 'Brawno',
    title,
    description: 'No plan in your head? No problem. Brawno tells you the exercise, the weight and when to go again. At the gym or at home.',
    url: SITE_URL,
    images: [{ url: '/og/home.jpg', width: 1200, height: 630, alt: 'Walk in. Know what to do. Brawno.' }],
  },
  twitter: { card: 'summary_large_image' },
};

const EXERCISES = Object.keys(exercises).length;

/** One time of day: its sky, the words of that moment, the phone, and a note beside it. */
const moments = [
  {
    time: 'morning',
    when: 'Before you go',
    name: 'Your day is waiting.',
    text: 'Open the app and today is there: which exercises, what weight, how long it takes.',
    phone: <Today />,
  },
  {
    time: 'noon',
    when: 'At the machine',
    name: 'Just this one set.',
    text: 'The weight and the count are filled in from last time. Lifted something else? Change it. Then tap Done.',
    phone: <OneSet />,
    note: ['Someone on your machine?', 'Tap “Machine taken?” and pick another.'],
  },
  {
    time: 'dusk',
    when: 'Between two sets',
    name: 'Rest until the sun is down.',
    text: 'No clock to watch. Allow notifications, put the phone away, and it tells you when to go again.',
    phone: <Rest />,
    note: ['Rest is over.', 'Lat pulldown, set 3: 47.5 kg, 10 times.'],
  },
  {
    time: 'done',
    when: 'On your way out',
    name: 'Done. Go home proud.',
    text: 'You see what you did, your best lifts so far, and what comes next.',
    phone: <Done />,
  },
] as const;

const example = [30, 35, 32.5, 37.5, 40, 37.5, 40, 45, 42.5, 47.5, 45, 50];
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// The times done at that weight, the last set of the month.
const times = [8, 6, 10, 8, 6, 10, 8, 6, 8, 6, 8, 5];
// The hills of the graph: a smooth line through each month's weight that never goes past one (a monotone curve).
const points = example.map((kg, i) => [i * 120 + 60, 560 - (kg - 25) * 19] as const);
const rise = points.slice(1).map(([, y], i) => (y - points[i]![1]) / 120);
const slope = points.map((_, i) => {
  const [a = 0, b = 0] = [rise[i - 1], rise[i]];
  return a * b > 0 ? (2 * a * b) / (a + b) : 0;
});
const ridge = (drop: number) =>
  `M0 ${points[0]![1] + drop}H60${points
    .slice(1)
    .map(([x, y], i) => `C${x - 80} ${points[i]![1] + slope[i]! * 40 + drop} ${x - 40} ${y - slope[i + 1]! * 40 + drop} ${x} ${y + drop}`)
    .join('')}H1440V600H0z`;
// The weights written large on the graph: the first, one in the middle and the last.
const written = [0, 7, 11];


/** The one button of the page, and beside it where to go instead. */
function Get({ second }: { second?: boolean }) {
  return (
    <>
      <p className="go">
        {RELEASE_URL ? (
          <a className="b" href={RELEASE_URL}>
            Get Brawno
          </a>
        ) : (
          <strong>Coming soon</strong>
        )}
        {second && (
          <a className="src" href="#how">
            See how it works
          </a>
        )}
      </p>
      <p className="small">Free. No ads. No account needed. For Android phones.</p>
    </>
  );
}

export default function Home() {
  return (
    <>
      <div className="loader" aria-hidden="true">
        <Logo id="o-load" />
      </div>
      <div className="story">
        {/* Where "See how it works" goes: the first step of the day. */}
        <span id="how" />
        <div className="stage">
          <section className="scene dawn">
            <i className="sun" />
            <Hills />
            <div className="words">
              <h1>
                Walk in. <br />
                Know what <br />
                to do.
              </h1>
              <p>No plan in your head? No problem. Brawno tells you the exercise, the weight and when to go again. At the gym or at home.</p>
              <Get second />
              <ul className="facts">
                <li>
                  <b>{PLAN_COUNT}</b> plans ready to start
                </li>
                <li>
                  <b>{EXERCISES}</b> exercises, each with a picture
                </li>
                <li>
                  <b>0</b> ads
                </li>
              </ul>
            </div>
            <Today />
          </section>
          {moments.map(({ time, when, name, text, phone, ...rest }) => (
            <section className={`scene ${time}`} key={time}>
              <i className="sun" />
              <Hills />
              <div className="words">
                <p className="when">{when}</p>
                <h2>{name}</h2>
                <p>{text}</p>
              </div>
              {phone}
              {'note' in rest && (
                <p className="side">
                  <b>{rest.note[0]}</b> {rest.note[1]}
                </p>
              )}
            </section>
          ))}
          <section className="scene night">
            <Stars />
            <i className="sun" />
            <Hills />
            <div className="words">
              <h2>Every star is a workout.</h2>
              <p>Go three times a week and a year has {WORKOUTS} of them. Missed some? The sky does not count those.</p>
            </div>
          </section>
        </div>
      </div>

      <section className="part hill choosing" aria-labelledby="days">
        <Edge />
        <div className="wrap">
          <div className="two">
            <h2 id="days">How many days have you got?</h2>
            <p>Even one is a start. Pick a number, and here is your week.</p>
          </div>
          <Choose />
          <p className="after">Swap any exercise, move any day, or build your own from nothing.</p>
          <p className="small">No coach or doctor has checked these plans. If something hurts, stop.</p>
        </div>
      </section>

      <section className="part see" aria-labelledby="see">
        <div className="wrap">
          <h2 id="see">First time? Nobody has to know.</h2>
          <p>See the exercise before you try it, which muscles it works, and what people often get wrong.</p>
          {/* Each exercise's how is held beside the names while its own name passes. */}
          <ul className="names">
            {see.map((e) => (
              <li key={e.name}>
                <h3>{e.name}</h3>
                <div>
                  <p>{e.how}</p>
                  <p>
                    <b>Watch for</b> {e.watch.join(', ').toLowerCase()}.
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="part graph" aria-labelledby="graph">
        <div className="wrap">
          <h2 id="graph">These hills are your bench press.</h2>
          <p>Every set you save adds to the line. An example year: 30 kg in January, 50 kg in December.</p>
        </div>
        <div className="chart" aria-hidden="true">
          <svg viewBox="0 0 1440 600" preserveAspectRatio="none">
            <path className="h1" d={ridge(0)} />
            <path className="dots" vectorEffect="non-scaling-stroke" d={points.slice(0, -1).map(([x, y]) => `M${x} ${y}h0`).join('')} />
            {/* The last dot is the sun of the year. */}
            <path className="dots last" vectorEffect="non-scaling-stroke" d={`M${points.at(-1)!.join(' ')}h0`} />
          </svg>
          <svg>
            {written.map((i, at) => (
              <text key={i} x={`${(points[i]![0] / 1440) * 100}%`} y={`${(points[i]![1] / 600) * 100}%`} dy={['1.4em', '-.7em', '-1.1em'][at]}>
                {example[i]} kg
              </text>
            ))}
          </svg>
        </div>
        <ol className="months">
          {example.map((kg, i) => (
            <li key={months[i]}>
              <span>{months[i]}</span> <b>{kg} kg</b> <small>{times[i]} times</small>
            </li>
          ))}
        </ol>
      </section>

      <section className="part mine" aria-labelledby="mine">
        <div className="wrap">
          <h2 id="mine" className="sr">
            It is all yours
          </h2>
          {[
            ['It stays on your phone.', 'No account, no tracking. Want a copy? Save everything to one file and keep it where you like.'],
            ['No signal? No difference.', 'Basement gym, holiday, aeroplane: it works. Only the 3D figures need internet, the first time you look at one.'],
            ['Free. All of it.', 'Nothing locked, nothing to pay later. Take your sets with you as a spreadsheet file whenever you want.'],
          ].map(([line, text]) => (
            <div className="tale" key={line}>
              <h3>{line}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="part open" aria-labelledby="open">
        <div className="wrap">
          <div>
            <h2 id="open">Made in the open.</h2>
            <p>One person makes Brawno in their spare time, and every line of it is public. Read it, copy it, or make it better.</p>
            <p className="go">
              <a className="b" href={CODE_URL}>
                <GitHubMark />
                Read the code
              </a>
            </p>
            <p className="small">
              The app and <a href={SITE_CODE_URL}>this website</a> are under the MIT licence. Issues are public, so put no
              personal data in them.
            </p>
          </div>
          <ul className="help">
            {[
              ['Found a mistake?', 'Tell us.', `${ISSUES_URL}/new`],
              ['An exercise explained badly?', 'Say it better.', `${CODE_URL}/blob/main/CONTRIBUTING.md`],
              ['You write code?', 'Pick something.', ISSUES_URL],
            ].map(([ask, answer, href]) => (
              <li key={ask}>
                <a href={href}>
                  <span>
                    {ask} {answer}
                  </span>
                  <span aria-hidden="true">&rarr;</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="part install" aria-labelledby="install">
        <div className="wrap">
          <h2 id="install">On your phone in three steps.</h2>
          <div className="steps">
            <ol>
              <li>
                <h3>Get it</h3>
                <p>Tap Get Brawno on your phone, then the file ending in .apk.</p>
              </li>
              <li>
                <h3>Allow it</h3>
                <p>Your phone may ask if your browser can install apps. Say yes.</p>
              </li>
              <li>
                <h3>Open it</h3>
                <p>Tap Install, then Open. Answer a few questions and your first week is there.</p>
              </li>
            </ol>
          </div>
          <p className="small">
            Android 12 or newer. Brawno does not update itself; new versions are on <a href={RELEASES_URL}>GitHub</a>.
          </p>
          <p className="small">On an iPhone? There is no version for it yet.</p>
        </div>
      </section>

      <section className="hill end" aria-labelledby="end">
        <Edge />
        <i className="sun" />
        <Hills />
        <h2 id="end">Today is a good day to start.</h2>
        <div>
          <Get />
        </div>
      </section>
    </>
  );
}
