import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { INK, NIGHT, PINK, dot, drift, g as grp, hatch, heartPts, lined, ln, path, pen, rnd, svg, uri, wob } from './draw.ts';
import { Live } from './shell.ts';

/**
 * What lies behind the phone: the room as a soft still with ink around it.
 * While the still covers everything the live room is not drawn at all. A phone is happy about that, and nobody sees a difference.
 */
export class Desk {
  readonly root = h('div.ph-root'); readonly live = new Live(); private still = document.createElement('canvas'); private ink = h('div.ph-ink.clear', { html: svg(1920, 1080, frame()) }); private left = -1; private offs: (() => void)[] = [];
  constructor(readonly g: Game) { this.still.className = 'ph-back clear'; this.still.width = 480; this.still.height = 270; this.root.append(this.still, this.ink); this.root.style.setProperty('--heart', uri(100, 100, grp(lined(heartPts, PINK, 11, 2), 'translate(50 50) rotate(-14)'))); g.ui.hud.append(this.root); }
  /** Takes the picture of the room and lays it over the room. */
  cover(): void {
    this.wake(); const g = this.g, post = g.gfx.post, fade = post.fade; post.fade = 0; g.world.draw(); post.fade = fade; const c = this.still.getContext('2d')!, a = document.createElement('canvas'), k = a.getContext('2d')!; a.width = 480; a.height = 270; k.drawImage(g.gfx.canvas, 0, 0, 480, 270);
    // Down and up again: a cheap and very soft blur.
    let w = 480, hh = 270; for (let i = 0; i < 2; i++) { k.drawImage(a, 0, 0, w, hh, 0, 0, w / 2, hh / 2); w /= 2; hh /= 2; } c.globalCompositeOperation = 'source-over'; c.imageSmoothingQuality = 'high'; c.drawImage(a, 0, 0, w, hh, 0, 0, 480, 270); c.globalCompositeOperation = 'multiply'; c.fillStyle = '#8d78b4'; c.fillRect(0, 0, 480, 270); c.globalCompositeOperation = 'source-over';
    this.still.classList.remove('clear'); this.ink.classList.remove('clear'); this.left = 0.5;
  }
  /** Shows the live room again. */
  clear(): void { this.wake(); this.left = -1; this.redo = 0; this.still.classList.add('clear'); this.ink.classList.add('clear'); }
  /** Something in the room has changed: takes the picture again in a moment, when the new bulb burns. */
  again(): void { if (!this.still.classList.contains('clear')) this.redo = 0.8; } private redo = 0;
  step(dt: number): void { if (this.redo > 0 && (this.redo -= dt) <= 0) this.cover(); if (this.left > 0 && (this.left -= dt) <= 0) this.g.world.draw = () => {}; }
  private wake(): void { Reflect.deleteProperty(this.g.world, 'draw'); }
  onEnd(f: () => void): void { this.offs.push(f); }
  /** Puts everything back as it was. Also runs when the player leaves in the middle. */
  end(): void { this.wake(); this.live.end(); for (const f of this.offs) f(); this.offs = []; this.root.remove(); }
}
/** Ink that has gathered at the edges of the picture, by the look of it with a wide brush and little time. */
function frame(): string {
  let s = ''; const edge = (x0: number, y0: number, x1: number, y1: number, w: number, seed: number): void => { const n = 9; s += ln(Array.from({ length: n + 1 }, (_, i) => [x0 + ((x1 - x0) * i) / n + 14 * drift(i * 0.8, seed), y0 + ((y1 - y0) * i) / n + 14 * drift(i * 0.8, seed + 4), w * (0.7 + 0.5 * rnd(i, seed))] as const), INK, seed, 3, 6); };
  edge(-30, 4, 1950, -6, 54, 2); edge(-30, 1078, 1950, 1090, 74, 3); edge(-4, -20, 0, 1100, 60, 4); edge(1922, -20, 1916, 1100, 52, 5);
  s += hatch(1010, 940, 880, 150, 40, 3, NIGHT, 12, 0.7) + hatch(-40, 820, 170, 270, 11, 5, NIGHT, 13, 0.4) + hatch(1500, -10, 430, 90, 22, 6, INK, 8, 0.8); for (let i = 0; i < 26; i++) s += dot(1020 + rnd(i, 1) * 880, 960 + 100 * rnd(i, 2), 1.5 + 4 * rnd(i, 3) ** 3, INK, i);
  return s + path(pen([[1034, 30, 3], [1040, 500, 9], [1030, 1050, 4]], 4, 2), INK, 'opacity=".35"') + wobDot();
}
const wobDot = (): string => [0, 1, 2, 3].map((i) => dot(1036 + 9 * wob(i, 3), 200 + i * 250, 5 + 3 * rnd(i, 4), INK, i)).join('');
