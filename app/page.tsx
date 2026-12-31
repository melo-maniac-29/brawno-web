import type { Metadata } from 'next';
import exercises from '../data/exercises.json';
import { CODE_URL, ISSUES_URL, RELEASE_URL, RELEASES_URL, SITE_URL } from '../lib/site';
import { Done, OneSet, Rest, Today } from './ui/phone';
import { Choose, PLAN_COUNT } from './ui/plans';
import { Hills, Stars, WORKOUTS } from './ui/scenery';

const title = 'Brawno: walk in knowing what to do';
export const metadata: Metadata = {
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    siteName: 'Brawno',
    title,
    description: 'A plan, every exercise shown, and what you lifted last time. At the gym or at home. Free, no account.',
    url: SITE_URL,
    images: [{ url: '/og/home.jpg', width: 1200, height: 630, alt: 'Walk in knowing what to do. Brawno.' }],
  },
  twitter: { card: 'summary_large_image' },
};

const EXERCISES = Object.keys(exercises).length;

/** One time of day: its sky, the words of that moment, the phone, and a note beside it. */
const moments = [
  {
    time: 'morning',
    when: 'Before you go',
    name: 'Open it.',
    text: 'Your day is already there: what to do, how heavy last time, and how long it takes.',
    phone: <Today />,
    note: ['Your week', 'Monday is done. Today and Friday to go.'],
  },
  {
    time: 'noon',
    when: 'At the machine',
    name: 'One set at a time.',
    text: 'Your numbers are filled in. Change them if you like, then tap Done.',
    phone: <OneSet />,
    note: ['Machine taken?', 'Swap the exercise with one tap.'],
  },
  {
    time: 'dusk',
    when: 'Between two sets',
    name: 'Watch the sun go down.',
    text: 'When it is gone, go again. Allow notifications, and your phone tells you, even in your pocket.',
    phone: <Rest />,
    note: ['Rest is over', 'Lat pulldown, set 3. 47.5 kg, 10 times.'],
  },
  {
    time: 'done',
    when: 'On your way out',
    name: 'Done.',
    text: 'See what you did and your new bests. And you know what comes next.',
    phone: <Done />,
    note: ['Lat pulldown', '45 kg last time, 47.5 kg today.'],
  },
] as const;

const example = [30, 30, 32.5, 35, 35, 37.5, 40, 42.5, 42.5, 45, 47.5, 50];
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// The times done at that weight, the last set of the month.
const times = [8, 10, 8, 6, 8, 8, 6, 6, 8, 8, 6, 5];
// The hills of the graph: each month the top of a slope, over its column, as high as its weight.
const top = (kg: number) => 560 - (kg - 25) * 19;
const points = example.map((kg, i) => [i * 120 + 60, top(kg)] as const);
const ridge = (drop: number) =>
  `M0 ${points[0]![1] + drop}H60${points
    .slice(1)
    .map(([x, y], i) => `C${x - 60} ${points[i]![1] + drop} ${x - 60} ${y + drop} ${x} ${y + drop}`)
    .join('')}H1440V600H0z`;

const marquee = [
  ['Lat pulldown', 'Goblet squat', 'Bench press', 'Romanian deadlift', 'Push-up', 'Seated cable row'],
  ['Hip thrust', 'Front plank', 'Shoulder press', 'Split squat', 'Dumbbell curl', 'Face pull'],
  ['Bird dog', 'Leg press', 'Calf raise', 'Glute bridge', 'Wall sit', 'Dead bug'],
];

function Get() {
  return RELEASE_URL ? (
    <>
      <p className="go">
        <a className="b" href={RELEASE_URL}>
          Download for Android
        </a>
        <a className="src" href={CODE_URL}>
          See the source code
        </a>
      </p>
      <p className="small">Free. No account. For Android 12 or newer.</p>
    </>
  ) : (
    <>
      <p className="go">
        <strong>Coming soon</strong>
        <a className="src" href={CODE_URL}>
          See the source code
        </a>
      </p>
      <p className="small">Free. No account. For Android 12 or newer.</p>
    </>
  );
}

export default function Home() {
  return (
    <>
      <div className="story">
        <div className="stage">
          <section className="scene dawn">
            <i className="sun" />
            <Hills />
            <div className="words">
              <h1>Walk in knowing what to do.</h1>
              <p>A plan, every exercise shown, and what you lifted last time.</p>
              <Get />
              <ul className="facts">
                <li>
                  <b>{PLAN_COUNT}</b> ready plans
                </li>
                <li>
                  <b>{EXERCISES}</b> exercises shown
                </li>
                <li>
                  <b>0</b> ads
                </li>
              </ul>
            </div>
            <Today />
          </section>
          {moments.map(({ time, when, name, text, phone, note }) => (
            <section className={`scene ${time}`} key={time}>
              <i className="sun" />
              <Hills />
              <div className="words">
                <p className="when">{when}</p>
                <h2>{name}</h2>
                <p>{text}</p>
              </div>
              {phone}
              <p className="side">
                <b>{note[0]}</b> {note[1]}
              </p>
            </section>
          ))}
          <section className="scene night">
            <Stars />
            <i className="sun" />
            <Hills />
            <div className="words">
              <h2>Every star is a day you went.</h2>
              <p>Three a week makes {WORKOUTS} in a year. Brawno remembers them all, on your phone.</p>
            </div>
          </section>
        </div>
      </div>

      <section className="part hill choosing" aria-labelledby="days">
        <div className="wrap">
          <div className="two">
            <h2 id="days">How many days a week?</h2>
            <p>There are {PLAN_COUNT} ready plans. Pick one, change what you like, or make your own.</p>
          </div>
          <Choose />
          <p className="small">Ready plans are not medical advice, and no coach has checked them. If something hurts, stop.</p>
        </div>
      </section>

      <section className="part see" aria-labelledby="see">
        <div className="wrap two">
          <div>
            <h2 id="see">Never done it? See it first.</h2>
            <p>
              The app shows {EXERCISES} exercises, each with the muscles it works and, for most, the mistakes people often
              make. Every exercise in the ready plans also says how to do it.
            </p>
          </div>
          <div className="card">
            <h3>Lat pulldown</h3>
            <p>Take the bar, hands wide, then sit with your thighs under the pads. Pull it to your upper chest, then return slowly.</p>
            <p>
              <b>Works</b> lats, upper back, biceps
            </p>
            <p>
              <b>Watch for</b>
            </p>
            <ul>
              <li>Leaning far back</li>
              <li>Bar stops too high</li>
              <li>Shoulders creep up to the ears</li>
            </ul>
          </div>
        </div>
        <div className="lines-of-names" aria-hidden="true">
          {marquee.map((row) => (
            <p className="mq" key={row[0]}>
              {row.map((n) => (
                <span key={n}>{n}</span>
              ))}
            </p>
          ))}
        </div>
      </section>

      <section className="part hill graph" aria-labelledby="graph">
        <div className="wrap">
          <h2 id="graph">These hills are your bench press.</h2>
          <p>Brawno draws this from your own sets. Here is an example year. Each dot is the last set of a month: from 30 kg in January to 50 kg in December.</p>
        </div>
        <svg viewBox="0 0 1440 600" preserveAspectRatio="none" aria-hidden="true">
          <path className="h1" d={ridge(0)} />
          <path className="h2" d={ridge(90)} />
          <path className="h3" d={ridge(180)} />
          <path className="dots" vectorEffect="non-scaling-stroke" d={points.slice(0, -1).map(([x, y]) => `M${x} ${y}h0`).join('')} />
          {/* The last dot is the sun of the year. */}
          <path className="dots last" vectorEffect="non-scaling-stroke" d={`M${points.at(-1)!.join(' ')}h0`} />
        </svg>
        <ol className="months">
          {example.map((kg, i) => (
            <li key={months[i]}>
              <span>{months[i]}</span> <b>{kg} kg</b> <small>{times[i]} times</small>
            </li>
          ))}
        </ol>
      </section>

      <section className="part hill mine" aria-labelledby="mine">
        <div className="wrap">
          <div className="two">
            <h2 id="mine">It is all yours.</h2>
            <p>Made in the open by one person, in their spare time. Anyone can read the code, and help.</p>
          </div>
          <div className="three">
            <div>
              <h3>On your phone, nowhere else</h3>
              <p>No account, no ads, no tracking.</p>
              <p>
                Save a backup when you like: one file with your workouts and every past set, your own exercises, body weight
                and settings. Keep it private.
              </p>
            </div>
            <div>
              <h3>Works without internet</h3>
              <p>In a cellar gym, on holiday, on a plane. Your plans, the rest timer and your history are all on the phone.</p>
              <p>Only the 3D pictures are downloaded, the first time you look at one.</p>
            </div>
            <div>
              <h3>Free, all of it</h3>
              <p>Nothing to pay, nothing locked.</p>
              <p>Take your sets with you as a CSV file for a spreadsheet. The code is under the MIT licence.</p>
            </div>
          </div>
          <p className="go">
            <a className="src" href={CODE_URL}>
              Read the code
            </a>
            <a className="src" href={`${CODE_URL}/blob/main/CONTRIBUTING.md`}>
              Contribute on GitHub
            </a>
            <a className="src" href={ISSUES_URL}>
              Report a problem
            </a>
          </p>
        </div>
      </section>

      <section className="part hill install" aria-labelledby="install">
        <div className="wrap">
          <h2 id="install">Three steps to install.</h2>
          <ol className="three">
            <li>
              <h3>Download</h3>
              <p>On your phone, tap Download for Android, then the file ending in .apk.</p>
            </li>
            <li>
              <h3>Allow</h3>
              <p>Open the file. If Android asks, let your browser install apps.</p>
            </li>
            <li>
              <h3>Install</h3>
              <p>Tap Install. That is all.</p>
            </li>
          </ol>
          <p className="small">
            You need Android 12 or newer. Brawno does not update itself: to hear of a new version, watch the{' '}
            <a href={RELEASES_URL}>releases on GitHub</a>.
          </p>
        </div>
      </section>

      <section className="hill end" aria-labelledby="end">
        <i className="sun" />
        <h2 id="end">Start today.</h2>
        <div>
          <Get />
        </div>
      </section>
    </>
  );
}
