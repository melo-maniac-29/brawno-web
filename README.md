<p align="center">
  <img src="docs/logo.svg" width="120" alt="Brawno">
</p>

<h1 align="center">Brawno website</h1>

<p align="center">
  The web pages of <a href="https://github.com/melo-maniac-29/brawno">Brawno</a>: walk in knowing what to do.<br>
  Free. Anyone can read the code, and help.<br>
  <a href="https://brawno.pages.dev">brawno.pages.dev</a>
</p>

## Pages

| Address | What it is | Made |
|---|---|---|
| `/`, `/privacy`, `/delete-account`, `/licences` | About the app | at build time |
| `/t/{code}` | Invitation to train together | at build time, one file for every code |
| `/w/{code}` | Invitation to a workout together | at build time, one file for every code |
| `/u/{handle}` | A public profile | by a Pages Function |
| `/p/{id}` | A shared plan | by a Pages Function |
| `/.well-known/assetlinks.json` | Lets Android open links in the app | at build time |

Next.js writes the fixed pages as files. Its scripts are then taken out (`scripts/postbuild.ts`), so write links
as `<a>` and do not use client components. Only the two Functions cost requests of the free plan. They ask the
app's service, escape every value, and keep a page at the edge for 2 minutes.

The home page is type, the app's slanted week and its screens drawn in HTML and CSS (`app/ui`), with no
pictures. Its movement is CSS only: without scroll-driven animations, or for someone who asks for less movement,
it is a still page with everything on it. The one script, `public/link.js`, is on the invitation pages alone.

## Work on it

You need Node 24 or newer.

```sh
npm ci
npm run check      # build, types, tests, browser tests (needs Chrome)
npm run preview    # http://localhost:8788, after a build
```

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
- The home page says which ready plans there are (`lib/plans.ts`), copied by hand from the app's
  `assets/plans`: no test can compare them here, so look again whenever the app's plans change.
- Colours are the custom properties at the top of `app/globals.css`, named by role. `tool/og.mjs` and the
  browser's bar read them from there: after a change, `npm run icons` draws the share pictures again.
- The screens in `app/ui/screens.tsx` show only what the released app does. After a release, look at them again.
- Exercise names and privacy notice come from the app: `node tool/sync-app.mjs <app checkout>`.
- The logo is `docs/logo.svg` (the tile, also `public/img/icon.svg`) and `docs/logo-word.svg` (the word; the
  header draws it from `lib/word.ts`). After a change, `npm run icons` draws the touch icon and share pictures.

## Licence

MIT, see [LICENSE](LICENSE). The font and the exercise names have their own: see the
[licences page](https://brawno.pages.dev/licences).
