import type { Metadata } from 'next';
import { APP_LINK_TEXT, RELEASE_OPENS_LINKS, SITE_URL } from '../../lib/site';

// The same file answers every /c/{code} (_redirects), as /t does. public/link.js reads the code from the
// address. Nothing is looked up, so the page tells a guesser nothing.
const title = 'Your trainer invites you';
const description = 'Your trainer plans your workouts in Brawno, and sees how they go.';
export const metadata: Metadata = {
  title,
  description,
  robots: { index: false },
  openGraph: { type: 'website', siteName: 'Brawno', title, description, images: [{ url: `${SITE_URL}/og/trainer.jpg`, width: 1200, height: 630 }] },
  twitter: { card: 'summary_large_image' },
};

export default function Trainer() {
  return (
    <div className="wrap page">
      <h1 className="display">{title}</h1>
      <div data-link="c" hidden>
        <p className="lead">Your trainer plans your workouts in Brawno, and sees how they go. Your code:</p>
        <p className="t code" data-code />
        <div className="actions">
          <a className="b main" data-open="brawno://coach/">
            Open in Brawno
          </a>
          <button className="b" type="button" data-copy>
            Copy the code
          </button>
          <a className="src" href="/">
            {APP_LINK_TEXT}
          </a>
        </div>
        {!RELEASE_OPENS_LINKS && <p className="note">The first release of Brawno cannot open invitations. A version with online features opens this link.</p>}
      </div>
      <p className="lead" data-wrong hidden>
        This link is not complete. Ask for it again.
      </p>
      <noscript>
        <p>To open this invitation, turn on JavaScript, or open the link on a phone that has it on.</p>
      </noscript>
      <script src="/link.js" defer />
    </div>
  );
}
