/**
 * The first night fills the table (opening.ts says when). What comes shows itself: it slides in from its edge, a little
 * too big and with light around it, and one hears it, so that the eye goes there. Nobody has to wait for that.
 */
import type { Run } from '../../rules/model.ts';
import type { CardTable } from '../cardtable.ts';
import type { Step } from '../steps.ts';
import { comingWith, missingAt, type Thing } from './opening.ts';
import './arrivals.css';

/** What one hears, and so many milliseconds later than the first thing that comes with it. */
const SOUND: { [What in Thing]?: { name: string; late?: number; vol?: number } } = {
  charge: { name: 'power_up', vol: 0.45 },
  row: { name: 'page', vol: 0.5 },
  head: { name: 'bulb_on', vol: 0.9 },
  switch: { name: 'clack', late: 420, vol: 0.4 },
  notebook: { name: 'page', vol: 0.9 },
  night: { name: 'page', vol: 0.9 },
  fuse: { name: 'tap', vol: 0.6 },
};
/** The tube over her head comes down on its cable. */
const HANGS_UP_IN = 420;
/** Until everything that has come lies still again, in seconds. The delays are in arrivals.css. */
const SETTLED = 1.6;

export class Arrivals {
  /** Null as long as nobody has looked. */
  private missing: readonly Thing[] | null = null;

  constructor(private readonly table: CardTable) {}

  /** A run that goes on: the table is as it was, without any show. */
  settle(run: Run): void {
    if (!this.missing) this.leaveOut(missingAt(run));
  }

  /** Right before a step is shown. */
  before({ event, run }: Step): void {
    if (!this.missing) return this.settle(run);
    const coming = comingWith(event, run, this.missing);
    if (!coming.length) return;
    const wasHung = !this.missing.includes('head');
    this.leaveOut(this.missing.filter((thing) => !coming.includes(thing)));
    // A new night brings everything that is still missing, behind the card that says which night it is.
    if (event.type !== 'night') this.show(coming, wasHung);
  }

  private leaveOut(missing: readonly Thing[]): void {
    const { hud, strand } = this.table;
    this.missing = missing;
    hud.el.dataset.missing = missing.join(' ');
    hud.head.hang(missing.includes('head') ? 0 : 1);
    strand.signs = missing.includes('signs') ? 0 : 1;
  }

  private show(coming: readonly Thing[], wasHung: boolean): void {
    const { g, hud } = this.table;
    hud.el.dataset.coming = coming.join(' ');
    for (const thing of coming) {
      const { name, late, vol } = SOUND[thing] ?? {};
      if (name) g.snd.sfx(name, { vol, delay: late });
    }
    if (!wasHung && coming.includes('head')) void g.dir.tween(HANGS_UP_IN, (k) => hud.head.hang(k));
    void this.calmDown(hud.el.dataset.coming, SETTLED);
  }

  /** An animation that has run must not run again when its paper is hidden for a moment. */
  private async calmDown(shown: string, seconds: number): Promise<void> {
    const { g, hud } = this.table;
    const from = g.dir.now;
    await g.dir.until(() => g.dir.now > from + seconds);
    if (hud.el.dataset.coming === shown) delete hud.el.dataset.coming;
  }
}
