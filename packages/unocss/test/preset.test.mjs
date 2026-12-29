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

test('dynamic spacing, sizing, tone, color, typography, and z-index rules resolve cleanly', () => {
  const { rules } = presetMgPlus();

  assert.deepEqual(matchRule(rules, 'mg-pad2'), { padding: '2rem' });
  assert.deepEqual(matchRule(rules, 'mg-pad-x1.5'), {
    'padding-left': '1.5rem',
    'padding-right': '1.5rem',
  });
  assert.deepEqual(matchRule(rules, 'mg-marg-t3'), { 'margin-top': '3rem' });
  assert.deepEqual(matchRule(rules, 'mg-marg-xauto'), {
    'margin-left': 'auto',
    'margin-right': 'auto',
  });
  assert.equal(matchRule(rules, 'mg-pad-auto'), undefined);

  assert.deepEqual(matchRule(rules, 'mg-gap2'), { gap: '2rem', '--mg-gap': '2rem' });
  assert.deepEqual(matchRule(rules, 'mg-row-gap1.5'), { 'row-gap': '1.5rem' });
  assert.deepEqual(matchRule(rules, 'mg-col-gap3'), { 'column-gap': '3rem' });

  assert.deepEqual(matchRule(rules, 'mg-max-h80vh'), { 'max-height': '80vh' });
  assert.deepEqual(matchRule(rules, 'mg-min-h100dvh'), { 'min-height': '100dvh' });
  assert.deepEqual(matchRule(rules, 'mg-w50p'), { width: '50%' });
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
  assert.deepEqual(matchRule(rules, 'mg-color-accent'), {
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
  assert.deepEqual(matchRule(rules, 'mg-radius-control'), {
    'border-radius': 'var(--mg-control-radius, var(--mg-radius))',
  });
  assert.deepEqual(matchRule(rules, 'mg-zmax'), {
    'z-index': 'var(--mg-zindex-max)',
  });
  assert.deepEqual(matchRule(rules, 'mg-safe-b'), {
    'padding-bottom': 'env(safe-area-inset-bottom, 0)',
  });
});

test('custom prefix and shortcuts options work', () => {
  const custom = presetMgPlus({ prefix: 'ui-', shortcuts: false });
  assert.deepEqual(matchRule(custom.rules, 'ui-pad4'), { padding: '4rem' });
  assert.equal(matchRule(custom.rules, 'mg-pad4'), undefined);
  assert.equal(custom.shortcuts, undefined);

  const withShortcuts = presetMgPlus();
  assert.ok(withShortcuts.shortcuts?.['mg-stack']);
  assert.ok(withShortcuts.shortcuts?.['mg-sr-only']);
});
