import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const coreDir = path.resolve(__dirname, '..');
const manifestPath = path.join(coreDir, 'components.json');
const cssPath = path.join(coreDir, 'dist/mgplus.css');

if (!fs.existsSync(cssPath)) {
  throw new Error(`Missing compiled CSS at ${cssPath}`);
}

const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
const css = fs.readFileSync(cssPath, 'utf-8');
const missing = [];

for (const comp of manifest.components) {
  const selectors = [comp.selector, ...(comp.modifiers || []), ...(comp.slots || [])];
  for (const sel of selectors) {
    if (!sel.startsWith('.')) continue;
    if (!css.includes(sel)) {
      missing.push(`${comp.name}: ${sel}`);
    }
  }
}

if (missing.length > 0) {
  throw new Error(
    `components.json validation failed — selectors missing from dist/mgplus.css:\n  - ${missing.join('\n  - ')}`
  );
}

console.log(
  `Validated ${manifest.components.length} components in components.json against dist/mgplus.css`
);
