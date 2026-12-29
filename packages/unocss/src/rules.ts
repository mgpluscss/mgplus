import { mgPlusColors, mgPlusFontSizes, mgPlusShadow, mgPlusZIndex } from './theme';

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
  if (rawValue === 'half' || rawValue === '1/2') return '50%';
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
  const directColorKeys = Object.keys(mgPlusColors)
    .filter((k) => k !== 'border' && k !== 'text')
    .map(escapeRegExp)
    .join('|');
  const sizeKeys = Object.keys(mgPlusFontSizes).map(escapeRegExp).join('|');
  const toneKeys = Object.keys(TONE_MAP).join('|');
  const zIndexKeys = Object.keys(mgPlusZIndex).map(escapeRegExp).join('|');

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

    // Wind4 width & height sizing (spacing units, %, vw, vh, dvw, dvh, plus full/half/1/2/none/auto/fit/screen)
    [
      new RegExp(
        `^${p}(min-|max-)?([wh])-(?:(full|half|1\\/2|none|auto|fit|screen)|(\\d+(?:\\.\\d+)?)(p|d?vw|d?vh)?)$`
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

    // Shorthand foreground color helpers matching mg-colors.scss (.mg-primary, .mg-success, etc.)
    [
      new RegExp(`^${p}(${directColorKeys})$`),
      ([, token]): CSSObject | undefined => {
        const cssVal = mgPlusColors[token];
        return cssVal ? { color: cssVal } : undefined;
      },
    ],

    // Wind4 typography sizes (mg-text-xs..mg-text-5xl)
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
        if (!key || key === 'control') {
          return { 'border-radius': 'var(--mg-control-radius, var(--mg-radius))' };
        }
        if (key === 'sm') return { 'border-radius': 'var(--mg-radius-sm)' };
        if (key === 'lg') return { 'border-radius': 'var(--mg-radius-lg)' };
        if (key === 'input') return { 'border-radius': 'var(--mg-input-radius, var(--mg-radius))' };
        if (key === 'full') return { 'border-radius': 'var(--mg-radius-full)' };
        return { 'border-radius': '0' };
      },
    ],

    // Wind4 elevation / box-shadow (mg-shadow, mg-shadow-none, mg-shadow-sm, mg-shadow-lg, mg-shadow-control)
    [
      new RegExp(`^${p}shadow(?:-(none|sm|lg|control))?$`),
      ([, key]) => {
        const val = mgPlusShadow[key || 'DEFAULT'];
        return val ? { 'box-shadow': val } : undefined;
      },
    ],

    // Wind4 borders (mg-border, mg-border-0, mg-border-t, mg-border-r, mg-border-b, mg-border-l)
    [`${prefix}border`, { border: 'var(--mg-border-width) solid var(--mg-border-subtle)' }],
    [`${prefix}border-0`, { border: '0' }],
    [`${prefix}border-t`, { 'border-top': 'var(--mg-border-width) solid var(--mg-border-subtle)' }],
    [`${prefix}border-r`, { 'border-right': 'var(--mg-border-width) solid var(--mg-border-subtle)' }],
    [`${prefix}border-b`, { 'border-bottom': 'var(--mg-border-width) solid var(--mg-border-subtle)' }],
    [`${prefix}border-l`, { 'border-left': 'var(--mg-border-width) solid var(--mg-border-subtle)' }],

    // Wind4 z-index (mg-z-0, mg-z-10..50, mg-z-max)
    [
      new RegExp(`^${p}z-(${zIndexKeys})$`),
      ([, level]) => {
        const cssVal = mgPlusZIndex[level];
        return cssVal ? { 'z-index': cssVal } : undefined;
      },
    ],

    // Wind4 overflow utilities
    [`${prefix}overflow-auto`, { overflow: 'auto' }],
    [`${prefix}overflow-hidden`, { overflow: 'hidden' }],
    [`${prefix}overflow-x-auto`, { 'overflow-x': 'auto' }],
    [`${prefix}overflow-y-auto`, { 'overflow-y': 'auto' }],
    [`${prefix}overflow-x-hidden`, { 'overflow-x': 'hidden' }],
    [`${prefix}overflow-y-hidden`, { 'overflow-y': 'hidden' }],

    // Wind4 typography helpers
    [`${prefix}font-light`, { 'font-weight': '300' }],
    [`${prefix}font-normal`, { 'font-weight': '400' }],
    [`${prefix}font-medium`, { 'font-weight': '500' }],
    [`${prefix}font-semibold`, { 'font-weight': '600' }],
    [`${prefix}font-bold`, { 'font-weight': '700' }],
    [`${prefix}text-center`, { 'text-align': 'center' }],
    [`${prefix}text-left`, { 'text-align': 'left' }],
    [`${prefix}text-right`, { 'text-align': 'right' }],
    [`${prefix}text-justify`, { 'text-align': 'justify' }],
    [`${prefix}whitespace-nowrap`, { 'white-space': 'nowrap' }],
    [`${prefix}lowercase`, { 'text-transform': 'lowercase' }],
    [`${prefix}uppercase`, { 'text-transform': 'uppercase' }],
    [`${prefix}capitalize`, { 'text-transform': 'capitalize' }],
    [`${prefix}underline`, { 'text-decoration': 'underline' }],
    [`${prefix}line-through`, { 'text-decoration': 'line-through' }],
    [`${prefix}overline`, { 'text-decoration': 'overline' }],
    [`${prefix}no-underline`, { 'text-decoration': 'none' }],
    [`${prefix}break-all`, { 'word-break': 'break-all' }],
    [
      `${prefix}truncate`,
      { overflow: 'hidden', 'text-overflow': 'ellipsis', 'white-space': 'nowrap' },
    ],
    [
      `${prefix}text-clip`,
      { overflow: 'hidden', 'text-overflow': 'clip', 'white-space': 'nowrap' },
    ],

    // Wind4 display, visibility, flex, box-sizing & cursor helpers
    [`${prefix}hidden`, { display: 'none' }],
    [`${prefix}visible`, { visibility: 'visible' }],
    [`${prefix}invisible`, { visibility: 'hidden' }],
    [`${prefix}block`, { display: 'block' }],
    [`${prefix}inline`, { display: 'inline' }],
    [`${prefix}inline-block`, { display: 'inline-block' }],
    [`${prefix}inline-table`, { display: 'inline-table' }],
    [`${prefix}inline-flex`, { display: 'inline-flex' }],
    [`${prefix}flex-wrap`, { 'flex-wrap': 'wrap' }],
    [`${prefix}flex-nowrap`, { 'flex-wrap': 'nowrap' }],
    [`${prefix}box-border`, { 'box-sizing': 'border-box' }],
    [`${prefix}box-content`, { 'box-sizing': 'content-box' }],
    [`${prefix}cursor-pointer`, { cursor: 'pointer' }],

    // Wind4 positioning & mobile safe-area helpers
    [`${prefix}align-middle`, { 'vertical-align': 'middle' }],
    [`${prefix}relative`, { position: 'relative' }],
    [`${prefix}absolute`, { position: 'absolute' }],
    [`${prefix}fixed`, { position: 'fixed' }],
    [`${prefix}static`, { position: 'static' }],
    [`${prefix}sticky`, { position: 'sticky' }],
    [`${prefix}inset-0`, { inset: '0' }],
    [`${prefix}top-0`, { top: '0' }],
    [`${prefix}right-0`, { right: '0' }],
    [`${prefix}bottom-0`, { bottom: '0' }],
    [`${prefix}left-0`, { left: '0' }],
    [
      `${prefix}fixed-top`,
      {
        position: 'fixed',
        top: '0',
        left: '0',
        right: '0',
        'z-index': 'var(--mg-zindex-max)',
        'padding-top': 'env(safe-area-inset-top, 0)',
        'padding-right': 'env(safe-area-inset-right, 0)',
        'padding-left': 'env(safe-area-inset-left, 0)',
      },
    ],
    [
      `${prefix}fixed-bottom`,
      {
        position: 'fixed',
        bottom: '0',
        left: '0',
        right: '0',
        'z-index': 'var(--mg-zindex-max)',
        'padding-right': 'env(safe-area-inset-right, 0)',
        'padding-bottom': 'env(safe-area-inset-bottom, 0)',
        'padding-left': 'env(safe-area-inset-left, 0)',
      },
    ],
    [`${prefix}sticky-top`, { position: 'sticky', top: '0', 'z-index': 'var(--mg-zindex-2)' }],
    [`${prefix}safe-top`, { 'padding-top': 'env(safe-area-inset-top, 0)' }],
    [`${prefix}safe-bottom`, { 'padding-bottom': 'env(safe-area-inset-bottom, 0)' }],
    [`${prefix}safe-left`, { 'padding-left': 'env(safe-area-inset-left, 0)' }],
    [`${prefix}safe-right`, { 'padding-right': 'env(safe-area-inset-right, 0)' }],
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
    [
      `${prefix}safe-area`,
      {
        padding:
          'env(safe-area-inset-top, 0) env(safe-area-inset-right, 0) env(safe-area-inset-bottom, 0) env(safe-area-inset-left, 0)',
      },
    ],
  ];

  return rules;
}
