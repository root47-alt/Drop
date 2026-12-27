/** The string of lamps over the table: eight sockets on one cable, four on each side of her. */
import type { CardArt } from '../art/cards.ts';
import { INK, stroke, type P3 } from '../art/brush.ts';
import { Spring, clamp, damp, lerp } from '../engine/ease.ts';
import { apply, mul, place, type Gfx, type Mat, type RGB, type Tex } from '../engine/gfx.ts';
import type { Pt } from '../engine/stage.ts';
import { lampKind, type LampId } from '../rules/lamps.ts';
import { PART_OF_COLOUR, type Run } from '../rules/model.ts';
import type { Lights } from '../scenes/world.ts';
import type { LampPicture, LampPictures } from './lampart.ts';

/** Where the lamps hang, in stage pixels. They work from left to right. */
export const SOCKET_PLACES: readonly [x: number, y: number][] = [
  [196, 44],
  [336, 66],
  [476, 74],
  [612, 64],
  [1308, 64],
  [1444, 74],
  [1584, 66],
  [1724, 44],
];
/** Both ends of the cable leave the picture. */
const CABLE: readonly (readonly [x: number, y: number])[] = [
  [-20, -8],
  ...SOCKET_PLACES.slice(0, 4),
  [960, 10],
  ...SOCKET_PLACES.slice(4),
  [1940, -8],
];

/** The room is never quite dark, and every lamp makes it a little brighter. */
const LIGHT_WITHOUT_LAMPS = 0.5;
const LIGHT_WITH_ALL = 1;
/** An unlit lamp. */
const DARK: RGB = [0.34, 0.29, 0.48];
/** How far from its middle a lamp can be clicked. */
const REACH = 84;

/** One place on the string, and what hangs there. */
class Hanging {
  lamp: LampId | null = null;
  lit = false;
  kissed = false;
  /** 0 dark, 1 lit, more for a moment when it flares. */
  readonly glow = new Spring(0, 0, 150, 0.5);
  readonly swing = new Spring(0, 0, 38, 0.15);
  /** How far it still is from its socket, while lamps change places on Watt's counter. */
  readonly aside = new Spring(0, 0, 190, 0.7);
  /** Hovered or chosen, 0..1. */
  hot = 0;
  hotNow = 0;

  step(dt: number): void {
    this.glow.to = this.lamp && this.lit ? 1 : 0;
    this.glow.step(dt);
    this.swing.step(dt);
    this.aside.step(dt);
    this.hotNow = damp(this.hotNow, this.hot, 0.06, dt);
    const draught = Math.random() < dt * 0.06;
    if (draught) this.swing.kick((Math.random() - 0.5) * 0.14);
  }
}

export class Strand implements Lights {
  readonly hangings = SOCKET_PLACES.map(() => new Hanging());
  private readonly cable: Tex;
  private view: Mat = [1, 0, 0, 1, 0, 0];
  private time = 0;

  constructor(
    private readonly gfx: Gfx,
    private readonly art: CardArt,
    private readonly pictures: LampPictures,
  ) {
    this.cable = gfx.tex(paintCable(), true);
  }

  /** Brightness of the room, 0..1. */
  get light(): number {
    const lit = this.hangings.reduce((sum, { glow }) => sum + clamp(glow.x), 0);
    return lerp(LIGHT_WITHOUT_LAMPS, LIGHT_WITH_ALL, lit / this.hangings.length);
  }

  /** Hangs up what the run has. */
  show({ sockets, table }: Run): void {
    this.hangings.forEach((hanging, socket) => {
      const lamp = sockets[socket] ?? null;
      hanging.lamp = lamp?.id ?? null;
      hanging.lit = !!lamp && !lamp.dark;
      hanging.kissed = table.kissed.includes(socket);
    });
  }

  /** The lamp does something: it lights up for a moment and swings. */
  flare(socket: number): void {
    const { glow, swing } = this.hangings[socket];
    glow.kick(14);
    swing.kick(socket < 4 ? -0.5 : 0.5);
  }

  /** The middle of its light, on the stage. */
  at(socket: number): [number, number] {
    const [x, y] = SOCKET_PLACES[socket];
    const picture = this.pictureOf(this.hangings[socket]);
    return apply(this.view, x, y + (picture ? picture.gy - picture.ay : 90));
  }

  /** The socket under the pointer, or -1. */
  hit(p: Pt): number {
    const distances = this.hangings.map((_, socket) => {
      const [x, y] = this.at(socket);
      return Math.hypot(p.x - x, (p.y - y) * 0.8);
    });
    const nearest = Math.min(...distances);
    return nearest < REACH ? distances.indexOf(nearest) : -1;
  }

  update(dt: number): void {
    this.time += dt;
    for (const hanging of this.hangings) hanging.step(dt);
  }

  draw(view: Mat): void {
    this.view = view;
    this.gfx.sprite(this.cable, view);
    this.hangings.forEach((hanging, socket) => {
      const picture = this.pictureOf(hanging);
      if (picture) this.drawLamp(hanging, picture, SOCKET_PLACES[socket]);
      else this.drawEmptySocket(SOCKET_PLACES[socket]);
    });
  }

  private pictureOf({ lamp }: Hanging): LampPicture | null {
    return lamp ? (this.pictures[lamp] ?? this.pictures.gold ?? null) : null;
  }

  private drawEmptySocket([x, y]: readonly [number, number]): void {
    const holder = this.art.bulbOff;
    this.gfx.sprite(holder, mul(this.view, place(x, y, 0, 0.5, 0.5, 110, 12)), { wipe: 0.26, alpha: 0.8 });
  }

  private drawLamp(hanging: Hanging, picture: LampPicture, [x, y]: readonly [number, number]): void {
    const { gfx } = this;
    const level = clamp(hanging.glow.x, 0, 2);
    const size = 1 + 0.07 * hanging.hotNow + 0.1 * clamp(level - 1);
    const hung = mul(this.view, place(x + hanging.aside.x, y, hanging.swing.x * 0.24, size));
    const inFile = picture.tex.w / picture.w;
    const at = mul(hung, place(0, 0, 0, 1 / inFile, 1 / inFile, picture.ax * inFile, picture.ay * inFile));
    const [gx, gy] = apply(hung, picture.gx - picture.ax, picture.gy - picture.ay);

    if (level > 0.02) this.shine(gx, gy, 480, picture.light, 0.34 * level);
    const tint = DARK.map((dark) => lerp(dark, 1, clamp(level))) as RGB;
    const inner = picture.light.map((c) => c * 0.22 * clamp(level - 0.2, 0, 1.2)) as RGB;
    gfx.sprite(picture.tex, at, { tint, glow: inner });
    if (level > 0.02) this.shine(gx, gy, picture.gr * 5.4, picture.light, 0.5 * level);
    if (hanging.kissed) this.drawKiss(hung, picture);
    this.drawPart(hung, hanging);
  }

  private shine(x: number, y: number, size: number, tint: RGB, alpha: number): void {
    const flicker = 1 + 0.03 * Math.sin(this.time * 7.3 + x);
    const { glow } = this.art;
    const k = (size * flicker) / glow.w;
    this.gfx.sprite(glow, place(x, y, 0, k, k, glow.w / 2, glow.h / 2), { tint, alpha, blend: 'add' });
  }

  /** Her kiss on the glass: this lamp works twice. */
  private drawKiss(hung: Mat, { gx, gy, ax, ay }: LampPicture): void {
    const { kiss } = this.art;
    const beat = 0.62 * (1 + 0.05 * Math.sin(this.time * 6));
    this.gfx.sprite(kiss, mul(hung, place(gx - ax + 8, gy - ay + 6, 0.12, beat, beat, 64, 64)), {
      alpha: 0.95,
    });
  }

  /** A coloured lamp gives one of her parts one more lie. Its sign hangs at the socket. */
  private drawPart(hung: Mat, { lamp }: Hanging): void {
    const part = lamp && PART_OF_COLOUR[lampKind(lamp).colour];
    if (!part) return;
    const sign = this.art.stamp[part];
    this.gfx.sprite(sign, mul(hung, place(-40, 16, -0.12, 0.27, 0.27, sign.w / 2, sign.h / 2)));
  }
}

function paintCable(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 1920;
  canvas.height = 140;
  stroke(canvas.getContext('2d')!, inSoftBows(CABLE), INK, 0.25);
  return canvas;
}

/** Points between the sockets, so that the cable hangs in soft bows. */
function inSoftBows(points: typeof CABLE): P3[] {
  const STEPS = 8;
  const THICKNESS = 7;
  return points.slice(1).flatMap((to, i) => {
    const from = points[i];
    const slack = Math.abs(to[0] - from[0]) * 0.05;
    return Array.from({ length: STEPS + 1 }, (_, k): P3 => {
      const t = k / STEPS;
      return [lerp(from[0], to[0], t), lerp(from[1], to[1], t) + slack * 4 * t * (1 - t), THICKNESS];
    });
  });
}
