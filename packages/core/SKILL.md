---
name: mgplus
description: Generate clean, zero-JS, accessible UI with MgPlus v2 semantic HTML5 components, composable layout primitives, and orthogonal tone/surface/size modifiers.
---

# MgPlus v2 Agent Guide

## 1. Orthogonal Grammar (Zero-Hallucination Rules)

Every MgPlus v2 component shares the same three composable modifier axes:

- **Tone (`primary | success | warning | danger | info | neutral`):**
  - Apply `data-tone="<tone>"` on **any** element or parent container, OR `.mg-<component>--<tone>` (e.g., `.mg-button--danger`, `.mg-badge--success`, `.mg-alert--warning`, `.mg-progress--info`, `.mg-toggle--success`).
  - Sets `--mg-accent` locally and cascades into all nested controls, links, borders, and focus rings.
- **Surface (`solid | outline | soft | ghost`):**
  - Buttons: default (solid), `.mg-button--outline`, `.mg-button--soft`, `.mg-button--ghost`.
  - Badges: default (solid), `.mg-badge--soft`, `.mg-badge--outline`.
  - Alerts: default (soft + accent bar), `.mg-alert--outline`, `.mg-alert--solid`.
  - Cards: default (elevated), `.mg-card--flat`, `.mg-card--outline`.
- **Size (`sm | lg`):**
  - Apply `data-size="sm"` or `data-size="lg"` on a toolbar, form, cluster, or table to cascade control sizing, OR `.mg-<component>--sm` / `.mg-<component>--lg` directly (`button`, `input`, `badge`, `card`, `modal`, `table`, `timeline`, `progress`, `spinner`, `icon`).

## 2. Layout Composition (No Utility Classes Needed)

Compose pages and components cleanly using core layout primitives included in `@mgplus/core/css`:

- `.mg-container` (`--sm`, `--lg`, `--fluid`) — centered page wrapper (`--mg-container-max`).
- `.mg-stack` (`--sm`, `--lg`) — vertical flex stack (`--mg-gap`) that zeroes direct child margins.
- `.mg-cluster` (`--sm`, `--lg`, `--between`, `--center`, `--end`, `--nowrap`) — horizontal wrapping bar for toolbars, headers, badges, and actions (`--mg-gap`).
- `.mg-grid` / `.mg-grid--auto` / `.mg-grid--dense` — intrinsic responsive CSS Grid (`style="--mg-col-min: 22rem; --mg-gap: 1.6rem"`), plus `.mg-cols-1..4|6|12`, `.mg-col-span-2..6|full`, and `.mg-row-span-2|3` (Bento Grid layouts).

## 3. Canonical Zero-JS HTML5 Component Markup

- **Button & Loading:** `<button class="mg-button">Save</button>` | `<button class="mg-button" aria-busy="true">Saving…</button>` | `<button class="mg-button--icon" aria-label="Close"><i class="mg-icon icon-close"></i></button>` (inline `<svg>` inside buttons, badges, inputs, alerts, and navs auto-sizes to `1.15em`).
- **Form Field:**
  ```html
  <div class="mg-field">
    <label for="email">Email</label>
    <input id="email" type="email" required placeholder="you@company.com" />
    <small class="mg-field--hint">Used for account recovery.</small>
    <small class="mg-field--error">Enter a valid email address.</small>
  </div>
  ```
- **Check / Radio / Toggle / Select:** Direct inputs — `<select>`, `<label class="mg-check"><input type="checkbox" /> Label</label>`, `<label class="mg-radio"><input type="radio" name="r" /> Label</label>`, `<label class="mg-toggle"><input type="checkbox" /> Label</label>`.
- **Toolbar / Control Bar:** `<div class="mg-cluster mg-cluster--sm mg-cluster--nowrap" data-size="sm"><input type="search" placeholder="Search..." /><button class="mg-button">Search</button></div>`
- **Card & Choice Card:** `<article class="mg-card"><header><h4>Title</h4><span class="mg-badge mg-badge--soft">Pro</span></header><p>Copy</p><footer><button class="mg-button mg-button--sm">Select</button></footer></article>` or `<label class="mg-card mg-card--flat"><span class="mg-radio"><input type="radio" name="plan" /><strong>Starter</strong></span></label>`
- **Modal & Drawer:** `<dialog class="mg-modal" id="dlg" closedby="any">` (`--sm`, `--lg`, `--left`, `--right`, `--top`, `--bottom`, `--fullscreen`) with `.mg-modal--header`, `.mg-modal--body`, `.mg-modal--footer`, and `<form method="dialog">` close actions.
- **Dropdown:** `<details class="mg-dropdown"><summary class="mg-button mg-icon-dropdown">Menu</summary><div class="mg-dropdown--content"><nav class="mg-nav"><a href="#a">Item</a></nav></div></details>` (`.mg-dropdown--end` for right-aligned, `.mg-dropdown--up` for drop-up).
- **Accordion & Collapse:** `<details class="mg-accordion" name="group"><summary>Question</summary><p>Answer</p></details>` | `<details class="mg-collapse"><summary>Details</summary><div class="mg-collapse--content">...</div></details>`
- **Popover & Tooltip:** `<button class="mg-button" popovertarget="p1">Open</button><div id="p1" popover class="mg-popover">Content</div>` (add `.mg-tooltip` for compact inverted tooltip).
- **Tabs (Zero-JS):**
  ```html
  <div class="mg-tabs">
    <div class="mg-tabs--list" role="tablist">
      <label class="mg-tabs--tab"><input type="radio" name="t" checked />Overview</label>
      <label class="mg-tabs--tab"><input type="radio" name="t" />Activity</label>
    </div>
    <div class="mg-tabs--panel">Overview content</div>
    <div class="mg-tabs--panel">Activity content</div>
  </div>
  ```
- **Nav:** `<nav class="mg-nav mg-nav--inline"><a href="#home" aria-current="page">Home</a><a href="#docs">Docs</a></nav>` (or `<ul class="mg-nav"><li><a>...</a></li></ul>`; modifiers: `--inline`, `--pills`).
- **Timeline:** `<ol class="mg-timeline"><li data-state="done">Step 1</li><li aria-current="step">Step 2</li><li>Step 3</li></ol>` (`--horizontal`, `--sm`, `--lg`).
- **Table / Progress / Spinner:** `<table class="mg-table--striped mg-table--hover">` | `<progress class="mg-progress mg-progress--success" value="80" max="100"></progress>` | `<span class="mg-spinner" role="status" aria-label="Loading"></span>`.

## 4. Semantic Design Tokens & Theming

- **Colors:** `--mg-primary`, `--mg-accent`, `--mg-accent-contrast`, `--mg-success`, `--mg-warning`, `--mg-danger`, `--mg-info`, `--mg-surface`, `--mg-surface-subtle`, `--mg-surface-elevated`, `--mg-text`, `--mg-text-muted`, `--mg-border`, `--mg-border-subtle`.
- **Geometry & Typography:** `--mg-radius` (`--mg-control-radius` / `--mg-input-radius` optional overrides), `--mg-control-height` (`-sm`, `-lg`), `--mg-border-width`, `--mg-control-border`, `--mg-card-border`, `--mg-input-bg`, `--mg-backdrop-filter`, `--mg-gap`, `--mg-container-max`, `--mg-font-sans`, `--mg-font-display`, `--mg-font-mono`, `--mg-base-font-size`, `--mg-heading-weight`, `--mg-control-font-weight`, `--mg-mark-bg`, `--mg-mark-color`, `--mg-shadow-sm`, `--mg-shadow`, `--mg-shadow-lg`, `--mg-btn-hover-transform`, `--mg-btn-active-transform`, `--mg-btn-active-shadow`.
- **Three Orthogonal Theme Axes:**
  - **Mode:** `<html data-theme="auto | light | dark">`
  - **UI Skin (`@mgplus/core/skins.css`):** Color-agnostic `data-skin="minimal | glass | bento | brutal | material | editorial | terminal"` (sets geometry, borders, typography, motion, and glass backdrop without hardcoding colors).
  - **Color Palette (`@mgplus/core/palettes.css`):** Named `data-palette="..."` — dual-mode adaptive (`catppuccin`, `github`, `rose-pine`, `solarized`, `tokyo-night`, `nord`, `night-owl`, `pop`, `paper`, `phosphor`), dark-native (`dracula`, `one-dark`, `oled`), and explicit flavor pins (`catppuccin-latte`, `catppuccin-frappe`, `catppuccin-macchiato`, `catppuccin-mocha`, `rose-pine-moon`).
  - Combine any `data-skin` × `data-palette` × `data-theme` on `<html>` or any section; import both together via `@mgplus/core/themes.css`.
- **Entrypoints:** `@mgplus/core/css` (core), `@mgplus/core/skins.css` (UI skins), `@mgplus/core/palettes.css` (named color palettes), `@mgplus/core/themes.css` (skins + palettes bundle), `@mgplus/unocss` (on-demand atomic utilities), `@mgplus/ark/css` (Ark UI / Zag.js headless adapters), `@mgplus/core/utilities.css` & `@mgplus/core/grid-12.css` (optional static CDN helpers), `registerCompat()` from `@mgplus/core` (legacy browsers).
