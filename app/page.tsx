import type { Metadata } from 'next';
import { CODE_URL, ISSUES_URL, RELEASE_URL, RELEASES_URL, SITE_URL } from '../lib/site';
import { Rest, Sets, Today } from './ui/screens';
import { EXAMPLE, Week } from './ui/week';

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
  ['Lift.', 'It shows what you lifted last time. Tick each set as you go.', <Sets key="sets" />],
  ['Rest.', 'It counts your rest. Allow notifications, and your phone tells you when it is over.', <Rest key="rest" />],
] as const;

const matters = [
  [
    'Your week.',
    'Take a ready plan for the gym, for two dumbbells or for no equipment, or make your own.',
    'Ready plans are not medical advice, and no coach has checked them.',
  ],
  [
    'Yours.',
    'Your workouts stay on your phone, and you can save a copy. No ads, no tracking.',
    'It works without internet. The 3D view of an exercise needs it once; until then you see a picture.',
  ],
] as const;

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
          {RELEASE_URL ? (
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
                For Android 12 or newer. <a href={`${CODE_URL}#get-it`}>How to install it</a>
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
          )}
        </div>
        <Week days={EXAMPLE} />
      </div>

      <section aria-labelledby="day">
        <div className="wrap">
          <h2 className="t" id="day">
            A day with Brawno.
          </h2>
          <div className="moments">
            {moments.map(([name, text, screen]) => (
              <div className="moment" key={name}>
                <div>
                  <h3 className="t">{name}</h3>
                  <p className="lead">{text}</p>
                </div>
                {screen}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section aria-label="What matters">
        <ul className="wrap matters">
          {matters.map(([name, text, small]) => (
            <li key={name}>
              <h2 className="t">{name}</h2>
              <div>
                <p className="lead">{text}</p>
                <p className="note">{small}</p>
              </div>
            </li>
          ))}
        </ul>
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
    </>
  );
}
