import { defineConfig } from 'vite';
import fs from 'fs';
import { resolve } from 'path';
import dts from 'vite-plugin-dts';
import stylelint from 'vite-plugin-stylelint';
import dotenv from 'dotenv';

dotenv.config({ path: resolve(__dirname, '../../.env') });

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
  esbuild: {
    target: 'chrome66'
  },
  build: {
    target: 'chrome66',
    lib: {
      entry: resolve(__dirname, 'src/mgplus.ts'),
      name: 'mgplusPlugins',
      fileName: 'mgplus-vanilla',
      formats: ['es', 'umd'],
    },
    sourcemap: false,
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        assetFileNames: (assetInfo) =>
          assetInfo.name?.endsWith('.css') ? 'mgplus.css' : '[name][extname]',
      },
    },
  },
  plugins: [
    dts({
      tsconfigPath: resolve(__dirname, 'tsconfig.json'),
      entryRoot: resolve(__dirname, 'src'),
      include: [resolve(__dirname, 'src/**/*.ts')],
      outDir: resolve(__dirname, 'dist/types')
    }),
    stylelint({
      include: ['src/scss/*.scss']
    })
  ],
});
