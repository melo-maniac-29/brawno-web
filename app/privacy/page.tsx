import type { Metadata } from 'next';
import { readFileSync } from 'node:fs';
import { marked } from 'marked';
import { ISSUES_URL } from '../../lib/site';

export const metadata: Metadata = {
  title: 'Privacy',
  description: 'What the Brawno app keeps, what leaves your phone, and how to delete it.',
  alternates: { canonical: '/privacy' },
};

/** content/privacy.md is the app's PRIVACY.md, copied as it is. Its own title is the page's. */
function notice() {
  const text = readFileSync('content/privacy.md', 'utf8')
    .replace(/^# Privacy\n/, '')
    .replaceAll('](../../issues)', `](${ISSUES_URL})`);
  // Our own file, read at build time: nothing a visitor sends reaches this.
  return marked.parse(text, { async: false }).replace(/<h([23])>([^<]*)<\/h\1>/g, (_, n: string, title: string) => {
    const id = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return `<h${n} id="${id}">${title}</h${n}>`;
  });
}

export default function Privacy() {
  return (
    <div className="wrap narrow page prose">
      <h1 className="display">Privacy</h1>
      <div>
        <h2 id="this-website">This website</h2>
        <p>
          It sets no cookies, has no analytics and loads nothing from other sites. If you press Light or Dark, your browser
          keeps that choice on your device, and it remembers for one visit that the opening picture was shown. Neither is
          sent anywhere. It runs on Cloudflare Pages, so{' '}
          <a href="https://www.cloudflare.com/privacypolicy/">Cloudflare</a> receives your network address and handles the
          request. To show a shared plan or a profile, the site asks Brawno&#8217;s service for it, and may keep the
          answer for up to two minutes.
        </p>
        <div dangerouslySetInnerHTML={{ __html: notice() }} />
      </div>
    </div>
  );
}
