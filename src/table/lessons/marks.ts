/** Red crosses and green ticks, painted like on her tags, and what they make of a card. */
import { iconUrl } from '../../art/icons.ts';
import { TAGS } from '../../content/lessons.ts';
import { h } from '../../engine/dom.ts';
import type { T } from '../../engine/i18n.ts';
import type { Game } from '../../game.ts';
import type { Part } from '../../rules/model.ts';
import { doodlePic } from '../../ui/parts.ts';
import { LIE_RED, TRUTH_GREEN } from '../tags.ts';

const mark = (sign: string, size: number): HTMLElement =>
  sign === '✗' ? doodlePic('cross', size, LIE_RED, 10) : doodlePic('tick', size, TRUTH_GREEN, 10);

const SPECIAL = /([✗✓]|\b(?:volts|voltios|amps?|amperios?)\b)/;

/** A sentence in which ✗ and ✓ are painted, and volts and amps look like on the meter. */
export const withMarks = (text: string): (string | HTMLElement)[] => text.split(SPECIAL).map(painted);

function painted(piece: string): string | HTMLElement {
  if (!SPECIAL.test(piece)) return piece;
  if (/[✗✓]/.test(piece)) return mark(piece, 42);
  return h(piece.startsWith('v') ? 'b.volts' : 'b.amps', null, piece);
}

/** Three cards that show what their tags were worth: a lie, a truth, and one that can be both. */
export function tagLegend(g: Game): HTMLElement {
  const { urls } = g.world.art;
  return h(
    'div.legend',
    null,
    example(g, 'mouth', '✗', urls.cake, TAGS.lie, 'lie'),
    example(g, 'eyes', '✓', urls.blackout, TAGS.truth, 'truth'),
    example(g, 'wings', '✗✓', null, TAGS.both, 'both'),
  );
}

/** Without a picture the card shows its back. */
function example(
  g: Game,
  part: Part,
  signs: string,
  picture: string | null,
  caption: T,
  look: string,
): HTMLElement {
  const icon = h('i', { style: { backgroundImage: iconUrl(part, 112) } });
  const tag = h('span.tag', null, icon, h('span', null, ...[...signs].map((sign) => mark(sign, 24))));
  const card = h('div.card', picture ? { style: { backgroundImage: picture } } : null, tag);
  return h(`figure.${look}`, null, card, h('figcaption', null, g.tr(caption)));
}
