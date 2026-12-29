import test from 'node:test';
import assert from 'node:assert/strict';
import { presetMgPlus } from '../dist/index.js';

function matchRule(rules, className) {
  for (const [matcher, handler] of rules) {
    if (typeof matcher === 'string') {
      if (matcher === className) return handler;
    } else {
      const m = className.match(matcher);
      if (m) {
        const res = handler(m);
        if (res) return res;
      }
    }
  }
  return undefined;
}

test('presetMgPlus exposes pure semantic v2 theme tokens', () => {
  const preset = presetMgPlus();
  assert.equal(preset.name, '@mgplus/unocss');
  assert.equal(preset.theme.colors.surface, 'var(--mg-surface)');
  assert.equal(preset.theme.colors['surface-elevated'], 'var(--mg-surface-elevated)');
  assert.equal(preset.theme.colors['text-muted'], 'var(--mg-text-muted)');
  assert.equal(preset.theme.colors.accent, 'var(--mg-accent)');
  assert.equal(preset.theme.colors.primary, 'var(--mg-primary)');
  assert.equal(preset.theme.colors.secondary, 'var(--mg-secondary)');
  assert.equal(preset.theme.colors.tertiary, 'var(--mg-tertiary)');
  assert.equal(preset.theme.colors.quaternary, 'var(--mg-quaternary)');
  assert.equal(preset.theme.colors.quinary, 'var(--mg-quinary)');
  assert.equal(preset.theme.borderRadius.DEFAULT, 'var(--mg-radius)');
  assert.equal(preset.theme.borderRadius.control, 'var(--mg-control-radius, var(--mg-radius))');
  assert.equal(preset.theme.fontFamily.sans, 'var(--mg-font-sans)');
  assert.equal(preset.theme.breakpoints.m, '769px');
  assert.equal(preset.theme.zIndex.max, 'var(--mg-zindex-max)');
});

test('Wind4 spacing, sizing, tone, color, typography, radius, and z-index rules resolve cleanly', () => {
  const { rules } = presetMgPlus();

  assert.deepEqual(matchRule(rules, 'mg-p-4'), {
    padding: 'calc(var(--mg-spacing, 0.4rem) * 4)',
  });
  assert.deepEqual(matchRule(rules, 'mg-p-0'), { padding: '0' });
  assert.deepEqual(matchRule(rules, 'mg-px-3'), {
    'padding-left': 'calc(var(--mg-spacing, 0.4rem) * 3)',
    'padding-right': 'calc(var(--mg-spacing, 0.4rem) * 3)',
  });
  assert.deepEqual(matchRule(rules, 'mg-mt-6'), {
    'margin-top': 'calc(var(--mg-spacing, 0.4rem) * 6)',
  });
  assert.deepEqual(matchRule(rules, 'mg-mx-auto'), {
    'margin-left': 'auto',
    'margin-right': 'auto',
  });
  assert.equal(matchRule(rules, 'mg-p-auto'), undefined);

  assert.deepEqual(matchRule(rules, 'mg-gap-4'), {
    gap: 'calc(var(--mg-spacing, 0.4rem) * 4)',
    '--mg-gap': 'calc(var(--mg-spacing, 0.4rem) * 4)',
  });
  assert.deepEqual(matchRule(rules, 'mg-gap-y-2'), {
    'row-gap': 'calc(var(--mg-spacing, 0.4rem) * 2)',
  });
  assert.deepEqual(matchRule(rules, 'mg-gap-x-3'), {
    'column-gap': 'calc(var(--mg-spacing, 0.4rem) * 3)',
  });

  assert.deepEqual(matchRule(rules, 'mg-w-12'), {
    width: 'calc(var(--mg-spacing, 0.4rem) * 12)',
  });
  assert.deepEqual(matchRule(rules, 'mg-max-h-80vh'), { 'max-height': '80vh' });
  assert.deepEqual(matchRule(rules, 'mg-min-h-screen'), { 'min-height': '100dvh' });
  assert.deepEqual(matchRule(rules, 'mg-w-50p'), { width: '50%' });
  assert.deepEqual(matchRule(rules, 'mg-w-full'), { width: '100%' });

  assert.deepEqual(matchRule(rules, 'mg-tone-danger'), {
    '--mg-accent': 'var(--mg-danger)',
  });
  assert.deepEqual(matchRule(rules, 'mg-tone-secondary'), {
    '--mg-accent': 'var(--mg-secondary)',
    '--mg-accent-contrast': 'var(--mg-secondary-contrast, var(--mg-surface))',
  });
  assert.deepEqual(matchRule(rules, 'mg-tone-quinary'), {
    '--mg-accent': 'var(--mg-quinary)',
    '--mg-accent-contrast': 'var(--mg-quinary-contrast, var(--mg-text))',
  });
  assert.deepEqual(matchRule(rules, 'mg-bg-quinary'), {
    'background-color': 'var(--mg-quinary)',
  });
  assert.deepEqual(matchRule(rules, 'mg-border-quaternary'), {
    'border-color': 'var(--mg-quaternary)',
  });
  assert.deepEqual(matchRule(rules, 'mg-bg-surface-elevated'), {
    'background-color': 'var(--mg-surface-elevated)',
  });
  assert.deepEqual(matchRule(rules, 'mg-text-accent'), {
    color: 'var(--mg-accent)',
  });
  assert.deepEqual(matchRule(rules, 'mg-border-border-subtle'), {
    'border-color': 'var(--mg-border-subtle)',
  });
  assert.deepEqual(matchRule(rules, 'mg-text-sm'), {
    'font-size': 'calc(var(--mg-base-font-size) * 0.875)',
  });
  assert.deepEqual(matchRule(rules, 'mg-text-2xl'), {
    'font-size': 'calc(var(--mg-base-font-size) * 1.6)',
  });
  assert.deepEqual(matchRule(rules, 'mg-rounded-control'), {
    'border-radius': 'var(--mg-control-radius, var(--mg-radius))',
  });
  assert.deepEqual(matchRule(rules, 'mg-rounded-full'), {
    'border-radius': 'var(--mg-radius-full)',
  });
  assert.deepEqual(matchRule(rules, 'mg-z-max'), {
    'z-index': 'var(--mg-zindex-max)',
  });
  assert.deepEqual(matchRule(rules, 'mg-hidden'), {
    display: 'none',
  });
  assert.deepEqual(matchRule(rules, 'mg-font-bold'), {
    'font-weight': '700',
  });
  assert.deepEqual(matchRule(rules, 'mg-safe-bottom'), {
    'padding-bottom': 'env(safe-area-inset-bottom, 0)',
  });
});

test('custom prefix and shortcuts options work', () => {
  const custom = presetMgPlus({ prefix: 'ui-', shortcuts: false });
  assert.deepEqual(matchRule(custom.rules, 'ui-p-4'), {
    padding: 'calc(var(--mg-spacing, 0.4rem) * 4)',
  });
  assert.equal(matchRule(custom.rules, 'mg-p-4'), undefined);
  assert.equal(custom.shortcuts, undefined);

  const withShortcuts = presetMgPlus();
  assert.ok(withShortcuts.shortcuts?.['mg-stack']);
  assert.ok(withShortcuts.shortcuts?.['mg-sr-only']);
});
