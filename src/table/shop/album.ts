/** Your twelve pictures, laid out on Watt's counter. One of them gets the sticker. */
import { SHOP } from '../../content/shop.ts';
import { h } from '../../engine/dom.ts';
import { Spring } from '../../engine/ease.ts';
import type { Game } from '../../game.ts';
import type { Picture } from '../../rules/model.ts';
import { PICTURES } from '../../rules/pictures.ts';
import { stickerKind, type StickerId } from '../../rules/stickers.ts';
import { Nav } from '../../ui/nav.ts';
import { btn } from '../../ui/parts.ts';
import { stickerUrl } from '../stickerart.ts';
import type { Place } from './flights.ts';
import { inColours } from './paper.ts';
import './album.css';

const IN_A_ROW = 6;
/** Until then a press means nothing: it is the second half of a double click on the sticker. */
const DOUBLE_CLICK_MS = 450;
/** The sticker is shown on its picture for a moment before the pictures go away. */
const ADMIRE_MS = 620;

export class Album {
  readonly el = h('div.sp-album');
  private readonly cards: HTMLElement[];
  private readonly inHand: HTMLElement;
  private readonly warning = h('p.warning');
  private readonly notNow: HTMLElement;
  /** The sticker hangs on your finger. */
  private readonly x = new Spring(960, 960, 420, 0.8);
  private readonly y = new Spring(900, 900, 420, 0.8);
  private nav: Nav | null = null;
  private answer: (picture: number | null) => void = () => {};

  constructor(
    private readonly g: Game,
    pictures: readonly Picture[],
    private readonly sticker: StickerId,
  ) {
    const { name, text } = stickerKind(sticker);
    this.inHand = h('i.sp-sticker.held', { style: { backgroundImage: stickerUrl(sticker) } });
    this.cards = pictures.map((picture, i) => this.card(picture, i));
    this.notNow = btn(g.tr(SHOP.notNow), () => this.answer(null), { seed: 5, key: 'back' });
    this.notNow.addEventListener('pick', () => this.lookAt(null));
    this.el.append(
      h('h2', null, g.tr(SHOP.whichPicture)),
      h('p.what', null, h('b', null, g.tr(name)), ' ', ...inColours(g.tr(text))),
      h('div.cards', null, ...this.cards),
      this.warning,
      this.notNow,
      this.inHand,
    );
  }

  private card(picture: Picture, i: number): HTMLElement {
    const { id, sticker } = picture;
    const { name, volts } = PICTURES[id];
    const card = h(
      'button.sp-picture',
      {
        style: { backgroundImage: this.g.world.art.urls[id] },
        'aria-label': this.g.tr(name),
        // On its other corner the moth would sit on the volts.
        'data-perch': 'right',
        onclick: () => this.answer(i),
      },
      h('b', null, `${volts} V`),
      sticker && h('i.sp-sticker', { style: { backgroundImage: stickerUrl(sticker) } }),
    );
    card.addEventListener('pick', () => this.lookAt(picture));
    return card;
  }

  /** Lets you choose. Resolves with null if you have changed your mind. */
  ask(): Promise<number | null> {
    const nav = new Nav(this.g, this.el, {
      modal: true,
      back: () => this.answer(null),
      first: () => this.cards[0],
      rows: () => [this.cards.slice(0, IN_A_ROW), this.cards.slice(IN_A_ROW), [this.notNow]],
    });
    this.nav = nav;
    nav.grace.begin(DOUBLE_CLICK_MS);
    return new Promise((resolve) => {
      this.answer = (picture) => {
        if (!nav.grace.counts()) return;
        this.answer = () => {};
        nav.end();
        resolve(picture);
      };
    });
  }

  /** A picture has room for one sticker, so the old one comes off. */
  private lookAt(picture: Picture | null): void {
    const { g } = this;
    const old = picture?.sticker;
    this.warning.textContent = old ? g.tr(SHOP.replaces, { name: g.tr(stickerKind(old).name) }) : '';
  }

  /** Sticks it on, lets you admire it, and puts the pictures away. */
  async stick(i: number): Promise<void> {
    const card = this.cards[i];
    this.inHand.remove();
    card.querySelector('.sp-sticker')?.remove();
    const stuck = h('i.sp-sticker.fresh', { style: { backgroundImage: stickerUrl(this.sticker) } });
    card.append(stuck);
    card.classList.add('sel');
    this.el.classList.add('done');
    stuck.animate([{ transform: 'scale(2.4) rotate(-30deg)', opacity: 0.2 }, { transform: 'none' }], {
      duration: 170,
      easing: 'cubic-bezier(.5, 0, .9, .4)',
    });
    card.animate([{ scale: 1 }, { scale: 0.93 }, { scale: 1 }], { duration: 260, delay: 160 });
    await this.g.dir.wait(ADMIRE_MS);
    this.close();
  }

  close(): void {
    const away = this.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' });
    away.onfinish = () => this.el.remove();
  }

  update(dt: number): void {
    [this.x.to, this.y.to] = this.handPlace();
    const [x, y] = [this.x.step(dt), this.y.step(dt)];
    const turn = (this.x.to - this.x.x) * 0.08;
    this.inHand.style.transform = `translate(${x}px, ${y}px) rotate(${turn - 8}deg)`;
  }

  /** The hand is where the mouse is, or beside the picture that you have chosen with the keys. */
  private handPlace(): Place {
    const { input } = this.g;
    if (input.mode === 'mouse') return [input.p.x, input.p.y];
    const chosen = this.nav?.el;
    if (!chosen) return [960, 940];
    const { x1, y1 } = this.nav!.box(chosen);
    return [x1 - 20, y1 - 30];
  }
}
