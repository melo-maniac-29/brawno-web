import type { Metadata } from 'next';

// Shown for /p/ and /u/ only when the free plan's Functions are used up for the day and the project is
// set to "fail open" (_redirects).
export const metadata: Metadata = { title: 'This cannot be shown right now', robots: { index: false } };

export default function Open() {
  return (
    <div className="wrap page">
      <h1 className="display">This cannot be shown right now</h1>
      <p className="lead">Try again tomorrow.</p>
      <div data-link="p" hidden>
        <p className="note">If you have Brawno with online features, it can open the plan.</p>
        <div className="actions">
          <a className="b main" data-open="brawno://plan/">
            Open in Brawno
          </a>
        </div>
      </div>
      <div className="actions">
        <a className="src" href="/">
          Go to Brawno
        </a>
      </div>
      <script src="/link.js" defer />
    </div>
  );
}
