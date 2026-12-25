import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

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

fs.copyFileSync(
  path.join(coreDir, 'src/tokens.json'),
  path.join(pkgDir, 'tokens.json')
);

for (const metaFile of ['CHANGELOG.md', 'readme.md', 'LICENSE']) {
  const srcPath = path.join(rootDir, metaFile);
  if (fs.existsSync(srcPath)) {
    fs.copyFileSync(srcPath, path.join(pkgDir, metaFile));
  }
}

console.log('Synced @mgplus/core artifacts into packages/mgplus/dist');
