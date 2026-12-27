import { defineConfig } from 'vite';
import { demo } from './tools/demo.ts';

/** `base: './'` so that the same build runs from a folder, inside Electron and on a web page. `--mode demo` makes the free demo (tools/demo.ts). */
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: mode === 'demo' ? [demo()] : [],
  build: { target: 'es2022', assetsInlineLimit: 0, chunkSizeWarningLimit: 2000, outDir: mode === 'demo' ? 'dist-demo' : 'dist' },
  server: { hmr: process.env.NOHMR ? false : undefined },
}));
