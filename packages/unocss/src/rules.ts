import { mgPlusColors, mgPlusFontSizes, mgPlusZIndex } from './theme';

export type CSSObject = Record<string, string>;
export type StaticRule = [string, CSSObject];
export type DynamicRule = [RegExp, (match: RegExpMatchArray) => CSSObject | undefined];
export type MgPlusRule = StaticRule | DynamicRule;

const DIR_MAP: Record<string, string[]> = {
  t: ['top'],
  r: ['right'],
  b: ['bottom'],
  l: ['left'],
  x: ['left', 'right'],
  y: ['top', 'bottom'],
};

const TONE_MAP: Record<string, CSSObject> = {
  primary: { '--mg-accent': 'var(--mg-primary)' },
  secondary: {
    '--mg-accent': 'var(--mg-secondary)',
    '--mg-accent-contrast': 'var(--mg-secondary-contrast, var(--mg-surface))',
  },
  tertiary: {
    '--mg-accent': 'var(--mg-tertiary)',
    '--mg-accent-contrast': 'var(--mg-tertiary-contrast, var(--mg-surface))',
  },
  quaternary: {
    '--mg-accent': 'var(--mg-quaternary)',
    '--mg-accent-contrast': 'var(--mg-quaternary-contrast, #ffffff)',
  },
  quinary: {
    '--mg-accent': 'var(--mg-quinary)',
    '--mg-accent-contrast': 'var(--mg-quinary-contrast, var(--mg-text))',
  },
  success: { '--mg-accent': 'var(--mg-success)' },
  warning: { '--mg-accent': 'var(--mg-warning)' },
  danger: { '--mg-accent': 'var(--mg-danger)' },
  info: { '--mg-accent': 'var(--mg-info)' },
  neutral: { '--mg-accent': 'var(--mg-text-muted)' },
};

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function parseDimension(rawValue: string, unit?: string): string {
  if (rawValue === 'full') return '100%';
  if (rawValue === 'half') return '50%';
  if (rawValue === 'none') return '0';
  if (rawValue === 'auto') return 'auto';
  if (!unit) return `${rawValue}rem`;
  if (unit === 'p') return `${rawValue}%`;
  return `${rawValue}${unit}`;
}

export function createMgPlusRules(prefix = 'mg-'): MgPlusRule[] {
  const p = escapeRegExp(prefix);
  const colorKeys = Object.keys(mgPlusColors).map(escapeRegExp).join('|');
  const sizeKeys = Object.keys(mgPlusFontSizes).map(escapeRegExp).join('|');
  const toneKeys = Object.keys(TONE_MAP).join('|');

  const rules: MgPlusRule[] = [
    // Spacing: padding & margin (mg-pad2, mg-pad-t1.5, mg-marg-xauto, etc.)
    [
      new RegExp(`^${p}(pad|marg)(?:-([trblxy]))?-?(\\d+(?:\\.\\d+)?|auto)$`),
      ([, kind, dir, val]) => {
        if (val === 'auto' && kind === 'pad') return undefined;
        const prop = kind === 'pad' ? 'padding' : 'margin';
        const cssVal = val === 'auto' ? 'auto' : `${val}rem`;
        if (!dir) return { [prop]: cssVal };
        const result: CSSObject = {};
        for (const side of DIR_MAP[dir]) {
          result[`${prop}-${side}`] = cssVal;
        }
        return result;
      },
    ],

    // Gap utilities (mg-gap2, mg-gap-1.5, mg-row-gap2, mg-col-gap2)
    [
      new RegExp(`^${p}(row-|col-)?gap-?(\\d+(?:\\.\\d+)?)$`),
      ([, axis, val]): CSSObject => {
        const cssVal = `${val}rem`;
        if (axis === 'row-') return { 'row-gap': cssVal };
        if (axis === 'col-') return { 'column-gap': cssVal };
        return { gap: cssVal, '--mg-gap': cssVal };
      },
    ],

    // Width & Height sizing (rem, %, vw, vh, dvw, dvh, plus full/half/none/auto)
    [
      new RegExp(
        `^${p}(min-|max-)?([wh])(?:-?(full|half|none|auto)|-?(\\d+(?:\\.\\d+)?)(p|d?vw|d?vh)?)$`
      ),
      ([, bound, axis, keyword, num, unit]) => {
        const prop = `${bound || ''}${axis === 'w' ? 'width' : 'height'}`;
        return { [prop]: parseDimension(keyword || num, unit) };
      },
    ],

    // Semantic tone scoping (sets --mg-accent for nested components)
    [
      new RegExp(`^${p}tone-(${toneKeys})$`),
      ([, tone]): CSSObject | undefined => {
        const toneProps = TONE_MAP[tone];
        return toneProps ? { ...toneProps } : undefined;
      },
    ],

    // Colors, backgrounds, and borders wired to @mgplus/core semantic custom properties
    [
      new RegExp(`^${p}(color|bg|border)-(${colorKeys})$`),
      ([, kind, token]): CSSObject | undefined => {
        const cssVal = mgPlusColors[token];
        if (!cssVal) return undefined;
        if (kind === 'bg') return { 'background-color': cssVal };
        if (kind === 'border') return { 'border-color': cssVal };
        return { color: cssVal };
      },
    ],

    // Typography sizes
    [
      new RegExp(`^${p}text-(${sizeKeys})$`),
      ([, size]) => {
        const cssVal = mgPlusFontSizes[size];
        return cssVal ? { 'font-size': cssVal } : undefined;
      },
    ],

    // Border radius
    [
      new RegExp(`^${p}radius-(base|sm|lg|control|input|full|0)$`),
      ([, key]) => {
        if (key === 'base') return { 'border-radius': 'var(--mg-radius)' };
        if (key === 'sm') return { 'border-radius': 'var(--mg-radius-sm)' };
        if (key === 'lg') return { 'border-radius': 'var(--mg-radius-lg)' };
        if (key === 'control') return { 'border-radius': 'var(--mg-control-radius, var(--mg-radius))' };
        if (key === 'input') return { 'border-radius': 'var(--mg-input-radius, var(--mg-radius))' };
        if (key === 'full') return { 'border-radius': 'var(--mg-radius-full)' };
        return { 'border-radius': '0' };
      },
    ],

    // Z-index
    [
      new RegExp(`^${p}z-?([0-5]|max)$`),
      ([, level]) => {
        const cssVal = mgPlusZIndex[level];
        return cssVal ? { 'z-index': cssVal } : undefined;
      },
    ],

    // Static typography, display, positioning, and mobile safe-area helpers
    [`${prefix}text-bold`, { 'font-weight': '600' }],
    [`${prefix}text-center`, { 'text-align': 'center' }],
    [`${prefix}text-left`, { 'text-align': 'left' }],
    [`${prefix}text-right`, { 'text-align': 'right' }],
    [
      `${prefix}text-truncate`,
      { overflow: 'hidden', 'text-overflow': 'ellipsis', 'white-space': 'nowrap' },
    ],
    [`${prefix}none`, { display: 'none' }],
    [`${prefix}block`, { display: 'block' }],
    [`${prefix}inline`, { display: 'inline' }],
    [`${prefix}inline-block`, { display: 'inline-block' }],
    [`${prefix}inline-flex`, { display: 'inline-flex' }],
    [`${prefix}fixed-top`, { position: 'fixed', top: '0', left: '0', right: '0', 'z-index': 'var(--mg-zindex-3)' }],
    [`${prefix}fixed-bottom`, { position: 'fixed', bottom: '0', left: '0', right: '0', 'z-index': 'var(--mg-zindex-3)' }],
    [`${prefix}sticky-top`, { position: 'sticky', top: '0', 'z-index': 'var(--mg-zindex-2)' }],
    [`${prefix}safe-t`, { 'padding-top': 'env(safe-area-inset-top, 0)' }],
    [`${prefix}safe-b`, { 'padding-bottom': 'env(safe-area-inset-bottom, 0)' }],
    [
      `${prefix}safe-x`,
      {
        'padding-left': 'env(safe-area-inset-left, 0)',
        'padding-right': 'env(safe-area-inset-right, 0)',
      },
    ],
    [
      `${prefix}safe-y`,
      {
        'padding-top': 'env(safe-area-inset-top, 0)',
        'padding-bottom': 'env(safe-area-inset-bottom, 0)',
      },
    ],
  ];

  return rules;
}
