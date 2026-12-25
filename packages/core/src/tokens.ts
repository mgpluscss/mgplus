// AUTO-GENERATED from packages/core/src/tokens.json — DO NOT EDIT DIRECTLY.
// Run "npm run build:tokens --workspace=@mgplus/core" to regenerate.

export const MG_TOKENS = {
  color: {
    primary: "#2b62ef",
    red: "#e62b34",
    orange: "#f07900",
    green: "#23a136",
    blue: "#0081f1",
    dark: "#1d2229",
    light: "#f6f9fc",
    semantic: {
      light: {
        surface: "#f6f9fc",
        surfaceSubtle: "#edf1f6",
        text: "#12161d",
        textMuted: "#414853",
        border: "#79818d",
        borderSubtle: "#dadee5",
      },
      dark: {
        surface: "#1d2229",
        surfaceSubtle: "#262c35",
        text: "#e1e5eb",
        textMuted: "#a8aeb8",
        border: "#6c727b",
        borderSubtle: "#333840",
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
