import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { INK, NIGHT, PINK, dot, drift, g as grp, hatch, heartPts, lined, ln, path, pen, rnd, svg, uri, wob } from './draw.ts';
import { Live } from './shell.ts';

/**
 * What lies behind the phone: the room as a dark still with ink around it.
 * While the still covers everything the live room is not drawn at all. A phone is happy about that, and nobody sees a difference.
 */
export class Desk {
  readonly root = h('div.ph-root'); readonly live = new Live(); private still = document.createElement('canvas'); private ink = h('div.ph-ink.clear', { html: svg(1920, 1080, frame()) }); private grain = h('div.ph-grain.clear', { style: { backgroundImage: `${corners()}, ${fibres()}` } }); private left = -1; private offs: (() => void)[] = [];
  constructor(readonly g: Game) { this.still.className = 'ph-back clear'; this.still.width = 960; this.still.height = 540; this.root.append(this.still, this.ink); this.root.style.setProperty('--heart', uri(100, 100, grp(lined(heartPts, PINK, 11, 2), 'translate(50 50) rotate(-14)'))); g.ui.hud.append(this.root); }
  /** Takes the picture of the room and lays it over the room. The lines stay sharp, as everywhere else in this game, but the light goes out: nothing back there may be louder than the phone. */
  cover(): void {
    this.wake(); const g = this.g, post = g.gfx.post, fade = post.fade; post.fade = 0; g.world.draw(); post.fade = fade; const c = this.still.getContext('2d')!;
    c.globalCompositeOperation = 'source-over'; c.imageSmoothingQuality = 'high'; c.drawImage(g.gfx.canvas, 0, 0, 960, 540); c.globalCompositeOperation = 'multiply'; c.fillStyle = '#7f6aa8'; c.fillRect(0, 0, 960, 540); c.globalCompositeOperation = 'source-over'; c.fillStyle = 'rgba(12,7,20,.34)'; c.fillRect(0, 0, 960, 540);
    if (!this.grain.isConnected) this.root.append(this.grain); this.show(true); this.left = 0.5;
  }
  private show(on: boolean): void { for (const e of [this.still, this.ink, this.grain]) e.classList.toggle('clear', !on); }
  /** Shows the live room again. */
  clear(): void { this.wake(); this.left = -1; this.redo = 0; this.show(false); }
  /** Something in the room has changed: takes the picture again in a moment, when the new bulb burns. */
  again(): void { if (!this.still.classList.contains('clear')) this.redo = 0.8; } private redo = 0;
  step(dt: number): void { if (this.redo > 0 && (this.redo -= dt) <= 0) this.cover(); if (this.left > 0 && (this.left -= dt) <= 0) this.g.world.draw = () => {}; }
  private wake(): void { Reflect.deleteProperty(this.g.world, 'draw'); }
  onEnd(f: () => void): void { this.offs.push(f); }
  /** Puts everything back as it was. Also runs when the player leaves in the middle. */
  end(): void { this.wake(); this.live.end(); for (const f of this.offs) f(); this.offs = []; this.root.remove(); }
}
// ---------------------------------------------------------------- the paper it is all printed on
/** The room gets its fibres and its dark corners in the last shader pass. The phone and the papers are not in that picture, so they get the same thing from here. */
let made = '';
function fibres(): string {
  if (made) return made; const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const k = c.getContext('2d')!, d = k.createImageData(S, S), wrap = (v: number, n: number): number => ((v % n) + n) % n;
  const noise = (x: number, y: number, nx: number, ny: number, s: number): number => { const u = (x / S) * nx, v = (y / S) * ny, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, f = a * a * (3 - 2 * a), g = b * b * (3 - 2 * b), at = (p: number, q: number): number => rnd(wrap(p, nx) + wrap(q, ny) * 173, s); return (at(i, j) * (1 - f) + at(i + 1, j) * f) * (1 - g) + (at(i, j + 1) * (1 - f) + at(i + 1, j + 1) * f) * g; };
  // Hardly more than the shader does: you should feel that it is paper, not see that somebody has put a texture there.
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const p = rnd(x + y * 311, 9) * 0.5 + noise(x, y, 151, 47, 2) * 0.32 + noise(x, y, 23, 79, 4) * 0.18, i = (y * S + x) * 4, w = p < 0.5; d.data[i] = w ? 255 : 14; d.data[i + 1] = w ? 244 : 6; d.data[i + 2] = w ? 232 : 24; d.data[i + 3] = Math.min(20, Math.abs(p - 0.5) * (w ? 26 : 64)); }
  k.putImageData(d, 0, 0); return (made = `url(${c.toDataURL()})`);
}
/** Same numbers as in the shader. */
function corners(): string { const c = document.createElement('canvas'); c.width = 192; c.height = 108; const k = c.getContext('2d')!, d = k.createImageData(192, 108); for (let y = 0; y < 108; y++) for (let x = 0; x < 192; x++) { const t = Math.min(1, Math.max(0, (Math.hypot(((x + 0.5) / 192 - 0.5) * 1.12, (y + 0.5) / 108 - 0.5) - 0.34) / 0.5)), i = (y * 192 + x) * 4; d.data[i] = 8; d.data[i + 1] = 3; d.data[i + 2] = 13; d.data[i + 3] = 112 * t * t * (3 - 2 * t); } k.putImageData(d, 0, 0); return `url(${c.toDataURL()})`; }

/** Ink that has gathered at the edges of the picture, by the look of it with a wide brush and little time. */
function frame(): string {
  let s = ''; const edge = (x0: number, y0: number, x1: number, y1: number, w: number, seed: number): void => { const n = 9; s += ln(Array.from({ length: n + 1 }, (_, i) => [x0 + ((x1 - x0) * i) / n + 14 * drift(i * 0.8, seed), y0 + ((y1 - y0) * i) / n + 14 * drift(i * 0.8, seed + 4), w * (0.7 + 0.5 * rnd(i, seed))] as const), INK, seed, 3, 6); };
  edge(-30, 4, 1950, -6, 54, 2); edge(-30, 1078, 1950, 1090, 74, 3); edge(-4, -20, 0, 1100, 60, 4); edge(1922, -20, 1916, 1100, 52, 5);
  s += hatch(1010, 940, 880, 150, 40, 3, NIGHT, 12, 0.7) + hatch(-40, 820, 170, 270, 11, 5, NIGHT, 13, 0.4) + hatch(1500, -10, 430, 90, 22, 6, INK, 8, 0.8); for (let i = 0; i < 26; i++) s += dot(1020 + rnd(i, 1) * 880, 960 + 100 * rnd(i, 2), 1.5 + 4 * rnd(i, 3) ** 3, INK, i);
  return s + path(pen([[1034, 30, 3], [1040, 500, 9], [1030, 1050, 4]], 4, 2), INK, 'opacity=".35"') + wobDot();
}
const wobDot = (): string => [0, 1, 2, 3].map((i) => dot(1036 + 9 * wob(i, 3), 200 + i * 250, 5 + 3 * rnd(i, 4), INK, i)).join('');
