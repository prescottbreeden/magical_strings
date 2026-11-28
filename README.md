# Magical Strings

Website for [Magical Strings](https://www.magicalstrings.com), the Celtic music
ensemble founded by Philip and Pam Boulding in 1978. Built with
[Astro](https://astro.build) as a fully static site: every page is plain HTML,
with small scripts only where something is interactive.

## Getting started

Requires the Node version in `.nvmrc` (Astro 7 needs Node ≥ 22.23.4).

```bash
nvm use
yarn install
yarn dev        # http://localhost:4321
```

## Scripts

| Command        | Description                                        |
| -------------- | -------------------------------------------------- |
| `yarn dev`     | Dev server with hot reload                         |
| `yarn build`   | Build the static site into `build/`                |
| `yarn preview` | Serve the built `build/` locally                   |
| `yarn test`    | Unit tests (Vitest)                                |
| `yarn check`   | Type-check `.astro` and `.ts` files                |

## Editing content

All content lives in TOML files in `src/data/`. There is no generate step —
edit, then `yarn dev` or `yarn build`.

| File           | What it controls                                                    |
| -------------- | ------------------------------------------------------------------- |
| `events.toml`  | Concerts, harp camps and other events (see the header for `kind`)   |
| `albums.toml`  | Bandcamp albums on the Recordings page and the home-page player     |
| `gallery.toml` | "Scenes from the stage" photo strip on the home page                |

- Dates are `M/D/YYYY`; times are free-form (`3:00pm`, `10 - 11:30am`, `3pm - 8pm`)
  and always Pacific Time. Upcoming vs past is worked out automatically, and the
  pages also hide shows that ended since the last build.
- Event and gallery photos go in `src/assets/events/` and are referenced
  relative to that folder (e.g. `src = "slides/slide_1.jpg"`). Images are
  resized and converted to AVIF/WebP at build time.

## Project structure

```
src/
├── assets/        # Photos (optimized at build); event/gallery photos in assets/events/
├── components/    # Header, Footer, PerformanceStub, FeaturedAlbum, HarpStrings, …
├── data/          # TOML content
├── layouts/       # Base page layout (meta tags, header/footer, shared scripts)
├── lib/           # Data loading + schedule/time-zone helpers (with tests)
├── pages/         # One file per route; calendar/[id].ics.ts makes "Add to calendar" files
└── styles/        # Global SCSS: design tokens, typography, breakpoints
public/            # Copied as-is: favicons, brand SVGs, manifest, .htaccess
```

## Deploying (InMotion / cPanel)

The server has no Node, so the built site is **committed** in `build/`.

1. Locally: `yarn build`, then commit `build/` together with your changes and push.
2. On the server (SSH): `~/publish-new-release.sh`
3. cPanel → **Cache Manager** → **Purge Full Cache**. InMotion runs an NGINX
   cache in front of Apache that can keep serving old pages until purged.

[`deploy/publish-new-release.sh`](deploy/publish-new-release.sh) pulls the repo,
backs up `public_html` to `~/ms_backup`, and syncs `build/` into `public_html`
(removing files from old releases, but never touching `.well-known/` or
`cgi-bin/`). Copy it to the server's home directory after it changes.

`public/.htaccess` forces HTTPS + `www`, sets security and caching headers, and
adds MIME types for `.avif` and `.ics`. `public/service-worker.js` retires the
old Create React App service worker for returning visitors.

Old URLs keep working: `/#/events` style links and `/events`, `/classes`
redirect to their new pages.
