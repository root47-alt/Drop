/** The cap of a key, in hints and on buttons. With a pad in the hands it shows that button instead (keycap.css). */
import { KEYS } from '../../content/buttons.ts';
import { h } from '../../engine/dom.ts';
import { tr } from '../../engine/i18n.ts';
import './keycap.css';

/** What stands on it: the button of a pad, and the key. */
const CAPS = {
  ok: ['A', KEYS.enter],
  light: ['X', KEYS.space],
  /** Out of a window. */
  back: ['B', 'Esc'],
  /** Out of a scene, where Esc is the menu. */
  del: ['B', KEYS.backspace],
  prev: ['LB', 'Q'],
  next: ['RB', 'E'],
  /** To your pockets, at the table. */
  trick: ['Y', 'E'],
  help: ['LB', 'H'],
  /** To look at something more closely. */
  note: ['LB', 'N'],
  skip: ['RB', 'Shift'],
  arrows: ['PAD', '◀ ▶'],
  updown: ['PAD', '▲ ▼'],
  down: ['PAD', '▼'],
} as const;

export type CapName = keyof typeof CAPS;

export function cap(name: CapName): HTMLElement {
  const [button, key] = CAPS[name];
  const way = name === 'updown' || name === 'down' ? `.${name}` : '';
  return h(`kbd.kc${way}`, { 'data-b': button }, typeof key === 'string' ? key : tr(key));
}
