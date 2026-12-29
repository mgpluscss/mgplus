export interface MgPlusUnoTextSize {
  fontSize: string;
  lineHeight?: string;
}

export interface MgPlusUnoTheme {
  colors: Record<string, string>;
  spacing: Record<string, string>;
  // Wind4 theme keys
  radius: Record<string, string>;
  shadow: Record<string, string>;
  font: Record<string, string>;
  text: Record<string, MgPlusUnoTextSize>;
  breakpoint: Record<string, string>;
  zIndex: Record<string, string>;
  // Wind3 compatibility aliases
  borderRadius: Record<string, string>;
  boxShadow: Record<string, string>;
  fontFamily: Record<string, string>;
  fontSize: Record<string, string>;
  breakpoints: Record<string, string>;
}

export const mgPlusColors: Record<string, string> = {
  surface: 'var(--mg-surface)',
  'surface-subtle': 'var(--mg-surface-subtle)',
  'surface-elevated': 'var(--mg-surface-elevated)',
  text: 'var(--mg-text)',
  'text-muted': 'var(--mg-text-muted)',
  border: 'var(--mg-border)',
  'border-subtle': 'var(--mg-border-subtle)',
  primary: 'var(--mg-primary)',
  secondary: 'var(--mg-secondary)',
  tertiary: 'var(--mg-tertiary)',
  quaternary: 'var(--mg-quaternary)',
  quinary: 'var(--mg-quinary)',
  accent: 'var(--mg-accent)',
  'accent-contrast': 'var(--mg-accent-contrast)',
  success: 'var(--mg-success)',
  warning: 'var(--mg-warning)',
  danger: 'var(--mg-danger)',
  info: 'var(--mg-info)',
  transparent: 'transparent',
};

const SPACING_STEPS = [0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24] as const;

export const mgPlusSpacing: Record<string, string> = {
  DEFAULT: 'var(--mg-spacing, 0.4rem)',
  ...Object.fromEntries(
    SPACING_STEPS.map((step) => [
      String(step),
      step === 0 ? '0' : `calc(var(--mg-spacing, 0.4rem) * ${step})`,
    ])
  ),
};

export const mgPlusFontSizes: Record<string, string> = {
  xs: 'calc(var(--mg-base-font-size) * 0.75)',
  sm: 'calc(var(--mg-base-font-size) * 0.875)',
  md: 'var(--mg-base-font-size)',
  lg: 'calc(var(--mg-base-font-size) * 1.125)',
  xl: 'calc(var(--mg-base-font-size) * 1.3)',
  '2xl': 'calc(var(--mg-base-font-size) * 1.6)',
  '3xl': 'calc(var(--mg-base-font-size) * 2)',
  '4xl': 'calc(var(--mg-base-font-size) * 2.5)',
  '5xl': 'calc(var(--mg-base-font-size) * 3.25)',
};

export const mgPlusText: Record<string, MgPlusUnoTextSize> = Object.fromEntries(
  Object.entries(mgPlusFontSizes).map(([key, fontSize]) => [key, { fontSize }])
);

export const mgPlusZIndex: Record<string, string> = {
  '0': 'var(--mg-zindex-0)',
  '10': 'var(--mg-zindex-1)',
  '20': 'var(--mg-zindex-2)',
  '30': 'var(--mg-zindex-3)',
  '40': 'var(--mg-zindex-4)',
  '50': 'var(--mg-zindex-5)',
  max: 'var(--mg-zindex-max)',
};

export const mgPlusRadius: Record<string, string> = {
  DEFAULT: 'var(--mg-radius)',
  none: '0',
  '0': '0',
  sm: 'var(--mg-radius-sm)',
  lg: 'var(--mg-radius-lg)',
  control: 'var(--mg-control-radius, var(--mg-radius))',
  input: 'var(--mg-input-radius, var(--mg-radius))',
  full: 'var(--mg-radius-full)',
};

export const mgPlusShadow: Record<string, string> = {
  DEFAULT: 'var(--mg-shadow)',
  none: 'none',
  sm: 'var(--mg-shadow-sm)',
  control: 'var(--mg-control-shadow, var(--mg-shadow))',
  lg: 'var(--mg-shadow-lg)',
};

export const mgPlusFont: Record<string, string> = {
  sans: 'var(--mg-font-sans)',
  display: 'var(--mg-font-display, var(--mg-font-sans))',
  mono: 'var(--mg-font-mono)',
};

export const mgPlusBreakpoints: Record<string, string> = {
  s: '481px',
  m: '769px',
  l: '1025px',
  xl: '1441px',
};

export const mgPlusTheme: MgPlusUnoTheme = {
  colors: mgPlusColors,
  spacing: mgPlusSpacing,
  radius: mgPlusRadius,
  shadow: mgPlusShadow,
  font: mgPlusFont,
  text: mgPlusText,
  breakpoint: mgPlusBreakpoints,
  zIndex: mgPlusZIndex,
  borderRadius: mgPlusRadius,
  boxShadow: mgPlusShadow,
  fontFamily: mgPlusFont,
  fontSize: mgPlusFontSizes,
  breakpoints: mgPlusBreakpoints,
};
