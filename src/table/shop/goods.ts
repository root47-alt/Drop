/** What stands on Watt's counter: a trick, a sticker, a spare fuse, the bell that calls for other lamps, and after the week a kiss of hers. */
import { COUNTER } from '../../content/counter.ts';
import { SHOP } from '../../content/shop.ts';
import { TABLE } from '../../content/table.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { isTonight } from '../../rules/houserules.ts';
import { kissPrice, socketsForGlass } from '../../rules/kisses.ts';
import type { Run } from '../../rules/model.ts';
import { canCarryMore, fusePrice, MOST_FUSES, rerollPrice } from '../../rules/shop.ts';
import { stickerKind } from '../../rules/stickers.ts';
import { trickKind } from '../../rules/tricks.ts';
import { writeSmaller } from '../frame/writesmaller.ts';
import { stickerUrl } from '../stickerart.ts';
import { trickUrl } from '../trickart.ts';
import { tomorrowWith } from './ahead.ts';
import { glassBell, spareFuse } from './drawings.ts';
import type { Place } from './flights.ts';
import { forTheList, listLine } from './forthelist.ts';
import { aboutTheFuse } from './fusepaper.ts';
import { notTomorrow, warning } from './lampwords.ts';
import { inColours, onPaper } from './paper.ts';
import { PriceTag } from './pricetag.ts';
import { ribbon } from './ribbon.ts';
import './goods.css';

/** A taller paper would push the thing and its price up behind the lamps. */
const TALLEST_PAPER = 272;

export type GoodName = 'trick' | 'sticker' | 'fuse' | 'others' | 'kiss';

/** One thing on the counter, as you read it. */
interface Ware {
  name: string;
  text?: string;
  /** Written below: it would help with a goal on your list. */
  forTheList?: string;
  /** You can have it, but tomorrow it does nothing. */
  warning?: string;
  /** Written on its paper: why you cannot take it, even with all the dust of the world. */
  problem?: string;
  /** A deed has just brought it. */
  isFresh?: boolean;
  price: number;
  picture: Partial<CSSStyleDeclaration> | string;
}

export class Goods {
  readonly el = h('div.sp-goods');
  readonly all: Readonly<Record<GoodName, Good>>;

  constructor(
    private readonly g: Game,
    press: (name: GoodName) => void,
  ) {
    const good = (name: GoodName, seed: number): Good => new Good(g, name, seed, () => press(name));
    this.all = {
      trick: good('trick', 21),
      sticker: good('sticker', 22),
      fuse: good('fuse', 23),
      others: good('others', 24),
      kiss: good('kiss', 25),
    };
    this.el.append(...Object.values(this.all).map(({ el }) => el));
  }

  show(run: Run): void {
    const { trick, sticker, fuse, others, kiss } = this.all;
    trick.show(this.trick(run), run.dust);
    sticker.show(this.sticker(run), run.dust);
    fuse.show(this.fuse(run), run.dust);
    others.show(this.others(run), run.dust);
    kiss.show(this.kiss(run), run.dust);
  }

  /** Somebody hits the bell. */
  ring(): void {
    this.all.others.jingle();
  }

  private trick(run: Run): Ware | null {
    const id = run.shop!.trick;
    if (!id) return null;
    const { name, text, price } = trickKind(id);
    return {
      name: this.g.tr(name),
      text: `${this.g.tr(text)} ${this.g.tr(TABLE.worksOnce)}`,
      forTheList: forTheList(this.g, run, 'tricks', id),
      problem: canCarryMore(run) ? undefined : this.g.tr(COUNTER.pocketsFull),
      isFresh: run.shop!.fresh.tricks.includes(id),
      price,
      picture: { backgroundImage: `url(${trickUrl(id)})` },
    };
  }

  private sticker(run: Run): Ware | null {
    const id = run.shop!.sticker;
    if (!id) return null;
    const { name, text, price } = stickerKind(id);
    return {
      name: this.g.tr(name),
      text: this.g.tr(text),
      forTheList: forTheList(this.g, run, 'stickers', id),
      warning: isTonight(tomorrowWith(run), 'cleanBacks') ? notTomorrow(this.g, 'cleanBacks') : undefined,
      price,
      picture: { backgroundImage: stickerUrl(id) },
    };
  }

  private fuse(run: Run): Ware | null {
    if (run.fuses >= MOST_FUSES) return null;
    return {
      name: this.g.tr(SHOP.fuse),
      text: this.g.tr(aboutTheFuse(run)),
      price: fusePrice(run),
      picture: spareFuse(),
    };
  }

  /** Only after the week. It has a place of its own, in front of his sign. */
  private kiss(run: Run): Ware | null {
    if (!run.shop!.hasKiss) return null;
    return {
      name: this.g.tr(COUNTER.kiss),
      text: this.g.tr(COUNTER.kissText),
      problem: socketsForGlass(run).length ? undefined : this.g.tr(COUNTER.noLampNeedsIt),
      price: kissPrice(run),
      picture: glassBell(),
    };
  }

  private others(run: Run): Ware {
    const picture = { backgroundImage: 'url(art/table/bell.webp)' };
    return { name: this.g.tr(SHOP.others), price: rerollPrice(run), picture };
  }
}

/** A thing, its price and its paper. */
export class Good {
  readonly el: HTMLElement;
  private readonly thing = h('i.sp-thing');
  private readonly paper = h('div.sp-paper');
  private readonly tag: PriceTag;
  /** A long paper pushes it up. */
  private readonly top: HTMLElement;
  private ribbon: HTMLElement | null = null;
  private shown = '';

  constructor(
    private readonly g: Game,
    name: GoodName,
    private readonly seed: number,
    press: () => void,
  ) {
    this.tag = new PriceTag(g, seed);
    this.top = h('div.sp-top', null, this.thing, this.tag.el);
    const below = h('div.sp-below', null, this.paper);
    // Without the moth of the keys: here is a price wherever she could sit.
    this.el = h(`button.sp-good.the-${name}`, { onclick: press, 'data-perch': 'none' }, this.top, below);
  }

  show(ware: Ware | null, dust: number): void {
    this.el.classList.toggle('gone', !ware);
    this.el.toggleAttribute('inert', !ware);
    if (!ware) return void (this.shown = '');
    const isPossible = dust >= ware.price && !ware.problem;
    // One reason is enough: whoever cannot use it need not know how much dust is missing.
    this.tag.show(ware.price, ware.problem ? Infinity : dust);
    this.el.classList.toggle('poor', !isPossible);
    this.write(ware);
  }

  private write({ name, text, problem, warning: about, forTheList, isFresh, picture }: Ware): void {
    const says = `${name} ${problem} ${about} ${forTheList}`;
    if (says === this.shown) return;
    const isAnotherThing = !this.shown.startsWith(name);
    this.shown = says;
    this.el.setAttribute('aria-label', name);
    if (typeof picture === 'string') this.thing.innerHTML = picture;
    else Object.assign(this.thing.style, picture);
    const whatItDoes = text ? [h('b.sp-name', null, name), h('p', null, ...inColours(text))] : [];
    this.paper.replaceChildren(
      ...(text ? whatItDoes : [h('b.sp-only', null, name)]),
      ...(problem ? [h('p.sp-problem', null, problem)] : []),
      ...(about ? [warning(about)] : []),
      ...(forTheList && !problem ? [listLine(forTheList)] : []),
    );
    writeSmaller(this.paper, () => this.paper.offsetHeight <= TALLEST_PAPER);
    onPaper(this.paper, this.seed);
    if (isAnotherThing) this.wrap(isFresh);
    if (isAnotherThing) this.popUp();
  }

  private wrap(isFresh = false): void {
    this.ribbon?.remove();
    this.ribbon = isFresh ? ribbon(this.g, COUNTER.newTrick) : null;
    if (this.ribbon) this.top.append(this.ribbon);
  }

  /** It is put on the counter. */
  private popUp(): void {
    this.el.animate([{ transform: 'translateY(60px)', opacity: 0 }, { transform: 'none' }], {
      duration: 260,
      easing: 'cubic-bezier(.2, 1.6, .4, 1)',
    });
  }

  jingle(): void {
    const left = { transform: 'rotate(-9deg)' };
    const right = { transform: 'rotate(8deg)' };
    this.thing.animate([left, right, left, right, { transform: 'none' }], 320);
  }

  /** The middle of the thing itself on the picture. */
  get place(): Place {
    const { el, top, thing } = this;
    const x = el.offsetLeft + top.offsetLeft + thing.offsetLeft;
    const y = el.offsetTop + top.offsetTop + thing.offsetTop;
    return [x + thing.offsetWidth / 2, y + thing.offsetHeight / 2];
  }

  /** A picture of the thing, for its flight. */
  copy(): HTMLElement {
    const copy = this.thing.cloneNode(true) as HTMLElement;
    copy.classList.add('flying');
    return copy;
  }
}
