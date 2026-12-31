import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { colours } from '../lib/colours';
import { CODE_URL, ISSUES_URL, SITE_URL } from '../lib/site';
import { RAWNO } from '../lib/word';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'Brawno: walk in knowing what to do', template: '%s · Brawno' },
  description: 'Brawno gives you a plan, shows you every exercise and remembers what you lifted. At the gym or at home. Free, no account.',
  icons: { icon: '/img/icon.svg', apple: '/img/touch.png' },
};

const { dark, light } = colours();
export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: dark.bg },
    { media: '(prefers-color-scheme: light)', color: light.bg },
  ],
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preload" href="/fonts/hanken.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>
        <a className="skip" href="#main">
          Skip to the content
        </a>
        <header className="site">
          <div className="wrap">
            <a className="brand" href="/">
              <svg viewBox="19 13 313 72" width="139" height="32" role="img" aria-label="Brawno">
                <rect x="21" y="15" width="15" height="68" rx="7.5" />
                <circle cx="55" cy="60" r="23" />
                <path d={RAWNO} />
              </svg>
            </a>
            <a className="src" href={CODE_URL}>
              GitHub
            </a>
          </div>
        </header>
        <main id="main">{children}</main>
        <footer className="site">
          <div className="wrap">
            <p className="dim">Brawno</p>
            <nav aria-label="More">
              <ul>
                <li>
                  <a href="/privacy">Privacy</a>
                </li>
                <li>
                  <a href="/delete-account">Delete account</a>
                </li>
                <li>
                  <a href="/licences">Licences</a>
                </li>
                <li>
                  <a href={ISSUES_URL}>Report a problem</a>
                </li>
              </ul>
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}
