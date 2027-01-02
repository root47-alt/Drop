/** A grid that can be bent: hair that sways, a wing that beats, a card that curls. */
export class Mesh {
  /** Every point of the grid as it was drawn: x, y, x, y ... in pixels of the picture. */
  readonly base: Float32Array;
  /** Where every point is now. */
  readonly pos: Float32Array;
  /** The same points on the texture, from 0 to 1. */
  readonly uv: Float32Array;
  /** Which three points make a triangle. */
  readonly index: Uint16Array;

  constructor(
    readonly w: number,
    readonly h: number,
    readonly cols = 16,
    readonly rows = 16,
  ) {
    const numbers = (cols + 1) * (rows + 1) * 2;
    this.base = new Float32Array(numbers);
    this.pos = new Float32Array(numbers);
    this.uv = new Float32Array(numbers);
    let at = 0;
    for (let row = 0; row <= rows; row++) {
      for (let col = 0; col <= cols; col++) {
        const u = col / cols;
        const v = row / rows;
        this.uv.set([u, v], at);
        this.base.set([u * w, v * h], at);
        at += 2;
      }
    }
    this.pos.set(this.base);
    this.index = trianglesOf(cols, rows);
  }

  /** `move` gets every point and writes into `out` where it goes. */
  deform(move: (x: number, y: number, out: { x: number; y: number }) => void): void {
    const { base, pos } = this;
    const out = { x: 0, y: 0 };
    for (let i = 0; i < base.length; i += 2) {
      out.x = base[i];
      out.y = base[i + 1];
      move(out.x, out.y, out);
      pos[i] = out.x;
      pos[i + 1] = out.y;
    }
  }
}

/** Two triangles for every field of the grid. */
function trianglesOf(cols: number, rows: number): Uint16Array {
  const index = new Uint16Array(cols * rows * 6);
  let at = 0;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const topLeft = row * (cols + 1) + col;
      const topRight = topLeft + 1;
      const lowLeft = topLeft + cols + 1;
      const lowRight = lowLeft + 1;
      index.set([topLeft, topRight, lowLeft, topRight, lowRight, lowLeft], at);
      at += 6;
    }
  }
  return index;
}
