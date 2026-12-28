/**
 * The curtains of your room, left and right of the window. They are part of the painting.
 * When the window is open, each one is cut out of it, laid over itself and moved.
 * A curtain hangs on one side and only ever swells toward the glass, so the painted one below never shows.
 */
import { newCanvas } from '../engine/dom.ts';
import { clamp, damp, smooth } from '../engine/ease.ts';
import { Mesh, type Gfx, type Mat, type RGB, type Tex } from '../engine/gfx.ts';

interface Drape {
  /** Where it is in the picture of the room. */
  x: number;
  y: number;
  w: number;
  h: number;
  /** 1: its loose edge is on the right. */
  to: 1 | -1;
  /** Its outline, where there is glass beside it. */
  edge: readonly (readonly [number, number])[];
  /** How far it moves, compared with the other one. */
  far: number;
}

// prettier-ignore
const LEFT: Drape = {
  x: 629, y: 145, w: 242, h: 598, to: 1, far: 1,
  edge: [
    [32, 2], [23, 55], [15, 219], [7, 378], [2, 457], [4, 520], [28, 546], [51, 575], [107, 547], [111, 598],
    [154, 596], [162, 543], [179, 536], [185, 586], [209, 588], [213, 542], [240, 541], [242, 344], [241, 117], [242, 2],
  ],
};
// prettier-ignore
const RIGHT: Drape = {
  x: 1376, y: 480, w: 122, h: 346, to: -1, far: 0.62,
  edge: [[28, 4], [30, 149], [38, 257], [3, 330], [3, 346], [122, 346], [122, 0]],
};

/** So far the wind moves them, in pixels of the room picture: all the time while the window is open, and in a gust. */
const WIND = { open: 17, gust: 62 };
/** Less than this nobody can see. */
const STILL = 0.4;

export class Drapes {
  private cloth: { drape: Drape; tex: Tex; mesh: Mesh }[] | null = null;
  /** How much of a gust is left, and how open the window is, both from 0 to 1. */
  private gust = 0;
  private open = 0;
  private time = 0;

  constructor(
    private readonly gfx: Gfx,
    private readonly room: Tex,
  ) {}

  /** The wind takes hold of them for a moment. */
  blow(strength: number): void {
    this.gust = Math.max(this.gust, strength);
  }

  still(isOpen: boolean): void {
    this.gust = 0;
    this.open = isOpen ? 1 : 0;
  }

  update(dt: number, isOpen: boolean): void {
    this.time += dt;
    this.open = damp(this.open, isOpen ? 1 : 0, 0.5, dt);
    this.gust = Math.max(0, this.gust - dt * 0.32);
  }

  /** `room` goes from pixels of the picture to the stage, `paint` is the light on the wall. */
  draw(room: Mat, paint: RGB): void {
    const inTheGust = WIND.gust * smooth(0, 1, this.gust) * (0.35 + 0.65 * this.open);
    const wind = WIND.open * this.open + inTheGust;
    if (wind < STILL) return;
    this.cloth ??= [LEFT, RIGHT].map((drape) => this.cutOut(drape));
    this.cloth.forEach(({ drape, tex, mesh }, nth) => {
      this.move(drape, mesh, wind, this.time * (1.5 + 1.6 * clamp(this.gust)) + nth * 2.1);
      this.gfx.mesh(tex, mesh, room, { tint: paint });
    });
  }

  private cutOut(drape: Drape): { drape: Drape; tex: Tex; mesh: Mesh } {
    const { x, y, w, h, edge } = drape;
    const [canvas, pen] = newCanvas(w, h);
    pen.beginPath();
    for (const [edgeX, edgeY] of edge) pen.lineTo(edgeX, edgeY);
    pen.closePath();
    pen.clip();
    pen.drawImage(this.room.src as CanvasImageSource, -x, -y);
    return { drape, tex: this.gfx.tex(canvas, true), mesh: new Mesh(w, h, 12, 18) };
  }

  /** The loose edge swells most, and the waves run down the cloth. At the top and at the bottom it is held. */
  private move({ x: left, y: top, w, h, to, far }: Drape, mesh: Mesh, wind: number, time: number): void {
    mesh.deform((x, y, point) => {
      const loose = to > 0 ? x / w : 1 - x / w;
      const down = y / h;
      const isHeld = smooth(0.02, 0.62, down) * (1 - smooth(0.84, 1, down));
      const wave =
        0.62 + 0.38 * Math.sin(time - down * 3.4) + 0.16 * Math.sin(time * 2.3 - down * 7 + loose * 3);
      const swell = wind * far * loose ** 1.35 * isHeld * Math.max(0.05, wave);
      point.x = left + x + to * swell;
      point.y = top + y - swell * 0.16 * loose;
    });
  }
}
