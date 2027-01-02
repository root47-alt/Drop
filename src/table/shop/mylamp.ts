/** The paper about a lamp of yours. It always hangs at the same place, in front of Watt's sign: there it covers none of your lamps, and no other paper. */
import { COUNTER } from '../../content/counter.ts';
import { SHOP } from '../../content/shop.ts';
import { h } from '../../engine/dom.ts';
import type { T } from '../../engine/i18n.ts';
import { answersOf } from '../../rules/flares.ts';
import { lampKind } from '../../rules/lamps.ts';
import type { Run } from '../../rules/model.ts';
import { sellingPrice } from '../../rules/shop.ts';
import { touchedSocket } from '../../rules/sockets.ts';
import type { CardTable } from '../cardtable.ts';
import { growthAtWatts } from '../growth.ts';
import { tomorrowWith } from './ahead.ts';
import { lampWords, nowLine } from './lampwords.ts';
import { closeUp, inColours } from './paper.ts';
import './mylamp.css';

/** You have moved a lamp once, so you know that it can be done. */
export const HAS_MOVED = 'shop.moved';

export function paperAbout({ g, run }: CardTable, socket: number): HTMLElement {
  const lamp = run.sockets[socket]!;
  const growth = growthAtWatts(lamp);
  const knowsTheOrder = g.data.taught.includes(HAS_MOVED);
  const [name, ...words] = lampWords(g, lamp.id, run, true);
  const price = h('b.sp-sell', null, `${g.tr(SHOP.wattPays)} ${sellingPrice(lamp.id)}`, h('i.sp-jar'));
  const paper = closeUp('of-my-string', [
    h('div.sp-head', null, name, price),
    ...words,
    nowLine(g, run, socket) ?? false,
    !!growth && h('p.sp-now', null, growth),
    !!lamp.underGlass && h('p.sp-now', null, g.tr(whatTheGlassDoes(run, socket))),
    isUnderHerFinger(run, socket) && h('p.sp-finger', null, g.tr(COUNTER.underHerFinger)),
    !knowsTheOrder && h('p.sp-order', null, ...inColours(g.tr(SHOP.order))),
  ]);
  paper.setAttribute('aria-label', g.tr(lampKind(lamp.id).name));
  return paper;
}

/** A heart bulb on your string makes every kiss count three times. */
const whatTheGlassDoes = (run: Run, socket: number): T =>
  answersOf(run, socket) > 2 ? COUNTER.underGlassThrice : COUNTER.underGlass;

const isUnderHerFinger = (run: Run, socket: number): boolean => touchedSocket(tomorrowWith(run)) === socket;
