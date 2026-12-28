/** settings.json: what belongs to this computer, not to the player, and so not to the cloud. A Deck and a PC want different windows. */
const fs = require('node:fs');
const { put } = require('../saves.cjs');
const { at } = require('./folders.cjs');
const { log } = require('./log.cjs');

const settings = {
  /** Full screen. */
  full: true,
  /** Who played here last with Steam: whose saves are shown on a day without it. */
  account: null,
  // The careful start after one that went wrong: ../starts.cjs
  starts: 0,
  spared: false,
  careful: '',
};
exports.settings = settings;

exports.readSettings = () => {
  try {
    Object.assign(settings, JSON.parse(fs.readFileSync(at('settings.json'), 'utf8')));
  } catch {
    /* first start */
  }
};

exports.keepSettings = () => {
  try {
    put(at('settings.json'), JSON.stringify(settings));
  } catch (e) {
    log('settings', String(e));
  }
};
