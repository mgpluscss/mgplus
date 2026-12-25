import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const coreDir = path.resolve(__dirname, '..');
const tokensPath = path.join(coreDir, 'src/tokens.json');
const scssOutPath = path.join(coreDir, 'src/scss/_generated-tokens.scss');
const tsOutPath = path.join(coreDir, 'src/tokens.ts');

const tokens = JSON.parse(fs.readFileSync(tokensPath, 'utf-8'));

const c = tokens.color;
const light = c.semantic.light;
const dark = c.semantic.dark;
const d = tokens.dimension;
const t = tokens.typography;
const e = tokens.elevation;
const z = tokens.zIndex;

const scss = `// AUTO-GENERATED from packages/core/src/tokens.json — DO NOT EDIT DIRECTLY.
// Run "npm run build:tokens --workspace=@mgplus/core" to regenerate.
/* stylelint-disable */

@mixin mg-light-tokens {
  color-scheme: light;
  --mg-surface: var(--mg-color-light);
  --mg-surface-subtle: ${light.surfaceSubtle.$value};
  --mg-text: ${light.text.$value};
  --mg-text-muted: ${light.textMuted.$value};
  --mg-border: ${light.border.$value};
  --mg-border-subtle: ${light.borderSubtle.$value};
}

@mixin mg-dark-tokens {
  color-scheme: dark;
  --mg-surface: var(--mg-color-dark);
  --mg-surface-subtle: ${dark.surfaceSubtle.$value};
  --mg-text: ${dark.text.$value};
  --mg-text-muted: ${dark.textMuted.$value};
  --mg-border: ${dark.border.$value};
  --mg-border-subtle: ${dark.borderSubtle.$value};
}

@mixin mg-root-tokens {
  :root {
    color-scheme: light dark;

    // Base palette
    --mg-color-dark: ${c.dark.$value};
    --mg-color-light: ${c.light.$value};
    --mg-color-red: ${c.red.$value};
    --mg-color-orange: ${c.orange.$value};
    --mg-color-blue: ${c.blue.$value};
    --mg-color-green: ${c.green.$value};

    // Semantic v2 tokens (hex fallbacks for Firefox 50+ / Chrome 66+ / Safari 14+)
    --mg-accent: ${c.primary.$value};
    --mg-danger: var(--mg-color-red);
    --mg-warning: var(--mg-color-orange);
    --mg-success: var(--mg-color-green);
    --mg-info: var(--mg-color-blue);
    --mg-surface: var(--mg-color-light);
    --mg-surface-subtle: ${light.surfaceSubtle.$value};
    --mg-text: ${light.text.$value};
    --mg-text-muted: ${light.textMuted.$value};
    --mg-border: ${light.border.$value};
    --mg-border-subtle: ${light.borderSubtle.$value};

    // Legacy v1.x aliases (mapped to semantic v2 tokens)
    --mg-color-primary: var(--mg-accent);
    --mg-color-initial: var(--mg-surface);
    --mg-color-secondary: var(--mg-text);
    --mg-color-tertiary: var(--mg-text-muted);
    --mg-color-quaternary: var(--mg-border);
    --mg-color-quinary: var(--mg-border-subtle);

    // Explicit dark palette variables (legacy & custom overrides)
    --mg-dark-color-initial: var(--mg-color-dark);
    --mg-dark-color-secondary: ${dark.text.$value};
    --mg-dark-color-tertiary: ${dark.textMuted.$value};
    --mg-dark-color-quaternary: ${dark.border.$value};
    --mg-dark-color-quinary: ${dark.borderSubtle.$value};

    // Controls, inputs, typography, elevation
    --mg-control-radius: ${d.radius.control.$value};
    --mg-control-border: 0.2rem solid var(--mg-color-primary);
    --mg-control-bg: var(--mg-color-primary);
    --mg-input-radius: ${d.radius.input.$value};
    --mg-input-border: 0.1rem solid var(--mg-color-quaternary);
    --mg-input-bg: transparent;
    --mg-control-shadow: ${e.control.$value};
    --mg-control-active-shadow: ${e.controlActive.$value};
    --mg-base-font-size: ${t.base.$value};
    --mg-icon-border-width: ${d.spacing.iconBorderWidth.$value};
    --mg-timeline-bullet-size: ${d.spacing.timelineBullet.$value};

    // Z-index scale
    --mg-zindex-0: ${z['0'].$value};
    --mg-zindex-1: ${z['1'].$value};
    --mg-zindex-2: ${z['2'].$value};
    --mg-zindex-3: ${z['3'].$value};
    --mg-zindex-4: ${z['4'].$value};
    --mg-zindex-5: ${z['5'].$value};
    --mg-zindex-max: ${z.max.$value};
  }

  @supports (color: light-dark(#000, #fff)) {
    :root {
      --mg-surface: light-dark(var(--mg-color-light), var(--mg-color-dark));
      --mg-surface-subtle: light-dark(${light.surfaceSubtle.$value}, ${dark.surfaceSubtle.$value});
      --mg-text: light-dark(${light.text.$value}, ${dark.text.$value});
      --mg-text-muted: light-dark(${light.textMuted.$value}, ${dark.textMuted.$value});
      --mg-border: light-dark(${light.border.$value}, ${dark.border.$value});
      --mg-border-subtle: light-dark(${light.borderSubtle.$value}, ${dark.borderSubtle.$value});
    }
  }
}
/* stylelint-enable */
`;

const ts = `// AUTO-GENERATED from packages/core/src/tokens.json — DO NOT EDIT DIRECTLY.
// Run "npm run build:tokens --workspace=@mgplus/core" to regenerate.

export const MG_TOKENS = {
  color: {
    primary: ${JSON.stringify(c.primary.$value)},
    red: ${JSON.stringify(c.red.$value)},
    orange: ${JSON.stringify(c.orange.$value)},
    green: ${JSON.stringify(c.green.$value)},
    blue: ${JSON.stringify(c.blue.$value)},
    dark: ${JSON.stringify(c.dark.$value)},
    light: ${JSON.stringify(c.light.$value)},
    semantic: {
      light: {
        surface: ${JSON.stringify(light.surface.$value)},
        surfaceSubtle: ${JSON.stringify(light.surfaceSubtle.$value)},
        text: ${JSON.stringify(light.text.$value)},
        textMuted: ${JSON.stringify(light.textMuted.$value)},
        border: ${JSON.stringify(light.border.$value)},
        borderSubtle: ${JSON.stringify(light.borderSubtle.$value)},
      },
      dark: {
        surface: ${JSON.stringify(dark.surface.$value)},
        surfaceSubtle: ${JSON.stringify(dark.surfaceSubtle.$value)},
        text: ${JSON.stringify(dark.text.$value)},
        textMuted: ${JSON.stringify(dark.textMuted.$value)},
        border: ${JSON.stringify(dark.border.$value)},
        borderSubtle: ${JSON.stringify(dark.borderSubtle.$value)},
      },
    },
  },
  cssVars: {
    accent: '--mg-accent',
    danger: '--mg-danger',
    warning: '--mg-warning',
    success: '--mg-success',
    info: '--mg-info',
    surface: '--mg-surface',
    surfaceSubtle: '--mg-surface-subtle',
    text: '--mg-text',
    textMuted: '--mg-text-muted',
    border: '--mg-border',
    borderSubtle: '--mg-border-subtle',
    controlRadius: '--mg-control-radius',
    inputRadius: '--mg-input-radius',
    baseFontSize: '--mg-base-font-size',
  },
} as const;

export type MgSemanticCssVar = (typeof MG_TOKENS.cssVars)[keyof typeof MG_TOKENS.cssVars];
`;

fs.writeFileSync(scssOutPath, scss, 'utf-8');
fs.writeFileSync(tsOutPath, ts, 'utf-8');
console.log('Generated _generated-tokens.scss and tokens.ts from tokens.json');
