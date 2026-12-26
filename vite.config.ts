import { defineConfig } from 'vite';

/** `base: './'` so that the same build runs from a folder, inside Electron and on a web page. */
export default defineConfig({
  base: './',
  build: { target: 'es2022', assetsInlineLimit: 0, chunkSizeWarningLimit: 2000 },
  server: { hmr: process.env.NOHMR ? false : undefined },
});
