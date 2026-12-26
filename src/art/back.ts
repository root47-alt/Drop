import type { Game } from '../game.ts';
import { INK, shape, stroke, type P2 } from './brush.ts';

/**
 * A stand-in for the view of her back until it is painted: the painted hair from the side of the front drawing, combed over her face, hands and cards.
 * It takes itself out as soon as rig.json names an own file for "back". Without it she turns round in MOONRISE and shows an empty face.
 */
export async function backView(g: Game): Promise<void> {
  const L = g.world.lumi; if (L.rig.back.file !== L.rig.body.file && L.rig.back.file !== L.rig.fan?.file) return; const img = new Image(); img.src = 'art/lumi/' + L.rig.back.file; await img.decode().catch(() => {}); if (!img.width) return;
  const e = document.createElement('canvas'); e.width = img.width; e.height = img.height; const c = e.getContext('2d')!; c.scale(img.width / 1100, img.width / 1100); paint(c, img); L.tex.back = g.gfx.tex(e, true);
}
/** The hair that falls over her right shoulder, cut along its ink lines (picture units, 1100 x 856). */
const FALL: P2[] = [[486, 78], [462, 150], [452, 230], [451, 306], [432, 312], [425, 340], [430, 374], [470, 403], [434, 398], [400, 392], [372, 452], [334, 540], [276, 616], [250, 648], [218, 706], [188, 722], [150, 686], [142, 648], [118, 616], [82, 598], [76, 554], [100, 562], [156, 572], [206, 522], [268, 472], [258, 442], [294, 410], [312, 354], [252, 312], [262, 300], [326, 336], [350, 260], [308, 252], [374, 210], [350, 168], [316, 148], [412, 128]];
/** Drawn in the units of the picture. */
export function paint(c: CanvasRenderingContext2D, img: CanvasImageSource): void {
  const src = document.createElement('canvas'); src.width = 1100 * 2; src.height = 856 * 2; const q = src.getContext('2d')!; q.scale(2, 2); q.drawImage(img, 0, 0, 1100, 856); const all = (): void => c.drawImage(src, 0, 0, 1100, 856); all(); shape(q, [[232, 628], [252, 640], [244, 690], [214, 720], [204, 700], [214, 660]], '#a6b088'); stroke(q, [[236, 640, 1], [226, 676, 4], [208, 716, 1]], INK, 0.6, 2);
  // What is behind the hair: her black cape with a little of its pink lining.
  shape(c, [[420, 300], [352, 430], [262, 600], [226, 870], [884, 870], [838, 600], [752, 430], [690, 300], [556, 190]], INK); for (const [x, y, r] of [[352, 780, 0.3], [764, 790, -0.34], [470, 812, 0.14], [640, 806, -0.1]] as const) { c.save(); c.translate(x, y); c.rotate(r); shape(c, [[-6, -96], [20, -20], [30, 90], [-26, 90], [-22, -10]], '#ff6f96'); stroke(c, [[4, -60, 1], [8, 10, 5], [2, 80, 2]], INK, 0.6, x); c.restore(); }
  const fall = (turn: number, x: number, y: number, k: number, flip = false): void => { c.save(); if (flip) { c.translate(1112, 0); c.scale(-1, 1); } c.translate(x, y); c.rotate(turn); c.scale(k, k); c.translate(-470, -110); c.beginPath(); FALL.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.closePath(); c.save(); c.clip(); all(); c.restore(); stroke(c, [[474, 100, 1], [455, 190, 3.4], [448, 300, 4.4], [428, 344, 5], [470, 404, 1]], INK, 0.8, turn * 9 + 3); c.restore(); };
  fall(-0.2, 474, 118, 1.02); fall(-0.24, 478, 112, 1.0, true); fall(-0.5, 520, 150, 1.06); fall(-0.46, 516, 140, 1.08, true); fall(-0.66, 566, 160, 1.04); fall(-0.7, 596, 130, 0.96, true); fall(-0.56, 560, 104, 0.9); fall(-0.36, 520, 96, 0.8, true);
  // The crown, combed from one point.
  c.save(); c.beginPath(); [[556, 70], [470, 84], [432, 130], [424, 210], [438, 256], [466, 226], [496, 250], [514, 300], [544, 322], [556, 330]].forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.closePath(); c.clip(); all(); c.restore();
  c.save(); c.translate(1112, 0); c.scale(-1, 1); c.beginPath(); [[557, 70], [470, 84], [432, 130], [424, 210], [438, 250], [466, 226], [496, 250], [510, 304], [540, 326], [557, 330]].forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.closePath(); c.clip(); all(); c.restore();
}
