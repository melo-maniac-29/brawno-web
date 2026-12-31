import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { colours } from '../lib/colours';
import { CODE_URL, ISSUES_URL, RELEASE_URL, RELEASES_URL, SITE_URL } from '../lib/site';
import { Edge, FooterStars } from './ui/drawings';
import { Logo } from './ui/logo';
import { Switch } from './ui/switch';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'Brawno: know what to do at the gym', template: '%s · Brawno' },
  description: 'No plan in your head? No problem. Brawno tells you the exercise, the weight and when to go again. At the gym or at home.',
  icons: { icon: '/img/icon.svg', apple: '/img/touch.png' },
};

const columns: [string, [string, string][]][] = [
  [
    'The app',
    [
      ...(RELEASE_URL ? ([['Get Brawno', RELEASE_URL]] as [string, string][]) : []),
      ['How to install', '/#install'],
      ['Releases', RELEASES_URL],
    ],
  ],
  [
    'The project',
    [
      ['Source code', CODE_URL],
      ['Report a problem', ISSUES_URL],
      ['Contribute', `${CODE_URL}/blob/main/CONTRIBUTING.md`],
    ],
  ],
  [
    'The small print',
    [
      ['Privacy', '/privacy'],
      ['Rules', '/rules'],
      ['Delete account', '/delete-account'],
      ['Licences', '/licences'],
    ],
  ],
];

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
              <Logo id="o-head" />
            </a>
            <Switch />
          </div>
        </header>
        <main id="main">{children}</main>
        <footer className="site">
          <Edge />
          <FooterStars />
          <div className="wrap">
            <div className="cols">
              {columns.map(([title, links]) => (
                <nav key={title} aria-label={title}>
                  <h2>{title}</h2>
                  <ul>
                    {links.map(([name, href]) => (
                      <li key={name}>
                        <a href={href}>{name}</a>
                      </li>
                    ))}
                  </ul>
                </nav>
              ))}
              <Switch words />
            </div>
            <Logo id="o-foot" />
            <p className="bye">See you tomorrow.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
