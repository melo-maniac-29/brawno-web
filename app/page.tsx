import type { Metadata } from 'next';
import { PLANS } from '../lib/plans';
import { CODE_URL, RELEASE_URL, RELEASES_URL, SITE_URL } from '../lib/site';
import { DoneStage, Lift, LiftStage, RestStage, TodayStage } from './ui/screens';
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
  ['open', 'Open it.', 'It tells you what to do today.', <TodayStage key="today" />],
  ['lift', 'Lift.', 'One set at a time, with last time filled in.', <LiftStage key="lift" />],
  ['rest', 'Rest.', 'It counts your rest and tells you when it is over, if you allow notifications.', <RestStage key="rest" />],
  ['done', 'Done.', 'Tap Finish, and the day fills in.', <DoneStage key="done" />],
] as const;

const filled: Day[] = [{ state: 'has done', name: 'Chest and shoulders' }, {}, { state: 'has done', name: 'Back and biceps' }, {}, { state: 'has', name: 'Legs' }, {}, {}];

const steps = [
  ['Download.', 'On your phone, tap Download for Android, then the file ending in .apk.'],
  ['Allow.', 'Open the file. If Android asks, let your browser install apps.'],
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

      <section className="day-story" aria-labelledby="day">
        <h2 className="sr" id="day">
          A day with Brawno.
        </h2>
        <div className="story">
          {moments.map(([key, name, text, stage]) => (
            <div className={key === 'lift' ? `moment s-${key} flip` : `moment s-${key}`} key={key}>
              {key === 'rest' && <span className="ground" />}
              <div className="words">
                <h3 className="t">{name}</h3>
                <p className="lead">{text}</p>
              </div>
              {stage}
              {key === 'done' && <Week days={filled} kind="small" />}
            </div>
          ))}
        </div>
      </section>

      <section className="slant flip" aria-labelledby="plans">
        <div className="wrap">
          <h2 className="t" id="plans">
            Pick your week.
          </h2>
          <p className="lead">Choose how many days, or make your own plan.</p>
          <div className="kinds">
            {PLANS.map(({ where, days, note }) => (
              <div className="kind" key={where}>
                <h3 className="t">{where}.</h3>
                <ul className="days" aria-label="Days a week">
                  {days.map((n) => (
                    <li className="t" key={n}>
                      {n}
                    </li>
                  ))}
                </ul>
                <p>{note}</p>
              </div>
            ))}
          </div>
          <p className="note">Ready plans are not medical advice, and no coach has checked them. If something hurts, stop.</p>
        </div>
      </section>

      <section aria-labelledby="yours">
        <div className="wrap">
          <h2 className="t" id="yours">
            Yours alone.
          </h2>
          <p className="lead">Free, no account, no ads. Your workouts stay on your phone, and it works without internet.</p>
          <p className="note">Only the 3D view of an exercise needs internet, the first time.</p>
        </div>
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
          <p className="actions">
            <a className="src" href={CODE_URL}>
              See the source code
            </a>
            <a className="src" href={`${CODE_URL}/blob/main/CONTRIBUTING.md`}>
              Contribute on GitHub
            </a>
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
