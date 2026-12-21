# livery

A style-only CSS framework that looks like a bench oscilloscope.
It is the opposite of a headless UI: it ships **looks only**, with no JavaScript, no components to mount, and no runtime.

- **Dark** is phosphor on glass: glowing traces, graticule, vignette.
- **Light** is ink on chart paper: the same trace as a plotter printout, with no glow.
- Both come from **the same markup and the same tokens** (`light-dark()` + `color-scheme`).

```html
<link rel="stylesheet" href="dist/livery.css">

<html data-theme="dark">              <!-- or "light", or omit it to follow the OS -->
<section data-ch="2">…</section>      <!-- retune a subtree to channel 2 (yellow) -->
<button aria-pressed="true">Edge</button>
```

## Principles

| Principle | How |
|---|---|
| Style only | State comes from native pseudo-classes and ARIA: `:checked` `:disabled` `:user-invalid` `[aria-pressed]` `[aria-busy]` `[aria-invalid]`. There are no JS-toggled classes. |
| Classless first | Semantic HTML gets styled at zero specificity (`:where()`). The `.lv-*` classes are an optional extra. |
| Easy to override | Everything lives in `@layer livery.*`, so any unlayered CSS you write wins. |
| One accent | `--lv-accent` is the "lit" color. `data-ch="1..4"` swaps it for a subtree. |
| Measured in divisions | `--lv-div` is one graticule division, and spacing is derived from it. |

## Layout

```
src/
  livery.css            entry: everything
  livery.classless.css  entry: reset + tokens + base (no .lv-* classes)
  livery.tokens.css     entry: custom properties only
  tokens/               color.css (light-dark pairs, channels), scale.css (type/space/motion)
  base/                 reset.css, document.css, forms.css   ← classless, :where()
  components/           screen.css, readout.css, panel.css   ← .lv-*, one file each
  utilities/            layout.css
scripts/build.mjs       Lightning CSS: bundle @import → lower for targets → minify
docs/index.html         demo page (dark + light side by side)
dist/                   build output (git-ignored, published to npm)
```

Layer order: `livery.reset, livery.tokens, livery.base, livery.components, livery.utilities`.
Each source file declares its own `@layer`, so a single `dist/components/*.css` keeps its layer when used alone.

## Distribution

| Consumer | Path |
|---|---|
| `<link>` / CDN | `dist/livery.min.css` (via jsDelivr/unpkg once published) |
| Bundler / `@import "livery-css"` | `exports["."]` with the `style` condition → `dist/livery.css` |
| Tailwind v4 (`@import "livery-css";`) | resolved through the same `style` export condition |
| Pick and choose | `livery-css/tokens` + `livery-css/components/screen` |
| Classless only | `livery-css/classless` |
| Raw source (to rebuild with your own targets) | `livery-css/src/*` |

`sideEffects: ["*.css"]` stops bundlers from tree-shaking the CSS imports away.
Browser targets are set in the `browserslist` field (`baseline widely available`).

## Development

```bash
npm install
```

```bash
npm run build
```

```bash
npm run watch
```

```bash
npm run serve   # then open http://localhost:4173/docs/
```

## Demo site

The demo page in `docs/` is deployed to GitHub Pages by `.github/workflows/pages.yml` on every push to `main`.
`npm run site` builds the same output locally into `_site/`: the pages from `docs/` plus `dist/`.

The site also serves `dist/`, which gives a **demo embed** for trying livery out:

```html
<!-- livery demo embed: for trying it out, not for production -->
<link rel="stylesheet" href="https://niaeashes.github.io/livery-css/dist/livery.min.css">
```

This URL always points at the latest build of `main`, has no version and changes without notice.
Real sites should pin a released version from npm instead.

## Research notes (2026-12)

| Project | Form | What we took |
|---|---|---|
| Pico CSS 2.1 | Precompiled CSS in `css/`, with a classless variant and a `main` field only | the classless build and semantic-first styling |
| daisyUI 5.8 | A Tailwind v4 `@plugin`, plus standalone per-component CSS on the CDN | per-component files in `dist/components/` |
| Open Props 1.7 | Tokens as custom properties, with a detailed `exports` map | a tokens-only entry and subpath exports |
| Bulma 1.0 | `style` field → compiled CSS, `main` → Sass | the `style` field for tooling |
| Bootstrap 6 α, Shift CSS, T'Pico | cascade layers + `oklch()` + `light-dark()` | the modern baseline: no Sass, no PostCSS, only Lightning CSS |

The npm package name is `livery-css` (not published yet).

## License

[MIT](LICENSE)
