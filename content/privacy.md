# Privacy

This is about the Brawno app. There are two kinds of build:

- **Without online features**, as the first release is: no account, no sign-in and no server of ours.
- **With online features**, which can publish plans, follow people and train together. You can tell by **Profile
  and publishing** under **You**. It works without an account too, and everything below holds for it as well as what is under
  [Online features](#online-features).

## What stays on your phone

Your workouts, routines, weeks, plans, exercises you added, body weight and settings are kept in the app's own
storage on your phone. We cannot see them. There are no ads, no analytics, no tracking and no crash reports.

To choose kilograms or pounds the first time, the app reads the country of your SIM card, or else your phone's
region. It does not send it anywhere and needs no permission for it.

## What the app gets from the internet

The files that draw the 3D figure, and in a build with online features what is under
[Online features](#online-features). Nothing else. It downloads the files from GitHub
(`raw.githubusercontent.com`, the project
[talktofit-3d-exercises](https://github.com/cihataykas/talktofit-3d-exercises)):

- when you open an exercise to see it in 3D,
- during a workout, for the exercise you are on, so that it is ready.

Each file is downloaded once, checked, and kept until you choose **Clear downloads**. The app sends nothing about
you with these requests. As with any download, GitHub receives your IP address, the name of the file, which tells
it which exercise it is, and the time. GitHub's
[privacy statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement)
applies.

Without internet, everything else works, and you see a still picture instead.

## What Android may copy

If backup is turned on in your phone's settings, Android may copy the app's data into your Google account's
backup, or to a new phone when you move. That is between you and Android; the app cannot see those copies. The
downloaded 3D files are left out. You can turn it off in your phone's settings. Do not count on it in place of a
backup file.

## What leaves your phone when you say so

- **Backup** and **Export**: a file with your data goes to the app or place you choose. It is not encrypted.
  A backup holds everything, so treat it as private.
- **Share a plan**: a file with the exercises, sets, notes, title and author name goes where you send it. It has
  no weights and no history.

## Online features

Only in a build that has them. Without an account you can browse and search published plans, open shared links and
see people's profiles. The app then asks our service for what you look at, which includes the words you search for.
If the service cannot be reached, the plans that come with the app are still there.

### Signing in

Asked for only to publish, follow, report, block, be counted or train together. You sign in with Google. Google learns that you
signed in to Brawno. The proof of it that Google gives the app, which the app passes to our service, carries your
email address and name; the service reads neither and keeps neither.

### What the service keeps about you

- That you sign in with Google, and Google's number for you.
- The month from which you are 18, worked out from the month and year of birth you give. Not the date itself.
- What you put in your profile: name, handle, a line, town and links. Anyone can see it.
- Whom you follow and whom you block. Someone you follow can see that you do.
- The plans you publish, which anyone can see with your name and profile. Your notes, weights and history are
  never part of them.
- That you are counted on a plan, only if you say so. Others see the number of people, not who.
- What you report, and what you wrote about it.
- While you are in a team workout, what is under [Team workouts](#team-workouts).
- That you are signed in (for 90 days), which changes have been made so that none is made twice (30 days), and how
  many you made today, including team workouts started and tries at joining one.

Under 13 there is no account. Under 18 no profile is kept, nobody can follow you, you cannot publish and you
cannot take part in team workouts.

The service uses your network address to limit how much one address can ask, and does not store it. It keeps no
log of requests; a fault in the service is logged without what you sent.

### Team workouts

A team workout lets up to 8 adults see each other's workout while they train. Whoever starts it gets a code and a
link, and can invite people who follow them and whom they follow. It needs a name on your profile. Nothing about your
workout goes to anyone unless you start or join one.

**What the others in it see:** your name and handle; which exercise and set you are on and how long you still rest;
the sets you have done, with their reps, weights, times and distances; whether you have finished; whether your phone
is connected and when it last said something; and your cheers. With **Hide my weights** on they do not see your
weights, also not those already shown. If you start one, they see the workout's name, its exercises (with the names
of exercises you made) and the planned sets, reps and rest. Anyone who has the code or link and an account can see
that and your name before joining. They never see your history, notes, body weight or planned weights. An exercise
you made and do instead of a planned one is shown only as another exercise.

**How long it is kept:** until the host ends it, the last one leaves, or 6 hours have passed. Then the service
deletes it: the routine, everyone's sets, who was there, the invitations and whom the host removed (kept as a
scrambled form of their sign-in). If that fails, a daily job does it. Leaving takes your sets out of it at once.
The others' phones show your sets and do not save them. Whoever joins without a workout of their own running does the
routine as their workout: its exercises (with those you made) and planned sets stay on their phone with that workout
and its history, and they are asked afterwards whether to keep it among their routines. Apart from that, nothing of
your routine or your exercises stays on their phone. A phone that could not reach the service keeps a note of what it
still has to tell (that you left or finished) until the session's end. Your own workout is yours as always and stays on
your phone. Cloudflare keeps recovery copies of the storage a team workout runs in for up to 30 days, so for that long
deleted data still exists in them.

### What stays after deleting your account

**You**, **Profile and publishing**, **Sign out or delete account**, **Delete account** removes all of the above at
once, with these exceptions:

- A scrambled form of your Google number, which names nobody without the service's secret, with a reason and an
  end date, only if you were refused as under 13 (30 days, so that an honest mistake heals), deleted your account
  while under 18 (until the month you turn 18, so that a new account gets the same age), or a maintainer removed
  your account (no end).
- The same scrambled number with how many changes, sign-ins, team workouts and tries at joining you made that day,
  until the next day.
- A handle you used for 7 days or more, or one a maintainer took away, is held for 90 days so that nobody else
  takes it, and a scrambled form of the id of every plan is kept for good, for the same reason. Neither says whose
  it was.
- Cloudflare keeps recovery copies of the database for 7 days, and of the storage a team workout runs in for up to
  30 days, so for that long deleted data still exists in them.
- Plans that others saved to their phones stay there.

Sessions, the notes that stop a change being made twice and used sign-in codes are removed by a daily job when they
run out.

### Who else is involved

The service runs on [Cloudflare](https://www.cloudflare.com/privacypolicy/), which receives your network address
and handles the requests and the database. Sign-in is by [Google](https://policies.google.com/privacy). Links on a
profile open in your browser and are then between you and that site.

### What is kept on your phone for it

The sign-in, encrypted with a key that never leaves the phone and left out of Android's backups. In the app's data, and
so in Android's backups but not in a Brawno backup file: changes not yet sent, which of your routines and weeks you
published, the plans you are counted on, which team workout you are in, your two settings for it, what it has not been
told yet (with the sets of your last message, if you finished without a connection) and the routine of a team workout
you have not said whether to keep. Signing out leaves the team workout first and throws away what has not been sent,
except a leave the service has not heard of yet, and so does moving to a new phone.

## Notifications

The alert at the end of a rest is made on your phone. You can turn it off.

## Deleting

Uninstalling the app, or clearing its storage in Android's settings, deletes its data from the phone. Files you
shared and Android's own backups are not deleted by this. Nor is an online account: delete it in the app first.

## Questions

Open an [issue](../../issues) on GitHub. Issues are public, so put no personal data in them.
