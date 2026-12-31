import type { Metadata } from 'next';
import { CODE_URL, ISSUES_URL } from '../../lib/site';

// A DRAFT for the maintainer to read. Nothing links here yet, and search engines are told to stay away.
export const metadata: Metadata = { title: 'Terms (draft)', robots: { index: false, follow: false } };

export default function Terms() {
  return (
    <div className="wrap narrow page prose">
      <h1 className="t">Terms</h1>
      <p className="lead">This is a draft. It is not in force yet.</p>

      <h2>What Brawno is</h2>
      <p>
        An app to plan and write down your training. It is free and has no ads. Its code is public under the{' '}
        <a href={`${CODE_URL}/blob/main/LICENSE`}>MIT licence</a>. Parts made by others have their own licences, listed on
        the <a href="/licences">licences page</a>.
      </p>

      <h2>Your health</h2>
      <p>
        Brawno gives no medical advice, and no coach or doctor has checked its plans. It promises nothing about your health
        or your results. If you are unsure whether training is safe for you, ask a doctor first. If something hurts, stop.
      </p>

      <h2>No guarantee</h2>
      <p>
        Brawno is made by one person in their spare time and comes as it is. It can have mistakes, and it can stop working.
        Make a backup of what you would not like to lose.
      </p>

      <h2>The online part</h2>
      <p>
        The version you can download now has none. In a version that has it, there is no account under 13, and profiles,
        following, publishing, team workouts and trainers are for people of 18 and over. The <a href="/rules">rules</a> say
        what may be seen by others, and <a href="/privacy">privacy</a> says what is kept.
      </p>

      <h2>If somebody misuses it</h2>
      <p>
        What breaks the rules is taken away: a plan is no longer listed, or a profile is emptied. For something serious, or
        if it happens again, the account is deleted and cannot be made again.
      </p>

      <h2>Leaving</h2>
      <p>
        Remove the app at any time. If you have an account, delete it first, in the app: <a href="/delete-account">how to
        delete your account</a>.
      </p>

      <h2>Questions</h2>
      <p>
        <a href={ISSUES_URL}>Ask on GitHub</a>. Everybody can read what you write there, so leave out anything private.
      </p>
    </div>
  );
}
