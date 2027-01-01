import type { Metadata } from 'next';
import exercises from '../data/exercises.json';
import see from '../data/see.json';
import { CODE_URL, ISSUES_URL, RELEASE_URL, RELEASES_URL, SITE_URL } from '../lib/site';
import { Day } from './ui/day';
import { Logo } from './ui/logo';
import { Lines } from './ui/lines';
import { Plans } from './ui/plans';
import { Shot } from './ui/shot';
import { Year } from './ui/year';

const title = 'Brawno: for people who keep meaning to go to the gym';
const description =
  'Brawno tells you what to do today, remembers what you lifted last time, and doesn’t count the days you missed. For Android.';
export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    siteName: 'Brawno',
    title,
    description,
    url: SITE_URL,
    images: [{ url: '/og/home.jpg', width: 1200, height: 630, alt: 'For people who keep meaning to go to the gym. Brawno.' }],
  },
  twitter: { card: 'summary_large_image' },
};

const EXERCISES = Object.keys(exercises).length;

/** The first and the last words. A phone breaks them into four lines, a computer into three. */
const Head = () => (
  <>
    For people <br className="n" />
    who <br className="w" />
    keep <br className="n" />
    meaning to <br className="w" />
    go <br className="n" />
    to the gym.
  </>
);

const Get = () =>
  RELEASE_URL ? (
    <a className="b main" href={RELEASE_URL}>
      Get it for Android
    </a>
  ) : (
    <strong>Coming soon</strong>
  );

// The week of the example: Monday’s workout was missed; the free days can take it.
const WEEK = [['Mon', 14, ''], ['Tue', 15, 'Back and biceps'], ['Wed', 16, 'Legs'], ['Thu', 17, ''], ['Fri', 18, 'Chest and shoulders'], ['Sat', 19, ''], ['Sun', 20, '']] as const;
const MOVES = [[1, 'Tuesday'], [3, 'Thursday'], [5, 'Saturday'], [6, 'Sunday']] as const;

/** The app’s own two steps and what to watch for, for six exercises. */
const SHOWN = ['Goblet squat', 'Lat pulldown', 'Push up', 'Bench press', 'Plank', 'Dumbbell curl'].map((name) => {
  const e = see.find((x) => x.name === name)!;
  return { name, steps: e.how.split(/(?<=\.) /), watch: e.watch.slice(0, 2).join(', ').toLowerCase() };
});

const QUESTIONS: [string, string][] = [
  ['What do you know about me?', 'A number from Google and the month you turn 18. Not your email. Your name only if you make a profile. We count how many people use Brawno. We see what you train only if you choose to show it.'],
  ['Does it work without signal?', 'Yes. Basement gym, holiday, aeroplane. After the first sign-in your training works without internet. Friends and trainers need it, and so does the moving picture of an exercise, the first time you look at one.'],
  ['What does it cost?', 'Nothing, and there are no ads. One person makes Brawno in their spare time, and every line of it is public. Take all your sets with you as a file whenever you want.'],
];

const STEPS = [
  ['Get the file.', 'Tap “Get it for Android” on your phone, then the file ending in .apk.'],
  ['Your phone asks. Say yes.', 'It asks if your browser may install apps. That is normal for an app that is not in the store yet.'],
  ['Answer three questions.', 'How many days, what you have, how you want to start. Your week is there.'],
  ['Sign in with Google, once.', 'That is how Brawno knows it is you, for your friends and your profile. After that it works without internet.'],
];

export default function Home() {
  return (
    <>
      <div className="loader" aria-hidden="true">
        <div>
          <Logo id="o-load" />
        </div>
      </div>
      <section className="hero" id="top">
        <h1 className="display">
          <Head />
        </h1>
        <div className="intro">
          <p>Brawno tells you what to do today, remembers what you lifted last time, and doesn’t count the days you missed.</p>
          <p className="go">
            <Get />
            <a className="src" href="#day">
              See a day with it
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5.5 9.5 12 16l6.5-6.5" />
              </svg>
            </a>
          </p>
        </div>
        <Shot screen="today" alt="Today in the app: Back and biceps, about 40 minutes, and a Start button." />
      </section>

      <Day />

      <section className="sec" id="missed" aria-labelledby="h-missed">
        <div className="head" data-in>
          <h2 className="display flow" id="h-missed">
            <Lines of={['I missed Monday, and', 'then the whole week.']} />
          </h2>
          <p>
            With Brawno a missed workout is not lost: it is offered again on your next free day. Away for a few weeks? It
            starts you lighter. It never counts the days you did not go.
          </p>
        </div>
        <fieldset className="week7" data-seen>
          <legend className="sr">An example week. Monday’s workout was missed. Choose a free day to do it on.</legend>
          {MOVES.map(([i, day]) => (
            <input type="radio" name="move" id={`to${i}`} aria-label={day} defaultChecked={i === 1} key={day} />
          ))}
          <ol>
            {WEEK.map(([day, date, workout], i) => (
              <li className={workout ? 'planned' : ''} key={day}>
                <span>{day}</span>
                <b>{date}</b>
                <span className="what">
                  {i === 0 && <span className="missed">Back and biceps, missed</span>}
                  {i > 1 && workout}
                </span>
                {MOVES.some(([m]) => m === i) && (
                  <label htmlFor={`to${i}`}>
                    <span className="sr">Do it on this day</span>
                  </label>
                )}
              </li>
            ))}
          </ol>
          <p className="moved">
            <i aria-hidden="true" />
            <b>Back and biceps</b>
            <span>from Monday</span>
          </p>
        </fieldset>
        <p className="says">
          The app says on{' '}
          {MOVES.map(([i, day]) => (
            <span className={`on${i}`} key={day}>
              {day}
            </span>
          ))}
          : <b>You can still do Monday’s workout.</b>
        </p>
      </section>

      <Year />

      <section className="sec short" id="stronger" aria-labelledby="h-stronger">
        <div className="head" data-in>
          <h2 className="display flow" id="h-stronger">
            <Lines of={['Am I actually', 'getting stronger?']} />
          </h2>
          <p>
            Every set you save adds to the line, and Brawno says it in words too. An example year of bench press: 30 kg in
            January, 50 kg in December.
          </p>
        </div>
        <Lift />
        <div className="two" data-in>
          <div>
            <h3>When to add weight</h3>
            <p>“10 every time. Try 47.5 kg.”</p>
          </div>
          <div>
            <h3>Lifted for years?</h3>
            <p>
              Bring your own plan and your own exercises. Every set, every graph and your best at each number of times stay,
              and nothing is locked or paid for.
            </p>
          </div>
        </div>
      </section>

      <Plans />

      <section className="sec short see" id="first" aria-labelledby="h-first">
        <div className="head" data-in>
          <h2 className="display small-h" id="h-first">
            <Lines of={['I don’t know what half of', 'these machines are for.']} />
          </h2>
          <p>
            Brawno has {EXERCISES} exercises, and shows each one before you try it: how to do it, which muscles, and what
            people often get wrong.
          </p>
        </div>
        <fieldset className="names">
          <legend className="sr">Exercise</legend>
          {SHOWN.map((e, i) => (
            <input type="radio" name="see" id={`see${i}`} defaultChecked={i === 1} key={e.name} />
          ))}
          <div className="strip">
            {SHOWN.map((e, i) => (
              <label htmlFor={`see${i}`} key={e.name}>
                {e.name}
              </label>
            ))}
          </div>
          {/* All six lie in one place, so the tallest holds the room for the others. */}
          <div className="allnotes">
          {SHOWN.map((e) => (
            <ol className="notes" key={e.name}>
              {e.steps.map((step, i) => (
                <li key={i}>
                  <span>{i + 1}</span>
                  {step}
                </li>
              ))}
              <li>
                <span>Watch for</span>
                {e.watch}.
              </li>
            </ol>
          ))}
          </div>
        </fieldset>
      </section>

      <section className="sec short someone" id="together" aria-labelledby="h-together">
        <div data-in>
          <h2 className="display flow" id="h-together">
            <Lines of={['I go when', 'someone', 'is waiting.']} />
          </h2>
          <p>
            So plan a workout with friends in Brawno. Each says “I’m coming” or “I can’t”. At the gym, every phone shows
            where the others are, and you can send “Go!”, “Nice!” or “Strong!”.
          </p>
          <div className="trainer">
            <h3>Have a trainer?</h3>
            <p>They change your plan from their phone. You see every change, and the weights stay yours.</p>
          </div>
        </div>
        <div data-in>
          <p className="small">Saturday, 18:30. Legs, with Anu and Vishnu.</p>
          <ul className="who" aria-label="An example workout together">
            {[['anu', 'Anu', 'Set 2 of 3, leg press'], ['vishnu', 'Vishnu', 'Rests, 0:47'], ['you', 'You', 'Finished']].map(([face, name, now]) => (
              <li key={name}>
                <img src={`/img/face-${face}.webp`} alt="" width={128} height={128} loading="lazy" />
                <b>{name}</b> <span data-now={face}>{now}</span>
              </li>
            ))}
          </ul>
          <p className="cheers" aria-hidden="true">
            {['Go!', 'Nice!', 'Strong!'].map((word) => (
              <span className="b" data-cheer key={word}>
                {word}
              </span>
            ))}
          </p>
          <p className="small">Friends, training together and trainers are for people of 18 and over.</p>
        </div>
      </section>

      <section className="sec short" id="yours" aria-labelledby="h-yours">
        <div data-in>
          <h2 className="display flow" id="h-yours">
            <Lines of={['What is the catch?']} />
          </h2>
          <p className="under">None. No ads, nothing to pay, and your training stays on your phone.</p>
        </div>
        <div className="rows">
          {QUESTIONS.map(([question, answer], i) => (
            <div data-in key={question}>
              <h3>{question}</h3>
              <div>
                <p>{answer}</p>
                {i === 2 && (
                  <p className="links">
                    <a href={CODE_URL}>Read the code</a>
                    <a href={ISSUES_URL}>Report a problem</a>
                    <a href={`${CODE_URL}/blob/main/CONTRIBUTING.md`}>How to help</a>
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="sec short" id="install" aria-labelledby="h-install">
        <div className="head">
          <h2 className="display flow" id="h-install">
            <Lines of={['How do I get it', 'on my phone?']} />
          </h2>
          <figure className="code-to-phone">
            <figcaption>Reading this on a computer? Point your phone’s camera here.</figcaption>
            <img src="/img/qr.svg" alt="A code that opens this page on a phone" width={132} height={132} loading="lazy" />
          </figure>
        </div>
        <p className="go phone-first">
          <Get />
        </p>
        <ol className="steps" data-in>
          {STEPS.map(([step, text]) => (
            <li key={step}>
              <h3>{step}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
        <p className="small">
          For Android 12 or newer, and for people of 16 and over. Brawno does not update itself; new versions are on{' '}
          <a href={RELEASES_URL}>GitHub</a>. On an iPhone? There is no version for it yet.
        </p>
      </section>

      <section className="sec last" id="end" aria-labelledby="h-end">
        <h2 className="display" id="h-end">
          <Head />
        </h2>
        <p className="go">
          <Get />
          <span>Your first week takes three questions.</span>
        </p>
      </section>
      <script src="/home.js" defer />
    </>
  );
}

// An example year of one lift, as a line. The words above it say the same.
const KG = [30, 30, 32.5, 32.5, 35, 35, 37.5, 37.5, 37.5, 40, 40, 42.5, 42.5, 42.5, 45, 45, 47.5, 47.5, 47.5, 50];
const Lift = () => (
  <figure className="lift">
    <p className="ends">
      <span>30 kg</span>
      <span>50 kg</span>
    </p>
    <div>
      <svg viewBox="0 0 1200 300" preserveAspectRatio="none" role="img" aria-label="Bench press over an example year, from 30 kg in January to 50 kg in December.">
        <polyline points={KG.map((kg, i) => `${(i * 1200) / (KG.length - 1)},${292 - (kg - 30) * 14.2}`).join(' ')} vectorEffect="non-scaling-stroke" />
      </svg>
      <i className="point" aria-hidden="true" />
      <i className="cover" aria-hidden="true" />
    </div>
    <p className="months" aria-hidden="true">
      {[...'JFMAMJJASOND'].map((m, i) => (
        <span key={i}>{m}</span>
      ))}
    </p>
  </figure>
);
