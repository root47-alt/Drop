/** The first long shows say in the corner that a click makes them go faster. Whoever has done that once never reads it again. */
import { TABLE } from '../../content/table.ts';
import { h, show } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { cap } from '../../ui/parts.ts';

/** So many seconds the show belongs to the player alone. */
const AFTER_SECONDS = 1.2;
/** What the game remembers about this player. */
const KNOWS_IT = 'faster';

export class GoFaster {
  private readonly el: HTMLElement;
  /** Counts the shows: what one of them wanted to say does not appear in the next one. */
  private nth = 0;

  constructor(
    private readonly g: Game,
    layer: HTMLElement,
  ) {
    const { mouse, touch, keys } = TABLE.goFaster;
    this.el = h(
      'p.tb-faster.off',
      null,
      h('span.by-mouse', null, g.tr(mouse)),
      h('span.by-touch', null, g.tr(touch)),
      h('span.by-keys', null, cap('ok'), g.tr(keys)),
    );
    layer.append(this.el);
  }

  /** A long show begins. */
  async offer(): Promise<void> {
    const { dir, data } = this.g;
    if (data.taught.includes(KNOWS_IT)) return;
    const nth = ++this.nth;
    const from = dir.now + AFTER_SECONDS;
    await dir.until(() => dir.now > from || nth !== this.nth);
    if (nth === this.nth) show(this.el, true);
  }

  /** You have clicked. That counts only if you could read what it does. */
  understood(): void {
    if (this.el.classList.contains('off')) return;
    this.g.first(KNOWS_IT);
    this.g.store();
    this.putAway();
  }

  /** The show is over. */
  putAway(): void {
    this.nth++;
    show(this.el, false);
  }
}
