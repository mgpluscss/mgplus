# MgPlus (*Mg+*)

## A micro css library based on milligram to build elegant web pages efficiently


![mgplus-micro-css-library](/demo/images/mgplus-micro-css-library.png)

### Build pretty websites with just a few drops of css

**[doc and demo](https://www.mgpluscss.com)**

![Latest release on NPM](https://img.shields.io/npm/v/mgplus)

[CDN direct link](https://cdn.mgpluscss.com/v1.6.0/mgplus.css)

## 🎯 Project Vision

* **Lightweight & Zero-JS by default**: Native HTML5 `<dialog>`, `<details>`, `[popover]`, and CSS `:has()` power interactive components with zero runtime JS framework dependencies.
* **Modern CSS Foundation**: Uses CSS custom properties, native `light-dark()` dark mode (with hex fallbacks for legacy browsers), dynamic viewport (`dvh`) and mobile safe-area insets.
* **Works everywhere**: A single codebase powering static HTML, SSR, and reactive frontend frameworks (React, Vue, Svelte, Angular, Solid, Astro).
* **Optional Auto-Compat**: Drop-in vanilla JS compatibility script (`?autocompat`) for legacy browsers lacking native `<dialog>`, Popover API, `:has()`, or `light-dark()`.
* **Developer Friendly**: Seamless CDN standalone usage and modern npm package exports (`mgplus/css`, `mgplus/tokens`).

**Striking the perfect balance between features and simplicity**

The project began in early 2021 with the goal of providing a more robust and feature-rich alternative while maintaining the minimalistic approach of Milligram.

MgPlus is specially designed to quickly create a website or a small page with minimal dependencies for better performance and higher productivity.

### Why mgplus ?

* Easy to use: components are semantic HTML markups, no CSS skills required
* Easy to integrate: just add one CSS file to your page
* Easy to extend through CSS custom properties
* Lightweight with essential components and layout primitives
* Responsive, mobile-first, and safe-area aware
* Pure CSS first; optional JS only for legacy browser compatibility

### Features

* Theming with CSS variables and native `light-dark()` dark mode (with legacy hex fallbacks)
* Native `<dialog>` modals, drawers, and bottom/top sheets
* Native `<details>` / `<summary>` accordions, collapses, and pure-CSS dropdowns
* Native `[popover]` popovers & tooltips
* Semantic `.mg-card` cards & zero-JS selectable choice cards
* Zero-JS tabs & navigation via `:has()`
* Form inputs, toggles, checkboxes, radios, ranges, and validation states
* Badges, alerts, loaders, progress bars, and timelines
* Modern CSS Grid (`.mg-grid`) and responsive flexbox grid (`.mg-row` / `.mg-col`)
* Embedded pure-CSS icons
* Layout, spacing, safe-area, and sizing helpers

## Getting started

### Quick start (CDN)

1. Include the Mg+ CSS file in the `<head>` of your HTML file:

```html
<link rel="stylesheet" href="https://cdn.mgpluscss.com/v1.6.0/mgplus.css" />
```

2. (Optional) Include the auto-compat script for older browsers without native `<dialog>`, Popover API, `:has()`, or `light-dark()`:

```html
<script type="module" src="https://cdn.mgpluscss.com/v1.6.0/mgplus-vanilla.js?autocompat"></script>
```

3. Start using semantic HTML and Mg+ classes:

```html
<button class="mg-button">Click me</button>
```

### Install via npm

```sh
npm install mgplus
```

```js
import "mgplus/css";
// Optional: design tokens or compat polyfill
import tokens from "mgplus/tokens";
import { autoCompat } from "mgplus";
```

## Customize

### CSS variables

```css
:root {
  color-scheme: light dark;
  --mg-color-dark: #1d2229;
  --mg-color-light: #f6f9fc;
  --mg-color-primary: #2b62ef;
  --mg-control-radius: 1rem;
  --mg-control-border: 0.2rem solid var(--mg-color-primary);
  --mg-control-bg: var(--mg-color-primary);
  --mg-input-radius: 1rem;
  --mg-input-border: 0.1rem solid var(--mg-color-quaternary);
  --mg-input-bg: transparent;
  --mg-color-red: #e62b34;
  --mg-color-orange: #f07900;
  --mg-color-blue: #0081f1;
  --mg-color-green: #23a136;
  --mg-control-shadow: 0 0 2px rgb(0 0 0 / 20%), 0 3px 4px rgb(0 0 0 / 15%);
  --mg-control-active-shadow: inset 0 0 100px 100px rgb(0 0 0 / 10%);
  --mg-base-font-size: 1.6rem;
  --mg-icon-border-width: 0.2rem;

  /* Default light colors (legacy fallbacks) */
  --mg-color-initial: var(--mg-color-light);
  --mg-color-secondary: #12161d;
  --mg-color-tertiary: #414853;
  --mg-color-quaternary: #79818d;
  --mg-color-quinary: #dadee5;
}

@supports (color: light-dark(#000, #fff)) {
  :root {
    --mg-color-initial: light-dark(var(--mg-color-light), var(--mg-color-dark));
    --mg-color-secondary: light-dark(#12161d, #e1e5eb);
    --mg-color-tertiary: light-dark(#414853, #a8aeb8);
    --mg-color-quaternary: light-dark(#79818d, #6c727b);
    --mg-color-quinary: light-dark(#dadee5, #333840);
  }
}
```

## Developing

### Debug source and demo page locally without any custom configuration

*Main repository project is now based on [Vite](https://vite.dev/)* to provide best developer experience

Clone the repository

```sh
git clone https://github.com/mgpluscss/mgplus.git
```

Install packages (with yarn, npm, or pnpm)

```sh
npm install
```

Build demo page

```sh
npm run build
```

Run debug demo page with hot reload

```sh
npm run dev
```

### Build only the library

Output library will be copied in dist folder

```sh
npm run build:lib
``` 

### Publishing releases

Configure an [npm trusted publisher](https://docs.npmjs.com/trusted-publishers/) for `mgplus` with GitHub owner `mgpluscss`, repository `mgplus`, and workflow filename `npm-publish-v2.yml` (no environment). Version tags then publish through GitHub Actions using OIDC.

## License

Licensed under the [MIT License](https://raw.githubusercontent.com/mgpluscss/mgplus/master/LICENSE).
