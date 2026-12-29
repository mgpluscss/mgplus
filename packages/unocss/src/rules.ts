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

function parseSpacing(rawValue: string): string {
  if (rawValue === '0') return '0';
  if (rawValue === 'auto') return 'auto';
  return `calc(var(--mg-spacing, 0.4rem) * ${rawValue})`;
}

function parseDimension(axis: string, rawValue: string, unit?: string): string {
  if (rawValue === 'full') return '100%';
  if (rawValue === 'half') return '50%';
  if (rawValue === 'none') return '0';
  if (rawValue === 'auto') return 'auto';
  if (rawValue === 'fit') return 'fit-content';
  if (rawValue === 'screen') return axis === 'w' ? '100vw' : '100dvh';
  if (!unit) return parseSpacing(rawValue);
  if (unit === 'p') return `${rawValue}%`;
  return `${rawValue}${unit}`;
}

export function createMgPlusRules(prefix = 'mg-'): MgPlusRule[] {
  const p = escapeRegExp(prefix);
  const colorKeys = Object.keys(mgPlusColors).map(escapeRegExp).join('|');
  const sizeKeys = Object.keys(mgPlusFontSizes).map(escapeRegExp).join('|');
  const toneKeys = Object.keys(TONE_MAP).join('|');

  const rules: MgPlusRule[] = [
    // Wind4 spacing: padding & margin (mg-p-4, mg-px-3, mg-mt-6, mg-mx-auto)
    [
      new RegExp(`^${p}([pm])([trblxy])?-(\\d+(?:\\.\\d+)?|auto)$`),
      ([, kind, dir, val]) => {
        if (val === 'auto' && kind === 'p') return undefined;
        const prop = kind === 'p' ? 'padding' : 'margin';
        const cssVal = parseSpacing(val);
        if (!dir) return { [prop]: cssVal };
        const result: CSSObject = {};
        for (const side of DIR_MAP[dir]) {
          result[`${prop}-${side}`] = cssVal;
        }
        return result;
      },
    ],

    // Wind4 gap utilities (mg-gap-4, mg-gap-x-3, mg-gap-y-2)
    [
      new RegExp(`^${p}gap(?:-([xy]))?-(\\d+(?:\\.\\d+)?)$`),
      ([, axis, val]): CSSObject => {
        const cssVal = parseSpacing(val);
        if (axis === 'y') return { 'row-gap': cssVal };
        if (axis === 'x') return { 'column-gap': cssVal };
        return { gap: cssVal, '--mg-gap': cssVal };
      },
    ],

    // Wind4 width & height sizing (spacing units, %, vw, vh, dvw, dvh, plus full/half/none/auto/fit/screen)
    [
      new RegExp(
        `^${p}(min-|max-)?([wh])-(?:(full|half|none|auto|fit|screen)|(\\d+(?:\\.\\d+)?)(p|d?vw|d?vh)?)$`
      ),
      ([, bound, axis, keyword, num, unit]) => {
        const prop = `${bound || ''}${axis === 'w' ? 'width' : 'height'}`;
        return { [prop]: parseDimension(axis, keyword || num, unit) };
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

    // Wind4 colors, backgrounds, and borders wired to @mgplus/core semantic custom properties
    [
      new RegExp(`^${p}(text|bg|border)-(${colorKeys})$`),
      ([, kind, token]): CSSObject | undefined => {
        const cssVal = mgPlusColors[token];
        if (!cssVal) return undefined;
        if (kind === 'bg') return { 'background-color': cssVal };
        if (kind === 'border') return { 'border-color': cssVal };
        return { color: cssVal };
      },
    ],

    // Wind4 typography sizes
    [
      new RegExp(`^${p}text-(${sizeKeys})$`),
      ([, size]) => {
        const cssVal = mgPlusFontSizes[size];
        return cssVal ? { 'font-size': cssVal } : undefined;
      },
    ],

    // Wind4 border radius (mg-rounded, mg-rounded-sm, mg-rounded-lg, mg-rounded-full, mg-rounded-none)
    [
      new RegExp(`^${p}rounded(?:-(none|sm|lg|control|input|full))?$`),
      ([, key]) => {
        if (!key) return { 'border-radius': 'var(--mg-radius)' };
        if (key === 'sm') return { 'border-radius': 'var(--mg-radius-sm)' };
        if (key === 'lg') return { 'border-radius': 'var(--mg-radius-lg)' };
        if (key === 'control') return { 'border-radius': 'var(--mg-control-radius, var(--mg-radius))' };
        if (key === 'input') return { 'border-radius': 'var(--mg-input-radius, var(--mg-radius))' };
        if (key === 'full') return { 'border-radius': 'var(--mg-radius-full)' };
        return { 'border-radius': '0' };
      },
    ],

    // Wind4 z-index (mg-z-0, mg-z-10..50, mg-z-max)
    [
      new RegExp(`^${p}z-(0|10|20|30|40|50|max)$`),
      ([, level]) => {
        const cssVal = mgPlusZIndex[level];
        return cssVal ? { 'z-index': cssVal } : undefined;
      },
    ],

    // Wind4 static typography, display, visibility, positioning, and mobile safe-area helpers
    [`${prefix}font-light`, { 'font-weight': '300' }],
    [`${prefix}font-normal`, { 'font-weight': '400' }],
    [`${prefix}font-medium`, { 'font-weight': '500' }],
    [`${prefix}font-semibold`, { 'font-weight': '600' }],
    [`${prefix}font-bold`, { 'font-weight': '700' }],
    [`${prefix}text-center`, { 'text-align': 'center' }],
    [`${prefix}text-left`, { 'text-align': 'left' }],
    [`${prefix}text-right`, { 'text-align': 'right' }],
    [
      `${prefix}truncate`,
      { overflow: 'hidden', 'text-overflow': 'ellipsis', 'white-space': 'nowrap' },
    ],
    [`${prefix}hidden`, { display: 'none' }],
    [`${prefix}visible`, { visibility: 'visible' }],
    [`${prefix}invisible`, { visibility: 'hidden' }],
    [`${prefix}block`, { display: 'block' }],
    [`${prefix}inline`, { display: 'inline' }],
    [`${prefix}inline-block`, { display: 'inline-block' }],
    [`${prefix}inline-flex`, { display: 'inline-flex' }],
    [`${prefix}cursor-pointer`, { cursor: 'pointer' }],
    [`${prefix}fixed-top`, { position: 'fixed', top: '0', left: '0', right: '0', 'z-index': 'var(--mg-zindex-3)' }],
    [`${prefix}fixed-bottom`, { position: 'fixed', bottom: '0', left: '0', right: '0', 'z-index': 'var(--mg-zindex-3)' }],
    [`${prefix}sticky-top`, { position: 'sticky', top: '0', 'z-index': 'var(--mg-zindex-2)' }],
    [`${prefix}safe-top`, { 'padding-top': 'env(safe-area-inset-top, 0)' }],
    [`${prefix}safe-bottom`, { 'padding-bottom': 'env(safe-area-inset-bottom, 0)' }],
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
