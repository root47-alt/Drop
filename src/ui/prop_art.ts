import { INK, area, line, solid, spot } from './scrawl.ts';
import { type P2 } from '../art/brush.ts';

/** A clothes peg on her nose and two cheeks full of air, 260 x 200. The nose is at (130, 26). */
export function breath(): string {
  const jaw = (f: number): string => solid(([[1, 0], [12, 2], [17, 40], [25, 84], [33, 128], [27, 138], [13, 136], [6, 92], [1, 46]] as P2[]).map(([x, y]) => [130 + f * x, 14 + y] as P2), '#f2c88f', area(f > 0 ? [[141, 6], [158, 50], [172, 158], [152, 158], [148, 90], [138, 50]] : [[129, 8], [124, 60], [118, 100], [112, 158], [122, 158], [134, 80]], '#c98f52') + line([[130 + f * 13, 98, 0], [130 + f * 18, 118, 4], [130 + f * 22, 140, 0]], '#8a5a2c', 3), 7, f > 0 ? 3 : 6);
  const cheek = (f: number): string => spot(130 + f * 70, 66, 25, '#ff9dc0', f > 0 ? 3 : 5, 0.72) + line([[130 + f * 84, 22, 1], [130 + f * 108, 50, 6], [130 + f * 104, 84, 7], [130 + f * 76, 104, 1]], INK, f > 0 ? 4 : 7) + [0, 1, 2].map((i) => line([[130 + f * (62 + i * 11), 60 + i, 0], [130 + f * (58 + i * 11), 68 + i, 4], [130 + f * (55 + i * 11), 75 + i, 0]], '#d9155a', i)).join('');
  return cheek(-1) + cheek(1) + jaw(-1) + jaw(1) + [0, 1, 2].map((i) => line([[103 - i, 58 + i * 9, 6], [130, 64 + i * 9, 11], [157 + i, 57 + i * 9, 6]], INK, i + 2) + line([[106 - i, 58 + i * 9, 2], [130, 63 + i * 9, 5], [154 + i, 57 + i * 9, 2]], '#cfc7e4', i + 2)).join('') + line([[157, 62, 5], [172, 52, 6], [178, 42, 2]], INK, 8);
}
