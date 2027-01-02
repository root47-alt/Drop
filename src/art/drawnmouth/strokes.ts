/** A mouth as it was drawn: lines made of points. */
import { curve, type P2, type P3 } from '../brush.ts';

/** As the player has drawn it and as it stands in the save file: every point has the width that the pen had there. */
export type Drawn = [x: number, y: number, width: number][][];
/** The same for everybody who only looks at it. */
export type Strokes = readonly (readonly P3[])[];

export const eachPoint = (drawn: Strokes, move: (point: P3) => P3): Strokes =>
  drawn.map((stroke) => stroke.map(move));

/** How far a drawing reaches across (0) or down (1), and where its middle is. */
export function reach(drawn: Strokes, axis: 0 | 1): { size: number; middle: number } {
  const all = drawn.flatMap((stroke) => stroke.map((point) => point[axis]));
  const [least, most] = [Math.min(...all), Math.max(...all)];
  return { size: most - least, middle: (least + most) / 2 };
}

/** The lines as a pencil draws them, without any width. */
export const thinLines = (drawn: Strokes): P2[][] =>
  drawn.map((points) => curve(points, 6).map(([x, y]): P2 => [x, y]));
