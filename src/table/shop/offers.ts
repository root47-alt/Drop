/** The four lamps on Watt's cable. Each has a price on a thread, and a paper that says what it does. */
import type { P3 } from '../../art/brush.ts';
import { COUNTER } from '../../content/counter.ts';
import { SHOP } from '../../content/shop.ts';
import { h } from '../../engine/dom.ts';
import { damp, Spring } from '../../engine/ease.ts';
import type { Game } from '../../game.ts';
import { lampKind, type LampId } from '../../rules/lamps.ts';
import type { Run } from '../../rules/model.ts';
import { INK, line, svg } from '../../ui/scrawl.ts';
import type { LampPictures } from '../lampart.ts';
import type { Place } from './flights.ts';
import { LampView } from './lampview.ts';
import { lampWords, nowLine } from './lampwords.ts';
import { withLamp } from './now.ts';
import { keepOnPaper } from './paper.ts';
import type { Shining } from './room.ts';
import { ThreadPrice } from './threadprice.ts';
import './offers.css';

/** Where his lamps hang, in stage pixels. */
const HOOKS: readonly Place[] = [
  [518, 280],
  [814, 290],
  [1110, 290],
  [1406, 280],
];
/** They hang closer to you than the lamps on your string. */
export const OFFER_SIZE = 1.12;
/** A lamp that is too expensive keeps a little of its light. */
const OUT_OF_REACH = 0.45;

/** A lamp that goes back to its shelf is pulled up, as if somebody drew in the cable. */
const PULLED_UP: Keyframe = { transform: 'translateY(-420px) rotate(-14deg)', opacity: 0 };
/** The papers of a lamp that you have bought have nothing left to hang on. */
const FALLING: Keyframe = { transform: 'translateY(300px) rotate(11deg)', opacity: 0 };

export class Offers {
  readonly el = h('div.sp-offers');
  readonly all: readonly Offer[];

  constructor(g: Game, pictures: LampPictures, press: (offer: number) => void) {
    this.all = HOOKS.map((hook, i) => new Offer(g, pictures, hook, i, () => press(i)));
    this.el.append(h('i.sp-cable', { html: cable() }), ...this.all.map(({ el }) => el));
  }

  /** Hangs up what Watt sells now. Other lamps swing in, one after the other. */
  show(run: Run): void {
    run.shop!.lamps.forEach((id, i) => this.all[i].show(id, run));
  }

  /** All of them make way for others, even if one of the others is the same. */
  renew(): void {
    for (const offer of this.all) offer.clear();
  }

  update(dt: number): void {
    for (const offer of this.all) offer.update(dt);
  }

  get lights(): Shining[] {
    return this.all.flatMap((offer) => offer.shining ?? []);
  }
}

export class Offer {
  readonly el: HTMLElement;
  /** What hangs there. It is thrown away and made again for every lamp. */
  private lot = h('div.sp-lot');
  private paper = h('div.sp-paper');
  private lamp: LampView | null = null;
  private readonly price: ThreadPrice;
  private readonly swing = new Spring(0, 0, 30, 0.1);
  private glow = 0;
  private isPossible = true;

  constructor(
    private readonly g: Game,
    private readonly pictures: LampPictures,
    readonly hook: Place,
    private readonly place: number,
    press: () => void,
  ) {
    this.price = new ThreadPrice(g, place + 3);
    this.el = h('button.sp-offer', { style: { left: `${hook[0]}px`, top: `${hook[1]}px` }, onclick: press });
    this.el.append(this.lot);
  }

  /** A lamp that you can pay stays bright, also when every socket has its lamp: you only have to sell one. */
  show(id: LampId | null, run: Run): void {
    if (id !== (this.lamp?.id ?? null)) this.change(id);
    if (!id) return;
    const { price } = lampKind(id);
    this.isPossible = run.dust >= price;
    this.price.show(price, run.dust);
    this.el.classList.toggle('poor', !this.isPossible);
    this.write(id, run);
  }

  /** What it says depends on your string, and that changes with everything that you buy and sell. */
  private write(id: LampId, run: Run): void {
    const { g, paper } = this;
    const place = run.sockets.indexOf(null);
    const string = place < 0 ? run : withLamp(run, id, place);
    const now = place < 0 ? null : nowLine(g, string, place, COUNTER.onYourString);
    paper.replaceChildren(...lampWords(g, id, string), ...(now ? [now] : []));
  }

  /** It is yours. The lamp flies away by itself, see flights.ts. */
  sell(): void {
    this.lamp?.el.remove();
    this.change(null, FALLING);
  }

  private change(id: LampId | null, way = PULLED_UP): void {
    this.takeAway(this.lot, way);
    this.lamp = id && new LampView(this.pictures, id);
    this.lot = h('div.sp-lot', null, ...(this.lamp ? this.hangUp(this.lamp) : []));
    this.el.append(this.lot);
    this.el.toggleAttribute('inert', !id);
    this.glow = 0;
    if (id) this.swingIn();
  }

  private hangUp(lamp: LampView): HTMLElement[] {
    const { g } = this;
    const flag = hasOwned(g, lamp.id) ? [] : [h('em.sp-flag', null, g.tr(SHOP.isNew))];
    this.paper = h('div.sp-paper');
    keepOnPaper(this.paper, this.place + 11);
    this.price.hangBeside(lamp.edge * OFFER_SIZE);
    this.el.setAttribute('aria-label', g.tr(lampKind(lamp.id).name));
    return [lamp.el, ...flag, this.price.el, this.paper];
  }

  private takeAway(lot: HTMLElement, way: Keyframe): void {
    const leaving = lot.animate([{ transform: 'none' }, way], {
      duration: 190,
      easing: 'ease-in',
      fill: 'forwards',
    });
    leaving.onfinish = () => lot.remove();
  }

  private swingIn(): void {
    const from = { transform: 'translateY(-420px) rotate(16deg)', opacity: 0 };
    this.lot.animate([from, { opacity: 1, offset: 0.4 }, { transform: 'none' }], {
      duration: 300,
      delay: 60 + this.place * 45,
      easing: 'cubic-bezier(.2, 1.4, .4, 1)',
      fill: 'backwards',
    });
    this.swing.snap(0);
    this.swing.kick(3.2);
  }

  clear(): void {
    this.change(null);
  }

  update(dt: number): void {
    const { lamp, swing } = this;
    const draught = Math.random() < dt * 0.1;
    if (draught) swing.kick((Math.random() - 0.5) * 0.4);
    swing.step(dt);
    const isChosen = this.el.classList.contains('sel');
    this.glow = damp(this.glow, this.brightness(isChosen), 0.08, dt);
    lamp?.hang(0, 0, OFFER_SIZE * (isChosen ? 1.06 : 1), swing.x * 0.2);
    lamp?.el.style.setProperty('--lit', this.glow.toFixed(2));
    this.price.swing(swing.x * 0.5);
  }

  /** Brighter while you look at it. */
  private brightness(isChosen: boolean): number {
    if (!this.lamp) return 0;
    if (!this.isPossible) return OUT_OF_REACH;
    return isChosen ? 1.35 : 1;
  }

  get shining(): Shining | null {
    if (!this.lamp) return null;
    const [x, y] = this.hook;
    return { x, y: y + this.lamp.drop * OFFER_SIZE, colour: this.lamp.picture.light, level: this.glow };
  }

  get id(): LampId | null {
    return this.lamp?.id ?? null;
  }
}

/** Has this lamp ever hung on a string of yours? */
const hasOwned = (g: Game, id: LampId): boolean => g.data.profile.lamps.owned.includes(id);

/** Two wires carry his cable. They come down beside his sign: the only place where they cross none of your lamps. */
const WIRES = [716, 1208] as const;
const WIRE_ENDS = 262;

/** From hook to hook, and up to the two wires in between, it hangs in soft bows. */
function cable(): string {
  const [first, second, third, last] = HOOKS;
  const held = WIRES.map((x): Place => [x, WIRE_ENDS]);
  const way = [first, held[0], second, third, held[1], last];
  const bows = way.slice(1).flatMap(([x1, y1], i): P3[] => {
    const [x0, y0] = way[i];
    const slack = Math.abs(x1 - x0) * 0.11;
    return [0, 0.25, 0.5, 0.75].map((t): P3 => [
      x0 + (x1 - x0) * t,
      y0 + (y1 - y0) * t + slack * 4 * t * (1 - t),
      7,
    ]);
  });
  const wires = WIRES.map((x) =>
    line(
      [
        [x, -20, 4],
        [x + 1, 120, 4.5],
        [x, WIRE_ENDS + 2, 5],
      ],
      INK,
      x,
      0.3,
    ),
  );
  return svg(1920, 400, wires.join('') + line([...bows, [...last, 7]], INK, 4, 0.3));
}
