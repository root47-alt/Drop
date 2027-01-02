/** The paper about a lamp of yours. It always hangs at the same place, in front of Watt's sign: there it covers none of your lamps, and no other paper. */
import { COUNTER } from '../../content/counter.ts';
import { SHOP } from '../../content/shop.ts';
import { h } from '../../engine/dom.ts';
import { lampKind } from '../../rules/lamps.ts';
import type { Game } from '../../game.ts';
import type { Run } from '../../rules/model.ts';
import { sellingPrice } from '../../rules/shop.ts';
import { touchedSocket } from '../../rules/sockets.ts';
import { cap } from '../../ui/parts.ts';
import type { CardTable } from '../cardtable.ts';
import { growthAtWatts } from '../growth.ts';
import { whatTheGlassDoes } from '../kisses.ts';
import { tomorrowWith } from './ahead.ts';
import { lampWords, nowLine, stoppedLine, warning } from './lampwords.ts';
import { closeUp, inColours } from './paper.ts';
import './mylamp.css';

/** You have moved a lamp once, so you know that it can be done. */
export const HAS_MOVED = 'shop.moved';

export function paperAbout({ g, run }: CardTable, socket: number, isInYourHand: boolean): HTMLElement {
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
    isUnderHerFinger(run, socket) && warning(g.tr(COUNTER.underHerFinger)),
    stoppedLine(g, run, lamp) ?? false,
    !knowsTheOrder && h('p.sp-order', null, ...inColours(g.tr(SHOP.order))),
    ...(isInYourHand ? letItGo(g) : [h('p.sp-keys', null, cap('ok'), g.tr(COUNTER.takeItDown))]),
  ]);
  paper.setAttribute('aria-label', g.tr(lampKind(lamp.id).name));
  return paper;
}

/** For whoever has no mouse to drag it with. */
const letItGo = (g: Game): HTMLElement[] => [
  h('p.sp-keys', null, cap('arrows'), g.tr(COUNTER.anotherPlace)),
  h('p.sp-keys', null, cap('down'), g.tr(COUNTER.intoHisDrawer)),
  h('p.sp-keys', null, cap('ok'), g.tr(COUNTER.letGo)),
];

const isUnderHerFinger = (run: Run, socket: number): boolean => touchedSocket(tomorrowWith(run)) === socket;
