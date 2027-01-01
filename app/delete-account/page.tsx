import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Delete your account',
  description: 'How to delete a Brawno account, what is removed and what stays.',
  alternates: { canonical: '/delete-account' },
};

export default function DeleteAccount() {
  return (
    <div className="wrap narrow page prose">
      <h1 className="display">Delete your Brawno account</h1>
      <p>
        Removed at once: your profile, the plans you published, whom you follow and block, and your part in team
        workouts.
      </p>
      <p className="dim">
        Your workouts on your phone stay. Copies of your plans that others saved stay.{' '}
        <a href="/privacy#what-stays-after-deleting-your-account">Everything that stays, and for how long</a>.
      </p>

      <h2>In the app</h2>
      <ol>
        <li>
          Open <b>You</b>, then <b>Profile and publishing</b>.
        </li>
        <li>
          Tap <b>Sign out or delete account</b>.
        </li>
        <li>
          Tap <b>Delete account</b>.
        </li>
      </ol>
      <p>
        If you removed the app, install it again, sign in with the same Google account and follow the same steps. Removing
        the app does not delete an account. A version of the app without online features has no accounts.
      </p>
    </div>
  );
}
