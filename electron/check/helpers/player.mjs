/** Made-up players. Everybody has a folder of their own for saves, settings and the log: real ones are never touched. */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { config } from './command.mjs';

/** Where all of them live, as long as the checks run. */
export const work = fs.mkdtempSync(path.join(os.tmpdir(), 'mgb-check-'));

export function player(name) {
  const home = path.join(work, name);
  const root = path.join(home, config.studioFolder, config.gameFolder);
  const at = (file) => path.join(root, file);
  return {
    /** With this the program goes to this player's folder (../../main/folders.cjs). */
    env: { MGB_DATA: home },
    root,
    at,
    log: () => read(at('game.log')),
  };
}

/** The variables of a program that Steam has started, as ../../steam.cjs pretends it for a test. */
export const steam = (answers) => ({
  MGB_FAKE_STEAM: JSON.stringify({ user: '76561190000000001', ...answers }),
});

/** Empty if there is no such file. */
export function read(file) {
  try {
    return fs.readFileSync(file, 'utf8');
  } catch {
    return '';
  }
}

export const pageErrors = (who) =>
  who
    .log()
    .split('\n')
    .filter((line) => / page error /.test(line));

export function removePlayers() {
  try {
    fs.rmSync(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  } catch {
    /* Windows still holds a file: it is in the temporary folder */
  }
}
