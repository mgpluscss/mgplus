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
  // Semantic v2 tokens
  surface: 'var(--mg-surface)',
  'surface-subtle': 'var(--mg-surface-subtle)',
  text: 'var(--mg-text)',
  'text-muted': 'var(--mg-text-muted)',
  border: 'var(--mg-border)',
  'border-subtle': 'var(--mg-border-subtle)',
  accent: 'var(--mg-accent)',
  danger: 'var(--mg-danger)',
  warning: 'var(--mg-warning)',
  success: 'var(--mg-success)',
  info: 'var(--mg-info)',

  // Legacy v1.x aliases & base palette
  primary: 'var(--mg-color-primary)',
  initial: 'var(--mg-color-initial)',
  secondary: 'var(--mg-color-secondary)',
  tertiary: 'var(--mg-color-tertiary)',
  quaternary: 'var(--mg-color-quaternary)',
  quinary: 'var(--mg-color-quinary)',
  light: 'var(--mg-color-light)',
  dark: 'var(--mg-color-dark)',
  red: 'var(--mg-color-red)',
  orange: 'var(--mg-color-orange)',
  green: 'var(--mg-color-green)',
  blue: 'var(--mg-color-blue)',
  transparent: 'transparent',
};

export const mgPlusFontSizes: Record<string, string> = {
  s: 'calc(var(--mg-base-font-size) * 0.2 + 1rem)',
  m: 'var(--mg-base-font-size)',
  l: 'calc(var(--mg-base-font-size) * 1.1)',
  xl: 'calc(var(--mg-base-font-size) * 1.3)',
  '2xl': 'calc(var(--mg-base-font-size) * 1.5)',
  '3xl': 'calc(var(--mg-base-font-size) * 2)',
  '4xl': 'calc(var(--mg-base-font-size) * 2.4)',
  '5xl': 'calc(var(--mg-base-font-size) * 3.5)',
};

export const mgPlusZIndex: Record<string, string> = {
  '0': 'var(--mg-zindex-0)',
  '1': 'var(--mg-zindex-1)',
  '2': 'var(--mg-zindex-2)',
  '3': 'var(--mg-zindex-3)',
  '4': 'var(--mg-zindex-4)',
  '5': 'var(--mg-zindex-5)',
  max: 'var(--mg-zindex-max)',
};

export const mgPlusTheme: MgPlusUnoTheme = {
  colors: mgPlusColors,
  borderRadius: {
    control: 'var(--mg-control-radius)',
    input: 'var(--mg-input-radius)',
    full: '999rem',
    '0': '0',
  },
  boxShadow: {
    control: 'var(--mg-control-shadow)',
    'control-active': 'var(--mg-control-active-shadow)',
  },
  fontFamily: {
    sans: "Roboto, 'Helvetica Neue', Helvetica, Arial, sans-serif",
    mono: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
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
