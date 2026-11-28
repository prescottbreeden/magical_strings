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
| `yarn build`   | Build the static site into `dist/`                 |
| `yarn preview` | Serve the built `dist/` locally                    |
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

1. `yarn build`
2. Upload the **contents** of `dist/` to `public_html/` (File Manager or FTP),
   including the hidden `.htaccess`.

`public/.htaccess` forces HTTPS + `www`, sets security and caching headers, and
adds MIME types for `.avif` and `.ics`. Before the first upload, back up the
existing `public_html/.htaccess` and carry over any cPanel-generated blocks.

Old URLs keep working: `/#/events` style links and `/events`, `/classes`
redirect to their new pages.
