import { iconUrl } from '../art/icons.ts';
import { h } from '../engine/dom.ts';
import type { Game } from '../game.ts';
import { brushShape } from './ink.ts';
import { S } from './strings.ts';

/** Your dust. It comes out where dust is earned, spent or offered, counts, and goes away again. Nothing to press. */
export class Purse {
  private num = h('b'); private plus = h('em'); private el: HTMLElement; private pinned = false; private hide = 0; private step = 0;
  constructor(private g: Game) { this.el = h('div.purse.away', null, h('i', { style: { backgroundImage: iconUrl('dust', 96, '#ffc861') } }), this.num, this.plus); g.ui.root.append(this.el); this.el.style.backgroundImage = brushShape(230, 92, 5, '#07050b', '#4b2a86'); }
  private get n(): number { return this.g.run?.dust ?? 0; }
  private out(on: boolean): void { this.el.classList.toggle('away', !on); this.el.title = this.g.tr(S.purse); }
  /** Stays out while you choose something that has to do with dust. */
  pin(on: boolean): void { this.pinned = on; clearTimeout(this.hide); if (on) { this.num.textContent = String(this.n); this.plus.textContent = ''; } this.out(on); }
  /** Something is being counted right now. */
  get counting(): boolean { return !this.pinned && !this.el.classList.contains('away'); }
  /** Call it after the dust has been booked. `bow`: it came from the card with the bow, and that is what you see beside the number. */
  gain(n: number, bow = false): void {
    if (!n) return; const to = this.n; let at = Math.max(0, to - n); this.num.textContent = String(at); this.plus.replaceChildren(...(bow ? [h('i', { style: { backgroundImage: iconUrl('bow', 96, '#ff3d8b') } })] : []), `+${n}`); this.plus.getAnimations().forEach((a) => a.cancel()); this.plus.animate([{ transform: 'scale(2.2) rotate(12deg)', opacity: 0 }, { transform: 'scale(1)', opacity: 1, offset: 0.25 }, { transform: 'scale(1)', opacity: 1, offset: 0.8 }, { transform: 'translateX(-40px) scale(.6)', opacity: 0 }], { duration: 1500, fill: 'forwards' });
    this.out(true); this.g.snd.sfx('dust'); clearInterval(this.step); this.step = setInterval(() => { if (at >= to) { clearInterval(this.step); return; } this.num.textContent = String(++at); }, 190) as unknown as number; clearTimeout(this.hide); if (!this.pinned) this.hide = setTimeout(() => this.out(false), 2600) as unknown as number;
  }
}
