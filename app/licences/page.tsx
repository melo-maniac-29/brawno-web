import type { Metadata } from 'next';
import licences from '../../content/licences.json';

export const metadata: Metadata = { title: 'Licences', alternates: { canonical: '/licences' } };

export default function Licences() {
  return (
    <div className="wrap narrow page prose">
      <h1 className="display">Licences</h1>
      {licences.map((l) => (
        <section key={l.name}>
          <h2>{l.name}</h2>
          <p>
            {l.note}. {l.url && <a href={l.url}>Source</a>}
          </p>
          <pre>{l.text}</pre>
        </section>
      ))}
    </div>
  );
}
