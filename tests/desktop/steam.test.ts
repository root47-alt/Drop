/** Everything in steam/ that `npm run steam:files` writes: is it up to date, and does Steam understand it? */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { achievements } from '../../src/content/achievements.ts';
import { LANGS } from '../../src/engine/i18n.ts';
import { spoken } from '../../src/engine/langs.ts';
import { LAYOUT, STEAM } from '../../src/engine/steam.ts';
import { project, read } from './disk.ts';
import { config, edition } from './parts.ts';
import {
  type Entry,
  find,
  findLists,
  findWords,
  languages,
  readVdf,
  waiting,
  written,
} from './steamfiles.ts';

describe('files for Steam', () => {
  it('are up to date (if not: npm run steam:files)', () => {
    for (const [file, text] of Object.entries(written))
      expect(read(path.join(project, 'steam', file)).replaceAll('\r', ''), file).toBe(text);
  });

  it('are written by Node alone: nothing in there may need a browser or Vite', () => {
    const program = pathToFileURL(path.join(project, 'steam/files.mjs')).href;
    const words = ['--input-type=module', '-e', `await import(${JSON.stringify(program)})`];
    const { status, stderr } = spawnSync(process.execPath, words, {
      encoding: 'utf8',
      env: { ...process.env, NODE_OPTIONS: '' },
    });
    expect(status, stderr).toBe(0);
  });

  it('every language of the game is known to Steam, and only what the game speaks is told to Steam', () => {
    expect(new Set(Object.values(STEAM))).toEqual(new Set(LANGS.map(({ id }) => id)));
    const complete = spoken.map(({ id }) => id).filter((id) => !waiting[id]); // a book that is still being written waits
    expect(new Set(languages.map((language) => STEAM[language]))).toEqual(new Set(complete));
  });
});

describe('the lists for the upload', () => {
  it('know every depot and find its folder', () => {
    const [app] = findLists(readVdf(written['app_build.vdf']!), 'AppBuild');
    expect(find(app!, 'AppID')).toEqual([String(config.appId)]);
    const depots = depotsOf(app!);
    expect(depots.map(({ id }) => Number(id))).toEqual(config.upload.map((system) => config.depots[system]));
    for (const { id, list } of depots) {
      expect(find(list, 'DepotID')).toEqual([id]);
      expect(find(list, 'FileMapping', 'LocalPath')).toEqual([
        expect.stringMatching(new RegExp(`^${config.exe}-[a-z0-9]+-[a-z0-9]+\\\\\\*$`)),
      ]);
      expect(find(list, 'FileExclusion')).toContain('steam_appid.txt');
    }
  });

  it('send the demo from a folder of its own', () => {
    const [app] = findLists(readVdf(written['app_build_demo.vdf']!), 'AppBuild');
    expect(find(app!, 'AppID')).toEqual([String(config.demo.appId)]);
    expect(find(app!, 'ContentRoot')).toEqual(['..\\release\\steam-demo']);
    for (const { id, list } of depotsOf(app!)) {
      expect(find(list, 'DepotID')).toEqual([id]);
      expect(find(list, 'FileMapping', 'LocalPath')).toEqual([
        expect.stringMatching(new RegExp(`^${config.exe}Demo-`)),
      ]);
    }
  });

  /** The numbers of the depots, and what stands in the lists that belong to them. */
  function depotsOf(app: Entry[]) {
    const [depots] = findLists(app, 'Depots');
    return depots!.map(([id, file]) => {
      const [list] = findLists(readVdf(written[String(file)]!), 'DepotBuild');
      return { id, list: list! };
    });
  }
});

describe('achievements', () => {
  const names = achievements.map(({ id }) => edition.achievement(id));

  it('names that Steam takes, each one once', () => {
    expect(new Set(names).size).toBe(names.length);
    for (const name of names) expect(name).toMatch(/^[A-Z0-9_]{1,60}$/);
    expect(names.length).toBeLessThanOrEqual(100);
  });

  it('texts in every language', () => {
    const [head, ...texts] = readCsv('achievements/achievements-localization.csv');
    expect(head).toEqual(['api_name', 'field', ...languages]);
    expect(texts.length).toBe(names.length * 2);
    for (const row of texts) {
      expect(row.length, row.join()).toBe(head!.length);
      expect(names).toContain(row[0]);
      expect(['name', 'description']).toContain(row[1]);
      for (const cell of row) expect(cell.trim()).not.toBe('');
    }
  });

  it('some of them are a secret', () => {
    const [head, ...rows] = readCsv('achievements/achievements-definitions.csv');
    expect(head![0]).toBe('api_name');
    expect(rows.map((row) => row[0])).toEqual(names);
    const secret = head!.indexOf('spoiler');
    expect(rows.filter((row) => row[secret] === 'true').length).toBe(
      achievements.filter(({ hidden }) => hidden).length,
    );
  });

  it('every one has its two pictures, and no picture is left over', () => {
    const folder = path.join(project, 'steam/achievements/pictures');
    const wanted = names.flatMap((name) => [`${name}_ACHIEVED.png`, `${name}_UNACHIEVED.png`]);
    expect(fs.readdirSync(folder).sort()).toEqual(wanted.sort());
    for (const file of wanted) {
      const png = fs.readFileSync(path.join(folder, file));
      const [width, height] = [png.readUInt32BE(16), png.readUInt32BE(20)];
      expect([width, height], file).toEqual([256, 256]);
    }
  });

  function readCsv(file: string): string[][] {
    return written[file]!.trimEnd().split('\n').map(readRow);
  }
  /** Cells with a comma stand in quotes, and a quote in them is written twice. */
  function readRow(line: string): string[] {
    const cells = [...line.matchAll(/("(?:[^"]|"")*"|[^,]*)(?:,|$)/g)].map((match) => match[1]!);
    if (!line.endsWith(',')) cells.pop(); // after the last cell the pattern finds nothing once more
    return cells.map((cell) => cell.replace(/^"|"$/g, '').replaceAll('""', '"'));
  }
});

describe('pads', () => {
  /** Steam's own words for some keys. */
  const KEYS: Record<string, string> = {
    PageUp: 'PAGE_UP',
    PageDown: 'PAGE_DOWN',
    Home: 'HOME',
    End: 'END',
  };
  const keysOfTheGame = Object.keys(LAYOUT)
    .map((code) => KEYS[code] ?? code)
    .sort();

  const [pads] = findLists(
    readVdf(written['controller_config/actions.vdf']!),
    'Action Manifest',
    'configurations',
  );
  const layouts = pads!.map(([type, where]) => {
    const [file] = findWords(where as Entry[], '0', 'path');
    const [layout] = findLists(readVdf(written[`controller_config/${file}`]!), 'controller_mappings');
    return { type, file, layout: layout! };
  });

  it('Steam knows more than eight kinds, each with its own layout', () => {
    expect(layouts.length).toBeGreaterThan(8);
    for (const { type, layout } of layouts) expect(find(layout, 'controller_type')).toEqual([type]);
  });

  it.each(layouts)('$file: every button of the game, with a name in every language', ({ layout }) => {
    const bindings = findLists(layout, 'group', 'inputs').flatMap((inputs) =>
      inputs.flatMap(([, input]) =>
        findWords(input as Entry[], 'activators', 'Full_Press', 'bindings', 'binding'),
      ),
    );
    const keys = new Set(bindings.flatMap((binding) => /^key_press (\w+)/.exec(binding)?.[1] ?? []));
    expect([...keys].sort()).toEqual(keysOfTheGame);

    const marks = new Set(bindings.flatMap((binding) => /#(\w+)/.exec(binding)?.[1] ?? []));
    for (const language of languages) {
      const [words] = findLists(layout, 'localization', language);
      for (const mark of [...marks, 'title', 'description'])
        expect(findWords(words!, mark)[0], `${language} ${mark}`).toBeTruthy();
    }
  });

  it.each(layouts)('$file: uses every group that it has', ({ layout }) => {
    const [used] = findLists(layout, 'preset', 'group_source_bindings');
    expect(used!.map(([id]) => id)).toEqual(find(layout, 'group', 'id'));
  });
});
