import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { achievements } from '../src/content/achievements.ts';
import { LANGS } from '../src/engine/i18n.ts';
import { spoken } from '../src/engine/langs.ts';
import { LAYOUT, STEAM } from '../src/engine/shell.ts';

/** What the desktop program does without a window: the save files, and everything in steam/. The window itself is tried by electron/check.mjs. */
interface Saves { load(name: string): string | null; save(name: string, raw: string): void; flush(last?: boolean): boolean }
interface Config { appId: number; exe: string; studioFolder: string; gameFolder: string; depots: Record<string, number>; upload: string[]; achievement(id: string): string }
type Node = [string, string | Node[]];
const require = createRequire(import.meta.url), top = path.join(import.meta.dirname, '..'), config = require('../electron/config.cjs') as Config;
const saves = require('../electron/saves.cjs') as { folder(root: string, account: string | null, last?: string | null): string; open(dir: string, log?: (...a: unknown[]) => void): Saves };
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'mgb-test-')); let n = 0; const dir = (): string => fs.mkdtempSync(path.join(work, `${n++}-`)), read = (f: string): string => fs.readFileSync(f, 'utf8');
afterAll(() => fs.rmSync(work, { recursive: true, force: true }));

describe('save files', () => {
  it('the last one wins, and is there at once, before it is on the disk', () => {
    const d = dir(), s = saves.open(d); for (let i = 0; i < 9; i++) s.save('save', `{"i":${i}}`); expect(s.load('save')).toBe('{"i":8}'); expect(fs.existsSync(path.join(d, 'save.json'))).toBe(false);
    expect(s.flush(true)).toBe(true); expect(read(path.join(d, 'save.json'))).toBe('{"i":8}'); expect(saves.open(d).load('save')).toBe('{"i":8}'); expect(saves.open(d).load('other')).toBeNull();
  });
  it('writes by itself after a moment', async () => { const d = dir(); saves.open(d).save('save', '{}'); await new Promise((r) => setTimeout(r, 120)); expect(read(path.join(d, 'save.json'))).toBe('{}'); });
  it('a broken file: the copy before it is used, and the broken one is kept', () => {
    const d = dir(), f = path.join(d, 'save.json'), s = saves.open(d); for (const i of [1, 2, 3]) { s.save('save', `{"i":${i}}`); s.flush(); } expect(read(`${f}.bak`)).toBe('{"i":2}');
    fs.writeFileSync(f, '{"i":'); const again = saves.open(d); expect(again.load('save')).toBe('{"i":2}'); expect(read(`${f}.broken`)).toBe('{"i":');
    again.save('save', '{"i":4}'); again.flush(); expect(read(f)).toBe('{"i":4}'); expect(read(`${f}.bak`)).toBe('{"i":2}'); // the good copy was not replaced by nothing
    fs.writeFileSync(f, ''); fs.writeFileSync(`${f}.bak`, 'x'); expect(saves.open(d).load('save')).toBeNull();
  });
  it('takes no half save and no path from the page', () => { const d = dir(), s = saves.open(d); s.save('save', '{"half'); expect(s.load('save')).toBeNull(); for (const bad of ['../x', 'a/b', 'a\\b', '', 'A', 'x.json']) { expect(() => s.save(bad, '{}')).toThrow(); expect(() => s.load(bad)).toThrow(); } expect(fs.readdirSync(d)).toEqual([]); });
  it('an empty text deletes the save and its copy', () => { const d = dir(), s = saves.open(d); for (const t of ['{"i":1}', '{"i":2}', '']) { s.save('save', t); s.flush(); } expect(fs.readdirSync(d)).toEqual([]); expect(s.load('save')).toBeNull(); });
  it('a disk that refuses: nothing is lost, and flush says so', () => { const d = dir(), log: unknown[] = [], s = saves.open(path.join(d, 'gone'), (...a) => log.push(a)); s.save('save', '{"i":1}'); expect(s.flush(true)).toBe(false); expect(log.length).toBeGreaterThan(0); fs.mkdirSync(path.join(d, 'gone')); expect(s.flush(true)).toBe(true); expect(read(path.join(d, 'gone/save.json'))).toBe('{"i":1}'); });
  it('every Steam account has its own folder, the one of nobody moves in with the first', () => {
    const d = dir(), none = saves.folder(d, null); fs.writeFileSync(path.join(none, 'save.json'), '{"i":1}'); const a = saves.folder(d, '111', null); expect(read(path.join(a, 'save.json'))).toBe('{"i":1}'); expect(fs.readdirSync(none)).toEqual([]);
    fs.writeFileSync(path.join(none, 'save.json'), '{"i":2}'); expect(read(path.join(saves.folder(d, '111'), 'save.json'))).toBe('{"i":1}');
    expect(saves.folder(d, null, '111')).toBe(a); expect(path.basename(saves.folder(d, '222', '111'))).toBe('222'); // a day without Steam: the last account's saves
  });
});

/** A strict reader for Valve's text format: what this one refuses, steamcmd may read wrongly. */
const vdf = (text: string): Node[] => {
  const words = [...text.matchAll(/\s+|\/\/[^\n]*|"([^"\n]*)"|([{}])|(.)/g)].filter((m) => m[1] !== undefined || m[2] || m[3]); let i = 0;
  const list = (inner: boolean): Node[] => { const out: Node[] = []; for (;;) { const w = words[i++]; if (!w) { if (inner) throw new Error('} is missing'); return out; } if (w[2] === '}' && inner) return out; if (w[1] === undefined) throw new Error(`not expected: ${w[0]}`); const v = words[i++]; if (v?.[1] !== undefined) out.push([w[1], v[1]]); else if (v?.[2] === '{') out.push([w[1], list(true)]); else throw new Error(`no value for ${w[1]}`); } };
  return list(false);
};
const all = (list: Node[], ...names: string[]): (string | Node[])[] => names.reduce<(string | Node[])[]>((at, name) => at.flatMap((x) => (typeof x === 'string' ? [] : x.filter(([k]) => k === name).map(([, v]) => v))), [list]);
const made = await import(/* @vite-ignore */ new URL('../steam/files.mjs', import.meta.url).href) as { files(): Record<string, string>; languages: string[] }, steam = made.files();

describe('files for Steam', () => {
  it('are up to date (if not: npm run steam:files)', () => { for (const [f, text] of Object.entries(steam)) expect(read(path.join(top, 'steam', f)).replaceAll('\r', ''), f).toBe(text); });
  it('the upload knows every depot and finds its folder', () => {
    const [app] = all(vdf(steam['app_build.vdf']!), 'AppBuild') as Node[][]; expect(all(app!, 'AppID')).toEqual([String(config.appId)]);
    const depots = all(app!, 'Depots')[0] as [string, string][]; expect(depots.map(([d]) => Number(d))).toEqual(config.upload.map((p) => config.depots[p]));
    for (const [id, file] of depots) { const [d] = all(vdf(steam[file]!), 'DepotBuild') as Node[][]; expect(all(d!, 'DepotID')).toEqual([id]); expect(String(all(d!, 'FileMapping', 'LocalPath')[0])).toMatch(new RegExp(`^${config.exe}-[a-z0-9]+-[a-z0-9]+\\\\\\*$`)); expect(all(d!, 'FileExclusion')).toContain('steam_appid.txt'); }
  });
  it('the names that must never change have no letters that a folder may not have', () => { for (const s of [config.studioFolder, config.gameFolder, config.exe]) expect(s).toMatch(/^[A-Za-z0-9]+$/); });
  it('achievements: names that Steam takes, each one once, texts in every language', () => {
    const names = achievements.map((a) => config.achievement(a.id)); expect(new Set(names).size).toBe(names.length); for (const x of names) expect(x).toMatch(/^[A-Z0-9_]{1,60}$/); expect(names.length).toBeLessThanOrEqual(100);
    const rows = (f: string): string[][] => steam[f]!.trimEnd().split('\n').map((l) => [...l.matchAll(/("(?:[^"]|"")*"|[^,]*)(?:,|$)/g)].slice(0, l.endsWith(',') ? undefined : -1).map((m) => m[1]!.replace(/^"|"$/g, '').replaceAll('""', '"')));
    const [head, ...texts] = rows('achievements/achievements-localization.csv'); expect(head).toEqual(['api_name', 'field', ...made.languages]); expect(texts.length).toBe(names.length * 2);
    for (const r of texts) { expect(r.length, r.join()).toBe(head!.length); expect(names).toContain(r[0]); expect(['name', 'description']).toContain(r[1]); for (const c of r) expect(c.trim()).not.toBe(''); }
    const [top2, ...defs] = rows('achievements/achievements-definitions.csv'); expect(top2![0]).toBe('api_name'); expect(defs.map((r) => r[0])).toEqual(names); expect(defs.filter((r) => r[3] === 'true').length).toBe(achievements.filter((a) => a.hidden).length);
  });
  it('every language of the game is known to Steam, and only what the game speaks is told to Steam', () => { expect(new Set(Object.values(STEAM))).toEqual(new Set(LANGS.map((l) => l.id))); expect(new Set(made.languages.map((l) => STEAM[l]))).toEqual(new Set(spoken.map((l) => l.id))); });
  it('pads: every button of the game is on every pad, and Steam finds a name for it in every language', () => {
    const word: Record<string, string> = { PageUp: 'PAGE_UP', PageDown: 'PAGE_DOWN', Home: 'HOME', End: 'END' }, keys = Object.keys(LAYOUT).map((c) => word[c] ?? c).sort();
    const pads = all(vdf(steam['controller_config/actions.vdf']!), 'Action Manifest', 'configurations')[0] as [string, Node[]][]; expect(pads.length).toBeGreaterThan(8);
    for (const [type, list] of pads) {
      const file = String(all(list, '0', 'path')[0]), [m] = all(vdf(steam[`controller_config/${file}`]!), 'controller_mappings') as Node[][], binds = all(m!, 'group', 'inputs').flatMap((x) => (x as [string, Node[]][]).flatMap(([, i]) => all(i, 'activators', 'Full_Press', 'bindings', 'binding'))) as string[];
      expect(all(m!, 'controller_type')).toEqual([type]); expect([...new Set(binds.flatMap((b) => /^key_press (\w+)/.exec(b)?.[1] ?? []))].sort(), file).toEqual(keys);
      const marks = new Set([...binds.flatMap((b) => /#(\w+)/.exec(b)?.[1] ?? []), 'title', 'description']); for (const l of made.languages) { const words = new Map(all(m!, 'localization', l)[0] as [string, string][]); for (const k of marks) expect(words.get(k), `${file} ${l} ${k}`).toBeTruthy(); }
      const groups = all(m!, 'group', 'id'); expect((all(m!, 'preset', 'group_source_bindings')[0] as [string, string][]).map(([id]) => id)).toEqual(groups);
    }
  });
});

describe('the upload script', () => {
  const win = process.platform === 'win32';
  /** steam/ in a folder with a space in its name, with a stand-in for Valve's program that only says what it was asked. */
  const set = (id: string, game: boolean): string => {
    const d = path.join(dir(), 'my games/steam'), cmd = path.join(d, 'steamcmd'); fs.mkdirSync(cmd, { recursive: true }); if (game) fs.mkdirSync(path.join(d, `../release/steam/${config.exe}-win32-x64`), { recursive: true });
    for (const f of [...Object.keys(steam).filter((x) => /^\w+\.vdf$/.test(x)), 'upload.sh', 'upload.bat']) fs.copyFileSync(path.join(top, 'steam', f), path.join(d, f)); fs.writeFileSync(path.join(d, 'app_build.vdf'), steam['app_build.vdf']!.replace(/"AppID"\t\t"\d+"/, `"AppID"\t\t"${id}"`));
    if (win) { fs.copyFileSync(process.execPath, path.join(cmd, 'steamcmd.exe')); fs.writeFileSync(path.join(d, '+login'), 'console.log("ASKED", process.argv.slice(2).join(" "));'); } // node.exe in disguise: it runs the file that its first word names
    else fs.writeFileSync(path.join(cmd, 'steamcmd.sh'), 'echo "ASKED $2 $3 $4 $5"; cat "$4"\n'); return d;
  };
  const run = (d: string): string => { const r = win ? spawnSync('cmd.exe', ['/d', '/c', 'upload.bat'], { cwd: d, input: 'builder\r\n\r\n', encoding: 'utf8' }) : spawnSync('bash', ['upload.sh', 'builder'], { cwd: d, encoding: 'utf8' }); return `${r.stdout}${r.stderr}`; };
  it('stops with the test number, and without a package', () => { const a = run(set('480', true)), b = run(set('1234560', false)); expect(a).toMatch(/480/); expect(b).toMatch(/There is no game to send/); expect(a + b).not.toMatch(/ASKED/); });
  it('hands the build to Valve\'s program', () => {
    const out = run(set('1234560', true)); expect(out).toMatch(/Sent\./);
    if (win) expect(out).toMatch(/ASKED builder \+run_app_build \.\.\\app_build\.vdf \+quit/); else { expect(out).toMatch(/ASKED builder \+run_app_build \/.*my games\/steam\/app_build\.tmp\.vdf \+quit/); expect(out).toContain('"../release/steam"'); expect(out).toContain('"depot_build_windows.tmp.vdf"'); }
  });
  it.skipIf(win)('is a proper script', () => { execFileSync('bash', ['-n', path.join(top, 'steam/upload.sh')]); });
  it('the one for Windows has line ends that Windows reads', () => { const t = read(path.join(top, 'steam/upload.bat')); expect(t.split('\n').length).toBeGreaterThan(20); expect(/[^\r]\n/.test(t)).toBe(false); });
});
