import { defineConfig } from 'vitest/config';
import { demo } from './tools/demo.ts';

/**
 * `base: './'` so that the same build runs from a folder, inside Electron and on a web page. `--mode demo` makes the free
 * demo (tools/demo.ts). `--mode film` is the game in front of the camera (tools/trailer/): a page that is being filmed
 * must not load again because somebody saves a file.
 */
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: mode === 'demo' ? [demo()] : [],
  build: {
    target: 'es2022',
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 2000,
    outDir: mode === 'demo' ? 'dist-demo' : 'dist',
  },
  server: { hmr: mode === 'film' ? false : undefined },
  // Some tests play thousands of rounds. On a busy computer that takes longer than the usual five seconds.
  test: { testTimeout: 60_000 },
}));
