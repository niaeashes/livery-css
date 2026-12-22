# livery

A style-only CSS framework that looks like a bench oscilloscope.
It is the opposite of a headless UI: it ships **looks only**, with no JavaScript, no components to mount, and no runtime.

- **Monochrome by default**: color only appears where you ask for it with `data-ch`.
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
| Mono by default | With no attributes everything is grayscale, and `--lv-accent` (the "lit" color) is plain white/black. `data-ch="1..4"` or `data-ch="ok\|warn\|alert"` puts color on a subtree. |
| Palette apart from wiring | Raw colors (`--lv-mono` `--lv-green` `--lv-yellow` `--lv-cyan` `--lv-magenta` `--lv-red`) are only referenced by role tokens (`--lv-ch0..4`, `--lv-ok` `--lv-warn` `--lv-alert`, `--lv-accent`). Components read roles only. |
| Measured in divisions | `--lv-div` is one graticule division, and spacing is derived from it. |

## Color

Colors come in two tiers. Change the **palette** to retheme; point a **role** at a different palette entry to rewire.

```css
:root {
  --lv-red: oklch(60% 0.22 25);       /* palette: a different red everywhere */
  --lv-alert: var(--lv-mono);         /* role: errors and <meter> high stay monochrome */
  --lv-warn: var(--lv-magenta);       /* role: warnings in magenta */
  --lv-ch1: var(--lv-cyan);           /* role: channel 1 drawn in cyan */
}
```

| Role | Default | Used by |
|---|---|---|
| `--lv-accent` | `--lv-ch0` (mono) | everything "lit": buttons, links, focus, LEDs, traces |
| `--lv-ch0..4` | mono, green, yellow, cyan, magenta | `data-ch="0..4"` |
| `--lv-ok` | green | `data-ch="ok"` |
| `--lv-warn` | yellow | `data-ch="warn"`, `<meter>` in the low/high range |
| `--lv-alert` | red | `data-ch="alert"`, `:user-invalid` / `aria-invalid="true"`, `<meter>` far out of range |

## Layout

```
src/
  livery.css            entry: everything
  livery.classless.css  entry: reset + tokens + base (no .lv-* classes)
  livery.tokens.css     entry: custom properties only
  tokens/               color.css (palette → roles, light-dark pairs), scale.css (type/space/motion)
  base/                 reset.css, document.css, forms.css, query.css, search.css   ← classless, :where()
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
