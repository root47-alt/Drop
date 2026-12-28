/**
 * Writes the files that Steam wants, out of what the game already knows. Nothing in them is typed twice.
 *
 *   npm run steam:files
 *
 *   app_build.vdf, depot_build_*.vdf   what is uploaded (upload.bat, upload.sh)     from electron/config.cjs. With _demo: the same for the free demo
 *   achievements/                      two tables for the import, one to read       from src/content/achievements.ts
 *   controller_config/                 what the buttons of a pad do, Steam Input    from LAYOUT in src/engine/steam.ts and src/content/pad.ts
 *
 * Run it when one of these has changed or when the game has learned a language, and commit the result. tests/desktop/steam.test.ts notices when somebody forgot.
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config as names } from '../electron/names.mjs';
import { definitions, table, translations } from './files/achievements.mjs';
import { howManyTexts, languages, waiting } from './files/languages.mjs';
import { listOfPads, padLayouts } from './files/pads.mjs';
import { uploadLists } from './files/upload.mjs';

export { languages, waiting };

const config = names();
const demo = createRequire(import.meta.url)('../electron/edition.cjs').of(config, true); // after names() has looked at the file

/** Path inside steam/ and what stands in it. */
export const files = () => ({
  ...uploadLists(config),
  ...uploadLists(demo),
  'achievements/achievements-definitions.csv': definitions(config),
  'achievements/achievements-localization.csv': translations(config),
  'achievements/achievements.md': table(config),
  'controller_config/actions.vdf': listOfPads(),
  ...padLayouts(config),
});

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  for (const [file, text] of Object.entries(files())) writeIfChanged(file, text);
  sayWhatIsMissing();
}

function writeIfChanged(file, text) {
  const place = path.join(import.meta.dirname, file);
  const before = fs.existsSync(place) ? fs.readFileSync(place, 'utf8') : null;
  if (before === text) return;
  fs.mkdirSync(path.dirname(place), { recursive: true });
  fs.writeFileSync(place, text);
  console.log(before === null ? 'new      ' : 'changed  ', `steam/${file}`);
}

function sayWhatIsMissing() {
  for (const [language, missing] of Object.entries(waiting))
    console.log(`left out: ${language}, ${missing} of ${howManyTexts} texts have no translation yet`);
  console.log(aboutTheNumbers());
}

/** 480 is a test game by Valve that everybody may use. */
function aboutTheNumbers() {
  if (config.appId === 480)
    return 'Still with the test number 480: put your AppID into electron/config.cjs before the upload.';
  if (demo.appId === 480) return `For AppID ${config.appId}. The demo has no number of its own yet.`;
  return `For AppID ${config.appId}, demo ${demo.appId}.`;
}
