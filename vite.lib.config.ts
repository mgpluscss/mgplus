import { defineConfig } from 'vite';
import fs from 'fs';
import { resolve } from 'path';
import dts from 'vite-plugin-dts';
import stylelint from 'vite-plugin-stylelint';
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
  build: {
    lib: {
      entry: resolve(__dirname, 'src/mgplus.ts'),
      name: 'mgplusPlugins',
      fileName: 'mgplus-vanilla',
      formats: ['es', 'umd'],
    },
    sourcemap: false,
    cssCodeSplit: true,
    // rollupOptions: {
    //   plugins: [
    //     require('rollup-plugin-postcss')({
    //       plugins: [
    //         require('autoprefixer')()
    //       ]
    //     })
    //   ]
    // }
  },
  plugins: [
    dts({
      tsconfigPath: './tsconfig.lib.json',
      include: ['src/**/*.ts'],
      outDir: 'dist/types'
    }),
    stylelint({
      include: ['src/scss/*.scss']
    })
  ],
});