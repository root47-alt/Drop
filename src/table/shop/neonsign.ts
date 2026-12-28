/** Watt's name in neon. One letter has a loose contact. */
import { damp } from '../../engine/ease.ts';
import { place, type Gfx, type Tex } from '../../engine/gfx.ts';

/** The font of the sign has to be loaded before it is painted. */
export const SIGN_FONT = '400 176px "Grenze Gotisch"';

const WIDTH = 640;
const HEIGHT = 260;
/** Its middle on the stage: in the gap of your string, just below the cord. */
const MIDDLE = { x: 960, y: 186 } as const;
const SIZE = 0.72;
/** Glass, light and glow, from the outside in. */
const TUBES = [
  { colour: 'rgba(255, 61, 139, 0.35)', width: 26, blur: 34 },
  { colour: 'rgba(255, 61, 139, 0.9)', width: 9, blur: 16 },
  { colour: '#ffb3d2', width: 4.5, blur: 5 },
  { colour: '#fff4fa', width: 1.8, blur: 0 },
];

export class NeonSign {
  private readonly steady: Tex;
  private readonly loose: Tex;
  private readonly wires: Tex;
  /** Something else is for sale where it hangs, so Watt has switched it off. */
  isOff = false;
  private power = 1;
  private time = 0;
  /** How bright the loose letter is just now, 0..1. */
  private contact = 1;
  private nextSpark = 3;

  constructor(
    private readonly gfx: Gfx,
    name: string,
  ) {
    const looseLetter = name.indexOf('T');
    this.steady = gfx.tex(
      paintLetters(name, (letter) => letter !== looseLetter),
      true,
    );
    this.loose = gfx.tex(
      paintLetters(name, (letter) => letter === looseLetter),
      true,
    );
    this.wires = gfx.tex(paintWires(), true);
  }

  /** Whoever has switched off flashing lights gets a steady sign. */
  update(dt: number, mayFlicker: boolean): void {
    this.time += dt;
    this.contact = Math.min(1, this.contact + dt * 5);
    this.power = damp(this.power, this.isOff ? 0 : 1, 0.06, dt);
    if (!mayFlicker || this.time < this.nextSpark) return;
    this.contact = Math.random() * 0.3;
    const isStuttering = Math.random() < 0.6;
    this.nextSpark = this.time + (isStuttering ? 0.12 : 2 + Math.random() * 5);
  }

  draw(alpha: number): void {
    const hum = this.power * (0.96 + 0.04 * Math.sin(this.time * 11));
    const at = place(MIDDLE.x, MIDDLE.y, 0, SIZE, SIZE, WIDTH / 2, HEIGHT / 2);
    this.gfx.sprite(this.wires, at, { alpha });
    this.gfx.sprite(this.steady, at, { alpha: alpha * hum, blend: 'screen' });
    this.gfx.sprite(this.loose, at, { alpha: alpha * hum * (0.12 + 0.88 * this.contact), blend: 'screen' });
  }
}

function newCanvas(): CanvasRenderingContext2D {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  return canvas.getContext('2d')!;
}

function paintLetters(name: string, isWanted: (letter: number) => boolean): HTMLCanvasElement {
  const ctx = newCanvas();
  ctx.font = SIGN_FONT;
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.shadowColor = '#ff3d8b';
  const left = (WIDTH - ctx.measureText(name).width) / 2;
  for (const { colour, width, blur } of TUBES) {
    ctx.strokeStyle = colour;
    ctx.lineWidth = width;
    ctx.shadowBlur = blur;
    [...name].forEach((letter, i) => {
      if (isWanted(i)) ctx.strokeText(letter, left + ctx.measureText(name.slice(0, i)).width, HEIGHT / 2 + 8);
    });
  }
  return ctx.canvas;
}

/** The sign hangs on two of them. */
function paintWires(): HTMLCanvasElement {
  const ctx = newCanvas();
  ctx.strokeStyle = '#07050b';
  ctx.lineWidth = 6;
  for (const x of [WIDTH * 0.24, WIDTH * 0.76]) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 74);
    ctx.stroke();
  }
  return ctx.canvas;
}
