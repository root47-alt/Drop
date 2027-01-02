/** Where a picture is, how it is turned and how large it is. */

/** The same layout as in a canvas (setTransform): x' = a·x + c·y + e, y' = b·x + d·y + f. */
export type Mat = [a: number, b: number, c: number, d: number, e: number, f: number];

export const ident = (): Mat => [1, 0, 0, 1, 0, 0];

/** First the second one, then the first one: where the hand is on the arm, and where the arm is on the stage. */
export const mul = ([a, b, c, d, e, f]: Mat, inner: Mat): Mat => [
  a * inner[0] + c * inner[1],
  b * inner[0] + d * inner[1],
  a * inner[2] + c * inner[3],
  b * inner[2] + d * inner[3],
  a * inner[4] + c * inner[5] + e,
  b * inner[4] + d * inner[5] + f,
];

/** Brings a picture to (x, y), turned by `turn` and scaled. Its own point (pivotX, pivotY) lies there, and it turns around it. */
export function place(
  x: number,
  y: number,
  turn = 0,
  scaleX = 1,
  scaleY = scaleX,
  pivotX = 0,
  pivotY = 0,
): Mat {
  const cos = Math.cos(turn);
  const sin = Math.sin(turn);
  const a = cos * scaleX;
  const b = sin * scaleX;
  const c = -sin * scaleY;
  const d = cos * scaleY;
  return [a, b, c, d, x - (a * pivotX + c * pivotY), y - (b * pivotX + d * pivotY)];
}

/** Where a point of the picture is. */
export const apply = ([a, b, c, d, e, f]: Mat, x: number, y: number): [number, number] => [
  a * x + c * y + e,
  b * x + d * y + f,
];

/** The way back: from a place on the stage to the point of the picture that lies there. */
export function invert([a, b, c, d, e, f]: Mat): Mat {
  const size = a * d - b * c || 1e-9;
  return [d / size, -b / size, -c / size, a / size, (c * f - d * e) / size, (b * e - a * f) / size];
}
