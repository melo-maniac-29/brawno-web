import type { Metadata } from 'next';
import { RELEASE_URL, RELEASES_URL, SITE_URL } from '../lib/site';
import { Logo } from './ui/logo';
import { Phone } from './ui/phone';
import { Plans } from './ui/plans';
import { Year } from './ui/year';

const title = 'Brawno: today’s workout is ready';
const description =
  'Brawno tells you what to do, remembers your weights, and shows you getting stronger. For Android.';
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
    images: [{ url: '/og/home.jpg', width: 1200, height: 630, alt: 'Today’s workout is ready. Brawno.' }],
  },
  twitter: { card: 'summary_large_image' },
};

const Arrow = () => (
  <svg viewBox="0 0 48 48" aria-hidden="true">
    <path d="M6 24h34M27 10l14 14-14 14" />
  </svg>
);

/** The way to the app: the band as wide as the page. */
const Get = ({ band }: { band: string }) =>
  !RELEASE_URL ? (
    <strong className="soon display">Coming soon</strong>
  ) : (
    <a className={`band ${band}`} href={RELEASE_URL}>
      <b>Get it for Android</b>
      <Arrow />
    </a>
  );

const FACTS: [string, string][] = [
  ['No ads, nothing to pay', 'One person makes it in their spare time, and anyone can read the code.'],
  ['Your training stays on your phone', 'Others see only what you choose to show. Take all your sets with you as a file whenever you want.'],
  ['Works without signal', 'Sign in once with Google. After that, train anywhere. Only friends, trainers and a moving picture you have not seen yet need internet.'],
  ['We hardly know you', 'A number from Google and the month you turn 18. Not your email. We count how many people use Brawno.'],
];

const STEPS = [
  ['Get the file', 'Tap the orange button on your phone, then the file ending in .apk.'],
  ['Say yes', 'Your phone asks, because it’s not from the Play Store.'],
  ['Answer three questions', 'Sign in with Google once, and your first workout is ready.'],
];

export default function Home() {
  return (
    <>
      <div className="loader" aria-hidden="true">
        <div>
          <Logo id="o-load" />
        </div>
      </div>
      <section className="hero" id="top" aria-label="What Brawno is">
        <div className="say">
          <h1 className="display">Today’s workout is ready.</h1>
          <p>Brawno tells you what to do, remembers your weights, and shows you getting stronger.</p>
        </div>
        <div className="show">
          <Phone name="today" alt="Today in the app: Back and biceps, with a picture of each exercise and the weight from last time." />
        </div>
        <Get band="get" />
      </section>

      {/* White at home, black while you train, orange when it is done: the three rooms of the app. */}
      <section className="rooms" id="day" aria-label="How it works">
        <div className="room">
          <h2 className="display">Pick a plan.</h2>
          <p>Three questions, and one fits your days.</p>
          <Phone name="explore" alt="Plans in the app, each with pictures of its exercises, its days and how long it takes." />
        </div>
        <div className="room" data-room="black">
          <h2 className="display">Lift. Tap.</h2>
          <p>Your numbers are filled in. One tap after each set. Try it.</p>
          {/* public/home.js turns data-s (set, rest, done). As written it is the first set, still. */}
          <div className="phone try" data-s="set" role="group" aria-label="A set to try">
            <p className="ex">
              <img src="/img/ex/lat-pulldown.webp" alt="" width={144} height={144} loading="lazy" />
              <span>
                <b>Lat pulldown</b>
                <small>Exercise 1 of 6</small>
              </span>
            </p>
            <ol className="log" aria-label="The sets of this exercise">
              {[1, 2, 3].map((n) => (
                <li key={n}>
                  Set {n} <span>{n === 1 ? 'now' : ''}</span>
                </li>
              ))}
            </ol>
            <div className="stage">
              <div className="nums">
                <p className="last">Last Tuesday: 45 kg, 10 times</p>
                {(
                  [
                    ['kg', 45, 'kg', 'Less weight', 'More weight'],
                    ['reps', 10, 'times', 'One time less', 'One time more'],
                  ] as const
                ).map(([id, value, unit, less, more]) => (
                  <div key={id}>
                    <p className="fig">
                      <output id={id}>{value}</output>
                      <small>{unit}</small>
                    </p>
                    <p className="pm">
                      <button type="button" data-k={id} data-by="-1" aria-label={less}>
                        −
                      </button>
                      <button type="button" data-k={id} data-by="1" aria-label={more}>
                        +
                      </button>
                    </p>
                  </div>
                ))}
              </div>
              <div className="clock">
                <p className="last">Rest</p>
                <p className="fig" role="timer" id="clock">
                  2:00
                </p>
                <p className="rest-line" aria-hidden="true">
                  <i />
                </p>
                <p>Put the phone down. It tells you when to go again.</p>
              </div>
            </div>
            <div className="fin">
              <h3 className="display" tabIndex={-1}>
                Done.
              </h3>
              <p>
                Lat pulldown, 3 sets. You typed nothing.
                <br />
                <span id="next">Next time your numbers are already filled in.</span>
              </p>
              <button className="again" type="button">
                Do it again
              </button>
            </div>
            <button className="band do" type="button">
              <span>
                <small>45 kg, 10 times</small>
                <b>Done</b>
              </span>
              <svg viewBox="0 0 48 48" aria-hidden="true">
                <path d="M8 26l11 11L41 12" />
              </svg>
            </button>
            <p className="sr" role="status" id="said" />
          </div>
        </div>
        <div className="room" data-room="orange">
          <h2 className="display">Done.</h2>
          <p>That’s it. Next time it knows what you lifted.</p>
          <Phone name="done" one alt="Done in the app: how much you lifted in this workout, and what to try next time." />
        </div>
      </section>

      <Plans />

      <Year>
        <Phone name="progress" alt="Progress in the app: the muscles you trained this month, and the lifts that went up." />
      </Year>

      <section className="sec together" id="together" aria-labelledby="h-together">
        <Phone name="friends" alt="Friends in the app: who asks you to train, who trains today, and their new plans." />
        <div>
          <h2 className="display" id="h-together">
            Go together.
          </h2>
          <p>Plan a day with friends. At the gym you see where everyone is, and cheer with one tap.</p>
          <p className="cheers" data-in>
            {['Go!', 'Nice!', 'Strong!'].map((word) => (
              <button type="button" data-cheer disabled aria-label={`Send “${word}”`} key={word}>
                {word}
              </button>
            ))}
          </p>
          <p className="small" role="status" id="sent">
            Three words, one tap. Your friend sees it between sets.
          </p>
          <p className="small">Have a trainer? They can change your plan from their phone. Friends and trainers are for people of 18 and over.</p>
        </div>
      </section>

      <section className="sec catch" id="yours" aria-labelledby="h-yours">
        <div data-in>
          <h2 className="display" id="h-yours">
            The catch?
          </h2>
          <p className="nought">None.</p>
        </div>
        <dl>
          {FACTS.map(([fact, why]) => (
            <div key={fact}>
              <dt>{fact}</dt>
              <dd>{why}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="sec install" id="install" aria-labelledby="h-install">
        <h2 className="sr" id="h-install">
          How to get it
        </h2>
        <div className="steps" data-in>
          <ol>
            {STEPS.map(([step, text]) => (
              <li key={step}>
                <h3>{step}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
          <figure className="code-to-phone">
            <img src="/img/qr.svg" alt="A code that opens this page on a phone" width={148} height={148} loading="lazy" />
            <figcaption>Point your phone’s camera here</figcaption>
          </figure>
        </div>
        <p className="small">
          For Android 12 or newer, and for people of 16 and over. Older versions are on <a href={RELEASES_URL}>GitHub</a>. On an
          iPhone? There is no version for it yet.
        </p>
        <Get band="end" />
      </section>
      <script src="/home.js" defer />
    </>
  );
}
