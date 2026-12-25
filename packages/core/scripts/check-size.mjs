import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const coreDir = path.resolve(__dirname, '..');
const cssPath = path.join(coreDir, 'dist/mgplus.css');
const MAX_GZIP_BYTES = 11 * 1024; // 11 kB gzip regression budget for full core CSS (down from 16.38 kB in v1.6.0)

if (!fs.existsSync(cssPath)) {
  throw new Error(`Missing compiled core CSS at ${cssPath}`);
}

const raw = fs.readFileSync(cssPath);
const gzipped = zlib.gzipSync(raw, { level: 9 });
const kb = (gzipped.length / 1024).toFixed(2);
const rawKb = (raw.length / 1024).toFixed(2);

console.log(`@mgplus/core dist/mgplus.css: ${rawKb} kB raw | ${kb} kB gzip (budget: 11.00 kB)`);

if (gzipped.length > MAX_GZIP_BYTES) {
  throw new Error(
    `@mgplus/core dist/mgplus.css exceeded 11 kB gzip budget: ${kb} kB (${gzipped.length} bytes > ${MAX_GZIP_BYTES} bytes)`
  );
}
