/** The paper about a lamp of yours. It always hangs at the same place, in front of Watt's sign: there it covers no lamp and no other paper. */
import { COUNTER } from '../../content/counter.ts';
import { SHOP } from '../../content/shop.ts';
import { h } from '../../engine/dom.ts';
import { lampKind } from '../../rules/lamps.ts';
import type { Run } from '../../rules/model.ts';
import { sellingPrice } from '../../rules/shop.ts';
import { touchedSocket } from '../../rules/sockets.ts';
import type { CardTable } from '../cardtable.ts';
import { growthOf } from '../growth.ts';
import { tomorrowWith } from './ahead.ts';
import { lampWords, nowLine } from './lampwords.ts';
import { closeUp } from './paper.ts';
import './mylamp.css';

/** You have moved a lamp once, so you know that it can be done. */
export const HAS_MOVED = 'shop.moved';

export function paperAbout({ g, run }: CardTable, socket: number): HTMLElement {
  const lamp = run.sockets[socket]!;
  const growth = growthOf(lamp);
  const knowsTheOrder = g.data.taught.includes(HAS_MOVED);
  const paper = closeUp('of-my-string', [
    ...lampWords(g, lamp.id, run),
    nowLine(g, run, socket, COUNTER.now) ?? false,
    !!growth && h('p.sp-now', null, growth),
    isUnderHerFinger(run, socket) && h('p.sp-finger', null, g.tr(COUNTER.underHerFinger)),
    !knowsTheOrder && h('p.sp-order', null, g.tr(SHOP.order)),
    h('b.sp-sell', null, `${g.tr(SHOP.wattPays)} ${sellingPrice(lamp.id)}`, h('i.sp-jar')),
  ]);
  paper.setAttribute('aria-label', g.tr(lampKind(lamp.id).name));
  return paper;
}

const isUnderHerFinger = (run: Run, socket: number): boolean =>
  touchedSocket(tomorrowWith(run)) === socket;
