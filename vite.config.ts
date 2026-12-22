import { defineConfig } from 'vite';
import fs from 'fs';
import legacy from '@vitejs/plugin-legacy';
import htmlIncludePlugin from './vite-plugin-html-include.ts';
import dotenv from 'dotenv';

dotenv.config();

const pkg = JSON.parse(
  fs.readFileSync(new URL('./package.json', import.meta.url), 'utf-8')
) as { version?: string };
const packageVersion =
  process.env.PACKAGE_VERSION || (pkg.version ? `v${pkg.version}` : '');

export default defineConfig({
  css: {
    preprocessorOptions: {
      scss: {
        api: 'modern-compiler',
        additionalData: `
          $package_version: "${packageVersion}";        
        `
      }
    }
  },
  plugins: [
    htmlIncludePlugin(),
    {
      name: 'html-transform',
      transformIndexHtml(html) {
        return html.replace(/\$PACKAGE_VERSION/g, packageVersion);
      }
    },
    legacy({
      targets: ['chrome >= 49', 'firefox >= 45', 'safari >= 10']
    })
  ],
  esbuild: {
    target: 'chrome66'
  },
  build: {
    target: 'chrome66',
    sourcemap: true
  }
});