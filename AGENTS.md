# Repository Guidelines

## Stack

- Astro 7, fully static output (`dist/`). No client framework; interactive
  pieces are small `<script>` blocks inside `.astro` components.
- Node version pinned in `.nvmrc`; package manager is Yarn 1 with a committed
  `yarn.lock` (use `yarn install --frozen-lockfile` in CI).
- Styles: SCSS. Global tokens/typography in `src/styles/global.scss`;
  breakpoints in `src/styles/_mixins.scss` (`@include respond(phone)` etc.).
  Component styles are scoped `<style lang="scss">` blocks.

## Rules that matter

- **Never set font sizes in px or change the root size model.** The root is
  `62.5%` with percentage breakpoints so visitors' browser text settings scale
  everything. Size with `rem`.
- **Content Security Policy is on** (`security.csp` in `astro.config.mjs`).
  Don't add inline `style="…"` attributes or third-party scripts; use classes.
  New third-party embeds need a matching directive (e.g. `frame-src`).
- Respect `prefers-reduced-motion` for any animation (`@include motion-ok`).
- Content changes go in `src/data/*.toml`, not in components.
- Times are Pacific; use helpers in `src/lib/schedule.ts` rather than
  `new Date(string)`.

## Commands

- `yarn dev` – dev server · `yarn build` – static build into `build/` · `yarn preview` – serve it
- `yarn test` – Vitest (`src/**/*.test.ts`) · `yarn check` – type-check

## Testing

- Unit-test logic in `src/lib/` next to the module (`*.test.ts`).
- For UI changes, build and check pages in a browser at phone (390px) and
  desktop widths, with and without JavaScript.

## Commits

- `build/` is committed (the host has no Node). After any change that affects
  the site, run `yarn build` and include `build/` in the same commit.

- Concise, imperative subjects (~60 chars). Include TOML and any new assets in
  the same commit as the change that uses them.
