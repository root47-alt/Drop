/** The small lamp of the switches and of the sliders. */
import type { P2, P3 } from '../../art/places.ts';
import { area, at, INK, line, poly, solid, spot } from '../scrawl.ts';

const LIT = { glass: '#ffc94f', shade: '#f2992c', wire: '#d9551e', shine: '#fff' };
const UNLIT = { glass: '#8d84ab', shade: '#6a6090', wire: '#4d4470', shine: '#cfc7e4' };

/** The top of its cap is at (x, 0). */
export function lampArt(x: number, isLit: boolean, seed: number): string {
  const colour = isLit ? LIT : UNLIT;
  // prettier-ignore
  const lamp = {
    cap: [[x - 12, 2], [x + 12, 1], [x + 11, 23], [x - 11, 23]],
    upperThread: [[x - 11, 7, 3], [x, 9, 6], [x + 11, 6, 3]],
    lowerThread: [[x - 10, 16, 3], [x, 18, 6], [x + 10, 15, 3]],
    glass: [[x - 10, 20], [x - 24, 34], [x - 29, 52], [x - 20, 72], [x, 80], [x + 20, 72], [x + 29, 52], [x + 24, 34], [x + 10, 20]],
    shade: [[x + 6, 14], [x + 40, 30], [x + 40, 86], [x - 20, 86], [x + 10, 70], [x + 18, 46]],
    wire: [[x - 7, 22, 1.4], [x - 11, 46, 3], [x - 5, 54, 3], [x - 1, 42, 3], [x + 4, 54, 3], [x + 10, 45, 3], [x + 7, 22, 1.4]],
    shine: [[x - 16, 60, 0], [x - 19, 46, 6], [x - 10, 32, 0]],
  } satisfies Record<string, P2[] | P3[]>;
  const inside = [
    area(lamp.shade, colour.shade),
    isLit ? spot(x - 4, 50, 15, '#fff3b8', seed, 1.1) : '',
    line(lamp.wire, colour.wire, seed),
    line(lamp.shine, colour.shine, seed),
  ].join('');
  return [
    at(poly(lamp.cap), INK, `stroke="${INK}" stroke-width="7" stroke-linejoin="round"`),
    line(lamp.upperThread, '#b7a9d6', seed),
    line(lamp.lowerThread, '#8d7fb8', seed + 1),
    solid(lamp.glass, colour.glass, inside, 7, seed),
  ].join('');
}
