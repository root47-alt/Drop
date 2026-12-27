import { EYE_AT } from '../art/face.ts';
import { MID } from '../art/lumi.ts';
import { mul, place } from '../engine/gfx.ts';
import type { Game } from '../game.ts';

/** Is this one of her eyes? She sits at the table, or stands outside behind the window, where the picture of her is another one (world.ts). */
export function onEye(g: Game, x: number, y: number): boolean {
  const w = g.world, L = w.lumi; if (w.black || !L.show || L.body === 'turn' || L.body === 'gone') return false; const cam = w.outside ? mul(w.view(0.55), place(934, 372, 0, 0.86, 0.86, MID.x, MID.y)) : w.lumiCam, [a, b] = EYE_AT.map((e) => L.at(cam, e.x, e.y)), wide = Math.hypot(a[0] - b[0], a[1] - b[1]) * 0.42;
  return [a, b].some((e) => ((x - e[0]) / wide) ** 2 + ((y - e[1]) / (wide * 0.8)) ** 2 < 1);
}
/** Whoever pokes her in the eye gets a blink, everywhere. The click still does whatever else it does. */
export function pokes(g: Game): void {
  addEventListener('pointerdown', (e) => { if (g.paused || (e.target as HTMLElement).closest?.('button, .hit, .tm-page, .ph-root, .en-wall')) return; const p = g.stage.map(e.clientX, e.clientY); if (onEye(g, p.x, p.y)) { g.world.lumi.shut(); g.snd.sfx('tap', { vol: 0.25, rate: 1.7 }); dispatchEvent(new CustomEvent('poke')); } }, true);
}
