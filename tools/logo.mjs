/**
 * The name of the game as files, for the press and for whoever paints a cover: node tools/logo.mjs
 * Writes steam/store/art/logo/<name>.svg and .png (4440 px wide). The drawing itself lives in src/ui/logo.ts.
 */
import { writeFileSync } from 'node:fs';
import { LOGO, logo } from '../src/ui/logo.ts';
import { openBrowser } from './browser.mjs';

const FOLDER = new URL('../steam/store/art/logo/', import.meta.url).pathname;
const AIR = 60; // the antennae and the brush strokes reach a little beyond the drawing
const PIXELS_PER_UNIT = 3;
const PICTURES = {
  logo_lit: { lit: true, wire: false },
  logo_dark: { lit: false, wire: false },
  logo_on_its_wire: { lit: true, wire: true },
};

const width = LOGO.w + 2 * AIR;
const height = LOGO.h + 2 * AIR;

/** The drawing with air on all sides. */
function withAir(options) {
  const box = `viewBox="${-AIR} ${-AIR} ${width} ${height}" width="${width}" height="${height}"`;
  return logo(options).replace(/viewBox="[^"]*" width="\d+" height="\d+"/, box);
}

const browser = await openBrowser();
const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: PIXELS_PER_UNIT });

for (const [name, options] of Object.entries(PICTURES)) {
  const svg = withAir(options);
  writeFileSync(`${FOLDER}${name}.svg`, svg);
  await page.setContent(`<style>body { margin: 0 } svg { display: block }</style>${svg}`);
  await page.screenshot({ path: `${FOLDER}${name}.png`, omitBackground: true });
  console.log(name);
}
await browser.close();
