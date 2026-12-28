/** game.log: what happened, for whoever has to find out why something does not work. */
const { app } = require('electron');
const fs = require('node:fs');
const { at } = require('./folders.cjs');

/** In characters. */
const FULL = 1e6;

exports.log = (...parts) => {
  const words = parts.map((part) => (typeof part === 'string' ? part : JSON.stringify(part)));
  const line = `${new Date().toISOString()} ${words.join(' ')}\n`;
  try {
    fs.appendFileSync(at('game.log'), line);
  } catch {
    /* no log is no reason to stop */
  }
  if (!app.isPackaged) process.stdout.write(line);
};

/** The log before this one is kept, older ones are not. */
exports.beginNewLogIfFull = () => {
  try {
    if (fs.statSync(at('game.log')).size > FULL) fs.renameSync(at('game.log'), at('game.old.log'));
  } catch {
    /* there is none yet */
  }
};
