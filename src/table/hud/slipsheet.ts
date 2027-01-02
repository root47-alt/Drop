/** The notebook: how many lies and truths every part of her has left. Whoever counts, knows. */
import { iconUrl } from '../../art/icons.ts';
import { h, clear } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { PARTS, type Magic, type Part, type Round, type Slips } from '../../rules/model.ts';
import { TABLE } from '../../content/table.ts';
import { loop, note, paint } from '../../ui/parts.ts';
import { PINK } from '../../ui/scrawl.ts';
import { PriceTag } from '../shop/pricetag.ts';
import { markPicture } from '../slipmarks.ts';
import { mustBeTrue, mustLie } from '../../rules/slips.ts';
import { trickUrl } from '../trickart.ts';
import { middleOf } from './middleof.ts';

/** With many lamps of one colour a part gets many marks. They become smaller, so that all of them stay on the paper. */
const LARGEST_MARK = 46;
const ROOM_FOR_MARKS = 222;
/** Smaller ones cannot be counted at a glance: then the truths move to a line of their own, below the lies. */
const SMALL_MARK = 30;

const TREMBLE: Keyframe[] = [0, -5, 5, -4, 3, 0].map((x) => ({ translate: `${x}px 0` }));

/** Rows that can be pressed. With a price, a tag hangs on their edge. */
export interface RowOffer {
  onLook: (part: Part) => void;
  onLeave: () => void;
  onPress: (part: Part) => void;
  price?: { dust: number; isTooDear: boolean };
}

/** Nothing has fallen off this row, and it has as many lies and truths as she has left. */
function saysStill(marks: HTMLElement, { lies, truths }: Slips): boolean {
  const count = (mark: string): number => marks.querySelectorAll(mark).length;
  return !count('.spent') && count('.lie') === lies && count('.truth') === truths;
}

function draw(marks: HTMLElement, { lies, truths }: Slips): void {
  clear(marks);
  const inOneLine = ROOM_FOR_MARKS / (lies + truths);
  const hasTwoLines = truths > 0 && inOneLine < SMALL_MARK;
  const size = hasTwoLines ? Math.min(SMALL_MARK, ROOM_FOR_MARKS / lies) : Math.min(LARGEST_MARK, inOneLine);
  marks.classList.toggle('in-two', hasTwoLines);
  for (let i = 0; i < lies; i++) marks.append(markPicture('lie', size));
  if (hasTwoLines) marks.append(h('b'));
  for (let i = 0; i < truths; i++) marks.append(markPicture('truth', size * 0.88));
}

export class SlipSheet {
  readonly el: HTMLElement;
  private readonly rows: Record<Part, HTMLElement>;
  private offered: HTMLElement[] = [];

  constructor(private readonly g: Game) {
    this.rows = Object.fromEntries(PARTS.map((part) => [part, this.row(part)])) as Record<Part, HTMLElement>;
    this.el = h(
      'div.tb-slips',
      null,
      h('h3', null, g.tr(TABLE.liesLeft)),
      ...PARTS.map((part) => this.rows[part]),
    );
    requestAnimationFrame(() => note(this.el, { seed: 4, drop: 10 }));
  }

  private row(part: Part): HTMLElement {
    const glass = h('em', { style: { backgroundImage: `url(${trickUrl('sugar')})` } });
    const icon = h('i', { style: { backgroundImage: iconUrl(part, 112) } }, glass);
    return h('div.tb-slip', { 'data-part': part }, icon, h('span.marks'));
  }

  show(slips: Round['slips']): void {
    for (const part of PARTS) this.write(part, slips[part]);
  }

  private write(part: Part, slips: Slips): void {
    const row = this.rows[part];
    const marks = row.querySelector('.marks') as HTMLElement;
    // New pictures need a moment until one sees them. A row that is still right stays as it is.
    if (!saysStill(marks, slips)) draw(marks, slips);
    row.classList.toggle('silent', slips.lies + slips.truths === 0);
    row.classList.toggle('must-lie', mustLie(slips));
    row.classList.toggle('must-be-true', mustBeTrue(slips));
  }

  /** Where the notebook lies, on the stage. */
  get middle(): [x: number, y: number] {
    return middleOf(this.g, this.el);
  }

  /** The pink rows tremble one after the other: nothing else is left in them. */
  shiver(): void {
    const pink = PARTS.map((part) => this.rows[part]).filter((row) => row.matches('.must-lie'));
    pink.forEach((row, nth) => row.animate(TREMBLE, { duration: 420, delay: nth * 60 }));
  }

  /** House rules: these parts say nothing all night, so nobody has to count what they have left. */
  silence(parts: readonly Part[]): void {
    for (const part of PARTS) this.rows[part].classList.toggle('resting', parts.includes(part));
  }

  /** A glass of sugar water stands beside the part that has drunk it, for as long as it works. */
  sweeten({ sweet }: Magic): void {
    for (const part of PARTS) this.rows[part].classList.toggle('sweet', part === sweet);
  }

  /** These parts are pointing at what you look at. */
  light(parts: readonly Part[]): void {
    for (const part of PARTS) this.rows[part].classList.toggle('hot', parts.includes(part));
  }

  /** These rows can be pressed now. Returns their buttons, from top to bottom. */
  offer(parts: readonly Part[], offer: RowOffer): HTMLElement[] {
    this.withdraw();
    this.offered = PARTS.filter((part) => parts.includes(part)).map((part) => this.offerRow(part, offer));
    return this.offered;
  }

  private offerRow(part: Part, { onLook, onLeave, onPress, price }: RowOffer): HTMLElement {
    const button = h('button.tb-ask', { 'data-perch': 'none', onclick: () => onPress(part) });
    button.addEventListener('pick', () => onLook(part));
    button.addEventListener('leave', onLeave);
    if (price) {
      const tag = new PriceTag(this.g, PARTS.indexOf(part) + 1);
      tag.show(price.dust, price.dust);
      button.classList.toggle('too-dear', price.isTooDear);
      button.append(tag.el);
    }
    this.rows[part].append(button);
    const ring = h('i.ring');
    button.append(ring);
    requestAnimationFrame(() =>
      paint(ring, (width, height) => loop(width, height, PARTS.indexOf(part), PINK)),
    );
    return button;
  }

  /** This part wants more dust than you have. */
  shake(part: Part): void {
    const tag = this.rows[part].querySelector('.sp-tag');
    tag?.animate([{ rotate: '-12deg' }, { rotate: '10deg' }, { rotate: '0deg' }], 220);
  }

  /** From now on the notebook is only something to read again. */
  withdraw(): void {
    for (const button of this.offered) button.remove();
    this.offered = [];
  }

  /**
   * A lie or a truth has been used: the first one of its kind falls off the page.
   * After a present she uses up nothing, and neither does the part that has got sugar.
   */
  spend(claims: readonly { part: Part; lie: boolean }[], { honest, sweet }: Magic): void {
    const used = honest ? [] : claims.filter(({ part }) => part !== sweet);
    for (const { part, lie } of used) {
      const mark = this.rows[part].querySelector<HTMLElement>(`${lie ? '.lie' : '.truth'}:not(.spent)`);
      if (!mark) continue;
      mark.classList.add('spent');
      mark.animate(
        [
          { transform: 'none', opacity: 1 },
          { transform: 'scale(1.7) rotate(-14deg)', opacity: 1, offset: 0.3 },
          { transform: 'translate(10px, 60px) rotate(40deg)', opacity: 0 },
        ],
        { duration: 420, easing: 'ease-in', fill: 'forwards' },
      );
    }
  }

  /** The last lie of this part is gone, so she picks all its slips up again. */
  fresh(part: Part, slips: Slips): void {
    this.write(part, slips);
    this.rows[part].animate([{ background: '#ff8fbe' }, { background: 'transparent' }], { duration: 900 });
  }
}
