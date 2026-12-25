import { createMgPlusRules, type MgPlusRule } from './rules';
import { mgPlusTheme, type MgPlusUnoTheme } from './theme';

export type { CSSObject, DynamicRule, MgPlusRule, StaticRule } from './rules';
export { createMgPlusRules } from './rules';
export {
  mgPlusColors,
  mgPlusFontSizes,
  mgPlusTheme,
  mgPlusZIndex,
  type MgPlusUnoTheme,
} from './theme';

export interface PresetMgPlusOptions {
  /**
   * Prefix for MgPlus utility rules (defaults to `'mg-'`).
   * Pass `''` to expose unprefixed rules.
   */
  prefix?: string;
  /**
   * Include MgPlus layout/accessibility shortcuts (`mg-stack`, `mg-cluster`,
   * `mg-center`, `mg-sr-only`). Defaults to `true`.
   */
  shortcuts?: boolean;
}

export interface MgPlusUnoPreset {
  name: string;
  theme: MgPlusUnoTheme;
  rules: MgPlusRule[];
  shortcuts?: Record<string, string>;
}

/**
 * Official UnoCSS preset wired to `@mgplus/core` CSS custom properties.
 * Replaces static `utilities.css` with on-demand atomic utilities while
 * keeping `@mgplus/core` semantic tokens as the single source of truth.
 */
export function presetMgPlus(options: PresetMgPlusOptions = {}): MgPlusUnoPreset {
  const prefix = options.prefix ?? 'mg-';
  const includeShortcuts = options.shortcuts ?? true;

  const preset: MgPlusUnoPreset = {
    name: '@mgplus/unocss',
    theme: mgPlusTheme,
    rules: createMgPlusRules(prefix),
  };

  if (includeShortcuts) {
    preset.shortcuts = {
      [`${prefix}stack`]: 'flex flex-col',
      [`${prefix}cluster`]: 'flex flex-wrap items-center',
      [`${prefix}center`]: 'flex items-center justify-center',
      [`${prefix}sr-only`]:
        'absolute w-1px h-1px p-0 -m-1px overflow-hidden whitespace-nowrap border-0',
    };
  }

  return preset;
}

export default presetMgPlus;
