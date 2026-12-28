/** The cable over the table: where it hangs, and where its sockets are. */
import type { P3 } from '../art/brush.ts';
import { clamp, lerp } from '../engine/ease.ts';

/** Where the lamps hang, in stage pixels. They work from left to right. */
export const SOCKET_PLACES: readonly [x: number, y: number][] = [
  [196, 44],
  [336, 66],
  [476, 74],
  [612, 64],
  [1308, 64],
  [1444, 74],
  [1584, 66],
  [1724, 44],
];
/** Both ends of the cable leave the picture. */
const CABLE: readonly (readonly [x: number, y: number])[] = [
  [-20, -8],
  ...SOCKET_PLACES.slice(0, 4),
  [960, 10],
  ...SOCKET_PLACES.slice(4),
  [1940, -8],
];
export const CABLE_POINTS = inSoftBows(CABLE);

/** How high the cable hangs at this place. */
export function cableHeight(x: number): number {
  const next = Math.max(
    1,
    CABLE_POINTS.findIndex(([px]) => px >= x),
  );
  const [x0, y0] = CABLE_POINTS[next - 1];
  const [x1, y1] = CABLE_POINTS[next];
  return lerp(y0, y1, clamp((x - x0) / Math.max(1, x1 - x0)));
}

/** Points between the sockets, so that the cable hangs in soft bows. */
function inSoftBows(points: typeof CABLE): P3[] {
  const STEPS = 8;
  const THICKNESS = 7;
  return points.slice(1).flatMap((to, i) => {
    const from = points[i];
    const slack = Math.abs(to[0] - from[0]) * 0.05;
    return Array.from({ length: STEPS + 1 }, (_, k): P3 => {
      const t = k / STEPS;
      return [lerp(from[0], to[0], t), lerp(from[1], to[1], t) + slack * 4 * t * (1 - t), THICKNESS];
    });
  });
}
