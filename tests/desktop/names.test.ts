/** The file with the names and numbers (electron/config.cjs), whoever checks it (names.mjs), and what the demo makes of it (edition.cjs). */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { newFolder, project, read } from './disk.ts';
import { config, edition } from './parts.ts';

/** What is wrong: a line in config.cjs, and a sentence. */
type Slip = [line: number, sentence: string];
/** Node itself has to open this one: Vite would turn it into something else. */
const names = (await import(
  /* @vite-ignore */ new URL('../../electron/names.mjs', import.meta.url).href
)) as {
  wrong(config: object, forSteam?: boolean, text?: string, demo?: boolean): Slip[];
  slip(text: string, stack: string): Slip;
};

/** Somebody has filled in everything. */
const mine = {
  ...config,
  studio: "Moth's Den",
  studioFolder: 'MothsDen',
  appId: 3123450,
  upload: ['win32'],
  depots: { win32: 3123451, linux: 482, darwin: 483 },
};

describe('the file with the names and numbers', () => {
  /** All sentences about it, if this is different. */
  const says = (change: object, forSteam = true): string =>
    names
      .wrong({ ...mine, ...change }, forSteam)
      .map(([, sentence]) => sentence)
      .join(' ');

  it('as it is, it is good enough to try the game out', () => {
    expect(names.wrong(config)).toEqual([]);
    expect(says({})).toBe('');
  });

  it('what does not work is said in words', () => {
    expect(says({ appId: '3123450' })).toContain('without quotes');
    expect(says({ appId: 480 })).toContain('test number 480');
    expect(says({ depots: { win32: 481 } })).toContain('test game');
    expect(says({ depots: { win32: 3123450 } })).toContain('is the AppID');
    expect(says({ studioFolder: "Moth's Den" })).toContain('only have the letters');
    expect(says({ studioFolder: 'StudioName' })).toContain('can never change again');
    expect(says({ studioFolder: 'StudioName' }, false)).toBe('');
    expect(says({ upload: [] })).toContain('win32');
  });

  it('the names that must never change have no letters that a folder may not have', () => {
    for (const name of [config.studioFolder, config.gameFolder, config.exe])
      expect(name).toMatch(/^[A-Za-z0-9]+$/);
  });

  it('a slip of the pen is found by its line', () => {
    const curly = "module.exports = {\n  // it's fine\n  studio: \u2018Moth\u2019,\n};";
    expect(names.slip(curly, 'config.cjs:3')).toEqual([3, expect.stringContaining('curly')]);
    const apostrophe = "module.exports = {\n  studio: 'Moth's Den',\n};";
    expect(names.slip(apostrophe, '/x/config.cjs:2\n  studio')).toEqual([
      2,
      expect.stringContaining('apostrophe'),
    ]);
  });

  it('and the program itself says so, also when the file does not even open', () => {
    const says = programWithItsOwnConfig();
    expect(says('\u2018Moth\u2019')).toMatch(/^electron\/config\.cjs, line 2: .*curly/);
    expect(says("'Moth's Den'")).toMatch(/^electron\/config\.cjs, line 2: .*apostrophe/);
    expect(says("''")).toMatch(/^electron\/config\.cjs, line 2: studio is empty\./);
  });
});

/** Returns a function: this stands behind `studio:`, what does `node electron/names.mjs` say? */
function programWithItsOwnConfig(): (studio: string) => string {
  const copy = newFolder();
  const write = (file: string, text: string): void => fs.writeFileSync(path.join(copy, file), text);
  fs.mkdirSync(path.join(copy, 'electron'));
  write('package.json', '{}');
  for (const file of ['electron/names.mjs', 'electron/edition.cjs'])
    write(file, read(path.join(project, file)));
  return (studio) => {
    write('electron/config.cjs', `module.exports = {\n  studio: ${studio},\n};`);
    const program = path.join(copy, 'electron/names.mjs');
    // On GitHub it speaks another way: there the words have to end up on the page of the run.
    const env = { ...process.env, GITHUB_ACTIONS: '' };
    return spawnSync(process.execPath, [program], { encoding: 'utf8', env }).stderr;
  };
}

describe('the free demo', () => {
  it('is a program of its own: own number, own folder, own name, and its button leads to the game', () => {
    const numbers = { appId: 3123460, depots: { win32: 3123461 } };
    const game = edition.of(config, false);
    const demo = edition.of({ ...config, appId: 3123450, demo: numbers }, true);
    expect([demo.appId, demo.store, demo.depots.win32]).toEqual([3123460, 3123450, 3123461]);
    for (const name of ['game', 'gameFolder', 'exe'] as const) expect(demo[name]).not.toBe(game[name]);
    expect(demo.studioFolder).toBe(game.studioFolder);
    expect([game.isDemo, game.store]).toEqual([false, config.appId]);
  });

  it('its numbers are only asked for when the demo is made', () => {
    const says = (demo: object): string =>
      names
        .wrong({ ...mine, demo }, true, '', true)
        .map(([, sentence]) => sentence)
        .join(' ');
    const good = { appId: 3123460, depots: { win32: 3123461 } };
    expect(names.wrong({ ...mine, demo: undefined }, true)).toEqual([]);
    expect(says(good)).toBe('');
    expect(names.wrong(config, false, '', true)).toEqual([]);
    expect(says({ ...good, appId: 480 })).toContain('test number 480');
    expect(says({ ...good, appId: '1' })).toContain('without quotes');
    expect(says({ ...good, appId: mine.appId })).toContain('app of its own');
    expect(says({ ...good, depots: { win32: 484 } })).toContain('test game');
    expect(says({})).toContain('has to be a number');
  });
});
