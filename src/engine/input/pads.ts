/** Gamepads as the browser sees them (also the Steam Deck). They have no events: somebody has to ask them. */
import type { Key } from './keys.ts';

/** What stands on the buttons. */
export type PadKind = 'xbox' | 'ps' | 'nin';

const SONY = /054c|sony|dualsense|dualshock/i;
/** A and B, X and Y have changed places there: whoever holds one presses A for yes, wherever it is. */
const NINTENDO = /057e|nintendo|joy-con|switch/i;

/** The number of every button in the standard mapping. The first four are the ones with letters or signs. */
const BUTTONS: readonly [button: number, key: Key][] = [
  [0, 'ok'],
  [1, 'back'],
  [2, 'light'],
  [3, 'trick'],
  [4, 'note'],
  [5, 'skip'],
  [7, 'skip'],
  [8, 'note'],
  [9, 'menu'],
  [12, 'up'],
  [13, 'down'],
  [14, 'left'],
  [15, 'right'],
];
const WITH_LETTERS = 4;
/** So far a stick has to be pushed to count as an arrow. */
const PUSHED = 0.55;

/** On the desktop only while the window is in front: there the game also runs behind others. */
export const connectedPads = (): Gamepad[] =>
  window.shell && !document.hasFocus()
    ? []
    : (navigator.getGamepads?.() ?? []).filter((pad): pad is Gamepad => !!pad);

export function kindOf(pads: readonly Gamepad[]): PadKind {
  if (pads.some(({ id }) => SONY.test(id))) return 'ps';
  return pads.some(({ id }) => NINTENDO.test(id)) ? 'nin' : 'xbox';
}

/** Everything that is held down on this pad now. */
export function keysOn({ id, buttons, axes }: Gamepad): Key[] {
  const isSwapped = NINTENDO.test(id);
  const keys = BUTTONS.filter(([button]) => {
    const place = isSwapped && button < WITH_LETTERS ? button ^ 1 : button;
    return buttons[place]?.pressed;
  }).map(([, key]) => key);
  const [x = 0, y = 0] = axes;
  if (x < -PUSHED) keys.push('left');
  if (x > PUSHED) keys.push('right');
  if (y < -PUSHED) keys.push('up');
  if (y > PUSHED) keys.push('down');
  return keys;
}
