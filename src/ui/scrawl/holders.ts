/** Things that hold a paper: a strip of sticky tape and a clothes peg. */
import { wob } from '../../art/chance.ts';
import type { P2, P3 } from '../../art/places.ts';
import { INK } from './colours.ts';
import { line } from './lines.ts';
import { poly } from './outlines.ts';
import { at } from './svg.ts';

/** A strip of sticky tape with teeth on both ends. */
export function tape(w: number, h: number, seed = 1): string {
  const steps = 5;
  const left: P2[] = [];
  const right: P2[] = [];
  for (let i = 0; i <= steps; i++) {
    const y = 4 + ((h - 8) * i) / steps;
    const tooth = i % 2 ? 7 : 0;
    left.push([4 + (7 - tooth) + wob(i, seed), y]);
    right.push([w - 4 - tooth + wob(i, seed + 2), y]);
  }
  const strip = poly([[6, 3 + wob(1, seed) * 2], ...right, ...left.reverse()]);
  const shine: P3[] = [
    [w * 0.1, h * 0.3, 1],
    [w * 0.4, h * 0.26, 3],
    [w * 0.7, h * 0.34, 1],
  ];
  const upperEdge: P3[] = [
    [8, 4, 1.4],
    [w / 2, 3 + wob(3, seed) * 2, 2.6],
    [w - 8, 4, 1.4],
  ];
  const lowerEdge: P3[] = [
    [8, h - 4, 1.8],
    [w / 2, h - 3 + wob(4, seed) * 2, 3.4],
    [w - 8, h - 4, 1.6],
  ];
  return (
    at(strip, 'rgba(255,208,118,.9)') +
    line(shine, 'rgba(255,255,255,.55)', seed) +
    line(upperEdge, INK, seed) +
    line(lowerEdge, INK, seed + 3)
  );
}

/** A wooden clothes peg, 60 x 110. Its feet are never quite together. */
export function peg(seed = 1): string {
  const spread = wob(1, seed) * 2;
  // prettier-ignore
  return [
    at(poly([[17, 6], [29, 5], [30, 104], [21 + spread, 106], [15, 62]]), '#e8b878'),
    at(poly([[32, 5], [45, 7], [46, 60], [40 + spread, 105], [31, 104]]), '#c98f52'),
    line([[17, 5, 3], [14, 60, 4], [21, 107, 3]], INK, seed),
    line([[46, 6, 4], [47, 60, 5], [40, 107, 3]], INK, seed + 1),
    line([[17, 5, 3], [30, 3, 3], [46, 6, 3]], INK, seed + 2),
    line([[30.5, 6, 2.4], [30, 60, 3.4], [30, 106, 2.4]], INK, seed + 3),
    // The spring that goes round both halves.
    line([[8, 47, 2], [30, 42, 7], [54, 48, 2]], '#8d84ab', seed + 4),
    line([[8, 52, 2], [30, 49, 4], [54, 53, 2]], INK, seed + 5),
    line([[8, 43, 2], [30, 37, 4], [54, 43, 2]], INK, seed + 6),
  ].join('');
}
