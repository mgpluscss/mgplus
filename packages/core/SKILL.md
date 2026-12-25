---
name: mgplus
description: Use MgPlus v2 semantic HTML5 components, design tokens, opt-in utilities/grid, and legacy compatibility patterns cleanly without unnecessary JavaScript.
---

# MgPlus v2 Agent Skill

## Core Principles

1. **Prefer Zero-JS Native HTML5 Primitives:**
   - Modals & drawers: `<dialog class="mg-modal">` (never `<div class="mg-modal">`).
   - Dropdowns: `<details class="mg-dropdown"><summary class="mg-button">...</summary><div class="mg-dropdown--content">...</div></details>` (never `<div class="mg-dropdown"><button>`).
   - Accordions & collapses: `<details class="mg-collapse" name="accordion-group">`.
   - Popovers & tooltips: `<div popover class="mg-popover">` + `popovertarget`.
   - Form controls: Style `<select>`, `<input type="checkbox">`, `<input type="radio">` directly inside `.mg-check` / `.mg-radio` / `.mg-toggle` labels — do **not** emit legacy `.mg-select`, `.mg-check--icon`, `.mg-radio--icon`, or `.mg-toggle--icon` wrappers.

2. **Use Semantic v2 Design Tokens:**
   - Prefer `--mg-surface`, `--mg-surface-subtle`, `--mg-text`, `--mg-text-muted`, `--mg-border`, `--mg-border-subtle`, `--mg-accent`, `--mg-danger`, `--mg-warning`, `--mg-success`, `--mg-info`.
   - Legacy v1 aliases (`--mg-color-initial`..`quinary`, `--mg-color-primary`) remain mapped to the v2 semantic tokens for backward compatibility.
   - Switch theme via `<html data-theme="auto | light | dark">`.

3. **Stylesheet Loading:**
   - Always load `@mgplus/core/css` (`mgplus.css`) for semantic HTML base, components, CSS icons, intrinsic layout (`.mg-grid`, `.mg-flex`, `.mg-row`, `.mg-col`, `.mg-container`), and `@media print`.
   - Load `@mgplus/core/utilities.css` only when using `[0-10]` spacing/sizing/positioning/color/display utility classes (or use `@mgplus/unocss` with UnoCSS).
   - Load `@mgplus/core/grid-12.css` only when using 12-column responsive `.mg-x*` / `.mg-s*`..`.mg-xl*` classes.

4. **Legacy Browser Compatibility (Firefox 50+, Chrome 66+, Safari 14+):**
   - Call `registerCompat()` from `@mgplus/core` if supporting browsers without native `<dialog>`, `[popover]`, `:has()`, or `<details name="...">`.
   - When authoring custom CSS extending MgPlus, avoid unguarded `@layer` or `:is()`/`:where()` if supporting Chrome < 99 / Firefox < 97, and chain `:not(a):not(b)` instead of `:not(a, b)`.
