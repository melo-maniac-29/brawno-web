import type { Metadata } from 'next';
import { ISSUES_URL } from '../../lib/site';

export const metadata: Metadata = {
  title: 'Rules',
  description: 'What may be on a Brawno profile or in a plan you publish, and what happens if it may not.',
  alternates: { canonical: '/rules' },
};

// Every sentence on what happens has to match service/review and service/README.md in the app's repository.
export default function Rules() {
  return (
    <div className="wrap narrow page prose">
      <h1 className="display">Rules</h1>
      <p>
        They are for what other people can see: your profile, the names of your workouts and the plans you publish. What
        stays on your phone is yours alone.
      </p>

      <h2>Be yourself</h2>
      <p>
        Use your own name or a nickname. Do not pretend to be somebody else, and do not say you are a trainer if you are
        not. A public profile is for people of 18 and over.
      </p>

      <h2>Be kind</h2>
      <ul>
        <li>No insults, threats or hate, and nothing about how somebody&#8217;s body looks.</li>
        <li>Nothing sexual and nothing violent.</li>
        <li>Nothing private about another person.</li>
      </ul>

      <h2>Do no harm</h2>
      <ul>
        <li>No plan that is meant to hurt, or that tells people to train through pain.</li>
        <li>No steroids or other drugs, and no advice to starve.</li>
        <li>No promise to heal an illness or an injury.</li>
      </ul>

      <h2>Do not advertise</h2>
      <p>
        Trainers and gyms may say who they are and link to their own page. Other advertising, tricks and harmful links are
        not allowed.
      </p>

      <h2>If something is wrong</h2>
      <p>
        Tap the three dots on a profile or a plan, then <b>Report</b>. A person looks at every report. You can also{' '}
        <b>Block</b> somebody: then neither of you sees the other&#8217;s profile in the app.
      </p>
      <p>
        What breaks these rules is taken away: a plan is no longer listed, or a profile is emptied. For something serious,
        or if it happens again, the account is deleted and cannot be made again. The workouts on your phone always stay.
      </p>
      <p>
        If you think we got it wrong, <a href={ISSUES_URL}>tell us on GitHub</a>. Everybody can read what you write there,
        so leave out anything private.
      </p>
    </div>
  );
}
