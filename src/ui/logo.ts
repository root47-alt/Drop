import { INK, PINK, CREAM, line, svg, type P3 } from './scrap.ts';

/**
 * STAND-IN. The real logo is drawn by a colleague and has the same signature: take that file at the merge.
 * Letters made of single brush strokes, no font, so that it also works inside a saved picture.
 */
export interface LogoOpt { /** Width in pixels. */ width?: number; /** The bulb burns. */ lit?: boolean; seed?: number; variant?: 'a' | 'b' | 'c' }
/** Every letter as strokes in a field of 10 x 10. */
const A: Record<string, number[][]> = {
  M: [[0, 10, 1, 0, 5, 7, 9, 0, 10, 10]], O: [[5, 0, 0, 4, 2, 10, 8, 9, 10, 4, 5, 0]], T: [[0, 1, 10, 0], [5, 0, 5, 10]], H: [[1, 0, 1, 10], [9, 0, 9, 10], [1, 5, 9, 5]], G: [[9, 2, 4, 0, 0, 6, 5, 10, 9, 6, 5, 6]], I: [[5, 0, 5, 10]], R: [[1, 10, 1, 0, 8, 1, 7, 5, 1, 5], [4, 5, 9, 10]],
  L: [[1, 0, 1, 10, 9, 9]], B: [[1, 0, 1, 10], [1, 0, 8, 1, 7, 4, 1, 5], [1, 5, 9, 6, 8, 10, 1, 10]], A: [[0, 10, 5, 0, 10, 10], [2, 6, 8, 6]], C: [[9, 1, 4, 0, 0, 6, 4, 10, 9, 8]], K: [[1, 0, 1, 10], [9, 0, 1, 6], [3, 5, 9, 10]], U: [[1, 0, 1, 7, 5, 10, 9, 7, 9, 0]],
};
function word(t: string, x: number, y: number, s: number, w: number, c: string, seed: number): string {
  return [...t].map((ch, i) => (A[ch] ?? []).map((p, j) => { const q: P3[] = []; for (let k = 0; k < p.length; k += 2) q.push([x + i * s * 11.6 + p[k] * s, y + p[k + 1] * s * 1.12 + (i % 2 ? 4 : -4), k && k < p.length - 2 ? w : w * 0.7]); return line(q, c, seed + i * 3 + j, 0.8); }).join('')).join('');
}
export function logo(o: LogoOpt = {}): string {
  const W = 1200, H = 580, all = (dx: number, dy: number, more: number, c: string, d: string): string => word('MOTH', 130 + dx, 60 + dy, 9, 17 + more, d, 3) + word('GIRL', 640 + dx, 56 + dy, 9, 17 + more, d, 9) + word('BLACKOUT', 70 + dx, 250 + dy, 11.6, 34 + more, c, 21);
  const s = all(9, 13, 30, INK, INK) + all(0, 0, 26, INK, INK) + all(0, 0, 0, o.lit === false ? '#b7a9d6' : CREAM, PINK); return svg(W, H, s).replace(/width="\d+" height="\d+"/, `width="${o.width ?? W}" height="${Math.round(((o.width ?? W) * H) / W)}"`);
}
