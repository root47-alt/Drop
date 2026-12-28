/** Draws the lines that were traced from the paintings of her face (faceink.ts). They are shapes, not strokes. */

/** The new height of a point when something moves it up or down, for example a lid. */
export type Shift = (x: number, y: number) => number;

/** The shapes are written down in tenths of a unit. */
const TENTHS = 10;
const TREMBLE = 0.32;

/** One drawing made of several outlines, with a slow tremble so that the line stays alive. An outline inside of another one is a hole. */
export function ink(
  pen: CanvasRenderingContext2D,
  outlines: readonly (readonly number[])[],
  colour: string,
  seed: number,
  shift?: Shift,
): void {
  pen.fillStyle = colour;
  pen.beginPath();
  for (const outline of outlines) {
    for (let i = 0; i < outline.length; i += 2) {
      const x = outline[i] / TENTHS;
      const y = outline[i + 1] / TENTHS;
      const height = shift ? shift(x, y) : y;
      const trembleX = TREMBLE * Math.sin(y * 0.23 + seed * 2.4);
      const trembleY = TREMBLE * Math.sin(x * 0.19 + seed * 1.7);
      if (i) pen.lineTo(x + trembleX, height + trembleY);
      else pen.moveTo(x + trembleX, height + trembleY);
    }
    pen.closePath();
  }
  pen.fill('evenodd');
}
