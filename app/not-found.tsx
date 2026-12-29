import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'This page is not here', robots: { index: false } };

export default function NotFound() {
  return (
    <div className="wrap page">
      <h1 className="t">This page is not here</h1>
      <p className="lead">Check the address.</p>
      <div className="actions">
        <a className="src" href="/">
          Go to Brawno
        </a>
      </div>
    </div>
  );
}
