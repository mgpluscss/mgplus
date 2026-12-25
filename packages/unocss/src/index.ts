export interface PresetMgPlusOptions {
  /**
   * Optional class prefix for MgPlus UnoCSS utilities.
   */
  prefix?: string;
}

export interface MgPlusUnoPreset {
  name: string;
  theme: {
    colors: Record<string, string>;
    borderRadius: Record<string, string>;
  };
}

/**
 * UnoCSS preset wired to `@mgplus/core` CSS custom properties.
 * Full token & spacing rules will be expanded in Phase 3.
 */
export function presetMgPlus(_options: PresetMgPlusOptions = {}): MgPlusUnoPreset {
  void _options;
  return {
    name: '@mgplus/unocss',
    theme: {
      colors: {
        primary: 'var(--mg-color-primary)',
        initial: 'var(--mg-color-initial)',
        secondary: 'var(--mg-color-secondary)',
        tertiary: 'var(--mg-color-tertiary)',
        quaternary: 'var(--mg-color-quaternary)',
        quinary: 'var(--mg-color-quinary)',
        danger: 'var(--mg-color-red)',
        warning: 'var(--mg-color-orange)',
        success: 'var(--mg-color-green)',
        info: 'var(--mg-color-blue)',
      },
      borderRadius: {
        control: 'var(--mg-control-radius)',
        input: 'var(--mg-input-radius)',
      },
    },
  };
}

export default presetMgPlus;
