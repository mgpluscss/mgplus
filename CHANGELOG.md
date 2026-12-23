# Changelog

All notable changes to **MgPlus** are documented in this file.
For earlier releases, see the [GitHub Releases](https://github.com/mgpluscss/mgplus/releases) page.

- [Portal & Demo](https://www.mgpluscss.com)
- [Repository](https://github.com/mgpluscss/mgplus)

---

## [1.6.0] — Modern CSS Foundation

### Added
- **Card component (`.mg-card`):** Semantic, container-aware `<article class="mg-card">` with direct media/header/footer styling, modifiers (`--flat`, `--outlined`, `--compact`, `--interactive`, `--horizontal`), stretched primary link (`.mg-card--link`), and zero-JS choice cards (`<label class="mg-card">` with `:has(:checked)`).
- **Zero-JS native components:** Native `<dialog>` modals and drawers, `<details name="...">` mutually-exclusive accordions, `<details class="mg-dropdown">` pure-CSS dropdowns with click-outside light-dismiss, `[popover]` popovers/tooltips, and `:has()` radio tabs and form validation states.
- **Mobile safe-area & dynamic viewport support:** Added `env(safe-area-inset-*)`, `dvh`/`dvw` sizing, and backdrop scroll containment (`overscroll-behavior: contain`) for modals, drawers, popovers, and fixed utilities, plus `.mg-safe-*` helpers.
- **Icon & close button modifiers:** Added `.mg-button--icon` and `.mg-button--close` circular shadowless icon buttons and rounded `.icon-close` strokes.
- **Timeline size modifiers:** Added `.mg-timeline--small` and `.mg-timeline--large`.
- **Hybrid auto-compat runtime:** `registerCompat()` combines runtime feature probes with browser-version detection, supports clean teardown via `unregisterCompat()`, uses a legacy-safe `ListenerGroup` (compatible with pre-`AbortController` / pre-`NodeList.forEach` browsers such as Firefox 47+ and 55+), and logs detected missing features and loaded plugins (with an optional `{ silent: true }` flag).
- **Playwright compatibility test suite (`npm run test:compat`):** Automated tests and per-component screenshots across emulated Chrome 12–123, Firefox 47/55/76, and Safari 16 / iOS WebKit, plus a GitHub Actions PR workflow.

### Changed
- **Simplified `.mg-radio` and `.mg-check`:** Styled `<input type="radio">` and `<input type="checkbox">` directly with `appearance: none` — `<span class="mg-radio--icon">` and `<span class="mg-check--icon">` are no longer required (legacy markup remains compatible).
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
- Removed broken `.mg-top/left/right/bottom*vh` positioning classes.
- Removed legacy `.mg-clearfix`, unused `mg-grid-utilities.scss`, legacy IE normalize rules, and deprecated typo alias `registergCollapses` (use `registerCollapses`).
