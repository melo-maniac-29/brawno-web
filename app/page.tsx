import type { Metadata } from 'next';
import exercises from '../data/exercises.json';
import see from '../data/see.json';
import { CODE_URL, ISSUES_URL, RELEASE_URL, RELEASES_URL, SITE_URL } from '../lib/site';
import { Choose, PLAN_COUNT } from './ui/plans';
import { Shot, type Screen } from './ui/shot';
import { Year } from './ui/year';

const title = 'Brawno: go today, go again';
const description =
  'Planning to go to the gym? Brawno gives you a plan for each day, remembers your weights and helps you keep going. For Android.';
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
    images: [{ url: '/og/home.jpg', width: 1200, height: 630, alt: 'Go today. Go again. Brawno.' }],
  },
  twitter: { card: 'summary_large_image' },
};

const EXERCISES = Object.keys(exercises).length;

/** The day, in four moments: what one does, the words for it, the app's screen and a note. */
const moments: { when: string; name: [string, string]; text: string; note: [string, string]; screen: Screen; alt: string }[] = [
  {
    when: 'Before you go',
    name: ['Walk in.', 'Know what to do.'],
    text: 'Open the app and today is there: which exercises, how heavy last time, about how long.',
    note: ['Your week.', 'Monday is done. Two to go.'],
    screen: 'today',
    alt: 'The app’s first screen: today’s workout with its exercises, their weights and a Start button.',
  },
  {
    when: 'At the machine',
    name: ['Just this', 'one set.'],
    text: 'The weight and the times are filled in from last time. Lifted something else? Change it. Then tap Done.',
    note: ['Someone on your machine?', 'Tap “Machine taken?” and pick another.'],
    screen: 'set',
    alt: 'An exercise in the app, with the weight to lift.',
  },
  {
    when: 'Between two sets',
    name: ['Rest until the', 'sun is down.'],
    text: 'No clock to watch. Allow notifications, put the phone away, and it tells you when to go again.',
    note: ['Rest is over.', 'Lat pulldown, set 3: 47.5 kg, 10 times.'],
    screen: 'rest',
    alt: 'A rest in the app, shown as a sun going down.',
  },
  {
    when: 'On your way out',
    name: ['Done.', 'Go home proud.'],
    text: 'You see what you did, what you lifted for the first time, and what comes next.',
    note: ['Lat pulldown.', '45 kg last time. 47.5 kg today.'],
    screen: 'done',
    alt: 'The app after a workout: done, with what was new today.',
  },
];

const shown = ['Goblet squat', 'Lat pulldown', 'Push up'].map((name) => see.find((e) => e.name === name)!);

/** A heading breaks where it is written to, not where the browser likes. */
const Lines = ({ of }: { of: string[] }) =>
  of.map((line, i) => (
    <span className="l" key={i}>
      {line}
      {i < of.length - 1 && ' '}
    </span>
  ));

const Get = () =>
  RELEASE_URL ? (
    <a className="b main" href={RELEASE_URL}>
      Get Brawno
    </a>
  ) : (
    <strong>Coming soon</strong>
  );

export default function Home() {
  return (
    <>
      <section className="s hero" id="top">
        <p className="over">Planning to go to the gym?</p>
        <h1 className="display">
          <span className="l">Go today. </span>
          <span className="l again">Go again.</span>
        </h1>
        <p>You start. Brawno helps you keep going: a plan for each day, your weights remembered, and a star for every workout.</p>
        <p className="go">
          <Get />
          <a className="src" href="#day">
            See a day with it
          </a>
        </p>
        <p className="small">For Android. Sign in with Google once, then it works without internet. No ads.</p>
      </section>

      <section className="s" id="day" aria-label="A day with Brawno">
        <p className="over">A day with Brawno</p>
        <ol className="moments">
          {moments.map((m) => (
            <li key={m.when}>
              <div>
                <p className="over">{m.when}</p>
                <h2 className="display">
                  <Lines of={m.name} />
                </h2>
                <p>{m.text}</p>
                <p className="card">
                  <b>{m.note[0]}</b> {m.note[1]}
                </p>
              </div>
              <Shot screen={m.screen} alt={m.alt} />
            </li>
          ))}
        </ol>
      </section>

      <section className="s split" id="missed" aria-labelledby="h-missed">
        <div>
          <p className="over">When you miss a day</p>
          <h2 className="display" id="h-missed">
            <Lines of={['Missed Monday?', 'Do it Tuesday.']} />
          </h2>
          <p>
            A missed workout is not lost. Brawno offers it again on your next free day. Away for a few weeks? It offers you a
            lighter day. It never counts the days you did not go.
          </p>
        </div>
        <div>
          <ol className="row7" aria-label="An example week: Monday’s workout is done on Tuesday. Thursday and Saturday are to come.">
            {[['Mon', 'moved'], ['Tue', 'done'], ['Wed', ''], ['Thu', 'planned'], ['Fri', ''], ['Sat', 'planned'], ['Sun', '']].map(([day, state]) => (
              <li className={state} key={day}>
                <i aria-hidden="true" />
                {day}
              </li>
            ))}
          </ol>
          <p className="card">
            <b>You can still do Monday’s workout.</b> Back and biceps, about 40 min
          </p>
        </div>
      </section>

      <section className="s" id="stars" aria-labelledby="h-stars">
        <h2 className="display" id="h-stars">
          <Lines of={['Every star', 'is a workout.']} />
        </h2>
        <p>Go three times a week and a year has {3 * 52} of them. Missed some? The sky does not count those.</p>
      </section>

      <section className="s" id="stronger" aria-labelledby="h-stronger">
        <h2 className="display flow" id="h-stronger">
          <Lines of={['These hills are', 'your bench press.']} />
        </h2>
        <p>Every set you save adds to the line. An example year: 30 kg in January, 50 kg in December.</p>
        <Year />
        <p>Brawno also says when to add weight: “10 every time. Try 47.5 kg.” Every workout you ever saved stays, with every graph. Nothing is locked.</p>
      </section>

      <section className="s" id="plans" aria-labelledby="h-plans">
        <h2 className="display" id="h-plans">
          <Lines of={['How many days', 'have you got?']} />
        </h2>
        <p>Even one is a start. Pick a number, and here is your week.</p>
        <Choose />
        <p className="after">{PLAN_COUNT} plans come with the app. Swap any exercise, move any day, or bring your own.</p>
        <p className="small">No coach or doctor has checked these plans. If something hurts, stop.</p>
      </section>

      <section className="s split" id="first" aria-labelledby="h-first">
        <div>
          <h2 className="display" id="h-first">
            <Lines of={['First time?', 'See it first.']} />
          </h2>
          <p>
            {EXERCISES} exercises, each with a picture and the muscles it works. Most also say what people often get wrong,
            and those in the ready plans say how to do it.
          </p>
        </div>
        <div>
          {shown.map((e, i) => (
            <details name="see" open={i === 0} key={e.name}>
              <summary>
                <h3>{e.name}</h3>
              </summary>
              <p>{e.how}</p>
              <p>
                <b>Watch for:</b> {e.watch.slice(0, 2).join(', ').toLowerCase()}.
              </p>
            </details>
          ))}
        </div>
      </section>

      <section className="s split" id="together" aria-labelledby="h-together">
        <div>
          <h2 className="display" id="h-together">
            <Lines of={['Saturday, 18:30,', 'with Anu.']} />
          </h2>
          <p>
            Plan a workout with friends. Each says “I’m coming” or “I can’t”. At the gym, every phone shows where the others
            are, and you can send “Go!”, “Nice!” or “Strong!”.
          </p>
          <h3>Have a trainer?</h3>
          <p>They change your plan from their phone. You see every change, and the weights stay yours.</p>
        </div>
        <div>
          <ul className="who" aria-label="An example workout together">
            {[['Anu', 'Set 2 of 3'], ['Vishnu', 'Rests, 0:47'], ['Sara', 'Finished']].map(([name, now]) => (
              <li key={name}>
                <b>{name}</b> <span>{now}</span>
              </li>
            ))}
          </ul>
          <p className="small">Friends, training together and trainers are for people of 18 and over.</p>
        </div>
      </section>

      <section className="s" id="yours" aria-labelledby="h-yours">
        <h2 className="display flow" id="h-yours">
          <Lines of={['Your training stays', 'on your phone.']} />
        </h2>
        <div className="tales">
          <div>
            <h3>What we keep</h3>
            <p>
              A number from Google and the month you turn 18. Not your email. Your name only if you make a profile. We count
              how many people use Brawno. We see what you train only if you choose to show it.
            </p>
          </div>
          <div>
            <h3>No signal? No difference.</h3>
            <p>
              Basement gym, holiday, aeroplane. After the first sign-in your training works without internet. Friends and
              trainers need it, and so does a 3D figure the first time you look at one.
            </p>
          </div>
          <div>
            <h3>Made in the open</h3>
            <p>
              One person makes Brawno in their spare time, and every line of it is public. No ads. Nothing to pay. Take all
              your sets with you as a file whenever you want.
            </p>
            <p className="go">
              <a className="b" href={CODE_URL}>
                Read the code
              </a>
              <a className="src" href={ISSUES_URL}>
                Report a problem
              </a>
              <a className="src" href={`${CODE_URL}/blob/main/CONTRIBUTING.md`}>
                How to help
              </a>
            </p>
          </div>
        </div>
      </section>

      <section className="s" id="install" aria-labelledby="h-install">
        <h2 className="display" id="h-install">
          <Lines of={['On your phone', 'in four steps.']} />
        </h2>
        <p className="go phone-first">
          <Get />
        </p>
        <div className="steps">
          <ol>
            {[
              ['Get it', 'Tap Get Brawno on your phone, then the file ending in .apk.'],
              ['Allow it', 'Your phone will ask if your browser may install apps. That is normal for an app from outside the store. Say yes.'],
              ['Open it', 'Answer three questions and your week is there.'],
              ['Sign in', 'Once, with Google. Your first workout is ready.'],
            ].map(([step, text]) => (
              <li key={step}>
                <h3>{step}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
          <figure className="code-to-phone">
            <img src="/img/qr.svg" alt="A code that opens this page on a phone" width={160} height={160} loading="lazy" />
            <figcaption>Point your phone’s camera here.</figcaption>
          </figure>
        </div>
        <p className="small">Brawno is for people of 16 and over, and needs a Google account.</p>
        <p className="small">
          Android 12 or newer. Brawno does not update itself; new versions are on <a href={RELEASES_URL}>GitHub</a>. On an
          iPhone? There is no version for it yet.
        </p>
      </section>

      <section className="s last" id="end" aria-labelledby="h-end">
        <h2 className="display" id="h-end">
          <Lines of={['Go today.', 'Go again.']} />
        </h2>
        <p>Your first week takes three questions.</p>
        <p className="go">
          <Get />
        </p>
      </section>
    </>
  );
}
