import type { Metadata } from 'next';
import exercises from '../data/exercises.json';
import { CODE_URL, ISSUES_URL, RELEASE_URL, RELEASES_URL, SITE_URL } from '../lib/site';
import { Lines } from './ui/lines';
import { Logo } from './ui/logo';
import { Plans } from './ui/plans';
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

const Arrow = () => (
  <svg viewBox="0 0 48 48" aria-hidden="true">
    <path d="M6 24h34M27 10l14 14-14 14" />
  </svg>
);

/** The way to the app: a button, or the band that ends a room. */
const Get = ({ band, note }: { band?: string; note?: string }) =>
  !RELEASE_URL ? (
    <strong className={band ? 'soon display' : ''}>Coming soon</strong>
  ) : band ? (
    <a className={`band long ${band}`} href={RELEASE_URL}>
      <span>
        {note && <small>{note}</small>}
        <b>Get it for Android</b>
      </span>
      <Arrow />
    </a>
  ) : (
    <a className="b ink" href={RELEASE_URL}>
      Get it for Android
    </a>
  );

// The example the whole page keeps to: Back and biceps, and its first exercise with last Tuesday's numbers.
const TODAY: [name: string, sets: string, kg?: string][] = [
  ['Lat pulldown', '3 sets of 10', '45'],
  ['Row on a bench', '3 sets of 10', '16'],
  ['Cable seated rope face pull', '3 sets of 12', '12.5'],
  ['Dumbbell curl', '3 sets of 12', '10'],
  ['Hammer curl', '2 sets of 12', '10'],
  ['Back extension', '2 sets of 15'],
];
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
// An example week: three workouts and four empty days. public/home.js puts this week's dates on it.
const PLANNED: Record<number, string> = { 0: 'Back and biceps', 2: 'Legs', 4: 'Chest and shoulders' };

const LIFTS = [
  ['Bench press', '30 kg in January', '50 kg'],
  ['Lat pulldown', '32.5 kg in January', '47.5 kg'],
  ['Barbell squat, 50 kg', '6 times in January', '10 times'],
];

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
      {/* public/home.js turns data-s (set, rest, done) and data-room (none, black, orange). As written it is the
          first set, still. */}
      <section className="hero" id="top" data-s="set" aria-label="What Brawno is, and a set to try">
        <div className="say">
          <h1 className="display">
            For people who keep meaning to go to the gym.
          </h1>
          <p>Brawno tells you what to do today, remembers what you lifted last time, and doesn’t count the days you missed.</p>
          <p className="go">
            <Get />
          </p>
        </div>
        <div className="inroom">
          <p className="display name" aria-hidden="true">
            Lat pulldown
          </p>
          <ol className="log" aria-label="The sets of this exercise">
            {[1, 2, 3].map((n) => (
              <li key={n}>
                Set {n} <span>{n === 1 ? 'now' : ''}</span>
              </li>
            ))}
          </ol>
          <ol className="then" aria-label="Then, in this workout">
            {TODAY.slice(1).map(([name, sets]) => (
              <li key={name}>
                {name} <span>{sets}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="set">
          <p className="where">
            <b>Lat pulldown</b> <span data-no>Set 1 of 3</span> <span className="last">Last Tuesday: 45 kg, 10 times</span>
          </p>
          <div className="stage">
            <div className="nums">
              <div>
                <p className="fig">
                  <output id="kg">45</output>
                  <small>kg</small>
                </p>
                <p className="pm">
                  <button type="button" data-k="kg" data-by="-1" aria-label="Less weight">
                    −
                  </button>
                  <button type="button" data-k="kg" data-by="1" aria-label="More weight">
                    +
                  </button>
                </p>
              </div>
              <div>
                <p className="fig">
                  <output id="reps">10</output>
                  <small>times</small>
                </p>
                <p className="pm">
                  <button type="button" data-k="reps" data-by="-1" aria-label="One time less">
                    −
                  </button>
                  <button type="button" data-k="reps" data-by="1" aria-label="One time more">
                    +
                  </button>
                </p>
              </div>
            </div>
            <div className="clock">
              <p className="fig" role="timer" id="clock">
                2:00
              </p>
              <p className="rest-line" aria-hidden="true">
                <i />
              </p>
              <p>Rest. Put the phone down. It tells you when to go again, and nothing hurries you.</p>
            </div>
          </div>
        </div>
        <div className="fin">
          <h2 className="display" tabIndex={-1}>
            Done.
          </h2>
          <p className="sum">
            Lat pulldown.
            <br />
            You typed nothing.
          </p>
          <p className="figs">
            <span>
              <b>3</b> sets
            </span>
            <span>
              <b id="all">30</b> times
            </span>
            <span>
              <b id="heaviest">45</b> kg
            </span>
          </p>
          <ol className="did" aria-label="What you did">
            {[1, 2, 3].map((n) => (
              <li key={n}>
                Set {n} <span>45 kg, 10 times</span>
              </li>
            ))}
          </ol>
          <p>
            <span id="next">Next time your numbers are already filled in.</span> That is all Brawno asks of you: it tells you
            what to lift, you lift it and tap Done.
            <br />
            <button className="again" type="button">
              Do it again
            </button>
          </p>
        </div>
        <button className="band do" type="button">
          <span>
            <small>Try it: one set, as the app shows it</small>
            <b>Done</b>
          </span>
          <svg viewBox="0 0 48 48" aria-hidden="true">
            <path d="M8 26l11 11L41 12" />
          </svg>
        </button>
        <Get band="dark get" />
        <p className="sr" role="status" id="said" />
      </section>

      <section className="sec today" id="day" aria-labelledby="h-day">
        <div className="words" data-in>
          <h2 className="display flow" id="h-day">
            <Lines of={['I walk in and have', 'no idea what to do.']} />
          </h2>
          <p>Open Brawno and today is there: which exercises, how heavy last time, about how long.</p>
          <p>The weight and the times are already filled in. Lifted something else? Change it, then tap Done.</p>
          <p className="small">
            Never used the machine? Brawno has {EXERCISES} exercises and shows each one before you try it: how to do it, which
            muscles, and what people often get wrong.
          </p>
        </div>
        <div className="app" role="group" aria-label="Today in the app, an example">
          <ol className="days7" aria-hidden="true">
            {DAYS.map((day, i) => (
              <li className={i === 1 ? 'now' : ''} data-day={i} key={day}>
                {day[0]}
                <b data-date={i}>{14 + i}</b>
              </li>
            ))}
          </ol>
          <p className="display name">Back and biceps</p>
          <p className="about">6 exercises, about 40 min</p>
          <ul className="rows5">
            {TODAY.map(([name, sets, kg], i) => (
              <li className={i ? '' : 'mine'} key={name}>
                <b>
                  {name}
                  {!i && <em data-mine hidden />}
                </b>
                <i>{sets}</i>
                <u {...(i ? {} : { 'data-kg': '' })}>{kg && `${kg} kg`}</u>
              </li>
            ))}
          </ul>
          <a className="band" href="#top">
            <span>
              <b>Start</b>
              <span className="sr"> with the set at the top of this page</span>
            </span>
            <Arrow />
          </a>
        </div>
      </section>

      <section className="sec" id="missed" aria-labelledby="h-missed">
        <div className="head" data-in>
          <h2 className="display flow" id="h-missed">
            <Lines of={['I missed Monday, and', 'then the whole week.']} />
          </h2>
          <p>
            With Brawno a missed workout is not lost: it is offered again on your next empty day. Away for a few weeks? It
            starts you lighter. It never counts the days you did not go.
          </p>
        </div>
        <ol className="week7" aria-label="An example week">
          {DAYS.map((day, i) => (
            <li className={PLANNED[i] ? 'planned' : ''} data-day={i} key={day}>
              <span>
                {day.slice(0, 3)}
                <span className="sr">{day.slice(3)}</span>
              </span>
              <b data-date={i}>{14 + i}</b>
              {PLANNED[i] && <span className="what">{PLANNED[i]}</span>}
              {PLANNED[i] && (
                <button type="button" hidden aria-label={`I can’t go on ${day}`}>
                  Can’t go
                </button>
              )}
            </li>
          ))}
        </ol>
        <p className="says" role="status">
          <span>An example week: three workouts, four empty days.</span>
        </p>
      </section>

      <section className="sec someone" id="together" aria-labelledby="h-together">
        <div className="head" data-in>
          <h2 className="display flow" id="h-together">
            <Lines of={['I go when', 'someone', 'is waiting.']} />
          </h2>
          <p>
            So plan a workout with friends in Brawno. Each says “I’m in” or “Can’t make it”. At the gym, every phone shows
            where the others are, and you can send “Go!”, “Nice!” or “Strong!”.
          </p>
        </div>
        <div className="live" data-in>
          <p className="small">Saturday, 18:30. Legs, with Anu and Vishnu.</p>
          <ul className="who" aria-label="An example workout together">
            {[['anu', 'Anu', 'Leg press, set 2 of 3'], ['vishnu', 'Vishnu', 'Rests, 0:47'], ['you', 'You', 'Finished']].map(([face, name, now]) => (
              <li key={name}>
                <img src={`/img/face-${face}.webp`} alt="" width={128} height={128} loading="lazy" />
                <b>{name}</b> <span data-now={face}>{now}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="cheers">
          {['Go!', 'Nice!', 'Strong!'].map((word) => (
            <button type="button" data-cheer disabled aria-label={`Send “${word}” to Anu`} key={word}>
              {word}
            </button>
          ))}
        </p>
        <p className="small" role="status" id="sent">
          Three words, one tap. Anu sees it between sets.
        </p>
        <div className="trainer">
          <h3>Have a trainer?</h3>
          <p>They change your plan from their phone. You see every change, and the weights stay yours.</p>
        </div>
        <p className="small">Friends, training together and trainers are for people of 18 and over.</p>
      </section>

      <Year>
        <div className="stronger">
          <div data-in>
            <h2 className="display flow" id="h-stronger">
              <Lines of={['Am I actually', 'getting stronger?']} />
            </h2>
            <p>Every set you save adds to the line, and Brawno says it in words too. An example year:</p>
          </div>
          <ul className="lifts">
            {LIFTS.map(([name, was, now]) => (
              <li key={name}>
                <b>{name}</b>
                <span>{was}</span>
                <strong>{now}</strong>
              </li>
            ))}
          </ul>
          <div className="two" data-in>
            <div>
              <h3>When to add weight</h3>
              <p>Every set reached its number? Brawno offers the next weight: “Next time: 47.5 kg.”</p>
            </div>
            <div>
              <h3>Lifted for years?</h3>
              <p>
                Bring your own plan and your own exercises. Every set, every graph and your best at each number of times
                stay, and nothing is locked or paid for.
              </p>
            </div>
          </div>
        </div>
      </Year>

      <Plans />

      <section className="sec catch" id="yours" aria-labelledby="h-yours">
        <div data-in>
          <h2 className="display" id="h-yours">
            What is the catch?
          </h2>
          <p className="nought">None.</p>
          <p className="under">No ads, nothing to pay, and your training stays on your phone.</p>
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

      <section className="sec install" id="install" aria-labelledby="h-install">
        <div className="head">
          <h2 className="display flow" id="h-install">
            <Lines of={['How do I get it', 'on my phone?']} />
          </h2>
          <figure className="code-to-phone">
            <figcaption>Reading this on a computer? Point your phone’s camera here.</figcaption>
            <img src="/img/qr.svg" alt="A code that opens this page on a phone" width={132} height={132} loading="lazy" />
          </figure>
        </div>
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
        <Get band="end" note="Your first week takes three questions." />
      </section>
      <script src="/home.js" defer />
    </>
  );
}
