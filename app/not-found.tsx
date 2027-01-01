import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Nothing here but sky', robots: { index: false } };

export default function NotFound() {
  return (
    <div className="wrap page">
      <h1 className="display">Nothing here but sky.</h1>
      <p className="lead">The page is gone or the link is wrong.</p>
      <div className="actions">
        <a className="src" href="/">
          Back to the start
        </a>
      </div>
    </div>
  );
}
