/**
 * A night begins: one wide pull of the brush over the empty table. It says which night it is, how much light she can
 * take, and in one dry line how her day was (src/content/nights.ts).
 */
import type { T } from '../../engine/i18n.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { SHOP } from '../../content/shop.ts';
import { TABLE } from '../../content/table.ts';
import { INK, PINK, group, swash, uri } from '../../ui/scrawl.ts';
import { amount } from '../numbers.ts';

export interface NightCard {
  /** From 0 on. */
  night: number;
  /** She has stayed sober and comes for the same night once more. */
  again: boolean;
  limit: number;
  /** One dry line of the narrator. */
  story: T;
}

/** The stroke is longer than the stage is wide: it comes from outside, and only its dry end can be seen. */
const STROKE = { w: 2080, h: 350 };
/** Milliseconds for the brush, for the number that counts up, and for getting out of the way. */
const PULL = 260;
const COUNT = 520;
const LEAVE = 200;
/** So long it stands there, and a little longer for every letter of the story. */
const STAND = 900;
const PER_LETTER = 26;

export async function showNightCard(g: Game, host: HTMLElement, card: NightCard): Promise<void> {
  const title = h('h2', null, g.tr(card.again ? SHOP.onceMore : TABLE.night, { n: card.night + 1 }));
  const watts = h('b');
  const limit = h('div.limit', null, g.tr(SHOP.sheCanTake), watts);
  const story = h('p', null, g.tr(card.story));
  const el = h('div.tb-card', null, h('div.first', null, title, limit), story);
  el.style.backgroundImage = strokeAcross(card.night + 3);
  host.append(el);

  g.snd.sfx('draw', { vol: 0.7, rate: 0.8 });
  await g.dir.tween(PULL, (k) => uncover(el, 0, k));
  g.snd.sfx('stamp', { vol: 0.6 });
  void g.dir.tween(COUNT, (k) => {
    watts.textContent = `${amount(card.limit * k)} W`;
  });
  await g.wait(STAND + PER_LETTER * story.textContent!.length);
  g.snd.sfx('draw', { vol: 0.35, rate: 1.15 });
  await g.dir.tween(LEAVE, (k) => uncover(el, k, 1));
  el.remove();
}

/** What can be seen of the stroke: from one part of its length to another. */
function uncover(el: HTMLElement, from: number, to: number): void {
  el.style.clipPath = `inset(-20% ${(1 - to) * 100}% -20% ${from * 100}%)`;
}

function strokeAcross(seed: number): string {
  const { w, h: height } = STROKE;
  const pull = (fill: string): string => swash(w, height - 14, { seed, fill, dry: 17, run: 0.55 });
  return uri(w, height, group(pull(PINK), 0, 14) + pull(INK));
}
