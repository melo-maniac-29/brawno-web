# Privacy

This is about the Brawno app as we give it out. Your training is kept on your phone. You [sign in](#signing-in) with
Google once before the first use, and what goes to our service for that, for friends and for published plans is under
[Online features](#online-features).

The code is public, and built without our service's address the app has no account, no sign-in and no online features.
Version 1.0.0 was such a build.

## What stays on your phone

Your workouts, routines, weeks, plans, exercises you added, body weight and settings are kept in the app's own
storage on your phone. We cannot see them, unless you choose to share some of it through the [online features](#online-features). There are
no ads, no analytics library, no tracking of what you do and no crash reports. Our service counts accounts, and in
which weeks the app was opened, and nothing more.

To choose kilograms or pounds the first time, the app reads the country of your SIM card, or else your phone's
region. It does not send it anywhere and needs no permission for it.

## What the app gets from the internet

The files that draw the 3D figure, [whether there is a newer version](#newer-versions), and what is under
[Online features](#online-features). Nothing else. It downloads the files from our own copy
of the project [talktofit-3d-exercises](https://github.com/cihataykas/talktofit-3d-exercises), kept at Cloudflare
(`brawno-moves.pages.dev`):

- when you open an exercise to see it in 3D,
- during a workout, for the exercise you are on, so that it is ready.

The files of a few simple stretches and walks come inside the app and are not downloaded.

Each file is downloaded once, checked, and kept until you delete them under **Settings**, **3D movements on this phone**. The app sends nothing about
you with these requests. As with any download, Cloudflare receives your IP address, the name of the file,
which tells it which exercise it is, and the time. Cloudflare's
[privacy policy](https://www.cloudflare.com/privacypolicy/) applies.

Without internet, everything else works, and you see a picture instead, a moving one for the exercises of the ready plans.

### Newer versions

When the app starts, it reads one small file of our website (`brawno.pages.dev`, at Cloudflare) that says which version is
the newest. It sends nothing about you or your version with that. Cloudflare receives your IP address and the time, as
above.

A newer version is fetched from GitHub, where we publish it: GitHub receives your IP address and the time as well. That
happens when you tap **Update**, and, once you have allowed Brawno in Android to install apps, also by itself on Wi-Fi
(Android 14 or newer); it is then put in place while the phone lies unused, never with a workout open. To stop it coming
by itself, turn off **Update by itself** under **Settings**.

## What Android may copy

If backup is turned on in your phone's settings, Android may copy the app's data into your Google account's
backup, or to a new phone when you move. That is between you and Android; the app cannot see those copies. The
downloaded 3D files are left out. You can turn it off in your phone's settings. Do not count on it in place of a
backup file.

## What leaves your phone when you say so

- **Make a backup** and **Table of all sets**: a file with your data goes to the app or place you choose. It is not encrypted.
  A backup holds everything, so treat it as private.
- **Send a plan**: a file with the exercises, sets, notes and title goes where you send it. It has no weights, no
  history and not your name.
- **Share a picture**: a picture of a workout, a week or your year goes where you send it, with what you see on it
  and the title "A picture from Brawno", and nothing else. A photo of yours that you put on it is part of the
  picture, without the place, date or anything else its file said. The app keeps the last picture it handed over until the next file you share; your photo stays
  where it was.

## Backup to your Google Drive

Only on a phone with Google's services. It is off until you turn on **Google Drive**
under **Backup**. It needs no Brawno account, and our service never hears of it: the files go from your phone to
Google and nowhere else.

Turning it on asks Google for one permission: the app's own hidden folder in your Drive (`drive.appdata`). With it
the app cannot see any of your other files. Google gives the app a short-lived key, which it holds in memory only. It
is never written down and never sent to us.

Google asks which of your accounts to use. The app keeps that account's address, and the id Drive has for it, on your
phone only, so that backups keep going there whoever signs in to Brawno. The address is shown under **Backup**, where
you can choose another account. The backups in the old one stay there.

- **What lies there:** backup files, as **Make a backup** makes them, so everything you have: treat them as private.
  Each is marked with your phone's name, when it was made and how many workouts it holds. Each phone keeps the newest of
  each of the last three days it made one, and leaves the other phones' alone. We do not encrypt them: Google keeps them as it keeps the rest of your
  Drive, under its [privacy policy](https://policies.google.com/privacy).
- **Who can read them:** this app on a phone with your Google account, and Google. Other apps cannot, we cannot, and
  you do not see them among your files in Drive.
- **When they are made:** when you turn it on; after that only when something changed: when a workout ends, and when
  you leave the app at most once a day. It uses the connection you have, mobile data too. **Back up now** does it at
  once.
- **How to delete them:** turn the switch off and choose **Turn off and delete them**, which deletes the backups of
  every phone. Or in Google Drive on a computer: **Settings**, **Manage apps**, Brawno, **Delete hidden app data**.
  Uninstalling the app or deleting a Brawno account does not delete them. To take the permission back, remove Brawno
  in your [Google Account](https://myaccount.google.com/connections). Google may then remove the backups too.

Signing out of Brawno leaves this backup on: it is not part of your account with us. That it is on, an id that tells
your phones apart and when the last backup was are kept in a file on your phone that Android does not copy.

## Online features

When you browse or search published plans, open shared links or see people's profiles,
the app asks our service for what you look at, which includes the words you search for. This needs no account, as
when your sign-in has ended. If the service cannot be reached, the plans that come with the app are still there.

### Signing in

Asked for once, before your first use: after the first questions, or, if you have workouts already, at the first
opening after the update that brought it. There is no way round it. Your workouts stay on the phone through it, and the
page can save them to a file. After signing in once, training never depends on the account or the internet again: an
ended sign-in, a deleted account or a year without internet still opens the app. Only signing out or deleting your
account brings the page back. A new account also asks your year of birth, and the month only where the year does not
say whether you are 16, or 18: Brawno is for 16 and over.

You sign in with Google. Google learns that you
signed in to Brawno. The proof of it that Google gives the app, which the app passes to our service, carries your
email address and name; the service reads neither and keeps neither.

Once a week the app tells the service that you opened it, and hears back only whether you are 18 by now. It sends
nothing else with that. The request is what is counted; it also keeps your sign-in from running out. If you have a
profile, the app also asks for it when you open the app, and once a week for what you show. After you sign in, the app
asks once for your profile, and that of someone 18 or older asks once who their trainer and clients are.

### What the service keeps about you

- That you sign in with Google, and Google's number for you.
- The month from which you are 18, worked out from the year of birth you give, and the month where you were asked
  for it. Not the date itself.
- What you put in your profile: name, username, a line, town and links. Anyone can see it.
- Your avatar, if you make one: a few letters that say which hair, colours and clothes you chose. Anyone can see it.
  It is not made from a photo of you: it is put together from drawings that come inside the app.
- What you choose to [show on your profile](#what-your-profile-shows).
- Whom you follow and whom you block. Someone you follow can see that you do.
- Whose plans you follow. They are not told, and nobody else sees it.
- For a plan you publish that was made from another published plan: which one. Whoever opens yours sees that plan's name
  and who made it. Your phone notes which published plan a week or workout was taken from, also in your backups.
- The plans you publish, which anyone can see with your name and profile. Your notes, weights and history are
  never part of them.
- That you are counted on a plan, only if you say so. Others see the number of people, not who.
- What you report, and what you wrote about it.
- When your account was made, and in which week you last signed in or opened the app while connected: the week only,
  no day and no time. Of all accounts together it also keeps two numbers for each week, how many were new and how
  many opened the app. The numbers name nobody, and stay when an account is deleted.
- While you are in a workout together, what is under [Workouts together](#workouts-together).
- The workouts together you plan or are asked to, what is under [Planned workouts](#planned-workouts).
- That you are signed in (for 90 days, made to last again if you open the app near their end), which changes have been made so that none is made twice (30 days), and how
  many you made today, including workouts together started and tries at joining one.

Under 16 there is no account. Under 18 no profile is kept, nobody can follow you, you cannot publish and you
cannot work out together.

The service uses your network address to limit how much one address can ask, and does not store it. It keeps no
log of requests; a fault in the service is logged without what you sent.

### What your profile shows

Three things about your training can be on your profile. All are off until you turn them on, each on its own. Your
phone works each one out and sends only the small summary below, never your workouts, sets, notes, body weight or the
time of day.

- **My year:** how many workouts you did in each of the last 52 weeks, not on which days. You can let friends see it,
  or anyone.
- **One exercise over time:** the exercise you pick, a number of times, and the heaviest weight for them in each of up
  to 12 months. You can let friends see it, or anyone.
- **My week:** this week's seven days: the name of the workout and how many you did. It says when you are out, so you
  can let only friends see it.

A friend is someone you follow who follows you, both 18 or older. "Anyone" means anyone 18 or older who is signed in;
without an account, and under 18, nobody sees these parts. You also say whether friends may put your name on pictures
they share.

**When your phone sends it.** While everything says Nobody, nothing of your training is sent. When you turn a part on,
it is sent at once. After that the year and the exercise change once a week has ended, and the week when you open the
app or finish or change something. If you correct or delete an earlier workout, the year and the exercise are sent
anew at once, not only after a week. After you sign in, where your profile already shows training, nothing is sent from
that phone until you say that its training may be shown. The app does this only while it is open. Before sending, it asks the service what
is chosen, so that one phone does not undo what you chose on another.

**What others can still work out.** The year and the exercise only hold weeks that are over, so they do not say on
which day you trained. But your phone sends them the first time you open the app after a week has ended, so somebody
who looks every day can see on which day that was. And "My week" changes as you train, so a friend who looks often can
see when a workout of the week was done. No time of day is stored with any of it.

**How long it is kept:** what your phone sends replaces what was there. Choosing Nobody deletes that part as soon as
your phone is connected, and deleting your account deletes all of it. A part that has become old (a week that is over,
a year without anything newer, an exercise not done for 12 months) is shown to nobody else and deleted within a day;
your choice of who may see that part stays. Blocking someone or no longer following them stops them seeing it as soon
as your phone is connected. Signing out keeps it, like the rest of your profile. Cloudflare can restore the database
as it was for some days afterwards (7 on the free plan).

### Friends

Nobody can find you by your name, nothing is suggested and your contacts are never read. Somebody reaches your profile
with your username: typed, sent as a link, or read by their phone's camera from your code. A plan you published leads
there too. The code is drawn on your
phone and holds the link, `https://brawno.pages.dev/u/` and your username, and after a `#` a friend code. When you
open the page with your code, the app asks the service for a friend code, and again every five minutes while the page
is open. It works for ten minutes, and whoever reads it and follows you in that time is your friend at once: show it only
to people you want as friends. The service keeps no friend code, and the website never receives one: a browser does not
send what comes after a `#`. The other phone sends it to the service once, with the follow. The link you send with
**Send my link** has no friend code, and neither has the code shown without internet. The app uses no camera.

When you open **Friends**, the app asks the service whom you follow each other with, your newest followers, how many
there are of each, and the newest plans of the people whose plans you follow. **Explore**, under **Plans**, asks for
those plans too. **Settings** asks how many you have blocked. A friend who shows you their week is listed with whether they train today. Your phone keeps the
last such list, so that you can read it without internet, and which followers are new; signing out erases both. You
can remove a follower. They are not told, and may follow you again; blocking stops that.

**Rules** and the lines "Saving means you accept the rules." and "Publishing means you accept the rules." open the website in your phone's browser.

### Workouts together

A workout together lets up to 8 adults see each other's workout while they train. Whoever starts it gets a code and a
link, and can invite people who follow them and whom they follow. It needs a name on your profile. Nothing about your
workout goes to anyone unless you start or join one.

**What the others in it see:** your name, username and avatar; which exercise and set you are on and how long you still rest;
the sets you have done, with how many times, weights, durations and distances; whether you have finished; whether your phone
is connected and when it last said something; and your cheers. With **Hide my weights** on they do not see your
weights, also not those already shown. If you start one, they see the workout's name, its exercises (with the names
of exercises you made) and the planned sets, times and rest. Anyone who has the code or link and an account can see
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
your phone. Cloudflare keeps recovery copies of the storage a workout together runs in for up to 30 days, so for that long
deleted data still exists in them.

**Who you trained with** stays on your phone with the workout: the name and account number of each of the others who did a set, so
that the workout can say "Trained with Ayla and Marco". Nothing of this goes to the service. It is in your backups.
It is deleted when you delete the workout, or clear the app's storage. It stays when you block one of them, when they
delete their account, and when you sign out: it is a note in your own training, as they saw yours for that hour.

A picture you share can say "with 2 others". A name is only offered for it where you follow each other and they
allow their name on friends' pictures, which the app asks the service when you open such a picture, and it is only on
the picture once you switch it on.

### Planned workouts

A workout together can have a day. You ask people you follow who follow you, both 18 or older, or send its code. It can
be every week. "Send the link" shares an address of the website with the code in it, where you send it. Opened on a
phone without the app, or before the phone knows the app takes such addresses, the browser asks Cloudflare for that
page, code and all.

**What the service keeps:** who planned it; its dates and times, with how far the planner's clock was from UTC then;
the workout (its name and description, exercises, names of exercises you made, and planned sets,
times and rest, as for a workout together; the app sends no notes and no weights); who was asked, their answer, whether they have opened it, and which dates of a
weekly one they skip.

**Who sees it:** the planner and everyone asked see the workout, the dates, each other's name, username, avatar and
answer, and which dates someone skips. They also see which of them have started the workout together of a date and are
still in it. Whether someone has opened it is shown only to the planner. Anyone with an account who has the code sees the
planner's name, username and avatar, the dates and the workout before answering. People you block, or who blocked you,
are not shown to you. Blocking, or either of you no longer following the other, takes each of you out of what the
other planned.

**How long it is kept:** until the day after its last date. A cancelled one loses its workout and who was asked at
once; if someone has reported its planner and no one has looked yet, the workout stays until then, 30 days at most. Deleting your account deletes what you planned, and takes you out of what others planned. Starting one makes an
ordinary workout together, kept as said above. Cloudflare's recovery copies of the database last 7 days.

With a profile, the app asks the service about them: when you open it, at most every 15 minutes; every time you open Friends or a
planned workout; after your own changes; and when a [message](#messages-through-google) arrives. Without a sign-in or
a profile it asks nothing.

**On your phone:** the planned workouts you are in, as the service gave them, and what you still have to send about
them. They are not in a Brawno backup file, but they are in the app's data, which Android's own backup copies. Signing
out removes them. If the service ends your sign-in instead, their alerts are removed, and they stay until you sign in
again and sign out, or clear the app's storage. The alert one hour before is made by your phone, with the names of who
is coming; you can turn it off under Settings.

### Messages through Google

Only in a build that has them, and only after you say **Yes** to "Get a message when something changes?" or turn a
switch on under **Settings**, **Alerts**, **From other people**. Only if you are 18 or older. Before that the app
registers nothing with Google.

**What happens then:** the app registers with Firebase Cloud Messaging, Google's service for messages to Android
phones. Google gives your installation of the app an id and learns your network address, the app's package name and
version and facts about the phone that its messaging needs; Google's
[privacy and security notes for Firebase](https://firebase.google.com/support/privacy) say more. The library has no
analytics in this app, and its measuring of delivery is off. The app tells our service that id and which kinds of
message you want.

**What a message holds:** one word for its kind: that someone asked you, answered, changed, cancelled or started a
planned workout, or that your trainer changed your plan. No name, date, workout or id of a person or workout. Google
passes it on and can see that word, the installation id and when it was sent. Your phone then asks our service for your
planned workouts and puts the words together itself. Someone you blocked, or who blocked you, causes none.

**What the service keeps:** the installation id of at most 5 phones, which sign-in it came with, the kinds you want,
the day the app last said it, and how many messages it sent you today (20 at most). The id goes when you sign out on
that phone or everywhere, after 60 days without the app saying it again, when you turn both switches off, and with
your account. Turning both off or signing out also takes the registration back at Google, if the phone is connected.

**On your phone:** which account messages are shown for, and your planned workouts as last seen, in a file Android
does not copy.

### What stays after deleting your account

**You**, **Settings**, **Sign out or delete account**, **Delete account** removes all of the above at
once (**Delete everything** also empties the app on your phone), with these exceptions:

- A scrambled form of your Google number, which names nobody without the service's secret, with a reason and an
  end date, only if you were refused as under 16 (30 days, so that an honest mistake heals), deleted your account
  while under 18 (until the month you turn 18, so that a new account gets the same age), or a maintainer removed
  your account (no end).
- The same scrambled number with how many changes, sign-ins, workouts together and tries at joining you made that day,
  and how many things to or from a trainer you sent, until the next day.
- A username you used for 7 days or more, or one a maintainer took away, is held for 90 days so that nobody else
  takes it, and a scrambled form of the id of every plan is kept for good, for the same reason. Neither says whose
  it was.
- Cloudflare keeps recovery copies of the database for 7 days, and of the storage a workout together runs in and of the
  store of a client's shared training for up to
  30 days, so for that long deleted data still exists in them.
- Plans that others saved to their phones stay there.

Sessions, the notes that stop a change being made twice and used sign-in codes are removed by a daily job when they
run out.

### If you have a personal trainer, or are one

Only if you accept a trainer's invitation, and only if you are 18 or older. You see who it is and what they will
see before you accept. From that day on the service keeps a copy of these, for your trainer:

- your week, the dates you change in it, and your finished workouts (exercises, sets and times),
- and, only if you turn each on: workouts finished earlier, your body weight from that day on, and your notes.

Body weight from before that day is not sent.

Your trainer can change your week and coming days. You see what they changed. They see your name and profile.

Turning one of the three off deletes it from the service; to keep your notes out afterwards, a fingerprint of each
line of the notes you shared and your trainer wrote stays until coaching ends. Turning notes off also removes each
of your trainer's lines that has one of yours in it. A very short line of yours, such as a single word, is only
removed where it stands alone. What your trainer wrote in their own words about your notes stays
until coaching ends. Ending, which either of you can do at any time, stops them reading at once
and deletes everything the service kept of your training for them, normally at once and otherwise within minutes.
The service runs on Cloudflare's free plan, which allows only so much writing a day for everyone together. If that of
the stored copies is used up, your trainer still cannot read, but the copy is deleted only after 00:00 UTC. If that of
the database is used up, the end cannot be recorded: your trainer can read until it is, and the app keeps sending it,
which works again after 00:00 UTC when the app is open.
Blocking them or deleting either account does too. Deleted training can still be restored by Cloudflare's recovery
for up to 30 days.
The trainer's app also keeps a copy on their phone, to work without internet. When it ends, their app is told to
erase it, and does the next time it connects. We cannot undo screenshots, notes they made themselves or a changed
app.

The service also keeps that you are linked, since when, which days of this week have a workout planned and had one,
when you last trained, whether you ask to have a change back and for which days, and how many things you sent today.
In each new week in which you open the app, it tells the service once that the week has begun, also when there is
nothing else to send, so that your trainer can tell a week without a workout from a phone that was not opened.

### Who else is involved

The service runs on [Cloudflare](https://www.cloudflare.com/privacypolicy/), which receives your network address
and handles the requests and the database. Sign-in is by [Google](https://policies.google.com/privacy). Links on a
profile open in your browser and are then between you and that site.

### What is kept on your phone for it

The sign-in, encrypted with a key that never leaves the phone and left out of Android's backups. That this phone has
signed in once, or that you signed out, is kept the same way and stays. Kept with the sign-in, the
same way: your own profile as the service last gave it, who sees which part of your
training and the summaries last sent for it, the week in which it last said you opened the app, the last 8 profiles you opened, so that they show without internet, what
[Friends](#friends) keeps, your clients' avatars, what changed about your planned workouts until you have read it, the
time you last planned one for, whether you want the alert before one, and which messages you allowed with the number
that tells this phone's messages apart.
Signing out erases all of this, but for the note that you signed out. If the service ends your sign-in instead, what you chose to hide and could not send yet
stays, with your account's number, and goes out when you sign in to that account again. In the app's data, and
so in Android's backups but not in a Brawno backup file: changes not yet sent, which of your routines and weeks you
published, the plans you are counted on, which workout together you are in, your two settings for it, what it has not been
told yet (with the sets of your last message, if you finished without a connection) and the routine of a workout together
you have not said whether to keep. Signing out leaves the workout together first and throws away what has not been sent,
except a leave the service has not heard of yet, and so does moving to a new phone. An end of coaching that has not
been sent is tried once more first; if it cannot go, you are told who can still see your training, and can stay signed
in.

With a trainer, the app's data and so Android's backups also hold: who your trainer is, what you share, what they
changed, which of your week, dates, workouts and body weights they have, and which week the service last heard of.
A trainer's copy of their clients' training is in a file of its own that Android's backups leave out. Signing out erases both. If the service
ends your sign-in instead, your clients' training is erased at once, with any changes of their plans not yet sent; what is about
your trainer stays until another account signs in. Signing in again brings your clients back.

## Notifications

The alerts at the end of a rest, an hour before a planned workout and, if you say yes to it, on training days are
made on your phone. The one on training days is worked out from your plan and the times of your last workouts, and
sends nothing. While a rest runs, the time left and your next set (exercise, weight, times) stand on the lock
screen, where anyone who sees your phone can read them; that one sends nothing either. Those about what other people do come as [messages through Google](#messages-through-google). You can
turn each off.

## Deleting

Uninstalling the app, or clearing its storage in Android's settings, deletes its data from the phone. Files you
shared, backups in your Google Drive and Android's own backups are not deleted by this. Nor is an online account: delete it in the app first.

## Questions

Open an [issue](../../issues) on GitHub. Issues are public, so put no personal data in them.
