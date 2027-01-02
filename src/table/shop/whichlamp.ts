/** You want a kiss under glass, and one of your lamps gets it. Those that have one already are out as long as you choose. */
import { COUNTER } from '../../content/counter.ts';
import { SHOP } from '../../content/shop.ts';
import { h } from '../../engine/dom.ts';
import { canWorkTwice, socketsForGlass } from '../../rules/kisses.ts';
import { Nav } from '../../ui/nav.ts';
import { btn } from '../../ui/parts.ts';
import { whatTheGlassWouldDo } from '../kisses.ts';
import type { Counter } from './counter.ts';
import { OnYourFinger } from './onyourfinger.ts';
import './whichlamp.css';

/** Until then a press means nothing: it is the second half of a double click on the kiss. */
const DOUBLE_CLICK_MS = 450;
/** Or it would hide the lamp that you point at. */
const BELOW_THE_MOUSE = [56, 74] as const;

export class WhichLamp {
  readonly nav: Nav;
  /** It hangs on your finger. */
  readonly kiss: OnYourFinger;
  /** A veil over everything but your string. */
  private readonly el = h('div.sp-which');
  private readonly why = h('p.why');
  private readonly possible: readonly number[];
  private answer: (socket: number | null) => void = () => {};

  constructor(private readonly counter: Counter) {
    const { g, mine, run, goods, flights } = counter;
    const { kiss } = goods.all;
    this.kiss = new OnYourFinger(g, kiss.copy(), kiss.place, 0.7, BELOW_THE_MOUSE);
    flights.el.append(this.kiss.el);
    this.possible = socketsForGlass(run);
    const notNow = btn(g.tr(SHOP.notNow), () => this.answer(null), { seed: 5, key: 'back' });
    this.el.append(h('h2', null, g.tr(COUNTER.whichLamp)), this.why, notNow);
    mine.el.before(this.el);
    mine.offer(this.possible);
    const lamps = this.possible.map((socket) => mine.sockets[socket]);
    this.nav = new Nav(g, counter.el, {
      modal: true,
      back: () => this.answer(null),
      first: () => lamps[0],
      rows: () => [lamps, [notNow]],
    });
    this.nav.grace.begin(DOUBLE_CLICK_MS);
    counter.whichLamp = this;
  }

  /** Resolves with a socket, or with null if you have changed your mind. */
  ask(): Promise<number | null> {
    return new Promise((resolve) => {
      this.answer = (socket) => {
        if (!this.nav.grace.counts()) return;
        this.answer = () => {};
        this.close();
        resolve(socket);
      };
    });
  }

  press(socket: number): void {
    if (this.possible.includes(socket)) this.answer(socket);
    else this.counter.table.sounds.notPossible();
  }

  /** Called all the time: a lamp says what it would get, why it is out, or why it would be a waste, as soon as you look at it. */
  update(dt: number): void {
    const { mine } = this.counter;
    this.kiss.update(dt, this.nav);
    const why = this.about(mine.sockets.indexOf(this.nav.el!));
    if (this.why.textContent !== why) this.why.textContent = why;
  }

  private about(socket: number): string {
    const { g, run } = this.counter;
    const lamp = run.sockets[socket];
    if (!lamp) return '';
    if (lamp.underGlass) return g.tr(COUNTER.hasOne);
    return canWorkTwice(lamp.id) ? g.tr(whatTheGlassWouldDo(run, socket)) : g.tr(COUNTER.onlySafe);
  }

  private close(): void {
    this.counter.whichLamp = null;
    this.counter.mine.offer(null);
    this.nav.end();
    this.kiss.el.remove();
    this.el.remove();
  }
}
