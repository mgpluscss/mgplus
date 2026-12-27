# MgPlus (*Mg+* v2)

## Agentic-first micro CSS library built on zero-JS semantic HTML5 primitives

![mgplus-micro-css-library](/demo/images/mgplus-micro-css-library.png)

**[Docs & Live Demo](https://www.mgpluscss.com)** · ![Latest release on NPM](https://img.shields.io/npm/v/mgplus)

## 🎯 Highlights

- **Zero-JS Semantic HTML5:** Native `<dialog>`, `<details>`, `[popover]`, `<progress>`, and CSS `:has()` power interactive components with zero runtime framework lock-in.
- **Agentic Zero-Hallucination Grammar:** One orthogonal modifier vocabulary across every component — **Tone** (`data-tone` or `--primary|success|warning|danger|info|neutral`), **Surface** (`--outline`, `--soft`, `--ghost`, `--flat`), and **Size** (`data-size="sm|lg"` or `--sm`, `--lg`).
- **True Scoped Customization:** Pure semantic v2 CSS custom properties (`--mg-accent`, `--mg-surface`, `--mg-surface-elevated`, `--mg-text`, `--mg-border`, `--mg-radius`, `--mg-gap`) with native `light-dark()` adaptive dark mode and legacy hex fallbacks.
- **Composable Layout Primitives:** `.mg-container`, `.mg-stack`, `.mg-cluster`, and intrinsic `.mg-grid` eliminate margin collisions and wrapper soup.
- **Hybrid Ecosystem Packages:**
  - `@mgplus/core` (`mgplus`): Lean semantic core CSS (< 10 kB gzip), W3C `tokens.json`, `components.json` manifest, `SKILL.md`, `llms.txt`, opt-in `utilities.css` / `grid-12.css`, and optional `registerCompat()` legacy runtime.
  - `@mgplus/unocss`: Official UnoCSS preset wired to `@mgplus/core` CSS custom properties.
  - `@mgplus/ark`: Drop-in CSS attribute adapters (`[data-scope][data-part]`) for Ark UI / Zag.js headless components.

## Quick Start

### CDN

```html
<link rel="stylesheet" href="https://cdn.mgpluscss.com/v2.0.0/mgplus.css" />
<!-- Optional legacy browser auto-compat (Firefox 50+, Chrome 66+, Safari 14+) -->
<script type="module" src="https://cdn.mgpluscss.com/v2.0.0/mgplus-vanilla.js?autocompat"></script>
```

### npm

```sh
npm install mgplus
```

```ts
import "mgplus/css";
import tokens from "mgplus/tokens";
import { autoCompat } from "mgplus";
```

## Customization (Semantic CSS Variables)

```css
:root {
  --mg-primary: #2b62ef;
  --mg-accent: var(--mg-primary);
  --mg-accent-contrast: #ffffff;
  --mg-radius: 0.8rem;
  --mg-gap: 1.2rem;
  --mg-font-sans: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
}
```

Scope tones or sizes anywhere in the DOM without extra CSS:

```html
<div class="mg-cluster" data-tone="danger" data-size="sm">
  <button class="mg-button">Delete</button>
  <button class="mg-button mg-button--outline">Cancel</button>
</div>
```

### Opt-in UI Skins & Named Color Palettes

UI design styles (`data-skin`) and named color palettes (`data-palette`) are separate, orthogonal axes that compose cleanly with `data-theme="light | dark | auto"`:

```ts
import "mgplus/css";
import "mgplus/themes.css"; // Or load "mgplus/skins.css" and "mgplus/palettes.css" separately
```

```html
<!-- Mix any UI skin with any color palette on <html> or any section -->
<html data-theme="dark" data-skin="glass" data-palette="tokyo-night">
<section data-skin="bento" data-palette="catppuccin-mocha">...</section>
<section data-skin="brutal" data-palette="pop">...</section>
```

- **UI Skins (`data-skin`):** `minimal`, `glass`, `bento`, `brutal`, `material`, `editorial`, `terminal`
- **Color Palettes (`data-palette`):** `catppuccin` (`-latte`, `-frappe`, `-macchiato`, `-mocha`), `dracula`, `tokyo-night`, `nord`, `one-dark`, `github`, `rose-pine` (`-moon`), `solarized`, `night-owl`, `oled`, `pop`, `paper`, `phosphor`

## Development

```sh
npm install
npm run dev          # Live Vite demo
npm test             # Typecheck, Stylelint, ESLint, package builds, manifest & size checks, UnoCSS tests
npm run test:compat  # Cross-browser Playwright compatibility suite
```

## License

[MIT](./LICENSE)
