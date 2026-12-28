/** LICENSES.txt: everything in the package that somebody else has made, and the terms under which we may use it. */
import fs from 'node:fs';
import { config, from, game, platform } from './command.mjs';

const RULE = '='.repeat(100);

/** The whole text of the file. */
export const licences = () =>
  parts()
    .map(([name, text]) => `${RULE}\n${name}\n${RULE}\n\n${text}\n`)
    .join('\n');

function parts() {
  return [
    [
      config.game,
      `${config.copyright}. All rights reserved.\nThe parts below belong to other people, who let everybody use them under these terms.`,
    ],
    ['Electron', read('node_modules/electron/LICENSE')],
    ['Chromium and everything inside it', 'See the file LICENSES.chromium.html in this folder.'],
    ['steamworks.js', read('node_modules/steamworks.js/LICENSE')],
    [
      'Steamworks SDK',
      'The Steam library that comes with this game (steam_api64.dll, libsteam_api.so or libsteam_api.dylib) is property of Valve Corporation, which allows games to ship it.',
    ],
    ...(platform === 'win32' ? [['koffi', read('node_modules/koffi/LICENSE.txt')]] : []),
    ...wholeFonts(),
    ...cutFonts(),
    ['Sound and music', read('public/audio/LICENSES.txt')],
  ];
}

const read = (file) => fs.readFileSync(from(file), 'utf8').trim();

/** The ones from npm. Only those that the game has really taken along. */
function wholeFonts() {
  const inTheGame = fs.readdirSync(from(game, 'assets')).join();
  return fs
    .readdirSync(from('node_modules/@fontsource'))
    .filter((font) => inTheGame.includes(font))
    .map((font) => [`Font: ${font}`, read(`node_modules/@fontsource/${font}/LICENSE`)]);
}

/** The ones that tools/fonts.mjs has cut down to our signs. */
function cutFonts() {
  const folder = 'src/ui/fonts/licences';
  return fs
    .readdirSync(from(folder))
    .sort()
    .map((file) => [
      `Font: ${file.replace('.txt', '')} (only the signs that this game needs)`,
      read(`${folder}/${file}`),
    ]);
}
