/**
 * Writes the files that Steam wants, out of what the game already knows. Nothing in them is typed twice.
 *
 *   npm run steam:files
 *
 *   app_build.vdf, depot_build_*.vdf   what is uploaded (upload.bat, upload.sh)     from electron/config.cjs. With _demo: the same for the free demo
 *   achievements/                      two tables for the import, one to read       from src/content/achievements.ts
 *   controller_config/                 what the buttons of a pad do, Steam Input    from LAYOUT in src/engine/shell.ts and src/content/pad.ts
 *
 * Run it when one of these has changed or when the game has learned a language, and commit the result. tests/desktop.test.ts notices when somebody forgot.
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { config as names } from '../electron/names.mjs';
import { achievements } from '../src/content/achievements.ts';
import { PAD } from '../src/content/pad.ts';
import { LANGS } from '../src/engine/i18n.ts';
import { LAYOUT, STEAM } from '../src/engine/shell.ts';

const require = createRequire(import.meta.url),
  config = names(),
  demo = require('../electron/edition.cjs').of(config, true), // after names() has looked at the file
  { version } = require('../package.json'),
  here = path.dirname(fileURLToPath(import.meta.url));
/** English and Spanish stand in the scripts, every other language has a book in src/content/lang. Without one the game does not speak it, and then Steam hears nothing of it either. */
const books = {};
for (const { id } of LANGS) {
  const f = path.join(here, `../src/content/lang/${id}.ts`);
  if (fs.existsSync(f)) books[id] = (await import(pathToFileURL(f).href)).default;
}
const find = (t, l) => t[l] ?? books[l][`${t.en}|${t.es}`] ?? books[l][t.en];
/** Loud words stand *like this* in languages without capitals. Steam knows no loud words. */
const say = (t, l) => (l === 'en' || l === 'es' ? t[l] : find(t, l).replaceAll('*', ''));
/** A book that is still being written: Steam hears of a language when every name in here has been translated. Language -> how many are missing. */
const all = [...achievements.flatMap((a) => [a.name, a.desc]), ...Object.values(PAD)];
export const waiting = Object.fromEntries(
  Object.keys(books)
    .map((l) => [l, all.filter((t) => find(t, l) === undefined).length])
    .filter(([, n]) => n),
);
/** The languages of the game by their names in Steam. These are the ones to tick in Steamworks. (Players from Portugal or Taiwan get the nearest one, but that is not a language of its own.) */
export const languages = ['english', 'latam', 'spanish', 'brazilian', 'schinese', 'japanese'].filter(
  (s) => STEAM[s] === 'en' || STEAM[s] === 'es' || (books[STEAM[s]] && !waiting[STEAM[s]]),
);

// ---------------------------------------------------------------- Valve's own text format
/** [name, value or list, note] */
const vdf = (list, tab = '') =>
  list
    .map(([k, v, note]) =>
      Array.isArray(v)
        ? `${tab}"${k}"\n${tab}{\n${vdf(v, `${tab}\t`)}${tab}}\n`
        : `${tab}"${k}"\t\t"${String(v).replaceAll('"', "'")}"${note ? `\t// ${note}` : ''}\n`,
    )
    .join('');
const head =
  '// Written by `npm run steam:files`. Changes in here are lost at the next run: change electron/config.cjs.\n';

// ---------------------------------------------------------------- what is uploaded. Paths with \ like in Valve's examples; upload.sh turns them round for Linux and macOS
const SYSTEMS = {
  win32: ['windows', 'win32-x64', 'Windows'],
  linux: ['linux', 'linux-x64', 'Linux'],
  darwin: ['macos', 'darwin-arm64', 'macOS'],
};
const part = (c) => (c.isDemo ? 'demo_' : ''),
  depotFile = (p, c) => `depot_build_${part(c)}${SYSTEMS[p][0]}.vdf`;
const appBuild = (c) =>
  head +
  vdf([
    [
      'AppBuild',
      [
        ['AppID', c.appId],
        ['Desc', `v${version}`, 'a note for you, players never see it'],
        ['Preview', 0, '1 = a rehearsal: everything is checked, nothing is uploaded'],
        [
          'SetLive',
          '',
          'the name of a beta branch, if every upload should go there at once. The branch "default" can only be changed on the website',
        ],
        ['ContentRoot', `..\\release\\steam${c.isDemo ? '-demo' : ''}`],
        ['BuildOutput', '..\\release\\steam-output', 'logs, and a memory that makes the next upload faster'],
        ['Depots', c.upload.map((p) => [c.depots[p], depotFile(p, c), SYSTEMS[p][2]])],
      ],
    ],
  ]);
const depotBuild = (p, c) =>
  head +
  vdf([
    [
      'DepotBuild',
      [
        ['DepotID', c.depots[p]],
        [
          'FileMapping',
          [
            ['LocalPath', `${c.exe}-${SYSTEMS[p][1]}\\*`],
            ['DepotPath', '.'],
            ['Recursive', 1],
          ],
        ],
        ...['*.pdb', '*.map', '*.log', 'steam_appid.txt'].map((f) => ['FileExclusion', f]),
      ],
    ],
  ]);

// ---------------------------------------------------------------- achievements
const cell = (s) => (/[",\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s),
  csv = (rows) => `${rows.map((r) => r.map(cell).join(',')).join('\n')}\n`,
  api = (a) => config.achievement(a.id);
const definitions = () =>
  csv([
    [
      'api_name',
      'setid',
      'permission',
      'spoiler',
      'archived',
      'progress_stat_name',
      'progress_stat_min',
      'progress_stat_max',
    ],
    ...achievements.map((a) => [api(a), '', 'Client', String(!!a.hidden), 'false', '', '', '']),
  ]);
const texts = () =>
  csv([
    ['api_name', 'field', ...languages],
    ...achievements.flatMap((a) => [
      [api(a), 'name', ...languages.map((l) => say(a.name, STEAM[l]))],
      [api(a), 'description', ...languages.map((l) => say(a.desc, STEAM[l]))],
    ]),
  ]);
const mine = LANGS.filter(({ id }) => languages.some((s) => STEAM[s] === id));
const table = () => `# The ${achievements.length} achievements

Written by \`npm run steam:files\` from \`src/content/achievements.ts\`. To read, not to type: the two .csv files next to this one hold the same for the import (steam/README.md, step 11).

Every achievement has two pictures in \`pictures/\`, for example \`${api(achievements[0])}_ACHIEVED.png\` and, for those who do not have it yet, \`${api(achievements[0])}_UNACHIEVED.png\`.

| Name for the program | Hidden | ${mine.map((l) => l.name).join(' | ')} |
|---|---|${mine.map(() => '---|').join('')}
${achievements.map((a) => `| \`${api(a)}\` | ${a.hidden ? 'yes' : ''} | ${mine.map(({ id }) => `**${say(a.name, id)}**<br>${say(a.desc, id)}`).join(' | ')} |`).join('\n')}
`;

// ---------------------------------------------------------------- pads
/** Our layout presses keys. A pad inside Steam looks different to every program; a key always arrives. */
const KEYS = { PageUp: 'PAGE_UP', PageDown: 'PAGE_DOWN', Home: 'HOME', End: 'END' },
  key = (game) => {
    const code = Object.keys(LAYOUT).find((c) => LAYOUT[c] === game);
    if (!code) throw new Error(`no key for ${game} in LAYOUT`);
    return KEYS[code] ?? code;
  };
const press = (what) => [
    ['activators', [['Full_Press', [['bindings', [['binding', what]]]]]]],
    ['disabled_activators', []],
  ],
  button = (name, game) => [name, press(`key_press ${key(game)}, #${game}`)];
const CROSS = [
    button('dpad_north', 'up'),
    button('dpad_south', 'down'),
    button('dpad_east', 'right'),
    button('dpad_west', 'left'),
  ],
  MOUSE = [['click', press('mouse_button LEFT')]];
/** The kinds of pad Steam knows by name. What is not in the list gets the nearest of these from Steam. `extra` is what some have on top. */
const PADS = {
  controller_neptune: ['steam-deck', 'mouse'],
  controller_xboxone: ['xbox-one', ''],
  controller_xbox360: ['xbox-360', ''],
  controller_xboxelite: ['xbox-elite', ''],
  controller_ps5: ['ps5', 'mouse'],
  controller_ps5_edge: ['ps5-edge', 'mouse'],
  controller_ps4: ['ps4', 'mouse'],
  controller_ps3: ['ps3', ''],
  controller_switch_pro: ['switch-pro', ''],
  controller_switch2_pro: ['switch-2-pro', ''],
  controller_switch_joycon_pair: ['joy-con-pair', ''],
  controller_steamcontroller_gordon: ['steam-controller', 'mouse cross'],
  controller_generic: ['other', ''],
};
const layout = (type, extra) => {
  const groups = [
    [
      'switch',
      'switches',
      [
        button('button_escape', 'menu'),
        button('button_menu', 'note'),
        button('left_bumper', 'note'),
        button('right_bumper', 'skip'),
      ],
    ],
    [
      'button_diamond',
      'four_buttons',
      [
        button('button_a', 'ok'),
        button('button_b', 'back'),
        button('button_x', 'light'),
        button('button_y', 'trick'),
      ],
    ],
    ['joystick', 'dpad', CROSS, [['requires_click', 0]]],
    ['right_trigger', 'trigger', [button('edge', 'skip')]],
    ...(extra.includes('cross')
      ? [['left_trackpad', 'dpad', CROSS, [['requires_click', 1]]]]
      : [['dpad', 'dpad', CROSS, [['requires_click', 0]]]]),
    ...(extra.includes('mouse') ? [['right_trackpad', 'absolute_mouse', MOUSE]] : []),
  ];
  return vdf([
    [
      'controller_mappings',
      [
        ['version', 3],
        ['revision', 1],
        ['title', '#title'],
        ['description', '#description'],
        ['controller_type', type],
        ['major_revision', 0],
        ['minor_revision', 0],
        [
          'actions',
          [
            [
              'Preset_1000001',
              [
                ['title', config.game],
                ['legacy_set', 1],
              ],
            ],
          ],
        ],
        ['action_layers', []],
        [
          'localization',
          languages.map((l) => [
            l,
            [['title', config.game], ...Object.entries(PAD).map(([k, v]) => [k, say(v, STEAM[l])])],
          ]),
        ],
        ...groups.map(([, mode, inputs, settings], i) => [
          'group',
          [
            ['id', i],
            ['mode', mode],
            ['name', ''],
            ['description', ''],
            ['inputs', inputs],
            ...(settings ? [['settings', settings]] : []),
          ],
        ]),
        [
          'preset',
          [
            ['id', 0],
            ['name', 'Preset_1000001'],
            ['group_source_bindings', groups.map(([source], i) => [i, `${source} active`])],
          ],
        ],
        [
          'settings',
          [
            ['left_trackpad_mode', 0],
            ['right_trackpad_mode', 0],
          ],
        ],
      ],
    ],
  ]);
};
const manifest = () =>
  vdf([
    [
      'Action Manifest',
      [
        [
          'configurations',
          Object.entries(PADS).map(([type, [file]]) => [type, [['0', [['path', `${file}.vdf`]]]]]),
        ],
        ['actions', []],
        ['localization', []],
      ],
    ],
  ]);

/** Path inside steam/ and what stands in it. */
export const files = () => ({
  ...Object.fromEntries(
    [config, demo].flatMap((c) => [
      [`app_build${c.isDemo ? '_demo' : ''}.vdf`, appBuild(c)],
      ...Object.keys(SYSTEMS).map((p) => [depotFile(p, c), depotBuild(p, c)]),
    ]),
  ),
  'achievements/achievements-definitions.csv': definitions(),
  'achievements/achievements-localization.csv': texts(),
  'achievements/achievements.md': table(),
  'controller_config/actions.vdf': manifest(),
  ...Object.fromEntries(
    Object.entries(PADS).map(([type, [file, extra]]) => [
      `controller_config/${file}.vdf`,
      layout(type, extra),
    ]),
  ),
});
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  for (const [f, text] of Object.entries(files())) {
    const p = path.join(here, f);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    const old = fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null;
    if (old !== text) {
      fs.writeFileSync(p, text);
      console.log(old === null ? 'new      ' : 'changed  ', `steam/${f}`);
    }
  }
  for (const [l, n] of Object.entries(waiting))
    console.log(`left out: ${l}, ${n} of ${all.length} texts have no translation yet`);
  console.log(
    config.appId === 480
      ? 'Still with the test number 480: put your AppID into electron/config.cjs before the upload.'
      : `For AppID ${config.appId}${demo.appId === 480 ? '. The demo has no number of its own yet' : `, demo ${demo.appId}`}.`,
  );
}
