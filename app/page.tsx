import type { Metadata } from 'next';
import { PLANS } from '../lib/plans';
import { CODE_URL, ISSUES_URL, RELEASE_URL, RELEASES_URL, SITE_URL } from '../lib/site';
import { Done, Lift, Rest, Today } from './ui/screens';
import { EXAMPLE, Week, type Day } from './ui/week';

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

const moments = [
  ['Open it.', 'It tells you what to do today.', <Today key="today" />],
  ['Lift.', 'One set at a time, with last time already filled in. Do it, tap Done. Is the machine taken? Swap it with one tap.', <Lift key="lift" set={2} />],
  ['Rest.', 'It counts your rest. Allow notifications, and your phone tells you when it is over.', <Rest key="rest" />],
  ['Done.', 'The day turns red. You can see your week fill up.', <Done key="done" />],
] as const;

const filled: Day[] = [{ state: 'has done', name: 'Chest and shoulders' }, {}, { state: 'has done', name: 'Back and biceps' }, {}, { state: 'has', name: 'Legs' }, {}, {}];

const matters = [
  ['Yours alone.', 'Your workouts stay on your phone, and you can save it all to one file. No ads, no tracking.'],
  ['Free.', 'No account, nothing to pay.'],
  ['Works offline.', 'No internet needed at the gym. Only the 3D view of an exercise needs it, the first time; until then you see a still picture.'],
] as const;

const steps = [
  ['Download.', 'On your phone, tap Download for Android, then the file that ends in .apk.'],
  ['Allow.', 'Open the file. The first time, Android asks whether your browser may install apps: allow it.'],
  ['Install.', 'Tap Install. That is all.'],
] as const;

function Get() {
  return RELEASE_URL ? (
    <div>
      <p className="actions">
        <a className="b" href={RELEASE_URL}>
          Download for Android
        </a>
        <a className="src" href={CODE_URL}>
          See the source code
        </a>
      </p>
      <p className="note">
        For Android 12 or newer. <a href="#install">How to install it</a>
      </p>
    </div>
  ) : (
    <div>
      <p className="soon">
        <strong>Coming soon</strong> for Android 12 or newer.
      </p>
      <p className="actions">
        <a className="src" href={CODE_URL}>
          See the source code
        </a>
        <a className="quiet" href={RELEASES_URL}>
          Releases on GitHub
        </a>
      </p>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <div className="wrap hero">
        <h1 className="t">Walk in knowing what to do.</h1>
        <div className="hero-row">
          <p className="lead">
            Brawno gives you a plan, shows you every exercise and remembers what you lifted. At the gym or at home.{' '}
            <strong>Free, no account.</strong>
          </p>
          <Get />
        </div>
        <div className="hero-screen">
          <Lift />
        </div>
        <Week days={EXAMPLE} />
      </div>

      <section aria-labelledby="day">
        <div className="wrap">
          <h2 className="t" id="day">
            A day with Brawno.
          </h2>
          <div className="story">
            {moments.flatMap(([name, text, screen], i) => [
              <div className="words" key={name}>
                <h3 className="t">{name}</h3>
                <p className="lead">{text}</p>
                {i === 3 && <Week days={filled} kind="small" />}
              </div>,
              screen,
            ])}
          </div>
        </div>
      </section>

      <section className="slant flip" aria-labelledby="plans">
        <div className="wrap">
          <h2 className="t" id="plans">
            Pick your week.
          </h2>
          <p className="lead">Take a ready plan, or make your own.</p>
          {PLANS.map(({ where, who, plans }) => (
            <div className="kind" key={where}>
              <div>
                <h3 className="t">{where}.</h3>
                <p className="lead">{who}</p>
              </div>
              <ul className="plans-list">
                {plans.map(([title, days]) => (
                  <li key={title}>
                    <span>{title}</span>
                    <span className={`pips p${days}`} aria-hidden="true">
                      {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                        <i key={n} />
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <p className="note">Ready plans are not medical advice, and no coach has checked them. If something hurts, stop.</p>
        </div>
      </section>

      <section aria-label="What matters">
        <ul className="wrap matters">
          {matters.map(([name, text]) => (
            <li key={name}>
              <h2 className="t">{name}</h2>
              <p className="lead">{text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="install" aria-labelledby="install">
        <div className="wrap">
          <h2 className="t" id="install">
            Three steps.
          </h2>
          <ol className="steps">
            {steps.map(([name, text], i) => (
              <li key={name}>
                <span className="t number" aria-hidden="true">
                  {i + 1}
                </span>
                <h3 className="t">{name}</h3>
                <p className="lead">{text}</p>
              </li>
            ))}
          </ol>
          <p className="note">
            You need a phone with Android 12 or newer. The app does not update itself: to hear of a new version, watch the{' '}
            <a href={RELEASES_URL}>releases on GitHub</a>.
          </p>
        </div>
      </section>

      <section className="open" aria-labelledby="open">
        <div className="wrap">
          <h2 className="t" id="open">
            Open source.
          </h2>
          <p className="lead">Anyone can read the code, and help.</p>
          <ul className="doors">
            <li>
              <a href={CODE_URL}>
                <strong>See the source code</strong>
              </a>
            </li>
            <li>
              <a href={`${CODE_URL}/blob/main/CONTRIBUTING.md`}>
                <strong>Contribute on GitHub</strong>
              </a>
            </li>
          </ul>
          <p className="small-links">
            <a href={ISSUES_URL}>Report a problem</a>
            <a href={`${CODE_URL}/blob/main/LICENSE`}>MIT licence</a>
          </p>
        </div>
      </section>

      <section className="slant last" aria-labelledby="last">
        <div className="wrap">
          <h2 className="t" id="last">
            Know what to do today.
          </h2>
          <Get />
        </div>
      </section>
    </>
  );
}
