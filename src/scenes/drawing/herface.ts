/** Where the lipstick paints on her face. Everything is measured in units of her drawing (src/art/lumi.ts). */
import { clamp } from '../../engine/ease.ts';

/** The middle of her lips. */
export const LIPS = { x: 566, y: 456 };
const FIELD = { left: 508, right: 626, top: 428, bottom: 490 };
/** Whoever is a little too far out paints at the edge. */
const NEARLY = 14;

export const isNearHerMouth = (x: number, y: number): boolean =>
  x > FIELD.left - NEARLY && x < FIELD.right + NEARLY && y > FIELD.top - NEARLY && y < FIELD.bottom + NEARLY;

/** The closest point that takes lipstick. */
export function onHerFace(x: number, y: number): [x: number, y: number] {
  const across = clamp(x, FIELD.left, FIELD.right);
  return [across, clamp(y, FIELD.top, jawAt(across))];
}

/** The line of her jaw. Nothing is painted below it: a mouth on her collar is no mouth. */
function jawAt(x: number): number {
  const steep = x < LIPS.x ? 0.007 : 0.0083;
  return Math.min(FIELD.bottom, FIELD.bottom - 1 - steep * (x - LIPS.x) ** 2);
}
