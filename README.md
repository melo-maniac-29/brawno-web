<p align="center">
  <img src="docs/logo.svg" width="120" alt="Brawno">
</p>

<h1 align="center">Brawno website</h1>

<p align="center">
  The web pages of <a href="https://github.com/melo-maniac-29/brawno">Brawno</a>: go today, go again.<br>
  Free. Anyone can read the code, and help.<br>
  <a href="https://brawno.pages.dev">brawno.pages.dev</a>
</p>

## Pages

| Address | What it is | Made |
|---|---|---|
| `/` | The home page | at build time |
| `/privacy`, `/rules`, `/delete-account`, `/licences` | The small print. The app opens `/rules` | at build time |
| `/terms` | A draft. Nothing links to it | at build time |
| `/t/{code}` | Invitation to train together | at build time, one file for every code |
| `/w/{code}` | Invitation to a workout together | at build time, one file for every code |
| `/c/{code}` | A trainer's invitation | at build time, one file for every code |
| `/u/{handle}` | A public profile | by a Pages Function |
| `/p/{id}` | A shared plan | by a Pages Function |
| `/open` | Stands in for the two above when the day's free requests are used up | at build time |
| `/.well-known/assetlinks.json` | Lets Android open links in the app | at build time |

Next.js writes the fixed pages as files. Its scripts are then taken out (`tool/postbuild.ts`), so write links
as `<a>` and do not use client components. Only the two Functions cost requests of the free plan. They ask the
app's service, escape every value, and keep a page at the edge for 2 minutes.

The home page shows the app and looks like it: white, then the three rooms of the app side by side (white to pick a
plan, black to train, orange when it is done). In the black one a visitor can do a set of lat pulldowns. Then the
plans, a year, friends, the catch and how to get it. No scenery; the sun is in the logo alone.

Three small scripts of our own, nothing from elsewhere. Without them the pages are complete.

- `public/theme.js`, on every page: the top bar and its menu, and the light and dark switch, which first follows
  the device and then keeps the choice on it (`localStorage`). On the home page also the loader, only when the
  letters are slow, once a visit (`sessionStorage`), never for someone who asks for less movement.
- `public/home.js`: the home page's own movement.
- `public/link.js`, on the invitation pages and `/open`: makes the link that opens the app.

## Where things are

| Path | What it is |
|---|---|
| `app/` | The pages, one folder for each address. `app/ui` holds the parts of the home page, `app/globals.css` every style |
| `public/` | Files served as they are: the three scripts, the two fonts, pictures |
| `server/`, `functions/` | The two Pages Functions. `functions/` only names them; the code is in `server/` |
| `lib/` | `site.ts`: addresses, the download link and the headers. `colours.ts` reads the colours out of the style sheet |
| `data/` | What the pages read: exercise names, plans and the privacy notice, copied from the app, and the licences |
| `tool/` | `postbuild.ts` is part of the build. The others are run by hand and their results committed |
| `test/` | `unit` for the Functions and the built files, `browser` for the pages in Chrome, `fake-service` in place of the app's service |
| `docs/` | The logo |

## Work on it

You need Node 24 or newer.

```sh
npm ci
npm run check      # build, types, tests, browser tests (needs Chrome)
npm run preview    # http://localhost:8788, after a build
```

`npm test` and `npm run test:browser` read the built site, so build first. GitHub runs `npm run check` on every pull
request.

Profiles and plans come from the service. Run it beside the site (`npx wrangler dev` in the app's `service/`),
or copy `.dev.vars.example` to `.dev.vars` and give an address. No Cloudflare account is needed.

## Deploy

By hand, from the root of this repository, to the Cloudflare **Pages** project `brawno`. Nothing on GitHub deploys.

```sh
npm ci
npm run build
npx wrangler pages deploy out --project-name brawno --branch main
```

Run it from the root: that is where `functions/` and `wrangler.jsonc` are read. `--branch main` must be the
project's production branch, or you get a preview. The service's Worker, `brawno-service`, must be in the same
account. In the project's settings, under Runtime, choose **Fail open**, so that a used-up day does not break the
fixed pages.

## Change things

- The address, the download link and what the released app can do: `lib/site.ts`. Without `RELEASE_URL` the
  site says "Coming soon".
- Exercise names, the ready plans of the home page and the privacy notice come from the app:
  `node tool/sync-app.mjs <app checkout>` writes them into `data/`, and the pictures of
  the plans' exercises into `public/img/ex/`. Run it whenever they change in the app. The
  lengths of the workouts are worked out as the app does it, so look at the script if the app's way changes.
- Colours are the custom properties at the top of `app/globals.css`, named by role. `tool/og.mjs` and the
  browser's bar read them from there: after a change, `npm run icons` draws the share pictures again.
- The screens in the phones are drawn by the app: `PICTURES=<folder> flutter test test/pictures_test.dart` there, then
  `node tool/app-pictures.mjs <folder>` here. Do it again when a screen changes.
- The set to try is `public/home.js`. Its weight steps and its "Next time" line follow the app's rules
  (`rust/core/src/offer.rs`): change them together. After a release of the app, read every sentence of
  the home page against it again, run `tool/sync-app.mjs`, and deploy: `app.json` tells the apps of the new version.
- The letters are Geist, cut to Latin (`public/fonts/geist.woff2`). Headings and figures are Bricolage Grotesque,
  narrow and heavy (`public/fonts/bricolage.woff2`, made by `tool/font.py`).
- `public/img/qr.svg` is the code for `/#install`. Make it again if the address changes.
- The logo is `docs/logo.svg` (the tile, also `public/img/logo.svg`) and `docs/logo-word.svg` (the word; the
  header draws it in `app/ui/logo.tsx`). After a change, `npm run icons` draws the touch icon and share pictures.

## Licence

MIT, see [LICENSE](LICENSE). The fonts and the exercise names have their own: see the
[licences page](https://brawno.pages.dev/licences).
