/** The signs for lies and truths in the middle of a sentence, painted like on her tags, and what they make of a card. */
import { TAGS } from '../../content/lessons.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { markPicture } from '../slipmarks.ts';
import { TagPictures } from '../tags.ts';

/** How a sentence writes the two signs. */
const LIE = '∿';

const SPECIAL = /([∿▮][.,:]?|\b(?:volts|voltios|amps?|amperios?)\b)/;

/** A sentence in which ∿ (a lie) and ▮ (the truth) are painted, and volts and amps look like on the meter. */
export const withMarks = (text: string): (string | HTMLElement)[] => text.split(SPECIAL).map(painted);

const sign = (letter: string): HTMLElement => markPicture(letter === LIE ? 'lie' : 'truth', 42);

function painted(piece: string): string | HTMLElement {
  if (!SPECIAL.test(piece)) return piece;
  if (/[∿▮]/.test(piece)) return h('span.mark', null, sign(piece[0]), piece.slice(1));
  return h(piece.startsWith('v') ? 'b.volts' : 'b.amps', null, piece);
}

/** The Blackout, so that you know it when you see it. */
export const blackoutPicture = (g: Game): HTMLElement =>
  h('div.legend', null, example(g, 'truth', null, g.world.art.urls.blackout));

/** Three cards that show what their tags are worth: only lies left, only truths left, or both. */
export function tagLegend(g: Game): HTMLElement {
  const { urls } = g.world.art;
  const tags = new TagPictures(g.gfx);
  return h(
    'div.legend',
    null,
    example(g, 'lie', tags.openPicture('mouth', { lies: 1, truths: 0 }), urls.cake),
    example(g, 'truth', tags.openPicture('eyes', { lies: 0, truths: 2 }), urls.blackout),
    example(g, 'both', tags.openPicture('wings', { lies: 1, truths: 2 })),
  );
}

/** Without a picture the card shows its back. */
function example(
  g: Game,
  look: keyof typeof TAGS,
  tag: HTMLCanvasElement | null,
  picture?: string,
): HTMLElement {
  const card = h('div.card', picture ? { style: { backgroundImage: picture } } : null, tag);
  return h(`figure.${look}`, null, card, h('figcaption', null, g.tr(TAGS[look])));
}
