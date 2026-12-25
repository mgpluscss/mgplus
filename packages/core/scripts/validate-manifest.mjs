import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const buildManifestScript = path.join(__dirname, 'build-manifest.mjs');

// Runs selector/token existence check AND verifies components.json + llms.txt have zero drift against compiled dist/mgplus.css
execFileSync(process.execPath, [buildManifestScript, '--check'], { stdio: 'inherit' });
