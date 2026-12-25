# `@mgplus/unocss`

Official UnoCSS preset wired to `@mgplus/core` CSS custom properties.

## Usage

```ts
// uno.config.ts
import { defineConfig, presetWind3 } from 'unocss';
import { presetMgPlus } from '@mgplus/unocss';

export default defineConfig({
  presets: [
    presetWind3(),
    presetMgPlus(), // default prefix: 'mg-'
  ],
});
```

Load only `@mgplus/core/css` in your app and let UnoCSS generate atomic utilities (`mg-pad2`, `mg-max-h80vh`, `mg-bg-surface`, `bg-accent`, `text-text-muted`, `rounded-control`, etc.) on demand without shipping static `utilities.css`.
