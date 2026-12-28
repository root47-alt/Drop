/** Which recording belongs to which trick, and to which part of her. The recordings are listed in docs/AUDIO.md. */
import type { Part } from '../rules/model.ts';
import type { TrickId } from '../rules/tricks.ts';

/** Her mouth is missing here: it has a voice. */
export const HER_PARTS: Record<Exclude<Part, 'mouth'>, string> = {
  eyes: 'eyes',
  antennae: 'ants',
  wings: 'wings',
};

/**
 * What must not be late by the blink that a recording needs to load, not even the first time.
 * All of it is loaded when the table is set (31 MB of memory).
 */
export const AT_ONCE: readonly string[] = [
  ...['pull', 'turn', 'land', 'pair', 'whip', 'ha', 'got_away', 'deal', 'shuffle', 'card_hover'],
  ...['tag', 'tag_lie', ...Object.values(HER_PARTS), 'page'],
  ...['lamp', 'lamp_spark', 'lamp_times', 'bulb_kiss', 'bulb_off'],
  ...['blackout_take', 'bulb_flicker', 'bubbles', 'say', 'word_works', 'word_fails'],
  ...['run_down', 'saved', 'puff', 'drip'],
  ...['clack', 'jackpot', 'into_head', 'no_better', 'enough', 'over', 'sober', 'sway', 'face_down'],
  ...['dust', 'flake', 'lamp_dies', 'bulb_on', 'ui_deny', 'ui_open', 'shop_pocket'],
];

export const TRICKS: Record<TrickId, string> = {
  flashlight: 't_flashlight',
  photo: 't_photo',
  magnifier: 't_magnifier',
  sugar: 't_sugar',
  plugs: 't_plugs',
  gloves: 't_gloves',
  letter: 't_letter',
  lipstick: 'lipstick',
  cord: 'plug',
  box: 't_box',
  coffee: 't_coffee',
  alarm: 't_alarm',
};
