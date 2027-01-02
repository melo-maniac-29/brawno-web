<div align="center">

<img src="docs/logo.svg" width="96" alt="">

# Brawno website

The website of [Brawno](https://github.com/melo-maniac-29/brawno), the open-source workout app for Android.

[![Checks](https://github.com/melo-maniac-29/brawno-web/actions/workflows/check.yml/badge.svg?branch=main)](https://github.com/melo-maniac-29/brawno-web/actions/workflows/check.yml?query=branch%3Amain)
[![MIT licence](https://img.shields.io/badge/licence-MIT-121212)](LICENSE)

**[brawno.pages.dev](https://brawno.pages.dev)** · [The app](https://github.com/melo-maniac-29/brawno) · [How it works](docs/how-it-works.md)

<a href="https://brawno.pages.dev">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/home-dark.png">
    <img src="docs/home-light.png" width="860" alt="The home page of Brawno">
  </picture>
</a>

</div>

## What it is

- **Plain, fast pages.** [Next.js](https://nextjs.org) writes them as files. All that runs in the browser is three small scripts.
- **The app, before you have it.** The home page shows its real screens, and you can do a set of lat pulldowns on it.
- **Links that open the app.** Shared plans, profiles and invitations have a page here, and open in Brawno on the phone.
- **Nothing that follows you.** No cookies, no tracking, nothing loaded from elsewhere.

## Start it

You need Node 24 or newer.

```sh
git clone https://github.com/melo-maniac-29/brawno-web
cd brawno-web
npm ci
npm run build
npm run preview    # http://localhost:8788
```

| Command | What it does |
|---|---|
| `npm run build` | Writes the site into `out/` |
| `npm run preview` | Serves it, after a build |
| `npm run check` | Build, types and every test. Needs Chrome. GitHub runs it on every pull request |

Profiles and shared plans come from the app's service. To see them, run that beside the site, or copy
`.dev.vars.example` to `.dev.vars` and give an address. You need no Cloudflare account.

## Folders

| Folder | What is in it |
|---|---|
| [`app`](app) | The pages, one folder for each address, and the styles |
| [`public`](public) | The scripts, fonts and pictures |
| [`server`](server), [`functions`](functions) | The pages made on request: profiles and shared plans |
| [`data`](data) | Exercise names, plans and the privacy notice, copied from the app |
| [`test`](test) | Tests of the built pages, also in a real browser |
| [`tool`](tool) | Scripts that build the site and draw its pictures |

Every page, deploying and changing things: [docs/how-it-works.md](docs/how-it-works.md).

## Contribute

Found a mistake or an unclear sentence? [Open an issue](https://github.com/melo-maniac-29/brawno-web/issues) or send a
pull request. Run `npm run check` first. About the app itself, write in
[its repository](https://github.com/melo-maniac-29/brawno/issues).

## Licence

[MIT](LICENSE). The fonts and the exercise names have their own: see the [licences page](https://brawno.pages.dev/licences).
