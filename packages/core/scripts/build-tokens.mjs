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
  --mg-surface: ${light.surface.$value};
  --mg-surface-subtle: ${light.surfaceSubtle.$value};
  --mg-surface-elevated: ${light.surfaceElevated.$value};
  --mg-text: ${light.text.$value};
  --mg-text-muted: ${light.textMuted.$value};
  --mg-border: ${light.border.$value};
  --mg-border-subtle: ${light.borderSubtle.$value};
}

@mixin mg-dark-tokens {
  color-scheme: dark;
  --mg-surface: ${dark.surface.$value};
  --mg-surface-subtle: ${dark.surfaceSubtle.$value};
  --mg-surface-elevated: ${dark.surfaceElevated.$value};
  --mg-text: ${dark.text.$value};
  --mg-text-muted: ${dark.textMuted.$value};
  --mg-border: ${dark.border.$value};
  --mg-border-subtle: ${dark.borderSubtle.$value};
}

@mixin mg-root-tokens {
  :root {
    color-scheme: light dark;

    // Brand & semantic intent colors
    --mg-primary: ${c.primary.$value};
    --mg-secondary: ${c.secondary.$value};
    --mg-tertiary: ${c.tertiary.$value};
    --mg-quaternary: ${c.quaternary.$value};
    --mg-quinary: ${c.quinary.$value};
    --mg-accent: var(--mg-primary);
    --mg-accent-contrast: ${c.accentContrast.$value};
    --mg-success: ${c.success.$value};
    --mg-warning: ${c.warning.$value};
    --mg-danger: ${c.danger.$value};
    --mg-info: ${c.info.$value};

    // Adaptive surfaces, text & borders (light hex fallback for pre-light-dark() engines)
    --mg-surface: ${light.surface.$value};
    --mg-surface-subtle: ${light.surfaceSubtle.$value};
    --mg-surface-elevated: ${light.surfaceElevated.$value};
    --mg-text: ${light.text.$value};
    --mg-text-muted: ${light.textMuted.$value};
    --mg-border: ${light.border.$value};
    --mg-border-subtle: ${light.borderSubtle.$value};

    // Typography
    --mg-font-sans: ${t.fontFamily.sans.$value};
    --mg-font-mono: ${t.fontFamily.mono.$value};
    --mg-base-font-size: ${t.base.$value};
    --mg-line-height: ${t.lineHeight.$value};
    --mg-heading-weight: ${t.headingWeight.$value};
    --mg-control-font-weight: ${t.controlWeight.$value};

    // Geometry, sizing & spacing
    // Note: --mg-control-radius and --mg-input-radius are intentionally unset on :root
    // so components fall back to var(--mg-radius) across any scope while still honoring explicit overrides.
    --mg-radius: ${d.radius.base.$value};
    --mg-radius-sm: calc(var(--mg-radius) * 0.5);
    --mg-radius-lg: calc(var(--mg-radius) * 1.5);
    --mg-radius-full: ${d.radius.full.$value};
    --mg-border-width: ${d.control.borderWidth.$value};
    --mg-control-height-sm: ${d.control.heightSm.$value};
    --mg-control-height: ${d.control.height.$value};
    --mg-control-height-lg: ${d.control.heightLg.$value};
    --mg-input-bg: transparent;
    --mg-gap: ${d.spacing.gap.$value};
    --mg-container-max: ${d.spacing.containerMax.$value};
    --mg-icon-border-width: ${d.spacing.iconBorderWidth.$value};
    --mg-steps-bullet-size: ${d.spacing.stepsBullet.$value};

    // Elevation
    --mg-shadow-sm: ${e.sm.$value};
    --mg-shadow: ${e.base.$value};
    --mg-shadow-lg: ${e.lg.$value};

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
      --mg-surface: light-dark(${light.surface.$value}, ${dark.surface.$value});
      --mg-surface-subtle: light-dark(${light.surfaceSubtle.$value}, ${dark.surfaceSubtle.$value});
      --mg-surface-elevated: light-dark(${light.surfaceElevated.$value}, ${dark.surfaceElevated.$value});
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
    secondary: ${JSON.stringify(c.secondary.$value)},
    tertiary: ${JSON.stringify(c.tertiary.$value)},
    quaternary: ${JSON.stringify(c.quaternary.$value)},
    quinary: ${JSON.stringify(c.quinary.$value)},
    accentContrast: ${JSON.stringify(c.accentContrast.$value)},
    success: ${JSON.stringify(c.success.$value)},
    warning: ${JSON.stringify(c.warning.$value)},
    danger: ${JSON.stringify(c.danger.$value)},
    info: ${JSON.stringify(c.info.$value)},
    semantic: {
      light: {
        surface: ${JSON.stringify(light.surface.$value)},
        surfaceSubtle: ${JSON.stringify(light.surfaceSubtle.$value)},
        surfaceElevated: ${JSON.stringify(light.surfaceElevated.$value)},
        text: ${JSON.stringify(light.text.$value)},
        textMuted: ${JSON.stringify(light.textMuted.$value)},
        border: ${JSON.stringify(light.border.$value)},
        borderSubtle: ${JSON.stringify(light.borderSubtle.$value)},
      },
      dark: {
        surface: ${JSON.stringify(dark.surface.$value)},
        surfaceSubtle: ${JSON.stringify(dark.surfaceSubtle.$value)},
        surfaceElevated: ${JSON.stringify(dark.surfaceElevated.$value)},
        text: ${JSON.stringify(dark.text.$value)},
        textMuted: ${JSON.stringify(dark.textMuted.$value)},
        border: ${JSON.stringify(dark.border.$value)},
        borderSubtle: ${JSON.stringify(dark.borderSubtle.$value)},
      },
    },
  },
  dimension: {
    radius: ${JSON.stringify(d.radius.base.$value)},
    radiusFull: ${JSON.stringify(d.radius.full.$value)},
    controlHeightSm: ${JSON.stringify(d.control.heightSm.$value)},
    controlHeight: ${JSON.stringify(d.control.height.$value)},
    controlHeightLg: ${JSON.stringify(d.control.heightLg.$value)},
    borderWidth: ${JSON.stringify(d.control.borderWidth.$value)},
    gap: ${JSON.stringify(d.spacing.gap.$value)},
    containerMax: ${JSON.stringify(d.spacing.containerMax.$value)},
  },
  typography: {
    base: ${JSON.stringify(t.base.$value)},
    lineHeight: ${JSON.stringify(t.lineHeight.$value)},
    fontSans: ${JSON.stringify(t.fontFamily.sans.$value)},
    fontMono: ${JSON.stringify(t.fontFamily.mono.$value)},
  },
  elevation: {
    sm: ${JSON.stringify(e.sm.$value)},
    base: ${JSON.stringify(e.base.$value)},
    lg: ${JSON.stringify(e.lg.$value)},
  },
  cssVars: {
    primary: '--mg-primary',
    secondary: '--mg-secondary',
    tertiary: '--mg-tertiary',
    quaternary: '--mg-quaternary',
    quinary: '--mg-quinary',
    accent: '--mg-accent',
    accentContrast: '--mg-accent-contrast',
    success: '--mg-success',
    warning: '--mg-warning',
    danger: '--mg-danger',
    info: '--mg-info',
    surface: '--mg-surface',
    surfaceSubtle: '--mg-surface-subtle',
    surfaceElevated: '--mg-surface-elevated',
    text: '--mg-text',
    textMuted: '--mg-text-muted',
    border: '--mg-border',
    borderSubtle: '--mg-border-subtle',
    fontSans: '--mg-font-sans',
    fontDisplay: '--mg-font-display',
    fontMono: '--mg-font-mono',
    baseFontSize: '--mg-base-font-size',
    lineHeight: '--mg-line-height',
    headingWeight: '--mg-heading-weight',
    controlFontWeight: '--mg-control-font-weight',
    controlBorder: '--mg-control-border',
    cardBorder: '--mg-card-border',
    btnHoverTransform: '--mg-btn-hover-transform',
    btnActiveTransform: '--mg-btn-active-transform',
    btnActiveShadow: '--mg-btn-active-shadow',
    markBg: '--mg-mark-bg',
    markColor: '--mg-mark-color',
    radius: '--mg-radius',
    radiusSm: '--mg-radius-sm',
    radiusLg: '--mg-radius-lg',
    radiusFull: '--mg-radius-full',
    controlRadius: '--mg-control-radius',
    inputRadius: '--mg-input-radius',
    borderWidth: '--mg-border-width',
    controlHeightSm: '--mg-control-height-sm',
    controlHeight: '--mg-control-height',
    controlHeightLg: '--mg-control-height-lg',
    inputBg: '--mg-input-bg',
    gap: '--mg-gap',
    containerMax: '--mg-container-max',
    shadowSm: '--mg-shadow-sm',
    shadow: '--mg-shadow',
    shadowLg: '--mg-shadow-lg',
  },
} as const;

export type MgSemanticCssVar = (typeof MG_TOKENS.cssVars)[keyof typeof MG_TOKENS.cssVars];
`;

fs.writeFileSync(scssOutPath, scss, 'utf-8');
fs.writeFileSync(tsOutPath, ts, 'utf-8');
console.log('Generated _generated-tokens.scss and tokens.ts from tokens.json');

