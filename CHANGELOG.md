# Changelog

All notable changes to **MgPlus** are documented in this file.
For earlier releases, see the [GitHub Releases](https://github.com/mgpluscss/mgplus/releases) page.

- [Portal & Demo](https://www.mgpluscss.com)
- [Repository](https://github.com/mgpluscss/mgplus)

---

## [2.0.0] — Agentic & Composable Architecture

### Breaking Changes

- **Pure semantic v2 token system (legacy v1 ordinal tokens removed):** Removed `--mg-color-initial`, `--mg-color-primary`, `--mg-color-secondary`, `--mg-color-tertiary`, `--mg-color-quaternary`, `--mg-color-quinary`, `--mg-dark-color-*`, and `--mg-color-red/orange/green/blue`. All components now consume `--mg-primary`, `--mg-accent`, `--mg-accent-contrast`, `--mg-surface`, `--mg-surface-subtle`, `--mg-surface-elevated`, `--mg-text`, `--mg-text-muted`, `--mg-border`, `--mg-border-subtle`, `--mg-success`, `--mg-warning`, `--mg-warning`, `--mg-danger`, `--mg-info`, `--mg-radius`, `--mg-gap`, `--mg-font-sans`, `--mg-font-mono`, and `--mg-shadow*` directly so scoped overrides cascade into nested components.
- **Unified orthogonal modifier grammar:**
  - **Sizes standardized to `--sm` and `--lg`:** Replaced `--small` / `--large` / `--compact` / `--s` / `--m` / `--l` across buttons, inputs, groups, cards, lists, icons, and text utilities (`xs`, `sm`, `md`, `lg`, `xl`, `2xl`..`5xl`), plus `[data-size="sm|lg"]` container inheritance.
  - **Tones standardized to `[data-tone="<tone>"]` and `.mg-<component>--<tone>`:** Replaced unprefixed `.mg-alert.danger` / `.mg-badge.success` with composable BEM tone modifiers (`--primary`, `--success`, `--warning`, `--danger`, `--info`, `--neutral`) and `data-tone`.
  - **Button & card surfaces streamlined:** Replaced `.mg-button--clear`, `.mg-button--link`, and `.mg-button--transparent` with `.mg-button--ghost` (alongside `--outline` and new `--soft`), and standardized `.mg-card--outlined` to `.mg-card--outline`.
- **Streamlined component contracts:**
  - **Dropdowns & collapses:** Pure `<details class="mg-dropdown">` (with `.mg-dropdown--end` / `.mg-dropdown--up`) and `<details class="mg-accordion">` / `<details class="mg-collapse">` (removed legacy v1 `div` dropdown/collapse selectors and `.mg-select` / `.mg-*--icon` wrappers).
  - **Lists & Steps:** Added stylized `.mg-list` for `<ul>` and `<ol>` (with `.mg-list--soft`, `.mg-list--outline`, `.mg-list--sm`, `.mg-list--lg`, `.mg-list--horizontal`, tones, and `--mg-list-bullet-size`) and unified timeline into semantic lists as a connected steps variant — `<ol class="mg-list--steps">` / `<ul class="mg-list--steps">` (replacing `.mg-timeline` and wrapped `<div class="mg-timeline-inline"><ul>`), with backward-compatible `--mg-steps-bullet-size`.
  - **Spinners & loading:** Replaced multi-div `.mg-loader--loading/--loaded/--status/--result` choreography with single-element `.mg-spinner` and native `button[aria-busy="true"]`.
  - **Opt-in static utilities & 12-column grid:** Moved `[0-10]` utilities and `.mg-x*`..`.mg-xl*` 12-column grid out of core `mgplus.css` into `@mgplus/core/utilities.css`, `@mgplus/core/grid-12.css`, and `@mgplus/unocss`.

### Added

- **Monorepo packages:** `@mgplus/core`, `@mgplus/unocss` (UnoCSS preset), `@mgplus/ark` (Ark UI / Zag.js headless CSS adapters), and `mgplus` umbrella package.
- **Composable core layout primitives:** Added `.mg-stack` (`--sm`, `--lg`), `.mg-cluster` (`--between`, `--center`, `--end`, `--nowrap`), `.mg-container--sm` / `--lg` / `--fluid`, and `.mg-sr-only` directly in core `mgplus.css`.
- **Enhanced form fields & controls:** `.mg-field` with `.mg-field--hint` and auto-revealed `.mg-field--error` on `:user-invalid` / `[aria-invalid="true"]`, inline `<svg>` auto-sizing across buttons/badges/inputs/alerts/navs, `[aria-busy="true"]` button spinners, `.mg-tabs--list` / `.mg-tabs--tab` / `.mg-tabs--panel` flat zero-JS tabs (plus `--pills`), dual `<nav class="mg-nav"><a>` and `<ul class="mg-nav"><li>` support (plus `--pills`), and `.mg-modal--sm` / `.mg-modal--lg`.
- **Agentic artifacts & Print stylesheet:** Shipped `components.json` (validated against compiled CSS selectors and tokens), `SKILL.md`, `llms.txt`, and built-in `@media print` rules.

---

## [1.6.0] — Modern CSS Foundation

### Now mgplus works in pure CSS, provided js pluging only required for legacy browsers compatibility with polyfills and no native support for some components

### Breaking Changes

- **Native `<dialog>` modals replace legacy `<div>` modals:** `.mg-modal` now targets `dialog.mg-modal` / `dialog.mg-dialog` with native `::backdrop` instead of `<div class="mg-modal">` + `.mg-modal--content` + `.opened`. `registerModals()` only binds to `<dialog>` elements. Migrate modal markup to `<dialog class="mg-modal">` (use `registerCompat()` for `<dialog>` polyfill support in legacy browsers).
- **Table responsive class renamed:** `table.table--responsive` has been renamed to `table.mg-table--responsive` (alongside new `table.mg-table`, `table.mg-table--striped`, and `table.mg-table--hover` classes).
- **Grid gutter token renamed:** Removed `--mg-grid-gutter` and Sass `$grid__gutter` in favor of `--mg-gap`.
- **UMD bundle no longer inlines CSS:** `dist/mgplus-vanilla.umd.cjs` no longer injects styles automatically (~80% smaller, ~23.4 kB vs ~118 kB). Load `dist/mgplus.css` explicitly alongside the UMD script.
- **Removed CSS utilities & Sass partial:** Removed `.mg-clearfix`, broken `.mg-top*vh` / `.mg-left*vh` / `.mg-right*vh` / `.mg-bottom*vh` utilities, and `src/scss/extensions/mg-grid-utilities.scss` (Sass grid mixins replaced by CSS custom properties in `mg-grid.scss`).
- **Removed JS typo alias:** Removed deprecated `registergCollapses` export (use `registerCollapses`).

### Added

- **Card component (`.mg-card`):** Semantic, container-aware `<article class="mg-card">` with direct media/header/footer styling, modifiers (`--flat`, `--outlined`, `--compact`, `--interactive`, `--horizontal`), stretched primary link (`.mg-card--link`), and zero-JS choice cards (`<label class="mg-card">` with `:has(:checked)`).
- **Zero-JS native components:** Native `<dialog>` modals and drawers, `<details name="...">` mutually-exclusive accordions, `<details class="mg-dropdown">` pure-CSS dropdowns with click-outside light-dismiss, `[popover]` popovers/tooltips, native `<progress>` styling, and `:has()` radio tabs and form validation states.
- **Table modifiers:** Added `table.mg-table`, `table.mg-table--responsive`, `table.mg-table--striped`, and `table.mg-table--hover`.
- **Mobile safe-area & dynamic viewport support:** Added `env(safe-area-inset-*)`, `dvh`/`dvw` sizing, and backdrop scroll containment (`overscroll-behavior: contain`) for modals, drawers, popovers, and fixed utilities, plus `.mg-safe-*` helpers.
- **Icon & button modifiers:** Added `.mg-button--icon` circular shadowless icon buttons, `.mg-icon--bold`, and configurable `--mg-icon-border-width`.
- **Timeline size modifiers:** Added `.mg-timeline--small` and `.mg-timeline--large`.
- **Hybrid auto-compat runtime:** `registerCompat()` combines runtime feature probes with browser-version detection, supports clean teardown via `unregisterCompat()`, uses a legacy-safe `ListenerGroup` (compatible with pre-`AbortController` / pre-`NodeList.forEach` browsers such as Firefox 47+ and 55+), and logs detected missing features and loaded plugins (with an optional `{ silent: true }` flag).
- **Playwright compatibility test suite (`npm run test:compat`):** Automated tests and per-component screenshots across emulated Chrome 12–123, Firefox 47/55/76, and Safari 16 / iOS WebKit, plus a GitHub Actions PR workflow.

### Changed

- **Simplified `.mg-radio`, `.mg-check`, `.mg-toggle`, and `.mg-select`:** Styled `<input type="radio">`, `<input type="checkbox">`, and `<select>` directly with `appearance: none` (using a theme-aware SVG data URI chevron via `--mg-select-icon` on `<select>` with a `forced-colors: active` fallback) — `<span class="mg-radio--icon">`, `<span class="mg-check--icon">`, `<span class="mg-toggle--icon">`, and `<div class="mg-select">` wrappers are no longer required (legacy markup remains compatible).
- **Lean UMD bundle (~80% smaller):** Extracted `dist/mgplus.css` cleanly instead of inlining CSS into `dist/mgplus-vanilla.umd.cjs` (reduced from ~118 kB to ~23.4 kB).
- **Unified grid gap token:** Standardized grid spacing on `--mg-gap` (replacing `--mg-grid-gutter` / `$grid__gutter`) and synced `.mg-row.mg-gap*` with column width calculations.
- **Adaptive `light-dark()` with legacy fallback:** Wrapped `light-dark(...)` custom property overrides in `@supports (color: light-dark(#000, #fff))` so legacy browsers keep hex fallbacks instead of transparent backgrounds.
- **Build & packaging:** Added `src/tokens.json` (`mgplus/tokens`) to npm `files`, fixed TypeScript declaration output (`dist/types/mgplus.d.ts`), added `package.json` version fallback for Vercel/local Vite builds, and targeted `chrome66` for JS transpilation.
- **Demo improvements:** Added Auto / Pure CSS / Compat runtime mode switcher, unified responsive navigation menu, dedented HTML code previews with a top-right copy button, updated variable documentation, singularized component titles, and split Modern Intrinsic CSS Grid examples.

### Fixed

- **Legacy Chrome / Android 9 WebView (Chrome 66) compatibility:**
  - Replaced all comma-separated `:not(a, b)` selectors with chained `:not(a):not(b)` (enforced via Stylelint `selector-not-notation: "simple"`).
  - Replaced two-value `overflow: hidden auto` in `.mg-dropdown--content` with `overflow-x: hidden; overflow-y: auto;`.
  - Removed default orange tap focus outline on `<details>` / `<summary>` while preserving `:focus-visible`.
- **Compat polyfills:** Fixed `@layer` detection (`CSSLayerBlockRule`) and fixed `.mg-dialog-backdrop` cleanup when closing polyfilled dialogs via `<form method="dialog">`.
- **Vertical timelines:** Fixed bullet/line alignment and left-edge overflow across default, `--small`, and `--large` sizes.
- **Buttons:** Removed stray drop shadow on `.mg-button--clear`.

### Removed

- **Removed CSS classes & selectors:**
  - Legacy `<div>` modal styles: `.mg-modal` (non-`<dialog>`), `.mg-modal.opened`, and `.mg-modal--content` wrapper rules (replaced by `dialog.mg-modal` / `dialog.mg-dialog`).
  - `table.table--responsive` (replaced by `table.mg-table--responsive`).
  - Styling rules for `.mg-check--icon`, `.mg-radio--icon`, and `.mg-toggle--icon` (now hidden via `display: none`; inputs are styled directly).
  - Broken `.mg-top*vh`, `.mg-left*vh`, `.mg-right*vh`, and `.mg-bottom*vh` positioning classes.
  - Legacy `.mg-clearfix` float-clearing utility.
  - Legacy IE / pre-modern normalize rules in `_Base.scss`.
- **Removed CSS custom properties & Sass files:**
  - `--mg-grid-gutter` and Sass `$grid__gutter` (replaced by `--mg-gap`).
  - `src/scss/extensions/mg-grid-utilities.scss` and its legacy Sass grid mixins.
- **Removed JS exports:**
  - Deprecated typo alias `registergCollapses` (use `registerCollapses`).
