/** The notebook: how many lies and truths every part of her has left. Whoever counts, knows. */
import { iconUrl } from '../../art/icons.ts';
import { h, clear } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { PARTS, type Part, type Round, type Slips } from '../../rules/model.ts';
import { TABLE } from '../../content/table.ts';
import { note } from '../../ui/parts.ts';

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
    const marks = this.rows[part].querySelector('.marks') as HTMLElement;
    clear(marks);
    for (let i = 0; i < lies; i++) marks.append(h('b.lie', null, '✗'));
    for (let i = 0; i < truths; i++) marks.append(h('b.truth', null, '✓'));
    this.rows[part].classList.toggle('silent', lies + truths === 0);
  }

  /** These parts are pointing at what you look at. */
  light(parts: readonly Part[]): void {
    for (const part of PARTS) this.rows[part].classList.toggle('hot', parts.includes(part));
  }

  /** She picks all her slips up again. */
  fresh(part: Part): void {
    this.g.snd.sfx('page', { vol: 0.35 });
    this.rows[part].animate([{ background: '#ffd9e6' }, { background: 'transparent' }], { duration: 700 });
  }
}
