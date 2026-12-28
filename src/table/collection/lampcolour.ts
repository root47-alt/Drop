/** The colour of a lamp, at the end of the line with its name: a word and her sign, as on its paper at Watt's counter. */
import { COLOUR_NAMES } from '../../content/colours.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import type { LampId } from '../../rules/lamps.ts';
import { ON_PAPER, signUrl } from '../colours.ts';
import { partsOf } from '../shop/matches.ts';

/** Clear glass has none. A lamp that counts as all four shows the four signs, and needs no word. */
export function colourOf(g: Game, id: LampId): HTMLElement | null {
  const parts = partsOf(id);
  if (!parts.length) return null;
  const signs = parts.map((part) => h('i', { style: { backgroundImage: signUrl(part) } }));
  if (parts.length > 1) return h('span.co-colour.every', null, ...signs);
  const [part] = parts;
  return h('span.co-colour', { style: { color: ON_PAPER[part] } }, g.tr(COLOUR_NAMES[part]), ...signs);
}
