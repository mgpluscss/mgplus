import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import * as sass from 'sass';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pkgDir = path.resolve(__dirname, '..');
const coreDir = path.resolve(pkgDir, '../core');
const rootDir = path.resolve(pkgDir, '../..');

const coreDist = path.join(coreDir, 'dist');
const targetDist = path.join(pkgDir, 'dist');

if (!fs.existsSync(coreDist)) {
  throw new Error(
    `Missing @mgplus/core build output at ${coreDist}. Run "npm run build --workspace=@mgplus/core" first.`
  );
}

fs.rmSync(targetDist, { recursive: true, force: true });
fs.cpSync(coreDist, targetDist, { recursive: true });

// Preserve lean core stylesheet as mgplus-core.css
fs.copyFileSync(
  path.join(coreDist, 'mgplus.css'),
  path.join(targetDist, 'mgplus-core.css')
);

// Build batteries-included single-file full bundle (core + palettes + icons + print + utilities + grid-12)
const fullScssPath = path.join(coreDir, 'src/scss/full.scss');
const compiledFull = sass.compile(fullScssPath, {
  style: 'compressed',
  sourceMap: false,
});
const fullCssPath = path.join(targetDist, 'mgplus.css');
fs.writeFileSync(fullCssPath, compiledFull.css, 'utf-8');

const rawKb = (Buffer.byteLength(compiledFull.css) / 1024).toFixed(2);
const gzipKb = (zlib.gzipSync(Buffer.from(compiledFull.css), { level: 9 }).length / 1024).toFixed(2);

fs.copyFileSync(
  path.join(coreDir, 'src/tokens.json'),
  path.join(pkgDir, 'tokens.json')
);

for (const coreArtifact of ['components.json', 'llms.txt', 'SKILL.md']) {
  const srcPath = path.join(coreDir, coreArtifact);
  if (fs.existsSync(srcPath)) {
    fs.copyFileSync(srcPath, path.join(pkgDir, coreArtifact));
  }
}

// Keep demo site public/llms.txt synced with @mgplus/core/llms.txt
const publicDir = path.join(rootDir, 'public');
fs.mkdirSync(publicDir, { recursive: true });
fs.copyFileSync(path.join(coreDir, 'llms.txt'), path.join(publicDir, 'llms.txt'));

for (const metaFile of ['CHANGELOG.md', 'readme.md', 'LICENSE']) {
  const srcPath = path.join(rootDir, metaFile);
  if (fs.existsSync(srcPath)) {
    fs.copyFileSync(srcPath, path.join(pkgDir, metaFile));
  }
}

console.log(
  `Built mgplus all-in-one dist/mgplus.css (${rawKb} kB raw | ${gzipKb} kB gzip) + synced mgplus-core.css and artifacts`
);
