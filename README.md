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
| `/`, `/privacy`, `/delete-account`, `/licences` | About the app | at build time |
| `/t/{code}` | Invitation to train together | at build time, one file for every code |
| `/w/{code}` | Invitation to a workout together | at build time, one file for every code |
| `/u/{handle}` | A public profile | by a Pages Function |
| `/p/{id}` | A shared plan | by a Pages Function |
| `/.well-known/assetlinks.json` | Lets Android open links in the app | at build time |

Next.js writes the fixed pages as files. Its scripts are then taken out (`scripts/postbuild.ts`), so write links
as `<a>` and do not use client components. Only the two Functions cost requests of the free plan. They ask the
app's service, escape every value, and keep a page at the edge for 2 minutes.

The home page is eleven sections on a plain ground: white and orange, thin lines, no scenery, the sun in the logo alone.

Two small scripts of our own, nothing from elsewhere. `public/link.js` is on the invitation pages alone.
`public/theme.js` is on every page: the top bar and its menu, the light and dark switch, which first follows the device and then keeps the
choice on it (`localStorage`), and the home page's opening, once a visit (`sessionStorage`), never for someone who
asks for less movement. The home page's own movement is in `public/home.js`. Without scripts the pages are complete.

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
- The ready plans on the home page, with their days, names and lengths, are `data/plans.json`, made from the app:
  `node tool/sync-app.mjs <app checkout>`. Run it whenever the app's plans change. The lengths are worked out as
  the app does it, so look at the script if the app's way changes.
- Colours are the custom properties at the top of `app/globals.css`, named by role. `tool/og.mjs` and the
  browser's bar read them from there: after a change, `npm run icons` draws the share pictures again.
- The phones show pictures of the app's screens, `public/app/<screen>-light.webp` and `-dark.webp`, made by
  `node tool/shots.mjs <folder with the PNGs>`. The ones there now are stand-ins. **The released 1.0.0 looks
  different and asks for no sign-in, so this home page goes live only together with the app's next release.** Then
  read every sentence against the app again.
- The letters are Geist, cut to Latin (`public/fonts/geist.woff2`).
- `public/img/qr.svg` is the code for `/#install`. Make it again if the address changes.
- Exercise names, ready plans and privacy notice come from the app: `node tool/sync-app.mjs <app checkout>`.
- The logo is `docs/logo.svg` (the tile, also `public/img/icon.svg`) and `docs/logo-word.svg` (the word; the
  header draws it in `app/ui/logo.tsx`). After a change, `npm run icons` draws the touch icon and share pictures.

## Licence

MIT, see [LICENSE](LICENSE). The fonts and the exercise names have their own: see the
[licences page](https://brawno.pages.dev/licences).
