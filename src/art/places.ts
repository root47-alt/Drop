/** Places on a drawing, the ways between them, and the smooth curve through them. For ink on a canvas (brush.ts) and for ink in SVG (ui/scrawl.ts). */

/** A place on a drawing. */
export type P2 = readonly [x: number, y: number];
/** A place on a line, and how wide the line is there. */
export type P3 = readonly [x: number, y: number, w: number];
/** Numbers that belong to one place. A width is smoothed like a place. */
type Values = readonly number[];

// ---------------------------------------------------------------- ways
/** The way from one place to another, as a step of length 1. */
export function wayTo(from: Values, to: Values): P2 {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const length = Math.hypot(dx, dy) || 1;
  return [dx / length, dy / length];
}

/** The way that a line takes at its i-th place. */
export const wayAt = (line: readonly Values[], i: number): P2 =>
  wayTo(line[Math.max(0, i - 1)], line[Math.min(line.length - 1, i + 1)]);

/** So far on in that way. */
export const ahead = (place: Values, way: P2, far: number): P2 => [
  place[0] + way[0] * far,
  place[1] + way[1] * far,
];

/** So far to the right of that way, or to the left for a number below 0. */
export const aside = (place: Values, way: P2, far: number): P2 => [
  place[0] - way[1] * far,
  place[1] + way[0] * far,
];

/** The place at `t` (0 to 1) on the straight line between two others. */
export const along = (from: Values, to: Values, t: number): P2 => [
  from[0] + (to[0] - from[0]) * t,
  from[1] + (to[1] - from[1]) * t,
];

export const middle = (from: Values, to: Values): P2 => [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];

export const distance = (from: Values, to: Values): number => Math.hypot(to[0] - from[0], to[1] - from[1]);

// ---------------------------------------------------------------- a smooth curve
/** One smooth curve through all points, with `steps` places from each point to the next. */
export function curve(points: readonly Values[], steps = 10, closed = false): number[][] {
  if (points.length < 2) return points.map((point) => [...point]);
  const last = points.length - 1;
  const places: number[][] = [];
  for (let i = 0; i < (closed ? points.length : last); i++) {
    const before = pointAt(points, i - 1, closed);
    const from = pointAt(points, i, closed);
    const to = pointAt(points, i + 1, closed);
    const after = pointAt(points, i + 2, closed);
    for (let step = 0; step < steps; step++) places.push(onTheCurve(before, from, to, after, step / steps));
  }
  if (!closed) places.push([...points[last]]);
  return places;
}

/** Beyond its ends an open line goes straight on, and a closed one begins again. */
function pointAt(points: readonly Values[], i: number, closed: boolean): Values {
  const { length } = points;
  if (closed) return points[(i + length) % length];
  if (i < 0) return goOn(points[1], points[0]);
  if (i >= length) return goOn(points[length - 2], points[length - 1]);
  return points[i];
}

/** The point that lies as far beyond `to` as `from` lies before it. */
const goOn = (from: Values, to: Values): Values => to.map((value, axis) => 2 * value - from[axis]);

/** The place at `t` (0 to 1) on the way between two points, with a bend that suits the points before and after them (a Catmull-Rom spline). */
function onTheCurve(before: Values, from: Values, to: Values, after: Values, t: number): number[] {
  const t2 = t * t;
  const t3 = t2 * t;
  return from.map(
    (value, axis) =>
      0.5 *
      (2 * value +
        (to[axis] - before[axis]) * t +
        (2 * before[axis] - 5 * value + 4 * to[axis] - after[axis]) * t2 +
        (3 * value - before[axis] - 3 * to[axis] + after[axis]) * t3),
  );
}
