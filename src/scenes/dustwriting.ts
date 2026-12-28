/**
 * Her handwriting in the dust on your table.
 *
 * The line stays what it always was, a line of the interface: it is typed, hurried and translated there. Only its letters
 * are not shown on the page. This class looks how far the line has got and ploughs the same letters through the dust.
 * There they lie in perspective, get the light of the room, and stay when the line is long gone.
 */
import type { P2 } from '../art/brush.ts';
import { newCanvas } from '../engine/dom.ts';
import { clamp, damp, lerp } from '../engine/ease.ts';
import { Mesh, apply, type Gfx, type Mat, type RGB, type Tex } from '../engine/gfx.ts';
import { marked, onLang, type T } from '../engine/i18n.ts';
import type { Line } from '../ui/line.ts';
import { NOTHING, layOut, type Block } from './dustwriting/letters.ts';
import { paintDust, wipeOff, writeLetter } from './dustwriting/paint.ts';
import { tableToStage } from './tabletop.ts';
import './dustwriting.css';

/** Where the middle of a patch lies on the table, how it is turned, and how large it is. */
interface Spot {
  x: number;
  y: number;
  turn: number;
  scale: number;
}

/** Where she writes. */
const MIDDLE: Spot = { x: 936, y: 172, turn: -0.012, scale: 1 };
/** Where the older lines go when a new one needs the middle: beside her arms, left and right. */
const BESIDE_HER = [
  { x: 1716, y: 176, turn: 0.12 },
  { x: 226, y: 262, turn: -0.11 },
  { x: 1694, y: 338, turn: -0.06 },
  { x: 268, y: 420, turn: 0.08 },
] as const;
const OLD = { width: 470, scale: 0.6, alpha: 0.66 } as const;

/** There is dust around the words, and never less of it than this. */
const DUST = { left: 230, above: 84, width: 470, height: 150 } as const;
/** How broad her arm is when it wipes. */
const ARM = 250;
/** Half of the way takes so many seconds. */
const COMES = 0.07;
const GOES = 0.22;
const GOES_WHEN_WIPED = 0.5;

/** A patch of dust with a line in it, or an empty one. */
interface Patch {
  canvas: HTMLCanvasElement;
  tex: Tex;
  mesh: Mesh;
  text: T | null;
  block: Block;
  /** So many letters of it are written. */
  written: number;
  spot: Spot;
  /** `alpha` is on its way to `goal`. */
  alpha: number;
  goal: number;
  /** An arm has gone over it so many times. */
  wiped: number;
}

export class DustWriting {
  /** Where her finger is on the stage while she writes. */
  fingertip: P2 | null = null;
  private patches: Patch[] = [];
  /** What she is writing just now, and the line of the interface that it follows. */
  private now: { patch: Patch; line: Line } | null = null;
  private seed = 3;

  constructor(private readonly gfx: Gfx) {
    onLang(() => this.patches.forEach((patch) => this.translate(patch)));
  }

  /** The line on the page is being written into the dust just now. */
  get isWriting(): boolean {
    return !!this.now;
  }

  /** There is dust in the middle of the table. */
  get isInTheMiddle(): boolean {
    return this.patches.some(({ goal }) => goal === 1);
  }

  /** An empty patch in the middle of the table. */
  spread(): void {
    if (this.emptyPatch()) return;
    this.makeRoom();
    this.patches.push(this.newPatch(null));
  }

  /** Call it right after the line was put up. */
  write(line: Line, text: T): void {
    this.letGo();
    this.seed = (this.seed % 90) + 7;
    const block = layOut(marked(text), this.seed);
    let patch = this.emptyPatch(sizeFor(block));
    if (patch) {
      patch.text = text;
      patch.block = block;
    } else {
      this.makeRoom();
      patch = this.newPatch(text);
      this.patches.push(patch);
    }
    this.now = { patch, line };
    line.el.classList.add('in-the-dust');
  }

  /** The line on the page is an ordinary one again. */
  letGo(): void {
    this.now?.line.el.classList.remove('in-the-dust');
    this.now = this.fingertip = null;
  }

  /** What lies in the middle makes room: words go to the side of the table, and an empty patch is used up. */
  makeRoom(): void {
    const newestFirst = this.patches.filter(({ goal, wiped }) => goal > 0 && !wiped).reverse();
    let place = 0;
    for (const patch of newestFirst) {
      if (!patch.text || place >= BESIDE_HER.length) patch.goal = 0;
      else this.putAside(patch, BESIDE_HER[place++]);
    }
    if (this.now?.patch.goal !== 1) this.letGo();
  }

  /** Her arm wipes over the table, from one place to another. True when there was something. */
  wipe(from: number, to: number): boolean {
    const left = Math.min(from, to) - ARM / 2;
    const right = Math.max(from, to) + ARM / 2;
    let any = false;
    for (const patch of this.patches) {
      const { width, height } = patch.canvas;
      const toPatch = (x: number): number => (x - patch.spot.x) / patch.spot.scale + width / 2;
      if (!patch.goal || toPatch(right) < 0 || toPatch(left) > width) continue;
      any = true;
      if (this.now?.patch === patch) this.letGo();
      patch.wiped++;
      wipeOff(penOf(patch), toPatch(left), toPatch(right), height, patch.wiped);
      this.gfx.update(patch.tex, patch.canvas);
    }
    return any;
  }

  /** Her arm is gone, and what is left of the dust fades. */
  fade(): void {
    for (const patch of this.patches) patch.goal = 0;
    this.letGo();
  }

  clear(): void {
    this.letGo();
    for (const { tex } of this.patches) this.gfx.free(tex);
    this.patches = [];
  }

  /** `camera` looks at the table. */
  update(dt: number, camera: Mat): void {
    for (const patch of this.patches) {
      const half = patch.goal === 1 ? COMES : patch.wiped ? GOES_WHEN_WIPED : GOES;
      patch.alpha = damp(patch.alpha, patch.goal, half, dt);
    }
    this.patches = this.patches.filter((patch) => {
      const isThere = patch.goal > 0 || patch.alpha > 0.01;
      if (!isThere) this.gfx.free(patch.tex);
      return isThere;
    });
    this.fingertip = null;
    if (this.now?.line.on) this.follow(this.now.patch, this.now.line, camera);
  }

  /** `light` is how bright the room is, 0 to 1, and `tint` its colour. */
  draw(camera: Mat, tint: RGB, alpha: number, light: number): void {
    // Moth dust shines a little by itself, so it can be read when the power is gone.
    const shine = clamp(light * 1.6);
    const [r, g, b] = tint;
    const glow: RGB = [
      Math.max(r, lerp(0.62, r, shine)),
      Math.max(g, lerp(0.66, g, shine)),
      Math.max(b, lerp(0.74, b, shine)),
    ];
    for (const patch of this.patches) {
      if (patch.alpha > 0.01) {
        this.gfx.mesh(patch.tex, patch.mesh, camera, { tint: glow, alpha: patch.alpha * alpha });
      }
    }
  }

  // ---------------------------------------------------------------- one patch
  private newPatch(text: T | null): Patch {
    const block = text ? layOut(marked(text), this.seed) : NOTHING;
    const { width, height } = sizeFor(block);
    const [canvas, pen] = newCanvas(width, height);
    paintDust(pen, width, height, this.seed);
    const patch: Patch = {
      canvas,
      tex: this.gfx.tex(canvas),
      mesh: new Mesh(width, height, 10, 6),
      text,
      block,
      written: 0,
      spot: MIDDLE,
      alpha: 0,
      goal: 1,
      wiped: 0,
    };
    this.lay(patch);
    return patch;
  }

  /** An empty patch in the middle that is large enough. */
  private emptyPatch({ width, height } = sizeFor(NOTHING)): Patch | undefined {
    return this.patches.find(
      ({ goal, text, canvas }) => goal === 1 && !text && canvas.width >= width && canvas.height >= height,
    );
  }

  /** Bends the picture so that it lies on the table. */
  private lay({ mesh, canvas, spot }: Patch): void {
    mesh.deform((x, y, point) => {
      [point.x, point.y] = placeOnStage(spot, x - canvas.width / 2, y - canvas.height / 2);
    });
  }

  private putAside(patch: Patch, place: (typeof BESIDE_HER)[number]): void {
    if (patch.spot.x === place.x) return;
    patch.spot = { ...place, scale: Math.min(OLD.scale, OLD.width / patch.canvas.width) };
    patch.alpha = 0;
    patch.goal = OLD.alpha;
    this.lay(patch);
  }

  /** Somebody has opened the options and changed the language: the same line once more, all of it. */
  private translate(patch: Patch): void {
    if (!patch.text) return;
    const { spot, alpha, goal, wiped } = patch;
    this.gfx.free(patch.tex);
    Object.assign(patch, this.newPatch(patch.text), { spot, alpha, goal, wiped });
    this.lay(patch);
    this.writeUpTo(patch, patch.block.letters.length);
  }

  // ---------------------------------------------------------------- writing
  private writeUpTo(patch: Patch, count: number): void {
    const { block } = patch;
    if (count <= patch.written) return;
    const { x, y } = startOf(patch);
    for (const letter of block.letters.slice(patch.written, count)) {
      writeLetter(penOf(patch), letter, x, y, block.size);
    }
    patch.written = count;
    this.gfx.update(patch.tex, patch.canvas);
  }

  /** As far as the line on the page has got. The arrow that says "go on" stands at the end of the real letters. */
  private follow(patch: Patch, line: Line, camera: Mat): void {
    if (!patch.text || line.text !== marked(patch.text)) return this.letGo();
    const { letters, size } = patch.block;
    const typed = line.typing ? line.el.querySelectorAll('.c.in').length : letters.length;
    this.writeUpTo(patch, Math.min(typed, letters.length));
    const last = letters[Math.max(0, patch.written - 1)];
    const start = startOf(patch);
    const { width, height } = patch.canvas;
    const onStage = (right: number, up: number): P2 => {
      const x = start.x + last.x + right * size - width / 2;
      const y = start.y + last.y - up * size - height / 2;
      return apply(camera, ...placeOnStage(patch.spot, x, y));
    };
    const [x, y] = onStage(0.72, 0.5);
    line.el.style.setProperty('--arrow-x', `${Math.round(x - line.el.offsetLeft)}px`);
    line.el.style.setProperty('--arrow-y', `${Math.round(y - line.el.offsetTop)}px`);
    if (!line.typing) return;
    const wiggle = 0.5 + 0.5 * Math.sin(performance.now() / 38);
    this.fingertip = onStage(0.18 + 0.2 * wiggle, 0.1 + 0.3 * (1 - wiggle));
  }
}

const penOf = ({ canvas }: Patch): CanvasRenderingContext2D => canvas.getContext('2d')!;

/** How large the patch has to be for these words. */
const sizeFor = ({ width, height }: Block): { width: number; height: number } => ({
  width: Math.max(width, DUST.width) + DUST.left,
  height: Math.max(height, DUST.height) + DUST.above,
});

/** The upper left corner of the words, in the middle of the patch. */
const startOf = ({ canvas, block }: Patch): { x: number; y: number } => ({
  x: (canvas.width - block.width) / 2,
  y: (canvas.height - block.height) / 2,
});

/** `x` and `y` count from the middle of the patch. */
function placeOnStage({ x, y, turn, scale }: Spot, right: number, down: number): P2 {
  const cos = Math.cos(turn) * scale;
  const sin = Math.sin(turn) * scale;
  return tableToStage(x + right * cos - down * sin, y + right * sin + down * cos);
}
