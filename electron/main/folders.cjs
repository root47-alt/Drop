/** Where everything of this player lies on the disk. */
const { app } = require('electron');
const os = require('node:os');
const path = require('node:path');
const { studioFolder, gameFolder, demoFolder, isDemo } = require('../edition.cjs');
const { steamBuild } = require('../steam.cjs');

const studio = path.join(base(), studioFolder);
const root = path.join(studio, gameFolder);
const at = (file) => path.join(root, file);

module.exports = {
  root,
  /** Where a file of the game lies. */
  at,
  /** The saves of the free demo: the full game goes on with them. The demo itself has nobody to ask. */
  demoSaves: isDemo ? null : path.join(studio, demoFolder, 'saves'),
  /** Has to happen before anything else: Electron and Chromium begin to write at once. Chromium's own files stay away from the saves. */
  claim() {
    app.setPath('userData', root);
    app.setPath('sessionData', at('webdata'));
    app.setPath('crashDumps', at('crashes'));
  },
};

/** On Linux ~/.local/share: Steam Cloud has a name for that one, but none for ~/.config, where Electron would go. Tests (check.mjs) bring a folder of their own. */
function base() {
  if (!steamBuild && process.env.MGB_DATA) return process.env.MGB_DATA;
  if (process.platform === 'linux')
    return process.env.XDG_DATA_HOME || path.join(os.homedir(), '.local/share');
  return roaming();
}

/**
 * Windows cannot always name this folder: at some schools and offices it lies on another computer. Then the usual place is taken, and the first
 * test of writing (main.cjs) says what is wrong.
 */
function roaming() {
  try {
    return app.getPath('appData');
  } catch {
    return process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming');
  }
}
