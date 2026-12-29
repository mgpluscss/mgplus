import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import postcss from 'postcss';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const coreDir = path.resolve(__dirname, '..');
const scssRoot = path.join(coreDir, 'src/scss');
const tokensPath = path.join(coreDir, 'src/tokens.json');
const pkgPath = path.join(coreDir, 'package.json');
const cssPath = path.join(coreDir, 'dist/mgplus.css');
const manifestOutPath = path.join(coreDir, 'components.json');
const llmsOutPath = path.join(coreDir, 'llms.txt');

const isCheckOnly = process.argv.includes('--check');

if (!fs.existsSync(cssPath)) {
  throw new Error(`Missing compiled CSS at ${cssPath}. Run Vite CSS build before build:manifest.`);
}

const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'));
const tokensJson = JSON.parse(fs.readFileSync(tokensPath, 'utf-8'));
const css = fs.readFileSync(cssPath, 'utf-8');
const root = postcss.parse(css);

// 1. Collect global :root tokens from compiled CSS so we distinguish global tokens vs component-local CSS vars
const rootTokens = new Set();
root.walkRules((rule) => {
  if (rule.selector === ':root') {
    rule.walkDecls(/^--mg-/, (decl) => {
      rootTokens.add(decl.prop);
    });
  }
});

// 2. Walk SCSS source files and parse // @component docblocks
function collectScssFiles(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectScssFiles(full));
    } else if (
      entry.isFile() &&
      entry.name.endsWith('.scss') &&
      !['utilities.scss', 'grid-12.scss', 'icons.scss', 'print.scss', 'palettes.scss', 'full.scss', '_generated-tokens.scss', 'mg-variables.scss'].includes(
        entry.name
      )
    ) {
      files.push(full);
    }
  }
  return files.sort();
}

function parseDocblocks(scssFiles) {
  const docs = new Map();

  for (const file of scssFiles) {
    const lines = fs.readFileSync(file, 'utf-8').split(/\r?\n/);
    let current = null;

    for (const rawLine of lines) {
      const m = rawLine.match(/^\s*\/\/\s*@(\w+)\s*(.*)$/);
      if (!m) {
        if (current && !rawLine.trim().startsWith('//')) {
          current = null;
        }
        continue;
      }

      const [, key, value] = m;
      const trimmed = value.trim();

      if (key === 'component') {
        current = {
          name: trimmed,
          tag: 'div',
          selector: `.mg-${trimmed}`,
          matchPrefix: null,
          tones: false,
          aria: undefined,
          slots: [],
          extraModifiers: [],
          description: '',
          template: '',
          source: path.relative(coreDir, file).replace(/\\/g, '/'),
        };
        docs.set(trimmed, current);
      } else if (current) {
        if (key === 'tag') current.tag = trimmed;
        else if (key === 'selector') current.selector = trimmed;
        else if (key === 'matchPrefix') current.matchPrefix = trimmed;
        else if (key === 'tones') current.tones = trimmed === 'true';
        else if (key === 'description') current.description = trimmed;
        else if (key === 'template') current.template = trimmed;
        else if (key === 'slots') {
          current.slots = trimmed
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
        } else if (key === 'extraModifiers') {
          current.extraModifiers = trimmed
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
        } else if (key === 'aria') {
          const ariaObj = {};
          for (const pair of trimmed.matchAll(/([\w-]+)=["']([^"']+)["']/g)) {
            ariaObj[pair[1]] = pair[2] === 'true' ? true : pair[2];
          }
          if (Object.keys(ariaObj).length > 0) current.aria = ariaObj;
        }
      }
    }
  }

  return docs;
}

const docs = parseDocblocks(collectScssFiles(scssRoot));

// 3. Auto-discover any undocumented .mg-<component> base classes in compiled core CSS
const NON_COMPONENT_BASES = new Set([
  'theme-dark',
  'theme-light',
  'hidden-dark',
  'hidden-light',
  'print-only',
  'print-hidden',
  'avoid-break',
  'page-break-before',
  'page-break-after',
  'sr-only',
  'flex',
  'flex-nowrap',
  'row',
  'col',
  'col-auto',
  'cols-1',
  'cols-2',
  'cols-3',
  'cols-4',
  'cols-6',
  'cols-12',
  'col-span-full',
  'col-span-2',
  'col-span-3',
  'col-span-4',
  'col-span-6',
  'row-span-2',
  'row-span-3',
  'container-fluid',
  'container-inline',
  'dialog',
  'tooltip',
  'loader',
  'label',
  'icon-dropdown',
  'icon-collapse',
  'icon-nav',
]);

const documentedSelectors = new Set(
  [...docs.values()].flatMap((d) => [d.selector, d.matchPrefix].filter(Boolean))
);

root.walkRules((rule) => {
  if (rule.parent?.type === 'atrule' && rule.parent.name === 'media' && rule.parent.params === 'print') {
    return;
  }
  for (const m of rule.selector.matchAll(/\.mg-([a-z][a-z0-9-]*)\b/g)) {
    const rawName = m[1];
    if (rawName.includes('--')) continue;
    if (NON_COMPONENT_BASES.has(rawName)) continue;
    const sel = `.mg-${rawName}`;
    if (!documentedSelectors.has(sel) && !docs.has(rawName)) {
      docs.set(rawName, {
        name: rawName,
        tag: 'div',
        selector: sel,
        matchPrefix: null,
        tones: false,
        aria: undefined,
        slots: [],
        extraModifiers: [],
        description: `Auto-discovered ${sel} component`,
        template: `<div class="mg-${rawName}">...</div>`,
        source: 'dist/mgplus.css',
      });
      documentedSelectors.add(sel);
    }
  }
});

// Internal transient state classes or legacy sub-slot aliases excluded from public modifier lists
const INTERNAL_OR_LEGACY_MODIFIERS = new Set([
  '.mg-modal--closing',
  '.mg-tabs--item',
  '.mg-tabs--radio',
  '.mg-tabs--content',
]);

const KNOWN_STATES = [
  '[open]',
  ':disabled',
  '[aria-busy="true"]',
  '[aria-busy=true]',
  '[aria-invalid="true"]',
  '[aria-invalid=true]',
  ':user-invalid',
  '[aria-current="page"]',
  '[aria-current=page]',
  '[aria-current="step"]',
  '[aria-current=step]',
  '[aria-selected="true"]',
  '[aria-selected=true]',
  '[data-state="done"]',
  '[data-state=done]',
  '[data-state="current"]',
  '[data-state=current]',
  ':checked',
  '[popover]',
];

function normalizeStateLabel(state) {
  return state.replace(/=([a-z-]+)\]/i, '="$1"]');
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// 4. Extract live modifiers, slots, states, global tokens, and local CSS variables from PostCSS AST
const UNIVERSAL_TONES = [
  'primary',
  'secondary',
  'tertiary',
  'quaternary',
  'quinary',
  'success',
  'warning',
  'danger',
  'info',
  'neutral',
];
const components = [];

for (const doc of [...docs.values()].sort((a, b) => a.name.localeCompare(b.name))) {
  const prefix =
    doc.matchPrefix || (doc.selector.startsWith('.') ? doc.selector : `.mg-${doc.name}`);
  const prefixEsc = escapeRegExp(prefix);
  const bemRegex = new RegExp(`${prefixEsc}--([a-z0-9-]+)\\b`, 'g');
  const explicitSlotSet = new Set(doc.slots);

  const discoveredModifiers = new Set();
  const discoveredSlots = new Set(doc.slots.filter((s) => !s.startsWith('.') || css.includes(s)));
  const discoveredStates = new Set();
  const consumedRootTokens = new Set();
  const localVars = new Set();

  root.walkRules((rule) => {
    // Skip @media print root overrides
    if (rule.parent?.type === 'atrule' && rule.parent.name === 'media' && rule.parent.params === 'print') {
      return;
    }

    const selectors = rule.selectors || [rule.selector];
    const matchesComponent = selectors.some((sel) => {
      if (sel.includes(prefix)) return true;
      if (!doc.selector.startsWith('.')) {
        // Element-based component (e.g. table, select, input[type="range"])
        const normalizedSel = sel.replace(/"/g, '');
        const normalizedTarget = doc.selector.replace(/"/g, '');
        const elemRegex = new RegExp(`(^|[\\s>+~(])${escapeRegExp(normalizedTarget)}($|[\\s>+~.:\\[,)])`);
        return elemRegex.test(normalizedSel);
      }
      return false;
    });

    if (!matchesComponent) return;

    // Extract BEM --* classes and classify modifier vs descendant slot
    for (const sel of selectors) {
      for (const m of sel.matchAll(bemRegex)) {
        const fullClass = `${prefix}--${m[1]}`;
        if (INTERNAL_OR_LEGACY_MODIFIERS.has(fullClass)) continue;

        const descendantPattern = new RegExp(`${prefixEsc}[^,]*[\\s>+]${escapeRegExp(fullClass)}\\b`);
        if (explicitSlotSet.has(fullClass) || descendantPattern.test(sel)) {
          discoveredSlots.add(fullClass);
        } else {
          discoveredModifiers.add(fullClass);
        }
      }

      for (const st of KNOWN_STATES) {
        if (sel.includes(st)) {
          discoveredStates.add(normalizeStateLabel(st));
        }
      }
    }

    // Extract referenced & declared --mg-* CSS variables in matching rules
    rule.walkDecls((decl) => {
      if (decl.prop.startsWith('--mg-')) {
        if (rootTokens.has(decl.prop)) consumedRootTokens.add(decl.prop);
        else localVars.add(decl.prop);
      }
      for (const vm of decl.value.matchAll(/var\(\s*(--mg-[a-z0-9-]+)/g)) {
        const varName = vm[1];
        if (rootTokens.has(varName)) consumedRootTokens.add(varName);
        else localVars.add(varName);
      }
    });
  });

  // Remove any class from modifiers if it was also identified as a descendant slot
  for (const sl of discoveredSlots) {
    discoveredModifiers.delete(sl);
  }

  for (const extraMod of doc.extraModifiers) {
    if (css.includes(extraMod)) {
      discoveredModifiers.add(extraMod);
    }
  }

  const entry = {
    name: doc.name,
    tag: doc.tag,
    selector: doc.selector,
    description: doc.description,
    modifiers: [...discoveredModifiers].sort(),
  };

  if (discoveredSlots.size > 0) {
    entry.slots = [...discoveredSlots];
  }
  if (doc.tones) {
    entry.tones = UNIVERSAL_TONES;
  }
  if (discoveredStates.size > 0) {
    entry.states = [...discoveredStates].sort();
  }
  if (doc.aria) {
    entry.aria = doc.aria;
  }
  entry.tokens = [...consumedRootTokens].sort();
  if (localVars.size > 0) {
    entry.localVars = [...localVars].sort();
  }
  if (doc.template) {
    entry.template = doc.template;
  }

  components.push(entry);
}

const manifest = {
  $schema: 'https://mgpluscss.com/schemas/components.v2.json',
  version: pkg.version,
  generatedFrom: '@mgplus/core PostCSS AST + SCSS @component metadata',
  globals: {
    tones: UNIVERSAL_TONES,
    toneGrammar:
      "Apply [data-tone='<tone>'] on any element/container or .mg-<component>--<tone> on any component to scope --mg-accent.",
    sizes: ['sm', 'lg'],
    sizeGrammar:
      "Apply [data-size='sm|lg'] on any container to cascade control sizing, or .mg-<component>--sm / .mg-<component>--lg directly.",
  },
  components,
};

// 5. Auto-generate llms.txt from tokens.json + extracted component contracts
const c = tokensJson.color;
const light = c.semantic.light;
const dark = c.semantic.dark;
const d = tokensJson.dimension;

const componentLines = components.map((comp) => {
  const mods = comp.modifiers.length ? ` | modifiers: \`${comp.modifiers.join('`, `')}\`` : '';
  const slots = comp.slots?.length ? ` | slots: \`${comp.slots.join('`, `')}\`` : '';
  const tones = comp.tones ? ' | tones: `primary..neutral`' : '';
  const tpl = comp.template ? `\n  Template: \`${comp.template}\`` : '';
  return `- **${comp.name}** (\`<${comp.tag}>\` / \`${comp.selector}\`): ${comp.description}${mods}${slots}${tones}${tpl}`;
});

const llmsTxt = `# MgPlus v${pkg.version}

> Agentic-first micro CSS library built on zero-JS native HTML5 primitives, orthogonal tone/surface/size modifiers, composable layout primitives, and adaptive \`light-dark()\` semantic tokens.
> Auto-generated on build from \`tokens.json\`, SCSS \`@component\` metadata, and compiled \`dist/mgplus.css\`.

## Packages & Entrypoints

- \`@mgplus/core/css\`: Lean semantic core (< 10.5 kB gzip) — tokens, base, 28 components, composable layout (\`.mg-container\`, \`.mg-stack\`, \`.mg-cluster\`, \`.mg-grid\`), and \`.mg-icon\` wrapper.
- \`@mgplus/core/icons.css\`, \`@mgplus/core/print.css\`, \`@mgplus/core/utilities.css\`, \`@mgplus/core/grid-12.css\`: Modular opt-in stylesheets.
- \`@mgplus/core/palettes.css\`: Opt-in named color palettes (\`data-palette="catppuccin|dracula|tokyo-night|nord|one-dark|github|rose-pine|solarized|night-owl|oled|pop|paper|phosphor"\` + Catppuccin/Rosé Pine flavor pins), orthogonal to \`data-theme="light|dark|auto"\`.
- \`mgplus/css\` (\`dist/mgplus.css\`): Batteries-included single-file CDN bundle (core + icons + print + utilities + 12-column grid); \`mgplus/core.css\` exposes the lean core.
- \`@mgplus/unocss\`: Official UnoCSS preset wired to \`@mgplus/core\` semantic CSS custom properties.
- \`@mgplus/ark/css\`: Drop-in CSS attribute adapters (\`[data-scope][data-part]\`) for Ark UI / Zag.js headless primitives.
- \`@mgplus/core/tokens\` & \`@mgplus/core/components.json\`: W3C DTCG design tokens and auto-generated machine-readable component manifest.
- \`@mgplus/core\` (\`registerCompat()\`, \`applyTheme()\`): Optional legacy browser runtime (Firefox 50+, Chrome 66+, Safari 14+).

## Semantic Design Tokens

| Token | Default (Light / Dark) | Purpose |
| --- | --- | --- |
| \`--mg-primary\` | \`${c.primary.$value}\` | Brand primary color |
| \`--mg-secondary\` .. \`--mg-quinary\` | \`var(--mg-text)\` / \`var(--mg-text-muted)\` / \`var(--mg-border)\` / \`var(--mg-surface-subtle)\` | Mapped brand accent scale (adapts automatically to active theme & palette) |
| \`--mg-accent\` | \`var(--mg-primary)\` | Active scoped accent consumed by all components |
| \`--mg-accent-contrast\` | \`${c.accentContrast.$value}\` | Foreground text on solid \`--mg-accent\` fills |
| \`--mg-success\` / \`--mg-warning\` / \`--mg-danger\` / \`--mg-info\` | \`${c.success.$value}\` / \`${c.warning.$value}\` / \`${c.danger.$value}\` / \`${c.info.$value}\` | Status intent colors |
| \`--mg-surface\` | \`${light.surface.$value}\` / \`${dark.surface.$value}\` | Page background surface |
| \`--mg-surface-subtle\` | \`${light.surfaceSubtle.$value}\` / \`${dark.surfaceSubtle.$value}\` | Subtle secondary / hover / striped surface |
| \`--mg-surface-elevated\` | \`${light.surfaceElevated.$value}\` / \`${dark.surfaceElevated.$value}\` | Elevated card, modal, dropdown, popover surface |
| \`--mg-text\` / \`--mg-text-muted\` | \`${light.text.$value}\`..\`${dark.text.$value}\` / \`${light.textMuted.$value}\`..\`${dark.textMuted.$value}\` | Primary and secondary text |
| \`--mg-border\` / \`--mg-border-subtle\` | \`${light.border.$value}\`..\`${dark.border.$value}\` / \`${light.borderSubtle.$value}\`..\`${dark.borderSubtle.$value}\` | Interactive control border and subtle divider |
| \`--mg-radius\` | \`${d.radius.base.$value}\` | Master radius (\`--mg-control-radius\` & \`--mg-input-radius\` override independently) |
| \`--mg-control-height\` (\`-sm\` / \`-lg\`) | \`${d.control.height.$value}\` (\`${d.control.heightSm.$value}\` / \`${d.control.heightLg.$value}\`) | Control height scale |
| \`--mg-gap\` / \`--mg-container-max\` | \`${d.spacing.gap.$value}\` / \`${d.spacing.containerMax.$value}\` | Layout gap and container max-width |
| \`--mg-font-sans\` / \`--mg-font-mono\` | System UI sans / mono | Font stacks |
| \`--mg-shadow-sm\` / \`--mg-shadow\` / \`--mg-shadow-lg\` | Elevation shadows | Control, card, and overlay elevation |

## Orthogonal Modifier Grammar

1. **Tone:** \`data-tone="primary|secondary|tertiary|quaternary|quinary|success|warning|danger|info|neutral"\` on any element/container OR \`.mg-<component>--<tone>\` scopes \`--mg-accent\`.
2. **Surface:** \`--outline\`, \`--soft\`, \`--ghost\`, \`--flat\` (per component contract below).
3. **Size:** \`data-size="sm|lg"\` on any container OR \`.mg-<component>--sm\` / \`.mg-<component>--lg\`.

## Component Contracts (${components.length} Auto-Extracted Components)

${componentLines.join('\n')}
`;

const nextManifestStr = `${JSON.stringify(manifest, null, 2)}\n`;

if (isCheckOnly) {
  const currentManifest = fs.existsSync(manifestOutPath)
    ? fs.readFileSync(manifestOutPath, 'utf-8')
    : '';
  const currentLlms = fs.existsSync(llmsOutPath) ? fs.readFileSync(llmsOutPath, 'utf-8') : '';

  if (currentManifest !== nextManifestStr) {
    throw new Error(
      'components.json is out of sync with compiled CSS/SCSS contracts. Run "npm run build:manifest --workspace=@mgplus/core".'
    );
  }
  if (currentLlms !== llmsTxt) {
    throw new Error(
      'llms.txt is out of sync with tokens.json / components.json. Run "npm run build:manifest --workspace=@mgplus/core".'
    );
  }
  console.log(
    `Verified ${components.length} auto-extracted component contracts in components.json and llms.txt (zero drift)`
  );
} else {
  fs.writeFileSync(manifestOutPath, nextManifestStr, 'utf-8');
  fs.writeFileSync(llmsOutPath, llmsTxt, 'utf-8');
  console.log(
    `Auto-generated components.json and llms.txt (${components.length} components extracted from PostCSS AST)`
  );
}
