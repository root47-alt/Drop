/** The notebook: how many lies and truths every part of her has left. Whoever counts, knows. */
import { iconUrl } from '../../art/icons.ts';
import { h, clear } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { PARTS, type Part, type Round, type Slips } from '../../rules/model.ts';
import { TABLE } from '../../content/table.ts';
import { note } from '../../ui/parts.ts';
import { markPicture } from '../slipmarks.ts';
import { mustBeTrue, mustLie } from '../tags.ts';

/** With many lamps of one colour a part gets many marks. They become smaller, so that all of them stay on the paper. */
const LARGEST_MARK = 46;
const ROOM_FOR_MARKS = 238;

export class SlipSheet {
  readonly el: HTMLElement;
  private readonly rows: Record<Part, HTMLElement>;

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
    const icon = h('i', { style: { backgroundImage: iconUrl(part, 112) } });
    return h('div.tb-slip', { 'data-part': part }, icon, h('span.marks'));
  }

  show(slips: Round['slips']): void {
    for (const part of PARTS) this.write(part, slips[part]);
  }

  private write(part: Part, { lies, truths }: Slips): void {
    const row = this.rows[part];
    const marks = row.querySelector('.marks') as HTMLElement;
    clear(marks);
    const size = Math.min(LARGEST_MARK, ROOM_FOR_MARKS / (lies + truths));
    for (let i = 0; i < lies; i++) marks.append(markPicture('lie', size));
    for (let i = 0; i < truths; i++) marks.append(markPicture('truth', size * 0.88));
    row.classList.toggle('silent', lies + truths === 0);
    row.classList.toggle('must-lie', mustLie({ lies, truths }));
    row.classList.toggle('must-be-true', mustBeTrue({ lies, truths }));
  }

  /** House rules: these parts say nothing all night, so nobody has to count what they have left. */
  silence(parts: readonly Part[]): void {
    for (const part of PARTS) this.rows[part].classList.toggle('resting', parts.includes(part));
  }

  /** These parts are pointing at what you look at. */
  light(parts: readonly Part[]): void {
    for (const part of PARTS) this.rows[part].classList.toggle('hot', parts.includes(part));
  }

  /** A lie or a truth has been used: the first one of its kind falls off the page. */
  spend(claims: readonly { part: Part; lie: boolean }[]): void {
    for (const { part, lie } of claims) {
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
