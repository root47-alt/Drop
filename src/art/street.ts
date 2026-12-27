/**
 * The street outside your window when the power is back and everybody had tried the switch: two rows of houses down to the end of it, and every window lit.
 * Drawn in pixels of the painted sky. The windows come in four pictures, so that they go on a few at a time, and each picture is only drawn when it is needed: nobody notices a tenth of the work.
 */
import { INK, shape, stroke, type P2 } from './brush.ts';

const W = 572, H = 640, V: P2 = [280, 452]; // where the street ends
/** A place on a row of houses: `d` = how far down the street, 1 is beside your window; `y` = its height on the nearest house. */
const at = (side: number, d: number, y: number): P2 => [V[0] + (side * 296) / d, V[1] + (y - V[1]) / d];
/** From, to, roof, wall, and where the rows of windows begin below the roof. */
const ROWS: readonly (readonly [side: number, d0: number, d1: number, roof: number, wall: string, first: number])[] = [
  [-1, 4.2, 7.6, 150, '#5b4f86', 46], [-1, 2.65, 4.2, 26, '#4d4376', 52], [-1, 1.72, 2.65, 176, '#5a4c80', 44], [-1, 0.9, 1.72, 64, '#463c6c', 56],
  [1, 4.2, 7.6, 60, '#544a80', 50], [1, 2.65, 4.2, 168, '#5d5089', 44], [1, 1.72, 2.65, 10, '#4a4072', 58], [1, 0.9, 1.72, 142, '#554878', 48],
];
const LIGHT = ['#ffd66f', '#ffc355', '#ffe6a4', '#ffb060', '#ffd66f', '#ff9fbc', '#ffe6a4', '#ffc355', '#ffb060', '#fff2cc', '#ffd66f', '#a9d9ff'];

export function streetArt(): { houses: HTMLCanvasElement; lit: (() => HTMLCanvasElement)[] } {
  const make = (): [HTMLCanvasElement, CanvasRenderingContext2D] => { const e = document.createElement('canvas'); e.width = W; e.height = H; return [e, e.getContext('2d')!]; };
  const [houses, c] = make(), lit: ((g: CanvasRenderingContext2D) => void)[][] = [[], [], [], []]; let n = 7; const rnd = (): number => { n = (n * 16807) % 2147483647; return n / 2147483647; }; for (let i = 0; i < 5; i++) rnd();
  const line = (g: CanvasRenderingContext2D, a: P2, b: P2, w: number, w2: number, col = INK): void => stroke(g, [[a[0], a[1], w], [(a[0] + b[0]) / 2 + rnd() * 1.2 - 0.6, (a[1] + b[1]) / 2 + rnd() * 1.2 - 0.6, (w + w2) / 2], [b[0], b[1], w2]], col, 0.7, Math.floor(rnd() * 90));
  // The street itself, and the house at its end.
  shape(c, [at(-1, 7.6, 1040), at(1, 7.6, 1040), [W + 60, H + 60], [-60, H + 60]], '#1c1733', false); for (let i = 0; i < 9; i++) { const x = V[0] + (rnd() - 0.5) * 60, y = 540 + i * 11; line(c, [x - 6 - i * 2, y], [x + 8 + i * 3, y + 1], 0.6, 2, i % 2 ? '#8d6a4e' : '#4d4276'); } const end: P2[] = [at(-1, 7.6, 40), [V[0], 384], at(1, 7.6, 40), at(1, 7.6, 1040), at(-1, 7.6, 1040)]; shape(c, end, '#6a5d95', false); line(c, end[0], end[1], 3, 3.4); line(c, end[1], end[2], 3.4, 3);
  const pane = (q: readonly P2[], size: number, plain = false): void => { lit[Math.floor(rnd() * 4)].push((g) => light(g, q, size, plain)); };
  const light = (g: CanvasRenderingContext2D, q: readonly P2[], size: number, plain: boolean): void => {
    const col = LIGHT[Math.floor(rnd() * LIGHT.length)], j = (p: P2, k: number): P2 => [p[0] + (rnd() - 0.5) * k, p[1] + (rnd() - 0.5) * k], p = q.map((x) => j(x, size * 0.05)), mix = (u: number, v: number): P2 => { const a: P2 = [p[0][0] + (p[1][0] - p[0][0]) * u, p[0][1] + (p[1][1] - p[0][1]) * u], b: P2 = [p[3][0] + (p[2][0] - p[3][0]) * u, p[3][1] + (p[2][1] - p[3][1]) * u]; return [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v]; };
    g.save(); g.shadowColor = col; g.shadowBlur = 3 + size * 0.16; shape(g, p, col, false); g.restore(); if (plain) return; g.save(); g.beginPath(); p.forEach((x, i) => (i ? g.lineTo(x[0], x[1]) : g.moveTo(x[0], x[1]))); g.closePath(); g.clip();
    // Whoever lives there: curtains, a plant, a cat, somebody who still has a hand on the switch.
    const who = rnd(), dark = 'rgba(74,34,70,.86)'; if (size > 16) { if (who < 0.34) { const cloth = rnd() < 0.5 ? '#e4577f' : '#c9824c'; shape(g, [mix(-0.05, -0.05), mix(0.34, -0.05), mix(0.2, 0.5), mix(0.26, 1.05), mix(-0.05, 1.05)], cloth); shape(g, [mix(1.05, -0.05), mix(0.68, -0.05), mix(0.82, 0.5), mix(0.74, 1.05), mix(1.05, 1.05)], cloth); }
      else if (who < 0.46) { shape(g, [mix(0.3, 1.1), mix(0.34, 0.7), mix(0.46, 0.6), mix(0.62, 0.7), mix(0.68, 1.1)], dark); const h = mix(0.48, 0.48); g.fillStyle = dark; g.beginPath(); g.ellipse(h[0], h[1], size * 0.1, size * 0.13, 0, 0, 7); g.fill(); line(g, mix(0.6, 0.74), mix(0.9, 0.42), size * 0.09, size * 0.06, dark); }
      else if (who < 0.54) { shape(g, [mix(0.52, 1.05), mix(0.54, 0.74), mix(0.6, 0.62), mix(0.64, 0.7), mix(0.7, 0.7), mix(0.74, 0.62), mix(0.8, 0.76), mix(0.84, 1.05)], dark); line(g, mix(0.54, 0.98), mix(0.34, 0.84), size * 0.05, size * 0.03, dark); }
      else if (who < 0.64) for (const [u, v] of [[0.3, 0.5], [0.5, 0.36], [0.7, 0.52]] as const) line(g, mix(0.5, 1.02), mix(u, v), size * 0.05, size * 0.1, '#3f6a55'); }
    g.restore(); if (size > 9) { line(g, mix(0.5, 0), mix(0.5, 1), size * 0.06, size * 0.06, '#5a2f4a'); line(g, mix(0, 0.42), mix(1, 0.42), size * 0.05, size * 0.05, '#5a2f4a'); } const w = Math.max(0.8, size * 0.075); for (let i = 0; i < 4; i++) line(g, p[i], p[(i + 1) % 4], w, w);
  };
  for (const x of [-1, 0, 1]) for (let y = 0; y < 5; y++) { const px = V[0] + x * 21 - 5, py = 410 + y * 22; pane([[px, py], [px + 10, py], [px + 10, py + 13], [px, py + 13]], 7, true); }
  for (const [side, d0, d1, roof, wall, first] of ROWS) {
    const a = at(side, d0, roof), b = at(side, d1, roof), far = 1 / d0; shape(c, [a, b, at(side, d1, 1100), at(side, d0, 1100)], wall, false);
    // The end wall of a house that stands higher than the next one, the edge of its roof, a few bricks, a chimney.
    line(c, a, at(side, d0, 1100), 6 * far, 7 * far); line(c, a, b, 9 * far, 9 / d1); const l0 = at(side, d0, roof + 20), l1 = at(side, d1, roof + 20); line(c, l0, l1, 3.4 * far, 3 / d1); /* the shade under the roof, with a dry brush */ for (let i = 0; i < 26; i++) { const d = d0 + (d1 - d0) * ((i + rnd()) / 26), p = at(side, d, roof + 18), q = at(side, d, roof + 34 + 64 * rnd() ** 2.2); line(c, p, q, 9 / d, 1 / d); } for (let i = 0; i < 14; i++) { const p = at(side, d0 * (1 + 0.012 * rnd()), roof + 60 + i * 60), q = at(side, d0 * (1.03 + 0.07 * rnd()), roof + 60 + i * 60 + 10 * rnd()); line(c, p, q, 8 / d0, 1 / d0); } for (let i = 0; i < 9; i++) { const d = d0 + (d1 - d0) * rnd(), y = roof + 40 + rnd() * 700, p = at(side, d, y), q = at(side, d + 0.07 * d, y); line(c, p, q, 2.6 / d, 0.8 / d, i % 3 ? '#2a2146' : '#8274ab'); }
    const s = d0 + (d1 - d0) * 0.62, m = at(side, s, roof), k = 1 / s; shape(c, [[m[0] - 13 * k, m[1] + 5 * k], [m[0] - 12 * k, m[1] - 62 * k], [m[0] + 16 * k, m[1] - 60 * k], [m[0] + 16 * k, m[1] + 8 * k]], '#6d3f63', false); line(c, [m[0] - 13 * k, m[1] + 5 * k], [m[0] - 12 * k, m[1] - 62 * k], 5 * k, 5 * k); line(c, [m[0] - 16 * k, m[1] - 62 * k], [m[0] + 20 * k, m[1] - 60 * k], 8 * k, 8 * k); line(c, [m[0] + 16 * k, m[1] - 60 * k], [m[0] + 16 * k, m[1] + 8 * k], 5 * k, 5 * k);
    const step = 0.21 * d0; for (let d = d0 + 0.07 * d0; d + step * 0.6 < d1; d += step) for (let y = roof + first; y < 1000; y += 98) { const q = [at(side, d, y), at(side, d + step * 0.56, y), at(side, d + step * 0.56, y + 60), at(side, d, y + 60)] as const; if (q[0][1] > H + 10) continue; pane(side < 0 ? q : [q[1], q[0], q[3], q[2]], 46 / d); }
  }
  // Far down there is the bus.
  { const [x, y] = [V[0] - 7, 556]; shape(c, [[x - 11, y - 20], [x + 11, y - 20], [x + 12, y + 7], [x - 12, y + 7]], '#c2466f', false); for (const [a, b] of [[[x - 11, y - 20], [x + 11, y - 20]], [[x + 11, y - 20], [x + 12, y + 7]], [[x + 12, y + 7], [x - 12, y + 7]], [[x - 12, y + 7], [x - 11, y - 20]]] as const) line(c, a as P2, b as P2, 1.8, 1.8); lit[2].push((g) => { shape(g, [[x - 8, y - 10], [x + 8, y - 10], [x + 8.5, y - 1], [x - 8.5, y - 1]], '#fff2cc', false); g.fillStyle = '#fff2cc'; g.shadowColor = '#ffe6a4'; g.shadowBlur = 7; for (const s of [-8, 8]) { g.beginPath(); g.arc(x + s, y + 3.6, 1.9, 0, 7); g.fill(); } g.shadowBlur = 0; g.font = '700 8px sans-serif'; g.textAlign = 'center'; g.fillStyle = '#ffd66f'; g.fillText('9', x, y - 12.4); }); }
  return { houses, lit: lit.map((list) => () => { const [e, g] = make(); for (const f of list) f(g); return e; }) };
}
