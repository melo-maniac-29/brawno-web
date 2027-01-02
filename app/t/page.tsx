import type { Metadata } from 'next';
import { APP_LINK_TEXT, RELEASE_OPENS_LINKS, SITE_URL } from '../../lib/site';

// The same file answers every /t/{code} (_redirects), so it costs no Function. public/link.js reads
// the code from the address. Nothing is looked up, so the page tells a guesser nothing.
export const metadata: Metadata = {
  title: 'Train together',
  description: 'You are invited to train together in Brawno.',
  robots: { index: false },
  openGraph: {
    type: 'website',
    siteName: 'Brawno',
    title: 'Train together',
    description: 'You are invited to train together in Brawno.',
    images: [{ url: `${SITE_URL}/og/team.jpg`, width: 1200, height: 630 }],
  },
  twitter: { card: 'summary_large_image' },
};

export default function Team() {
  return (
    <div className="wrap page">
      <h1 className="display">Train together</h1>
      <div data-link="t" hidden>
        <p className="lead">Your code to train together:</p>
        <p className="t code" data-code />
        <div className="actions">
          <a className="b main" data-open="brawno://join/">
            Open in Brawno
          </a>
          <button className="b" type="button" data-copy>
            Copy the code
          </button>
          <a className="src" href="/">
            {APP_LINK_TEXT}
          </a>
        </div>
        {!RELEASE_OPENS_LINKS && <p className="note">The first release of Brawno cannot train together. A version with online features opens this link.</p>}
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
