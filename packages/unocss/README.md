# `@mgplus/unocss`

Official UnoCSS preset wired to `@mgplus/core` CSS custom properties and aligned with `@unocss/preset-wind4` (4px `--mg-spacing: 0.4rem` steps, `z-0|10..50|max`, `radius`, `shadow`, `font`, `text`, and `breakpoint`).

## Usage

```ts
// uno.config.ts
import { defineConfig, presetWind4 } from 'unocss';
import { presetMgPlus } from '@mgplus/unocss';

export default defineConfig({
  presets: [
    presetWind4(),
    presetMgPlus(), // default prefix: 'mg-'
  ],
});
```

Load only `@mgplus/core/css` in your app and let UnoCSS generate atomic utilities (`mg-p-4`, `mg-gap-3`, `mg-z-10`, `mg-max-h-80vh`, `mg-bg-surface`, `bg-accent`, `text-text-muted`, `rounded-control`, etc.) and layout shortcuts (`mg-stack`, `mg-stack--sm|lg`, `mg-cluster`, `mg-cluster--sm|lg`) on demand without shipping static `utilities.css`.
