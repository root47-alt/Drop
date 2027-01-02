/** What every key and every button of a pad means to the game. */

/** `n1` to `n9` are the number keys: the cards in her fan. */
export type Key =
  | 'left'
  | 'right'
  | 'up'
  | 'down'
  | 'ok'
  | 'back'
  | 'light'
  | 'trick'
  | 'note'
  | 'help'
  | 'menu'
  | 'skip'
  | `n${Digit}`;
type Digit = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

const DIGITS: readonly Digit[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];

/** By the place on the keyboard (`KeyboardEvent.code`), so that WASD lies where it should in every country. */
export const KEYS: Record<string, Key | undefined> = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'up',
  ArrowDown: 'down',
  KeyA: 'left',
  KeyD: 'right',
  KeyW: 'up',
  KeyS: 'down',
  Enter: 'ok',
  NumpadEnter: 'ok',
  Space: 'ok',
  Escape: 'menu',
  Backspace: 'back',
  KeyF: 'light',
  KeyQ: 'light',
  KeyE: 'trick',
  KeyT: 'trick',
  Tab: 'note',
  KeyN: 'note',
  KeyH: 'help',
  ShiftLeft: 'skip',
  ShiftRight: 'skip',
  ControlLeft: 'skip',
};
for (const digit of DIGITS) {
  KEYS[`Digit${digit}`] = `n${digit}`;
  KEYS[`Numpad${digit}`] = `n${digit}`;
}

/** These repeat themselves while they are held. */
const ARROWS: readonly Key[] = ['left', 'right', 'up', 'down'];
export const isArrow = (key: Key): boolean => ARROWS.includes(key);
