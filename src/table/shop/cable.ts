/** Watt's cable with its four hooks. Two wires carry it, and they come down beside his sign: the only place where they cross none of your lamps. */
import type { P3 } from '../../art/brush.ts';
import { INK, line, svg } from '../../ui/scrawl.ts';
import type { Place } from './flights.ts';

/** Where his lamps hang, in stage pixels. */
export const HOOKS: readonly Place[] = [
  [518, 280],
  [814, 290],
  [1110, 290],
  [1406, 280],
];
const WIRES = [716, 1208] as const;
const WIRE_ENDS = 262;
/** How far it sags between two places, as a part of the way. */
const SLACK = 0.44;
const THICK = 7;

export function cable(): string {
  const [first, second, third, last] = HOOKS;
  const [left, right] = WIRES.map((x): Place => [x, WIRE_ENDS]);
  const way = [first, left, second, third, right, last];
  const bows = way.slice(1).flatMap((to, i) => bow(way[i], to));
  return svg(1920, 400, WIRES.map(wire).join('') + line([...bows, [...last, THICK]], INK, 4, 0.3));
}

/** From one place to the next it hangs in a soft bow. */
function bow([x0, y0]: Place, [x1, y1]: Place): P3[] {
  const slack = Math.abs(x1 - x0) * SLACK;
  return [0, 0.25, 0.5, 0.75].map((t): P3 => [
    x0 + (x1 - x0) * t,
    y0 + (y1 - y0) * t + slack * t * (1 - t),
    THICK,
  ]);
}

/** Down from the ceiling. */
function wire(x: number): string {
  const way: P3[] = [
    [x, -20, 4],
    [x + 1, 120, 4.5],
    [x, WIRE_ENDS + 2, 5],
  ];
  return line(way, INK, x, 0.3);
}
