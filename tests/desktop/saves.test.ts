/** The save files: electron/saves.cjs. */
import fs from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { newFolder, read } from './disk.ts';
import { saves } from './parts.ts';

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

/** A folder with one save in it, for somebody who plays for the first time. */
function newPlayer() {
  const folder = newFolder();
  const file = path.join(folder, 'save.json');
  return { folder, file, open: () => saves.open(folder) };
}

describe('save files', () => {
  it('the last one wins, and is there at once, before it is on the disk', () => {
    const { file, open } = newPlayer();
    const game = open();
    for (let i = 0; i < 9; i++) game.save('save', `{"i":${i}}`);
    expect(game.load('save')).toBe('{"i":8}');
    expect(fs.existsSync(file)).toBe(false);
    expect(game.flush(true)).toBe(true);
    expect(read(file)).toBe('{"i":8}');
    expect(open().load('save')).toBe('{"i":8}');
    expect(open().load('other')).toBeNull();
  });

  it('writes by itself after a moment', async () => {
    const { file, open } = newPlayer();
    open().save('save', '{}');
    await new Promise((done) => setTimeout(done, 120));
    expect(read(file)).toBe('{}');
  });

  it('two saves reach the disk in the order in which they were made', () => {
    const game = newPlayer().open();
    game.save('save', '{"i":1}');
    game.save('aside', '{"i":1}');
    game.save('save', '{"i":2}');
    const order: string[] = [];
    const move = fs.renameSync;
    vi.spyOn(fs, 'renameSync').mockImplementation((from, to) => {
      order.push(path.basename(String(to)));
      move(from, to);
    });
    game.flush();
    expect(order).toEqual(['aside.json', 'save.json']);
  });

  it('a broken file: the copy before it is used, and the broken one is kept', () => {
    const { file, open } = newPlayer();
    const game = open();
    for (const i of [1, 2, 3]) {
      game.save('save', `{"i":${i}}`);
      game.flush();
    }
    expect(read(`${file}.bak`)).toBe('{"i":2}');

    fs.writeFileSync(file, '{"i":');
    const nextDay = open();
    expect(nextDay.load('save')).toBe('{"i":2}');
    expect(read(`${file}.broken`)).toBe('{"i":');
    nextDay.save('save', '{"i":4}');
    nextDay.flush();
    expect(read(file)).toBe('{"i":4}');
    expect(read(`${file}.bak`)).toBe('{"i":2}'); // the good copy was not replaced by nothing

    fs.writeFileSync(file, '');
    fs.writeFileSync(`${file}.bak`, 'x');
    expect(open().load('save')).toBeNull();
  });

  it('takes no half save and no path from the page', () => {
    const { folder, open } = newPlayer();
    const game = open();
    game.save('save', '{"half');
    expect(game.load('save')).toBeNull();
    for (const bad of ['../x', 'a/b', 'a\\b', '', 'A', 'x.json']) {
      expect(() => game.save(bad, '{}')).toThrow();
      expect(() => game.load(bad)).toThrow();
    }
    expect(fs.readdirSync(folder)).toEqual([]);
  });

  it('an empty text deletes the save and its copy, also for the other computers of this player', () => {
    const { file, open } = newPlayer();
    const game = open();
    for (const raw of ['{"i":1}', '{"i":2}', '']) {
      game.save('save', raw);
      game.flush();
    }
    expect(game.load('save')).toBeNull();
    expect(read(file)).toBe('null');
    expect(fs.existsSync(`${file}.bak`)).toBe(false);

    // There Steam has brought the new file, and an old copy still lies about.
    fs.writeFileSync(`${file}.bak`, '{"i":1}');
    const otherComputer = open();
    expect(otherComputer.load('save')).toBeNull();
    otherComputer.save('save', '{"i":3}');
    otherComputer.flush();
    expect(otherComputer.load('save')).toBe('{"i":3}');
    expect(read(`${file}.bak`)).toBe('{"i":1}');
  });

  it('a small file is replaced whole or not at all', () => {
    const file = path.join(newFolder(), 'settings.json');
    saves.put(file, '{"a":1}');
    saves.put(file, '{"a":2}');
    expect(read(file)).toBe('{"a":2}');
    const scanner = hold(/settings\.json$/);
    expect(() => saves.put(file, '{"a":3}')).toThrow();
    scanner.letGo();
    expect(read(file)).toBe('{"a":2}');
  });
});

// ------------------------------------------------------------------ a disk that does not play along

/** A virus scanner: these files are there, but nobody may open or move them. It lets go when it has been asked `patience` times. */
function hold(which: RegExp, patience = Infinity) {
  const scanner = { asked: 0, letGo: () => vi.restoreAllMocks() };
  const ask = (file: unknown): void => {
    if (!which.test(String(file)) || !fs.existsSync(String(file))) return;
    scanner.asked++;
    if (scanner.asked > patience) return;
    throw Object.assign(new Error('EBUSY: resource busy or locked'), { code: 'EBUSY' });
  };
  const open = fs.readFileSync;
  const move = fs.renameSync;
  vi.spyOn(fs, 'readFileSync').mockImplementation(((file: string, how: 'utf8') => {
    ask(file);
    return open(file, how);
  }) as typeof fs.readFileSync);
  vi.spyOn(fs, 'renameSync').mockImplementation((from, to) => {
    ask(from);
    ask(to);
    move(from, to);
  });
  return scanner;
}

describe('a disk that does not play along', () => {
  it('a disk that refuses: nothing is lost, and flush says so', () => {
    const folder = path.join(newFolder(), 'gone');
    const log: unknown[] = [];
    const game = saves.open(folder, (...words) => log.push(words));
    game.save('save', '{"i":1}');
    expect(game.flush(true)).toBe(false);
    expect(log.length).toBeGreaterThan(0);
    fs.mkdirSync(folder);
    expect(game.flush(true)).toBe(true);
    expect(read(path.join(folder, 'save.json'))).toBe('{"i":1}');
  });

  it('a save that is held for a moment is waited for', () => {
    const { folder, file } = newPlayer();
    fs.writeFileSync(file, '{"i":1}');
    fs.writeFileSync(`${file}.bak`, '{"i":0}');
    const log: unknown[] = [];
    const scanner = hold(/save\.json/, 5);
    expect(saves.open(folder, (...words) => log.push(words)).load('save')).toBe('{"i":1}');
    expect(scanner.asked).toBe(6);
    expect(log).toEqual([]);
  });

  it('a save that cannot be opened is not "no save": an error, and nothing is written over it', () => {
    const { file, open } = newPlayer();
    const game = open();
    fs.writeFileSync(file, '{"i":1}');
    const scanner = hold(/save\.json$/);
    expect(() => game.load('save')).toThrow(/EBUSY/);
    expect(game.load('other')).toBeNull();
    scanner.letGo();
    expect(game.load('save')).toBe('{"i":1}');

    // Not the copy either: after an evening on another computer it is that much older.
    fs.writeFileSync(`${file}.bak`, '{"i":0}');
    hold(/save\.json$/);
    expect(() => open().load('save')).toThrow(/EBUSY/);
  });

  it('a disk that refuses for seconds: the player hears of it, and the save arrives when it gives in', async () => {
    const { folder, file } = newPlayer();
    let heard = 0;
    const game = saves.open(
      folder,
      () => {},
      () => heard++,
    );
    fs.writeFileSync(file, '{"i":1}');
    const scanner = hold(/save\.json$/);
    vi.useFakeTimers();
    game.save('save', '{"i":2}');
    await vi.advanceTimersByTimeAsync(1000);
    expect(heard).toBe(0);
    await vi.advanceTimersByTimeAsync(4000);
    expect(heard).toBe(1);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(heard).toBe(2);
    expect(game.load('save')).toBe('{"i":2}');

    scanner.letGo();
    expect(read(file)).toBe('{"i":1}');
    await vi.advanceTimersByTimeAsync(6000);
    expect(read(file)).toBe('{"i":2}');
    expect(read(`${file}.bak`)).toBe('{"i":1}');

    hold(/save\.json$/); // the next time it is told just as soon
    game.save('save', '{"i":3}');
    await vi.advanceTimersByTimeAsync(5000);
    expect(heard).toBe(3);
  });
});

// ------------------------------------------------------------------ whose saves they are

describe('whose saves they are', () => {
  it('every Steam account has its own folder, the one of nobody moves in with the first', () => {
    const root = newFolder();
    const nobody = saves.folder(root, null);
    fs.writeFileSync(path.join(nobody, 'save.json'), '{"i":1}');
    const first = saves.folder(root, '111', null);
    expect(read(path.join(first, 'save.json'))).toBe('{"i":1}');
    expect(fs.readdirSync(nobody)).toEqual([]);

    fs.writeFileSync(path.join(nobody, 'save.json'), '{"i":2}');
    expect(read(path.join(saves.folder(root, '111'), 'save.json'))).toBe('{"i":1}');
    expect(saves.folder(root, null, '111')).toBe(first); // a day without Steam: the last account's saves
    expect(path.basename(saves.folder(root, '222', '111'))).toBe('222');
  });

  it('a day without Steam, and nobody remembers the account: the folder that was played in last', () => {
    const root = newFolder();
    const play = (who: string, day: number): void => {
      const file = path.join(root, who, 'save.json');
      fs.mkdirSync(path.dirname(file));
      fs.writeFileSync(file, '{}');
      fs.utimesSync(file, day * 86400, day * 86400);
    };
    const whose = (): string => path.basename(saves.folder(root, null));
    expect(whose()).toBe('local');
    play('111', 1000);
    expect(whose()).toBe('111');
    play('222', 1200);
    play('333', 1100);
    fs.mkdirSync(path.join(root, 'other'));
    fs.writeFileSync(path.join(root, 'other/save.json'), '{}');
    expect(whose()).toBe('222');
    fs.writeFileSync(path.join(root, 'local/save.json'), '{}');
    expect(whose()).toBe('local');
  });

  it('the first day with Steam: what cannot be moved now stays an error, it is not left behind', () => {
    const root = newFolder();
    const nobody = saves.folder(root, null);
    fs.writeFileSync(path.join(nobody, 'save.json'), '{"i":1}');
    fs.writeFileSync(path.join(nobody, 'save.json.bak'), '{"i":0}');
    let scanner = hold(/local.save\.json$/);
    expect(() => saves.folder(root, '111')).toThrow(/EBUSY/);
    scanner.letGo();
    scanner = hold(/local.save\.json\.bak$/);
    const first = saves.folder(root, '111');
    scanner.letGo();
    expect(saves.open(first).load('save')).toBe('{"i":1}');
  });
});

describe('after the free demo', () => {
  /** The saves of a demo: who played, and what stands in the file. */
  function playedDemo(who: Record<string, string>): string {
    const demo = newFolder();
    for (const [name, raw] of Object.entries(who)) {
      fs.mkdirSync(path.join(demo, name));
      fs.writeFileSync(path.join(demo, name, 'save.json'), raw);
    }
    return demo;
  }
  const savedIn = (folder: string): string | null => saves.open(folder).load('save');

  it('the full game goes on with what was played in it, and leaves the demo its own', () => {
    const demo = playedDemo({ 111: '{"i":1}', local: '{"i":2}' });
    expect(savedIn(saves.folder(newFolder(), '111', null, demo))).toBe('{"i":1}');
    expect(savedIn(saves.folder(newFolder(), '222', null, demo))).toBe('{"i":2}');
    expect(savedIn(saves.folder(newFolder(), null, null, demo))).toBe('{"i":2}');
    expect(read(path.join(demo, '111/save.json'))).toBe('{"i":1}');
  });

  it('but never puts it over a game that has been started, nor brings back a deleted one', () => {
    const demo = playedDemo({ 111: '{"i":1}' });
    const root = newFolder();
    const game = saves.open(saves.folder(root, '111', null, demo));
    game.save('save', '{"i":9}');
    game.flush(true);
    expect(savedIn(saves.folder(root, '111', null, demo))).toBe('{"i":9}');
    game.save('save', '');
    game.flush(true);
    expect(savedIn(saves.folder(root, '111', null, demo))).toBe(null);
  });

  it('a demo that was never played, was deleted or is broken: a new game', () => {
    const neverPlayed = path.join(newFolder(), 'nothing');
    for (const demo of [neverPlayed, playedDemo({ 111: 'null' }), playedDemo({ 111: '{"i":' })])
      expect(savedIn(saves.folder(newFolder(), '111', null, demo))).toBe(null);
  });
});
