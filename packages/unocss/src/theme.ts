export interface MgPlusUnoTheme {
  colors: Record<string, string>;
  borderRadius: Record<string, string>;
  boxShadow: Record<string, string>;
  fontFamily: Record<string, string>;
  fontSize: Record<string, string>;
  breakpoints: Record<string, string>;
  zIndex: Record<string, string>;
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

export const mgPlusZIndex: Record<string, string> = {
  '0': 'var(--mg-zindex-0)',
  '10': 'var(--mg-zindex-1)',
  '20': 'var(--mg-zindex-2)',
  '30': 'var(--mg-zindex-3)',
  '40': 'var(--mg-zindex-4)',
  '50': 'var(--mg-zindex-5)',
  max: 'var(--mg-zindex-max)',
};

export const mgPlusTheme: MgPlusUnoTheme = {
  colors: mgPlusColors,
  borderRadius: {
    DEFAULT: 'var(--mg-radius)',
    sm: 'var(--mg-radius-sm)',
    lg: 'var(--mg-radius-lg)',
    control: 'var(--mg-control-radius, var(--mg-radius))',
    input: 'var(--mg-input-radius, var(--mg-radius))',
    full: 'var(--mg-radius-full)',
    '0': '0',
  },
  boxShadow: {
    DEFAULT: 'var(--mg-shadow)',
    sm: 'var(--mg-shadow-sm)',
    control: 'var(--mg-control-shadow, var(--mg-shadow))',
    lg: 'var(--mg-shadow-lg)',
  },
  fontFamily: {
    sans: 'var(--mg-font-sans)',
    mono: 'var(--mg-font-mono)',
  },
  fontSize: mgPlusFontSizes,
  breakpoints: {
    s: '481px',
    m: '769px',
    l: '1025px',
    xl: '1441px',
  },
  zIndex: mgPlusZIndex,
};
