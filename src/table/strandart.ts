/** What is drawn with the brush for the string of lamps: the cable, an empty socket, a sticky fingerprint, and the glass over a kiss. */
import { INK, shape, stroke, type P2, type P3 } from '../art/brush.ts';

/** The cable through these points, in stage pixels. */
export function paintCable(points: P3[]): HTMLCanvasElement {
  const [canvas, ctx] = blank(1920, 140);
  stroke(ctx, points, INK, 0.25);
  return canvas;
}

/** Twice as large as on the stage. `at` is the point that touches the cable. */
export const EMPTY_SOCKET = { w: 96, h: 124, at: [48, 8] } as const;

/** A holder without a lamp: ribbed like those of the painted lamps, with a brass ring round the dark hole. */
export function paintEmptySocket(): HTMLCanvasElement {
  const [canvas, ctx] = blank(EMPTY_SOCKET.w, EMPTY_SOCKET.h);
  const body: P2[] = [
    [34, 30],
    [62, 30],
    [70, 48],
    [78, 92],
    [48, 100],
    [18, 92],
    [26, 48],
  ];
  shape(ctx, grown(body, 5), INK, false);
  shape(ctx, body, '#6d6480', false);
  shape(
    ctx,
    [
      [56, 30],
      [62, 30],
      [70, 48],
      [78, 92],
      [60, 98],
    ],
    '#3b344c',
    false,
  );
  for (const y of [50, 66, 82])
    stroke(
      ctx,
      [
        [22, y, 3],
        [48, y + 5, 5],
        [75, y, 3],
      ],
      INK,
      0.2,
      y,
    );
  stroke(
    ctx,
    [
      [32, 40, 2],
      [26, 62, 4],
      [23, 84, 2],
    ],
    '#d9d0ea',
    0.3,
    5,
  );
  ellipse(ctx, 48, 98, 34, 13, INK);
  ellipse(ctx, 48, 97, 29, 9, '#d2a24e');
  ellipse(ctx, 48, 98, 21, 6, '#120d1a');
  stroke(
    ctx,
    [
      [48, 4, 5],
      [47, 18, 6],
      [48, 34, 5],
    ],
    INK,
    0.2,
    3,
  );
  return canvas;
}

function ellipse(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  colour: string,
): void {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** The same shape, so many pixels larger on every side. */
function grown(points: readonly P2[], by: number): P2[] {
  const [cx, cy] = [0, 1].map((axis) => points.reduce((sum, p) => sum + p[axis], 0) / points.length);
  return points.map(([x, y]) => {
    const far = Math.hypot(x - cx, y - cy) || 1;
    return [x + ((x - cx) / far) * by, y + ((y - cy) / far) * by];
  });
}

function blank(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return [canvas, canvas.getContext('2d')!];
}

/** The lines of a fingertip, in pink. */
export function paintFingerprint(): HTMLCanvasElement {
  const [canvas, ctx] = blank(130, 170);
  ctx.fillStyle = 'rgba(255, 61, 139, 0.55)';
  ctx.beginPath();
  ctx.ellipse(65, 85, 52, 74, 0, 0, Math.PI * 2);
  ctx.fill();
  const LINES = 6;
  for (let i = 0; i < LINES; i++) {
    const size = 1 - i / LINES;
    const arch = Array.from({ length: 13 }, (_, k): P3 => {
      const angle = Math.PI * (1.12 + (k / 12) * 0.76 * 1.02);
      return [65 + Math.cos(angle) * 50 * size, 96 + Math.sin(angle) * 74 * size + i * 9, 6];
    });
    stroke(ctx, arch, '#a3104f', 0.35, i + 1);
  }
  return canvas;
}

/** A round glass in a brass rim, for the kisses that stay for good. As large as it has to be around the picture of a kiss. */
export function paintGlass(): HTMLCanvasElement {
  const [canvas, ctx] = blank(160, 136);
  const [x, y] = [80, 68];
  ellipse(ctx, x, y, 66, 54, 'rgba(255, 246, 228, 0.3)');
  ring(ctx, [x, y], [67, 55], 15, INK);
  ring(ctx, [x, y], [67, 55], 7, '#d2a24e');
  const shine = Array.from({ length: 7 }, (_, i): P3 => {
    const angle = Math.PI * (1.08 + (i / 6) * 0.34);
    return [x + Math.cos(angle) * 53, y + Math.sin(angle) * 41, 6 * Math.sin(((i + 0.5) / 7) * Math.PI)];
  });
  stroke(ctx, shine, '#ffffff', 0.2, 4);
  return canvas;
}

function ring(ctx: CanvasRenderingContext2D, [x, y]: P2, [rx, ry]: P2, width: number, colour: string): void {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.stroke();
}
