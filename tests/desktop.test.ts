import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterAll, afterEach, describe, expect, it, vi } from 'vitest';
import { achievements } from '../src/content/achievements.ts';
import { LANGS } from '../src/engine/i18n.ts';
import { spoken } from '../src/engine/langs.ts';
import { LAYOUT, STEAM } from '../src/engine/steam.ts';

/** What the desktop program does without a window: the save files, and everything in steam/. The window itself is tried by electron/check.mjs. */
interface Saves {
  load(name: string): string | null;
  save(name: string, raw: string): void;
  flush(last?: boolean): boolean;
}
interface Config {
  appId: number;
  game: string;
  exe: string;
  studioFolder: string;
  gameFolder: string;
  depots: Record<string, number>;
  upload: string[];
  demo: { appId: number; depots: Record<string, number> };
  isDemo?: boolean;
  store?: number;
}
type Node = [string, string | Node[]];
const require = createRequire(import.meta.url),
  top = path.join(import.meta.dirname, '..'),
  config = require('../electron/config.cjs') as Config;
const edition = require('../electron/edition.cjs') as {
  of(names: Config, demo: boolean): Config;
  achievement(id: string): string;
};
const saves = require('../electron/saves.cjs') as {
  folder(root: string, account: string | null, last?: string | null, demo?: string | null): string;
  open(dir: string, log?: (...a: unknown[]) => void, trouble?: () => void): Saves;
  put(f: string, raw: string): void;
};
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'mgb-test-'));
let n = 0;
const dir = (): string => fs.mkdtempSync(path.join(work, `${n++}-`)),
  read = (f: string): string => fs.readFileSync(f, 'utf8');
afterAll(() => fs.rmSync(work, { recursive: true, force: true }));

describe('save files', () => {
  /** A virus scanner: these files are there, but nobody may open or move them. `after`: it lets go when it has been asked that often. */
  const real = { open: fs.openSync, read: fs.readFileSync, move: fs.renameSync };
  let asked = 0;
  const hold = (which: RegExp, after = Infinity): void => {
    asked = 0;
    const no = (f: unknown): void => {
      if (which.test(String(f)) && fs.existsSync(String(f)) && ++asked <= after)
        throw Object.assign(new Error('EBUSY: resource busy or locked'), { code: 'EBUSY' });
    };
    vi.spyOn(fs, 'readFileSync').mockImplementation(((f: string, o: 'utf8') => {
      no(f);
      return real.read(f, o);
    }) as typeof fs.readFileSync);
    vi.spyOn(fs, 'renameSync').mockImplementation((a, b) => {
      no(a);
      no(b);
      real.move(a, b);
    });
  };
  afterEach(() => {
    vi.restoreAllMocks();
  });
  it('the last one wins, and is there at once, before it is on the disk', () => {
    const d = dir(),
      s = saves.open(d);
    for (let i = 0; i < 9; i++) s.save('save', `{"i":${i}}`);
    expect(s.load('save')).toBe('{"i":8}');
    expect(fs.existsSync(path.join(d, 'save.json'))).toBe(false);
    expect(s.flush(true)).toBe(true);
    expect(read(path.join(d, 'save.json'))).toBe('{"i":8}');
    expect(saves.open(d).load('save')).toBe('{"i":8}');
    expect(saves.open(d).load('other')).toBeNull();
  });
  it('writes by itself after a moment', async () => {
    const d = dir();
    saves.open(d).save('save', '{}');
    await new Promise((r) => setTimeout(r, 120));
    expect(read(path.join(d, 'save.json'))).toBe('{}');
  });
  it('a broken file: the copy before it is used, and the broken one is kept', () => {
    const d = dir(),
      f = path.join(d, 'save.json'),
      s = saves.open(d);
    for (const i of [1, 2, 3]) {
      s.save('save', `{"i":${i}}`);
      s.flush();
    }
    expect(read(`${f}.bak`)).toBe('{"i":2}');
    fs.writeFileSync(f, '{"i":');
    const again = saves.open(d);
    expect(again.load('save')).toBe('{"i":2}');
    expect(read(`${f}.broken`)).toBe('{"i":');
    again.save('save', '{"i":4}');
    again.flush();
    expect(read(f)).toBe('{"i":4}');
    expect(read(`${f}.bak`)).toBe('{"i":2}'); // the good copy was not replaced by nothing
    fs.writeFileSync(f, '');
    fs.writeFileSync(`${f}.bak`, 'x');
    expect(saves.open(d).load('save')).toBeNull();
  });
  it('takes no half save and no path from the page', () => {
    const d = dir(),
      s = saves.open(d);
    s.save('save', '{"half');
    expect(s.load('save')).toBeNull();
    for (const bad of ['../x', 'a/b', 'a\\b', '', 'A', 'x.json']) {
      expect(() => s.save(bad, '{}')).toThrow();
      expect(() => s.load(bad)).toThrow();
    }
    expect(fs.readdirSync(d)).toEqual([]);
  });
  it('an empty text deletes the save and its copy, also for the other computers of this player', () => {
    const d = dir(),
      f = path.join(d, 'save.json'),
      s = saves.open(d);
    for (const t of ['{"i":1}', '{"i":2}', '']) {
      s.save('save', t);
      s.flush();
    }
    expect(s.load('save')).toBeNull();
    expect(read(f)).toBe('null');
    expect(fs.existsSync(`${f}.bak`)).toBe(false);
    fs.writeFileSync(`${f}.bak`, '{"i":1}');
    const other = saves.open(d);
    expect(other.load('save')).toBeNull(); // there Steam has brought the new file, and an old copy still lies about
    other.save('save', '{"i":3}');
    other.flush();
    expect(other.load('save')).toBe('{"i":3}');
    expect(read(`${f}.bak`)).toBe('{"i":1}');
  });
  it('two saves reach the disk in the order in which they were made', () => {
    const d = dir(),
      s = saves.open(d),
      order: string[] = [],
      real = fs.renameSync;
    s.save('save', '{"i":1}');
    s.save('aside', '{"i":1}');
    s.save('save', '{"i":2}');
    vi.spyOn(fs, 'renameSync').mockImplementation((a, b) => {
      order.push(path.basename(String(b)));
      real(a, b);
    });
    s.flush();
    vi.restoreAllMocks();
    expect(order).toEqual(['aside.json', 'save.json']);
  });
  it('a disk that refuses: nothing is lost, and flush says so', () => {
    const d = dir(),
      log: unknown[] = [],
      s = saves.open(path.join(d, 'gone'), (...a) => log.push(a));
    s.save('save', '{"i":1}');
    expect(s.flush(true)).toBe(false);
    expect(log.length).toBeGreaterThan(0);
    fs.mkdirSync(path.join(d, 'gone'));
    expect(s.flush(true)).toBe(true);
    expect(read(path.join(d, 'gone/save.json'))).toBe('{"i":1}');
  });
  it('every Steam account has its own folder, the one of nobody moves in with the first', () => {
    const d = dir(),
      none = saves.folder(d, null);
    fs.writeFileSync(path.join(none, 'save.json'), '{"i":1}');
    const a = saves.folder(d, '111', null);
    expect(read(path.join(a, 'save.json'))).toBe('{"i":1}');
    expect(fs.readdirSync(none)).toEqual([]);
    fs.writeFileSync(path.join(none, 'save.json'), '{"i":2}');
    expect(read(path.join(saves.folder(d, '111'), 'save.json'))).toBe('{"i":1}');
    expect(saves.folder(d, null, '111')).toBe(a);
    expect(path.basename(saves.folder(d, '222', '111'))).toBe('222'); // a day without Steam: the last account's saves
  });
  it('a day without Steam, and nobody remembers the account: the folder that was played in last', () => {
    const d = dir(),
      put = (who: string, day: number): void => {
        fs.mkdirSync(path.join(d, who));
        fs.writeFileSync(path.join(d, who, 'save.json'), '{}');
        fs.utimesSync(path.join(d, who, 'save.json'), day * 86400, day * 86400);
      };
    expect(path.basename(saves.folder(d, null))).toBe('local');
    put('111', 1000);
    expect(path.basename(saves.folder(d, null))).toBe('111');
    put('222', 1200);
    put('333', 1100);
    fs.mkdirSync(path.join(d, 'other'));
    fs.writeFileSync(path.join(d, 'other/save.json'), '{}');
    expect(path.basename(saves.folder(d, null))).toBe('222');
    fs.writeFileSync(path.join(d, 'local/save.json'), '{}');
    expect(path.basename(saves.folder(d, null))).toBe('local');
  });
  it('a save that is held for a moment is waited for', () => {
    const d = dir(),
      f = path.join(d, 'save.json'),
      log: unknown[] = [];
    fs.writeFileSync(f, '{"i":1}');
    fs.writeFileSync(`${f}.bak`, '{"i":0}');
    hold(/save\.json/, 5);
    expect(saves.open(d, (...a) => log.push(a)).load('save')).toBe('{"i":1}');
    expect(asked).toBe(6);
    expect(log).toEqual([]);
  });
  it('a save that cannot be opened is not "no save": an error, and nothing is written over it', () => {
    const d = dir(),
      f = path.join(d, 'save.json'),
      s = saves.open(d);
    fs.writeFileSync(f, '{"i":1}');
    hold(/save\.json$/);
    expect(() => s.load('save')).toThrow(/EBUSY/);
    expect(s.load('other')).toBeNull();
    vi.restoreAllMocks();
    expect(s.load('save')).toBe('{"i":1}');
    fs.writeFileSync(`${f}.bak`, '{"i":0}');
    hold(/save\.json$/);
    expect(() => saves.open(d).load('save')).toThrow(/EBUSY/); // not the copy either: after an evening on another computer it is that much older
  });
  it('a disk that refuses for seconds: the player hears of it, and the save arrives when it gives in', async () => {
    const d = dir(),
      f = path.join(d, 'save.json');
    let heard = 0;
    const s = saves.open(
      d,
      () => {},
      () => heard++,
    );
    fs.writeFileSync(f, '{"i":1}');
    hold(/save\.json$/);
    vi.useFakeTimers();
    s.save('save', '{"i":2}');
    await vi.advanceTimersByTimeAsync(1000);
    expect(heard).toBe(0);
    await vi.advanceTimersByTimeAsync(4000);
    expect(heard).toBe(1);
    await vi.advanceTimersByTimeAsync(60000);
    expect(heard).toBe(2);
    expect(s.load('save')).toBe('{"i":2}');
    expect(real.read(f, 'utf8')).toBe('{"i":1}');
    vi.restoreAllMocks();
    await vi.advanceTimersByTimeAsync(6000);
    vi.useRealTimers();
    expect(read(f)).toBe('{"i":2}');
    expect(read(`${f}.bak`)).toBe('{"i":1}');
  });
  it('the first day with Steam: what cannot be moved now stays an error, it is not left behind', () => {
    const d = dir(),
      none = saves.folder(d, null);
    fs.writeFileSync(path.join(none, 'save.json'), '{"i":1}');
    fs.writeFileSync(path.join(none, 'save.json.bak'), '{"i":0}');
    hold(/local.save\.json$/);
    expect(() => saves.folder(d, '111')).toThrow(/EBUSY/);
    vi.restoreAllMocks();
    hold(/local.save\.json\.bak$/);
    const a = saves.folder(d, '111');
    vi.restoreAllMocks();
    expect(saves.open(a).load('save')).toBe('{"i":1}');
  });
  it('a small file is replaced whole or not at all', () => {
    const f = path.join(dir(), 'settings.json');
    saves.put(f, '{"a":1}');
    saves.put(f, '{"a":2}');
    expect(read(f)).toBe('{"a":2}');
    hold(/settings\.json$/);
    expect(() => saves.put(f, '{"a":3}')).toThrow();
    expect(real.read(f, 'utf8')).toBe('{"a":2}');
  });
});

/** A strict reader for Valve's text format: what this one refuses, steamcmd may read wrongly. */
const vdf = (text: string): Node[] => {
  const words = [...text.matchAll(/\s+|\/\/[^\n]*|"([^"\n]*)"|([{}])|(.)/g)].filter(
    (m) => m[1] !== undefined || m[2] || m[3],
  );
  let i = 0;
  const list = (inner: boolean): Node[] => {
    const out: Node[] = [];
    for (;;) {
      const w = words[i++];
      if (!w) {
        if (inner) throw new Error('} is missing');
        return out;
      }
      if (w[2] === '}' && inner) return out;
      if (w[1] === undefined) throw new Error(`not expected: ${w[0]}`);
      const v = words[i++];
      if (v?.[1] !== undefined) out.push([w[1], v[1]]);
      else if (v?.[2] === '{') out.push([w[1], list(true)]);
      else throw new Error(`no value for ${w[1]}`);
    }
  };
  return list(false);
};
const all = (list: Node[], ...names: string[]): (string | Node[])[] =>
  names.reduce<(string | Node[])[]>(
    (at, name) =>
      at.flatMap((x) => (typeof x === 'string' ? [] : x.filter(([k]) => k === name).map(([, v]) => v))),
    [list],
  );
const made = (await import(/* @vite-ignore */ new URL('../steam/files.mjs', import.meta.url).href)) as {
    files(): Record<string, string>;
    languages: string[];
    waiting: Record<string, number>;
  },
  steam = made.files();

describe('the free demo', () => {
  const game = edition.of(config, false),
    demo = edition.of(
      { ...config, appId: 3123450, demo: { appId: 3123460, depots: { win32: 3123461 } } },
      true,
    );
  it('is a program of its own: own number, own folder, own name, and its button leads to the game', () => {
    expect([demo.appId, demo.store, demo.depots.win32]).toEqual([3123460, 3123450, 3123461]);
    for (const k of ['game', 'gameFolder', 'exe'] as const) expect(demo[k]).not.toBe(game[k]);
    expect(demo.studioFolder).toBe(game.studioFolder);
    expect([game.isDemo, game.store]).toEqual([false, config.appId]);
  });
  /** The saves of a demo: who played, and what stands in the file. */
  const played = (who: Record<string, string>): string => {
      const d = dir();
      for (const [k, raw] of Object.entries(who)) {
        fs.mkdirSync(path.join(d, k));
        fs.writeFileSync(path.join(d, k, 'save.json'), raw);
      }
      return d;
    },
    got = (at: string): string | null => saves.open(at).load('save');
  it('the full game goes on with the week of the demo, and leaves the demo its own', () => {
    const d = played({ 111: '{"i":1}', local: '{"i":2}' });
    expect(got(saves.folder(dir(), '111', null, d))).toBe('{"i":1}');
    expect(got(saves.folder(dir(), '222', null, d))).toBe('{"i":2}');
    expect(got(saves.folder(dir(), null, null, d))).toBe('{"i":2}');
    expect(read(path.join(d, '111/save.json'))).toBe('{"i":1}');
  });
  it('but never puts it over a game that has been started, nor brings back a deleted one', () => {
    const d = played({ 111: '{"i":1}' }),
      root = dir(),
      a = saves.folder(root, '111', null, d),
      s = saves.open(a);
    s.save('save', '{"i":9}');
    s.flush(true);
    expect(got(saves.folder(root, '111', null, d))).toBe('{"i":9}');
    s.save('save', '');
    s.flush(true);
    expect(got(saves.folder(root, '111', null, d))).toBe(null);
  });
  it('a demo that was never played, was deleted or is broken: a new week', () => {
    for (const d of [path.join(work, 'nothing'), played({ 111: 'null' }), played({ 111: '{"i":' })])
      expect(got(saves.folder(dir(), '111', null, d))).toBe(null);
  });
});

describe('after a start that went wrong', () => {
  type Mine = { starts: number; spared: boolean; careful: string };
  const starts = require('../electron/starts.cjs') as {
    careful(m: Mine, version: string): boolean;
    fine(m: Mine, careful: boolean): boolean;
  };
  const fresh = (): Mine => ({ starts: 0, spared: false, careful: '' });
  /** What the player sees, start after start. N: the usual one, C: a careful one, x: gone without a word. `bad`: without care this one goes down. */
  const life = (n: number, bad: (i: number) => boolean, m = fresh(), version = '1'): string =>
    Array.from({ length: n }, (_, i) => {
      const c = starts.careful(m, version);
      if (!c && bad(i)) return 'x';
      starts.fine(m, c);
      return c ? 'C' : 'N';
    }).join('');
  it('the next one is careful, and the game never goes down twice in a row', () => {
    const m = fresh();
    expect(life(7, () => true, m)).toBe('xCxCCCC');
    expect(life(3, () => false, m, '2')).toBe('NNN');
  });
  it('an accident is forgotten again', () => {
    expect(life(5, (i) => i === 0)).toBe('xCNNN');
    expect(life(4, () => false)).toBe('NNNN');
  });
});

const names = (await import(/* @vite-ignore */ new URL('../electron/names.mjs', import.meta.url).href)) as {
  wrong(c: object, steam?: boolean, text?: string, demo?: boolean): [number, string][];
  slip(text: string, stack: string): [number, string];
};
describe('the file with the names and numbers', () => {
  const mine = {
      ...config,
      studio: "Moth's Den",
      studioFolder: 'MothsDen',
      appId: 3123450,
      upload: ['win32'],
      depots: { win32: 3123451, linux: 482, darwin: 483 },
    },
    says = (c: object, steam = true): string =>
      names
        .wrong({ ...mine, ...c }, steam)
        .map(([, w]) => w)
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
  it('the numbers of the demo are only asked for when the demo is made', () => {
    const ask = (d: object, steam = true): string =>
        names
          .wrong({ ...mine, demo: d }, steam, '', true)
          .map(([, w]) => w)
          .join(' '),
      good = { appId: 3123460, depots: { win32: 3123461 } };
    expect(names.wrong({ ...mine, demo: undefined }, true)).toEqual([]);
    expect(ask(good)).toBe('');
    expect(names.wrong(config, false, '', true)).toEqual([]);
    expect(ask({ ...good, appId: 480 })).toContain('test number 480');
    expect(ask({ ...good, appId: '1' })).toContain('without quotes');
    expect(ask({ ...good, appId: mine.appId })).toContain('app of its own');
    expect(ask({ ...good, depots: { win32: 484 } })).toContain('test game');
    expect(ask({})).toContain('has to be a number');
  });
  it('a slip of the pen is found by its line', () => {
    const [a, curly] = names.slip(
      "module.exports = {\n  // it's fine\n  studio: \u2018Moth\u2019,\n};",
      'config.cjs:3',
    );
    expect(a).toBe(3);
    expect(curly).toContain('curly');
    const [b, words] = names.slip(
      "module.exports = {\n  studio: 'Moth's Den',\n};",
      '/x/config.cjs:2\n  studio',
    );
    expect(b).toBe(2);
    expect(words).toContain('apostrophe');
  });
  it('and the program itself says so, also when the file does not even open', () => {
    const copy = dir(),
      into = (f: string, text: string): void => fs.writeFileSync(path.join(copy, f), text);
    fs.mkdirSync(path.join(copy, 'electron'));
    into('package.json', '{}');
    for (const f of ['electron/names.mjs', 'electron/edition.cjs']) into(f, read(path.join(top, f)));
    const run = (studio: string): string => {
      into('electron/config.cjs', `module.exports = {\n  studio: ${studio},\n};`);
      return spawnSync(process.execPath, [path.join(copy, 'electron/names.mjs')], { encoding: 'utf8' })
        .stderr;
    };
    expect(run('\u2018Moth\u2019')).toMatch(/^electron\/config\.cjs, line 2: .*curly/);
    expect(run("'Moth's Den'")).toMatch(/^electron\/config\.cjs, line 2: .*apostrophe/);
    expect(run("''")).toMatch(/^electron\/config\.cjs, line 2: studio is empty\./);
  });
});

describe('files for Steam', () => {
  it('are up to date (if not: npm run steam:files)', () => {
    for (const [f, text] of Object.entries(steam))
      expect(read(path.join(top, 'steam', f)).replaceAll('\r', ''), f).toBe(text);
  });
  it('are written by Node alone: nothing in there may need a browser or Vite', () => {
    const load = `await import(${JSON.stringify(pathToFileURL(path.join(top, 'steam/files.mjs')).href)})`;
    const { status, stderr } = spawnSync(process.execPath, ['--input-type=module', '-e', load], {
      encoding: 'utf8',
      env: { ...process.env, NODE_OPTIONS: '' },
    });
    expect(status, stderr).toBe(0);
  });
  it('the upload knows every depot and finds its folder', () => {
    const [app] = all(vdf(steam['app_build.vdf']!), 'AppBuild') as Node[][];
    expect(all(app!, 'AppID')).toEqual([String(config.appId)]);
    const depots = all(app!, 'Depots')[0] as [string, string][];
    expect(depots.map(([d]) => Number(d))).toEqual(config.upload.map((p) => config.depots[p]));
    for (const [id, file] of depots) {
      const [d] = all(vdf(steam[file]!), 'DepotBuild') as Node[][];
      expect(all(d!, 'DepotID')).toEqual([id]);
      expect(String(all(d!, 'FileMapping', 'LocalPath')[0])).toMatch(
        new RegExp(`^${config.exe}-[a-z0-9]+-[a-z0-9]+\\\\\\*$`),
      );
      expect(all(d!, 'FileExclusion')).toContain('steam_appid.txt');
    }
  });
  it('the demo is sent from a folder of its own', () => {
    const [app] = all(vdf(steam['app_build_demo.vdf']!), 'AppBuild') as Node[][];
    expect(all(app!, 'AppID')).toEqual([String(config.demo.appId)]);
    expect(all(app!, 'ContentRoot')).toEqual(['..\\release\\steam-demo']);
    for (const [id, file] of all(app!, 'Depots')[0] as [string, string][]) {
      const [d] = all(vdf(steam[file]!), 'DepotBuild') as Node[][];
      expect(all(d!, 'DepotID')).toEqual([id]);
      expect(String(all(d!, 'FileMapping', 'LocalPath')[0])).toMatch(new RegExp(`^${config.exe}Demo-`));
    }
  });
  it('the names that must never change have no letters that a folder may not have', () => {
    for (const s of [config.studioFolder, config.gameFolder, config.exe]) expect(s).toMatch(/^[A-Za-z0-9]+$/);
  });
  it('achievements: names that Steam takes, each one once, texts in every language', () => {
    const names = achievements.map((a) => edition.achievement(a.id));
    expect(new Set(names).size).toBe(names.length);
    for (const x of names) expect(x).toMatch(/^[A-Z0-9_]{1,60}$/);
    expect(names.length).toBeLessThanOrEqual(100);
    const rows = (f: string): string[][] =>
      steam[f]!.trimEnd()
        .split('\n')
        .map((l) =>
          [...l.matchAll(/("(?:[^"]|"")*"|[^,]*)(?:,|$)/g)]
            .slice(0, l.endsWith(',') ? undefined : -1)
            .map((m) => m[1]!.replace(/^"|"$/g, '').replaceAll('""', '"')),
        );
    const [head, ...texts] = rows('achievements/achievements-localization.csv');
    expect(head).toEqual(['api_name', 'field', ...made.languages]);
    expect(texts.length).toBe(names.length * 2);
    for (const r of texts) {
      expect(r.length, r.join()).toBe(head!.length);
      expect(names).toContain(r[0]);
      expect(['name', 'description']).toContain(r[1]);
      for (const c of r) expect(c.trim()).not.toBe('');
    }
    const [top2, ...defs] = rows('achievements/achievements-definitions.csv');
    expect(top2![0]).toBe('api_name');
    expect(defs.map((r) => r[0])).toEqual(names);
    expect(defs.filter((r) => r[3] === 'true').length).toBe(achievements.filter((a) => a.hidden).length);
  });
  it('achievements: every one has its two pictures, and no picture is left over', () => {
    const folder = new URL('../steam/achievements/pictures/', import.meta.url),
      wanted = achievements.flatMap(({ id }) =>
        ['ACHIEVED', 'UNACHIEVED'].map((kind) => `${edition.achievement(id)}_${kind}.png`),
      );
    expect(fs.readdirSync(folder).sort()).toEqual(wanted.sort());
    for (const file of wanted) {
      const png = fs.readFileSync(new URL(file, folder));
      expect([png.readUInt32BE(16), png.readUInt32BE(20)], file).toEqual([256, 256]);
    }
  });
  it('every language of the game is known to Steam, and only what the game speaks is told to Steam', () => {
    expect(new Set(Object.values(STEAM))).toEqual(new Set(LANGS.map((l) => l.id)));
    expect(new Set(made.languages.map((l) => STEAM[l]))).toEqual(
      new Set(spoken.map((l) => l.id).filter((l) => !made.waiting[l])),
    );
  }); // a book that is still being written waits
  it('pads: every button of the game is on every pad, and Steam finds a name for it in every language', () => {
    const word: Record<string, string> = {
        PageUp: 'PAGE_UP',
        PageDown: 'PAGE_DOWN',
        Home: 'HOME',
        End: 'END',
      },
      keys = Object.keys(LAYOUT)
        .map((c) => word[c] ?? c)
        .sort();
    const pads = all(
      vdf(steam['controller_config/actions.vdf']!),
      'Action Manifest',
      'configurations',
    )[0] as [string, Node[]][];
    expect(pads.length).toBeGreaterThan(8);
    for (const [type, list] of pads) {
      const file = String(all(list, '0', 'path')[0]),
        [m] = all(vdf(steam[`controller_config/${file}`]!), 'controller_mappings') as Node[][],
        binds = all(m!, 'group', 'inputs').flatMap((x) =>
          (x as [string, Node[]][]).flatMap(([, i]) =>
            all(i, 'activators', 'Full_Press', 'bindings', 'binding'),
          ),
        ) as string[];
      expect(all(m!, 'controller_type')).toEqual([type]);
      expect([...new Set(binds.flatMap((b) => /^key_press (\w+)/.exec(b)?.[1] ?? []))].sort(), file).toEqual(
        keys,
      );
      const marks = new Set([...binds.flatMap((b) => /#(\w+)/.exec(b)?.[1] ?? []), 'title', 'description']);
      for (const l of made.languages) {
        const words = new Map(all(m!, 'localization', l)[0] as [string, string][]);
        for (const k of marks) expect(words.get(k), `${file} ${l} ${k}`).toBeTruthy();
      }
      const groups = all(m!, 'group', 'id');
      expect((all(m!, 'preset', 'group_source_bindings')[0] as [string, string][]).map(([id]) => id)).toEqual(
        groups,
      );
    }
  });
});

describe('the upload script', () => {
  const win = process.platform === 'win32';
  /** steam/ in a folder with a space in its name, with a stand-in for Valve's program that only says what it was asked. */
  const set = (id: string, game: boolean): string => {
    const d = path.join(dir(), 'my games/steam'),
      cmd = path.join(d, 'steamcmd');
    fs.mkdirSync(cmd, { recursive: true });
    if (game) fs.mkdirSync(path.join(d, `../release/steam/${config.exe}-win32-x64`), { recursive: true });
    for (const f of [
      ...Object.keys(steam).filter((x) => /^\w+\.vdf$/.test(x)),
      'upload.sh',
      'upload.bat',
      'upload-demo.bat',
    ])
      fs.copyFileSync(path.join(top, 'steam', f), path.join(d, f));
    for (const f of ['app_build.vdf', 'app_build_demo.vdf'])
      fs.writeFileSync(path.join(d, f), steam[f]!.replace(/"AppID"\t\t"\d+"/, `"AppID"\t\t"${id}"`));
    if (game)
      fs.mkdirSync(path.join(d, `../release/steam-demo/${config.exe}Demo-win32-x64`), { recursive: true });
    if (win) {
      fs.copyFileSync(process.execPath, path.join(cmd, 'steamcmd.exe'));
      fs.writeFileSync(path.join(d, '+login'), 'console.log("ASKED", process.argv.slice(2).join(" "));');
    } // node.exe in disguise: it runs the file that its first word names
    else fs.writeFileSync(path.join(cmd, 'steamcmd.sh'), 'echo "ASKED $2 $3 $4 $5"; cat "$4"\n');
    return d;
  };
  const run = (d: string, demo = false): string => {
    const r = win
      ? spawnSync('cmd.exe', ['/d', '/c', demo ? 'upload-demo.bat' : 'upload.bat'], {
          cwd: d,
          input: 'builder\r\n\r\n',
          encoding: 'utf8',
        })
      : spawnSync('bash', ['upload.sh', ...(demo ? ['demo'] : []), 'builder'], { cwd: d, encoding: 'utf8' });
    return `${r.stdout}${r.stderr}`;
  };
  it('stops with the test number, and without a package', () => {
    const a = run(set('480', true)),
      b = run(set('1234560', false));
    expect(a).toMatch(/480/);
    expect(b).toMatch(/There is no game to send/);
    expect(a + b).not.toMatch(/ASKED/);
  });
  it("hands the build to Valve's program", () => {
    const out = run(set('1234560', true));
    expect(out).toMatch(/Sent\./);
    if (win) expect(out).toMatch(/ASKED builder \+run_app_build \.\.\\app_build\.vdf \+quit/);
    else {
      expect(out).toMatch(/ASKED builder \+run_app_build \/.*my games\/steam\/app_build\.tmp\.vdf \+quit/);
      expect(out).toContain('"../release/steam"');
      expect(out).toContain('"depot_build_windows.tmp.vdf"');
    }
  });
  it('sends the demo when it is asked for the demo', () => {
    const out = run(set('1234560', true), true);
    expect(out).toMatch(/Sent\./);
    if (win) expect(out).toMatch(/run_app_build \.\.\\app_build_demo\.vdf/);
    else {
      expect(out).toMatch(/app_build_demo\.tmp\.vdf/);
      expect(out).toContain('"../release/steam-demo"');
      expect(out).toContain('"depot_build_demo_windows.tmp.vdf"');
    }
    expect(run(set('1234560', false), true)).toMatch(/release.steam-demo/);
  });
  it.skipIf(win)('is a proper script', () => {
    execFileSync('bash', ['-n', path.join(top, 'steam/upload.sh')]);
  });
  it('the ones for Windows have line ends that Windows reads', () => {
    for (const f of ['upload.bat', 'upload-demo.bat']) {
      const t = read(path.join(top, 'steam', f));
      expect(t.split('\n').length).toBeGreaterThan(2);
      expect(/[^\r]\n/.test(t)).toBe(false);
    }
  });
});
