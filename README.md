# marekzska.space

Personal site of **Marek Žiška**, front-end developer in Prague — a warm-dark,
bilingual (EN/SK) one-pager. An npm-workspaces monorepo: the site **dogfoods**
its own interaction library, [`warm-motion`](./packages/warm-motion).

```
.                       the site (Vite + React 19 + Tailwind v4 + i18next)
└─ packages/warm-motion the published interaction-primitives library
```

## Develop

```sh
npm install
npm run build:lib   # build warm-motion once (the site consumes its dist)
npm run dev         # start the site
npm test            # warm-motion + site test suites
npm run build       # build lib, typecheck, build site
npm run lint
```

## Architecture & decisions

- **React 19 + Vite 8 + Tailwind v4, prerendered at build time.** No runtime
  server: after the client build, a Vite SSR pass (`src/entry-server.tsx`) renders
  the full page for both languages and `scripts/prerender.mjs` writes them to
  `dist/index.html` (EN) and `dist/sk/index.html` (SK) with localized heads and
  hreflang pairs — crawlers get real HTML, the client hydrates it. Entrances are
  CSS animations (not JS), so prerendered content is never pinned invisible.
  Fonts (Fraunces + Geist + Geist Mono, variable) are preloaded by a tiny Vite
  plugin that derives the `<link rel=preload>` tags from the *hashed* bundle
  filenames, so preloads never go stale.
- **The admin-console demo is a lazy island.** The live table/form vignette
  (TanStack Table + React Hook Form + Zod) ships as its own chunk, fetched only
  when the section scrolls near — the initial bundle stays demo-free.
- **Design system in CSS tokens** (`src/styles/index.css`): a warm-dark palette,
  a fluid `clamp()` type scale, a radius scale, and `color-mix`-derived tokens so
  every shade descends from the base palette.
- **Motion is a library, not scattered effects.** The cursor spotlight, magnetic
  hover, scroll reveals, and view-transition helper live in `warm-motion` and are
  imported back into the site — the same code is published to npm and dogfooded.
- **Accessibility as architecture, not a checkbox.** `prefers-reduced-motion` is
  honoured across every animated surface (each has a real static fallback, not a
  blanket disable), pointer-capability gating means touch users get no dead hover
  effects, there's a skip link, an ember `:focus-visible` ring, `aria-current` on
  the language links, and `aria-hidden` on decorative layers.
- **i18n** (`src/lib/i18n.ts`): the language lives in the URL (`/` = EN,
  `/sk/` = SK) so each variant is a real, indexable, prerendered page; the toggle
  is a pair of plain links, with a CSS `@view-transition` crossfade between the
  documents where supported.

## Testing

Vitest + Testing Library + jsdom, across both workspaces. The browser-heavy hooks
are tested by mocking `matchMedia` (with live `change` notifications so
framer-motion's cached `useReducedMotion` stays in sync), `IntersectionObserver`,
and rAF via fake timers — e.g. asserting the magnetic pull clamps to `maxOffset`
and snaps back, and that every primitive no-ops under reduced motion / coarse
pointer. A data↔locale parity test guards that every case study and site has
EN + SK copy, an SSR test renders `entry-server` for both languages and asserts
the content is present and never hidden, and the admin-console demo is tested
for sorting/filtering, Zod validation, and role-based field locking.

## CI

GitHub Actions runs build → lint → test → smoke on every push and PR. The
smoke step packs `warm-motion` like `npm publish` would and verifies the
tarball's exports resolve and load — the site dogfoods the library from
source, so nothing else exercises the published artifact. A separate release
workflow publishes `warm-motion` to npm on a GitHub Release.
