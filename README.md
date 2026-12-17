# marekzska.space

Personal site of **Marek Žiška**, frontend developer in Prague — a bilingual
(EN/SK) one-pager built around one scroll-driven WebGL scene. An npm-workspaces
monorepo: the contact link uses the magnetic hover from
[`warm-motion`](./packages/warm-motion), the interaction library published from here.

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
  hreflang pairs — crawlers get real HTML, the client hydrates it.
  Fonts (Fraunces + Geist, variable) are preloaded by a tiny Vite
  plugin that derives the `<link rel=preload>` tags from the *hashed* bundle
  filenames, so preloads never go stale.
- **One stage, five scenes.** `src/lib/scenes.ts` lists the scenes (ground, ink and
  line colour, placement, rotation). `src/lib/stage.ts` maps scroll position to a
  scene pair and drives the circular wipe, the headline weights and the renderer.
- **Raw WebGL2, no 3D library.** `src/lib/shapeRenderer.ts` draws every shape as the
  same number of instanced line segments, so any shape can morph into any other in
  the vertex shader. Without WebGL2 the page keeps its colours, wipes and text.
- **Shapes are data.** `src/assets/shapes.bin` holds five patterns from
  [Book of Shapes](https://bookofshapes.com) as delta-encoded 3D polylines;
  `src/lib/shapes.ts` decodes and resamples them in the browser.
- **Design system in CSS tokens** (`src/styles/index.css`): the palette, type scale
  and spacing. The renderer reads its colours from the same tokens.
- **Reduced motion is a real mode.** With `prefers-reduced-motion` each scene is a
  still frame that swaps on scroll: no loop, no morph, no cursor reaction. The
  duplicate headline used for the wipe and the canvas are `aria-hidden`.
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
pointer. The shape
decoder and the scene timeline are unit-tested, and an SSR test renders
`entry-server` for both languages and asserts the content is present and never hidden.

## CI

GitHub Actions runs build → lint → test → smoke on every push and PR. The
smoke step packs `warm-motion` like `npm publish` would and verifies the
tarball's exports resolve and load — the site dogfoods the library from
source, so nothing else exercises the published artifact. A separate release
workflow publishes `warm-motion` to npm on a GitHub Release.
