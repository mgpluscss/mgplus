import { createMgPlusRules, type MgPlusRule } from './rules';
import { mgPlusTheme, type MgPlusUnoTheme } from './theme';

export type { CSSObject, DynamicRule, MgPlusRule, StaticRule } from './rules';
export { createMgPlusRules } from './rules';
export {
  mgPlusBreakpoints,
  mgPlusColors,
  mgPlusFont,
  mgPlusFontSizes,
  mgPlusRadius,
  mgPlusShadow,
  mgPlusSpacing,
  mgPlusText,
  mgPlusTheme,
  mgPlusZIndex,
  type MgPlusUnoTextSize,
  type MgPlusUnoTheme,
} from './theme';

export interface PresetMgPlusOptions {
  /**
   * Prefix for MgPlus utility rules (defaults to `'mg-'`).
   * Pass `''` to expose unprefixed rules.
   */
  prefix?: string;
  /**
   * Include MgPlus Wind4-aligned layout & accessibility shortcuts (`mg-stack`,
   * `mg-stack--sm|lg`, `mg-cluster`, `mg-cluster--sm|lg|between|center|end|nowrap`,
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
 * Replaces static utilities from the full bundle with on-demand Wind4-aligned atomic utilities
 * while keeping `@mgplus/core` semantic tokens as the single source of truth.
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
      [`${prefix}stack`]: `flex flex-col ${prefix}gap-3`,
      [`${prefix}stack--sm`]: `${prefix}gap-1.5`,
      [`${prefix}stack--lg`]: `${prefix}gap-6`,
      [`${prefix}cluster`]: `flex flex-wrap items-center ${prefix}gap-2.5`,
      [`${prefix}cluster--sm`]: `${prefix}gap-1.5`,
      [`${prefix}cluster--lg`]: `${prefix}gap-6`,
      [`${prefix}cluster--between`]: 'justify-between',
      [`${prefix}cluster--center`]: 'justify-center',
      [`${prefix}cluster--end`]: 'justify-end',
      [`${prefix}cluster--nowrap`]: `${prefix}flex-nowrap`,
      [`${prefix}center`]: 'flex items-center justify-center',
      [`${prefix}sr-only`]:
        'absolute w-px h-px p-0 -m-px overflow-hidden whitespace-nowrap border-0',
    };
  }

  return preset;
}

export default presetMgPlus;
