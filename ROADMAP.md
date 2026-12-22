# MgPlus (Mg+) Roadmap

This document outlines the high-level product direction and major milestones for **MgPlus**, a micro CSS library built around modern web standards, zero-build simplicity, and multi-framework compatibility.

For architectural details, see [ARCHITECTURE.md](./ARCHITECTURE.md).

---

## 🎯 Vision

- **Semantic-First & Zero-JS by Default:** Native HTML5 primitives (`<dialog>`, `<details>`, `[popover]`, `:has()`, `light-dark()`) power interactive UI without runtime framework lock-in.
- **Ultra-Lightweight Core:** Keep the core stylesheet minimal for instant CDN delivery and fast page loads.
- **Universal Compatibility:** Works seamlessly in static HTML, SSR, and modern frameworks (React, Vue, Svelte, Solid, Angular, Astro), with optional legacy browser auto-compat.
- **AI & Ecosystem Ready:** Predictable semantics, open design tokens, atomic utility integration, and first-class headless UI styling.

---

## ✅ v1.6 — Modern CSS Foundation (Completed)

| Area | Highlights |
| --- | --- |
| **Zero-JS Components** | Native `<dialog>` modals/drawers, `<details>` accordions, `[popover]` dropdowns/tooltips, `:has()` tabs & form validation, and semantic `.mg-card`. |
| **Theming & Mobile** | Adaptive `light-dark()` tokens with legacy fallbacks, dynamic viewport (`dvh`) & safe-area insets, simplified `appearance: none` radios/checkboxes. |
| **Packaging & Quality** | Lean UMD/ESM outputs, `mgplus/tokens` export, auto-compat polyfills, and Playwright compatibility tests across Chrome 12–123. |

---

## 🚀 v2.0 — Next Major Version

| Pillar | Strategic Focus | Key Deliverables |
| --- | --- | --- |
| **1. Agentic-Oriented Library** | First-class AI code generation & zero-hallucination ergonomics | Semantic token aliases & unified class naming, synced W3C `tokens.json`, `llms.txt`, bundled `SKILL.md` / agent guide, and machine-readable component manifest. |
| **2. Hybrid Core + UnoCSS Preset** | Lean semantic core paired with on-demand atomic CSS | Sub-8 kB (gzip/brotli) semantic core (`mgplus.css`), official `mgplus/unocss` preset wired to MgPlus tokens, and optional standalone utilities bundle for zero-build CDN usage. |
| **3. Headless UI Adaptation** | Seamless drop-in styling for headless UI frameworks (e.g. Ark UI) | Styling adapters targeting standard `data-scope` / `data-part` / `data-state` and `aria-*` attributes so headless primitives inherit MgPlus design out of the box. |
| **4. Print & HTML Email Support** | Clean paper output and email-safe static rendering | Built-in `@media print` stylesheet & helpers (`.mg-print-hidden`, `.mg-print-only`, page-break controls), plus an optional HTML email adapter/build pipeline (resolved tokens + inlined CSS). |

### 1. Agentic-Oriented Library
- **Semantic Tokens & Naming:** Expose role-based CSS variables (`--mg-surface`, `--mg-text`, `--mg-border`, `--mg-accent`, etc.) alongside unified, predictable component/modifier naming.
- **AI-Readable Artifacts:** Publish `llms.txt` (web + npm), a bundled agent `SKILL.md`, and a lightweight component manifest describing canonical markup, slots, modifiers, and ARIA contracts.
- **Single Source of Truth:** Generate CSS custom properties and `tokens.json` from one canonical token definition.

### 2. Hybrid Integration (Core Lib + UnoCSS)
- **Core Diet (< 8 kB compressed):** Keep core `mgplus.css` strictly focused on semantic HTML base styles, components, design tokens, and minimal layout primitives (`.mg-container`, `.mg-grid`, `.mg-flex`).
- **UnoCSS Preset:** Ship an official preset mapping MgPlus color, radius, shadow, and spacing tokens into standard UnoCSS atomic utilities (`p-*`, `gap-*`, `grid-cols-*`, `bg-primary`, etc.) — zero unused CSS and native AI fluency.
- **Optional Legacy / CDN Utilities:** Split static spacing and 12-column grid helpers into opt-in stylesheets (`mgplus/utilities.css`, `mgplus/grid.css`).

### 3. Headless UI Framework Adaptation
- **Ark UI & Headless Primitives:** Provide lightweight CSS bindings for headless UI kits (starting with **Ark UI** / Zag.js patterns) using attribute selectors (`[data-part]`, `[data-state="open"]`, `[aria-expanded]`, `[aria-selected]`).
- **Zero-Friction Styling:** Let developers combine headless accessibility/state machines with MgPlus's visual design system without rewriting component CSS or fighting specificity.
- **Future Components:** Expand component coverage (toasts, breadcrumbs, pagination, avatars, skeletons) aligned with both native HTML and headless UI patterns.

### 4. Print & HTML Email Support
- **Print Stylesheet (`@media print`):** Force ink-friendly light tokens on paper, reset `overflow` clipping, hide non-printable chrome/overlays (`.mg-fixed-*`, `<dialog>`, `[popover]`, `.mg-dropdown--content`), apply pagination hygiene (`break-inside: avoid`, `break-after: avoid`, repeating `thead`), and ship `.mg-print-hidden` / `.mg-print-only` / page-break helpers.
- **HTML Email Adapter:** Provide an opt-in build-time email pipeline (resolving `var(--mg-*)` custom properties and `calc()` into static values + CSS inlining) covering email-safe visual primitives (typography, buttons, badges, alerts, cards, and spacing) compatible with Gmail, Outlook, and Apple Mail.
