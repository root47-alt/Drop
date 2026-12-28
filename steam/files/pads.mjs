/**
 * What the buttons of a pad do: a layout for Steam Input, one file for every kind of pad. Our layout presses keys. A pad inside Steam looks
 * different to every program; a key always arrives.
 */
import { PAD } from '../../src/content/pad.ts';
import { LAYOUT, STEAM } from '../../src/engine/steam.ts';
import { languages, say } from './languages.mjs';

/**
 * The kinds of pad that Steam knows by name, and what some have on top. What is not in the list gets the nearest of these from Steam.
 *   mouse     the right touch pad moves the mouse
 *   noCross   so the left touch pad has to be one
 */
const PADS = {
  controller_neptune: { file: 'steam-deck', mouse: true },
  controller_xboxone: { file: 'xbox-one' },
  controller_xbox360: { file: 'xbox-360' },
  controller_xboxelite: { file: 'xbox-elite' },
  controller_ps5: { file: 'ps5', mouse: true },
  controller_ps5_edge: { file: 'ps5-edge', mouse: true },
  controller_ps4: { file: 'ps4', mouse: true },
  controller_ps3: { file: 'ps3' },
  controller_switch_pro: { file: 'switch-pro' },
  controller_switch2_pro: { file: 'switch-2-pro' },
  controller_switch_joycon_pair: { file: 'joy-con-pair' },
  controller_steamcontroller_gordon: { file: 'steam-controller', mouse: true, noCross: true },
  controller_generic: { file: 'other' },
};

/** The file that tells Steam which layout belongs to which pad. */
export const listOfPads = () =>
  vdf({
    'Action Manifest': {
      configurations: mapValues(PADS, ({ file }) => ({ 0: { path: `${file}.vdf` } })),
      actions: {},
      localization: {},
    },
  });

export function padLayouts(config) {
  const layouts = {};
  for (const [type, pad] of Object.entries(PADS))
    layouts[`controller_config/${pad.file}.vdf`] = layout(config, type, pad);
  return layouts;
}

function layout(config, type, pad) {
  const groups = groupsOf(pad);
  return vdf({
    controller_mappings: {
      version: 3,
      revision: 1,
      title: '#title',
      description: '#description',
      controller_type: type,
      major_revision: 0,
      minor_revision: 0,
      actions: { Preset_1000001: { title: config.game, legacy_set: 1 } },
      action_layers: {},
      localization: Object.fromEntries(languages.map((language) => [language, words(config, language)])),
      group: groups.map(({ mode, inputs, settings }, id) => ({
        id,
        mode,
        name: '',
        description: '',
        inputs,
        ...(settings && { settings }),
      })),
      preset: {
        id: 0,
        name: 'Preset_1000001',
        group_source_bindings: Object.fromEntries(groups.map(({ source }, id) => [id, `${source} active`])),
      },
      settings: { left_trackpad_mode: 0, right_trackpad_mode: 0 },
    },
  });
}

/** What stands next to the buttons in Steam's own screen: #ok, #back ... */
const words = (config, language) => ({
  title: config.game,
  ...mapValues(PAD, (text) => say(text, STEAM[language])),
});

// ------------------------------------------------------------------ the buttons

/** A group is a part of the pad (`source`) and how Steam reads it (`mode`). */
const groupsOf = ({ mouse, noCross }) => [
  {
    source: 'switch',
    mode: 'switches',
    inputs: buttons({
      button_escape: 'menu',
      button_menu: 'note',
      left_bumper: 'note',
      right_bumper: 'skip',
    }),
  },
  {
    source: 'button_diamond',
    mode: 'four_buttons',
    inputs: buttons({ button_a: 'ok', button_b: 'back', button_x: 'light', button_y: 'trick' }),
  },
  { source: 'joystick', mode: 'dpad', inputs: cross(), settings: { requires_click: 0 } },
  { source: 'right_trigger', mode: 'trigger', inputs: buttons({ edge: 'skip' }) },
  noCross
    ? { source: 'left_trackpad', mode: 'dpad', inputs: cross(), settings: { requires_click: 1 } }
    : { source: 'dpad', mode: 'dpad', inputs: cross(), settings: { requires_click: 0 } },
  ...(mouse
    ? [{ source: 'right_trackpad', mode: 'absolute_mouse', inputs: { click: press('mouse_button LEFT') } }]
    : []),
];

/** From the names of the buttons in Steam to what they do in the game: { button_a: 'ok' }. */
const buttons = (actions) => mapValues(actions, (action) => press(`key_press ${key(action)}, #${action}`));

const cross = () => buttons({ dpad_north: 'up', dpad_south: 'down', dpad_east: 'right', dpad_west: 'left' });

const press = (what) => ({
  activators: { Full_Press: { bindings: { binding: what } } },
  disabled_activators: {},
});

/** Steam has its own words for some keys. */
const KEYS = { PageUp: 'PAGE_UP', PageDown: 'PAGE_DOWN', Home: 'HOME', End: 'END' };
function key(action) {
  const code = Object.keys(LAYOUT).find((name) => LAYOUT[name] === action);
  if (!code) throw new Error(`no key for ${action} in LAYOUT`);
  return KEYS[code] ?? code;
}

// ------------------------------------------------------------------ Valve's own text format

/** An object becomes a block in { }. A list means that the same name comes several times. */
function vdf(block, tab = '') {
  let text = '';
  for (const [name, values] of Object.entries(block))
    for (const value of Array.isArray(values) ? values : [values])
      text +=
        typeof value === 'object'
          ? `${tab}"${name}"\n${tab}{\n${vdf(value, `${tab}\t`)}${tab}}\n`
          : `${tab}"${name}"\t\t"${String(value).replaceAll('"', "'")}"\n`;
  return text;
}

const mapValues = (object, change) =>
  Object.fromEntries(Object.entries(object).map(([name, value]) => [name, change(value)]));
