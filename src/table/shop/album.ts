/** Your twelve pictures, laid out on Watt's counter. One of them gets the sticker. */
import { SHOP } from '../../content/shop.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import type { Picture } from '../../rules/model.ts';
import { PICTURES } from '../../rules/pictures.ts';
import { stickerKind, type StickerId } from '../../rules/stickers.ts';
import { Nav } from '../../ui/nav.ts';
import { btn } from '../../ui/parts.ts';
import { stickerUrl } from '../stickerart.ts';
import { OnYourFinger } from './onyourfinger.ts';
import { inColours } from './paper.ts';
import './album.css';

const IN_A_ROW = 6;
/** The sticker comes from the counter below. */
const FROM_BELOW = [960, 900] as const;
/**
 * Twelve pictures have to be seen before one of them can be meant. Until then only a click counts for which the mouse has
 * gone somewhere: everything else is the second half of a double click on the sticker.
 */
const FIRST_LOOK_MS = 1100;
/** The sticker is shown on its picture before the pictures go away: nobody should have to guess where it is now. */
const ADMIRE_MS = 1150;

export class Album {
  readonly el = h('div.sp-album');
  private readonly cards: HTMLElement[];
  private readonly inHand: OnYourFinger;
  private readonly notNow: HTMLElement;
  private nav: Nav | null = null;
  private answer: (picture: number | null) => void = () => {};

  constructor(
    private readonly g: Game,
    pictures: readonly Picture[],
    private readonly sticker: StickerId,
  ) {
    const { name, text } = stickerKind(sticker);
    const held = h('i.sp-sticker.held', { style: { backgroundImage: stickerUrl(sticker) } });
    this.inHand = new OnYourFinger(g, held, FROM_BELOW);
    this.cards = pictures.map((picture, i) => this.card(picture, i));
    this.notNow = btn(g.tr(SHOP.notNow), () => this.answer(null), { seed: 5, key: 'back' });
    this.el.append(
      h('h2', null, g.tr(SHOP.whichPicture)),
      h('p.what', null, h('b', null, g.tr(name)), ' ', ...inColours(g.tr(text))),
      h('div.cards', null, ...this.cards),
      h('p.about', null, g.tr(SHOP.aboutStickers)),
      this.notNow,
      held,
    );
  }

  /** A picture has room for one sticker. If there is one already, it begins to come off as soon as somebody looks at it. */
  private card({ id, sticker }: Picture, i: number): HTMLElement {
    const { g } = this;
    const { name, volts } = PICTURES[id];
    return h(
      'button.sp-picture',
      {
        style: { backgroundImage: g.world.art.urls[id] },
        'aria-label': g.tr(name),
        // On its other corner the moth would sit on the volts.
        'data-perch': 'right',
        onclick: () => this.answer(i),
      },
      h('b', null, `${volts} V`),
      sticker && h('i.sp-sticker', { style: { backgroundImage: stickerUrl(sticker) } }),
      sticker && h('span.comes-off', null, g.tr(SHOP.replaces, { name: g.tr(stickerKind(sticker).name) })),
    );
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
    nav.grace.beginUntilAimed(FIRST_LOOK_MS);
    return new Promise((resolve) => {
      this.answer = (picture) => {
        if (!nav.grace.counts()) return;
        this.answer = () => {};
        nav.end();
        resolve(picture);
      };
    });
  }

  /** Sticks it on, lets you admire it, and puts the pictures away. */
  async stick(i: number): Promise<void> {
    const card = this.cards[i];
    this.inHand.el.remove();
    for (const old of card.querySelectorAll('.sp-sticker, .comes-off')) old.remove();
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
    this.inHand.update(dt, this.nav);
  }
}
