/** The string of lamps over the table: eight sockets on one cable, four on each side of her. */
import type { P3 } from '../art/brush.ts';
import type { CardArt } from '../art/cards.ts';
import { Spring, clamp, damp, lerp } from '../engine/ease.ts';
import { apply, mul, place, type Gfx, type Mat, type RGB, type Tex } from '../engine/gfx.ts';
import type { Pt } from '../engine/stage.ts';
import { lampKind, type LampId } from '../rules/lamps.ts';
import { PARTS_OF_COLOUR, type Run } from '../rules/model.ts';
import { isKissed } from '../rules/sockets.ts';
import type { Lights } from '../scenes/world.ts';
import { Current } from './current.ts';
import type { LampPicture, LampPictures } from './lampart.ts';
import { EMPTY_SOCKET, paintCable, paintEmptySocket, paintFingerprint, paintGlass } from './strandart.ts';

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
const CABLE_POINTS = inSoftBows(CABLE);

/** Both ends of the tube over her head: there the light leaves the cable. */
const TUBE_ENDS = { left: 632, right: 1288 } as const;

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
  /** The kiss is under glass and stays for good. */
  underGlass = false;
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
  /** 1 as long as there is power, 0 when it fails. */
  power = 1;
  private powerNow = 1;
  private readonly current = new Current(cableHeight);
  /** Without the signs that are only needed for playing. */
  private isDecoration = false;
  /** How much one sees of those signs, 0..1. The first night of all does without them (lessons/arrivals.ts). */
  signs = 1;
  /** She keeps a finger on this lamp tonight. */
  touched: number | null = null;
  /** You could give her a lamp that she has kissed, and it would help: the kiss beats like a heart. */
  isKissBeating = false;
  private readonly cable: Tex;
  private readonly emptySocket: Tex;
  private readonly fingerprint: Tex;
  private readonly glass: Tex;
  private view: Mat = [1, 0, 0, 1, 0, 0];
  private time = 0;

  constructor(
    private readonly gfx: Gfx,
    private readonly art: CardArt,
    private readonly pictures: LampPictures,
  ) {
    this.cable = gfx.tex(paintCable(CABLE_POINTS), true);
    this.emptySocket = gfx.tex(paintEmptySocket(), true);
    this.fingerprint = gfx.tex(paintFingerprint(), true);
    this.glass = gfx.tex(paintGlass(), true);
  }

  /** Brightness of the room, 0..1. */
  get light(): number {
    const lit = this.hangings.reduce((sum, { glow }) => sum + clamp(glow.x), 0);
    return lerp(LIGHT_WITHOUT_LAMPS, LIGHT_WITH_ALL, lit / this.hangings.length) * this.powerNow;
  }

  /** Hangs up what the run has. */
  show(run: Run): void {
    this.hangings.forEach((hanging, socket) => {
      const lamp = run.sockets[socket] ?? null;
      hanging.lamp = lamp?.id ?? null;
      hanging.lit = !!lamp && !lamp.dark;
      hanging.kissed = isKissed(run, socket);
      hanging.underGlass = !!lamp?.underGlass;
    });
  }

  /** Hangs up these lamps, all of them lit, with nothing that belongs to a game. */
  hang(lamps: readonly LampId[]): void {
    this.isDecoration = true;
    this.power = this.powerNow = 1;
    this.hangings.forEach((hanging, socket) => {
      hanging.lamp = lamps[socket] ?? null;
      hanging.lit = hanging.lamp !== null;
      hanging.glow.snap(hanging.lit ? 1 : 0);
    });
  }

  /** The lamp does something: it lights up for a moment and swings. */
  flare(socket: number): void {
    const { glow, swing } = this.hangings[socket];
    glow.kick(14);
    swing.kick(socket < 4 ? -0.5 : 0.5);
  }

  /** The colour of its light. */
  colourOf(socket: number): RGB {
    return this.pictureOf(this.hangings[socket])?.light ?? [1, 1, 1];
  }

  /** Somebody has flicked it with a finger. */
  flick(socket: number): void {
    this.hangings[socket].swing.kick(socket < 4 ? -0.9 : 0.9);
  }

  /** All of them at once. */
  flareAll(): void {
    this.hangings.forEach((hanging, socket) => hanging.lamp && this.flare(socket));
  }

  /** The sockets with light, from left to right. */
  get litSockets(): number[] {
    return this.hangings.flatMap(({ lamp, lit }, socket) => (lamp && lit ? [socket] : []));
  }

  putOut(socket: number): void {
    this.hangings[socket].lit = false;
    this.hangings[socket].swing.kick(0.6);
  }

  /** Somebody has unscrewed this lamp. */
  take(socket: number): void {
    this.hangings[socket].lamp = null;
  }

  /** The painting of a lamp, for showing it somewhere else. */
  pictureFor(lamp: LampId): LampPicture | null {
    return this.pictures[lamp] ?? this.pictures.gold ?? null;
  }

  /** Every lamp sends its light to her head. Returns how many milliseconds the last one needs. */
  send(): number {
    const arrivals = this.hangings.map(({ lamp, lit }, socket) => {
      const picture = lamp && lit && this.pictures[lamp];
      if (!picture) return 0;
      const fromTheLeft = socket < 4;
      const place = fromTheLeft ? socket : 7 - socket;
      this.flare(socket);
      const [x] = SOCKET_PLACES[socket];
      const end = fromTheLeft ? TUBE_ENDS.left : TUBE_ENDS.right;
      return this.current.send(x, end, picture.light, place * 0.05);
    });
    return Math.max(0.12, ...arrivals) * 1000;
  }

  /** These lamps are being looked at. */
  point(sockets: readonly number[]): void {
    this.hangings.forEach((hanging, socket) => {
      hanging.hot = sockets.includes(socket) ? 1 : 0;
    });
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
    this.current.update(dt);
    this.powerNow = damp(this.powerNow, this.power, this.power < this.powerNow ? 0.012 : 0.03, dt);
  }

  draw(view: Mat): void {
    this.view = view;
    this.gfx.sprite(this.cable, view);
    this.hangings.forEach((hanging, socket) => {
      const picture = this.pictureOf(hanging);
      if (picture) this.drawLamp(hanging, picture, SOCKET_PLACES[socket]);
      else this.drawEmptySocket(SOCKET_PLACES[socket]);
    });
    this.current.draw((x, y, size, colour, alpha) => {
      const [at, height] = apply(view, x, y);
      this.shine(at, height, size, colour, alpha);
    });
  }

  /** The picture of a lamp, or of a plain one as long as its own is missing. */
  private pictureOf({ lamp }: Hanging): LampPicture | null {
    return lamp && this.pictureFor(lamp);
  }

  private drawEmptySocket([x, y]: readonly [number, number]): void {
    this.gfx.sprite(this.emptySocket, mul(this.view, place(x, y, 0, 0.5, 0.5, ...EMPTY_SOCKET.at)));
  }

  private drawLamp(hanging: Hanging, picture: LampPicture, [x, y]: readonly [number, number]): void {
    const { gfx } = this;
    const isTouched = this.touched !== null && hanging === this.hangings[this.touched];
    const level = clamp(hanging.glow.x, 0, 2) * this.powerNow * (isTouched ? 0.25 : 1);
    const size = 1 + 0.07 * hanging.hotNow + 0.1 * clamp(level - 1);
    const hung = mul(this.view, place(x + hanging.aside.x, y, hanging.swing.x * 0.24, size));
    const inFile = picture.tex.w / picture.w;
    const at = mul(hung, place(0, 0, 0, 1 / inFile, 1 / inFile, picture.ax * inFile, picture.ay * inFile));
    const [gx, gy] = apply(hung, picture.gx - picture.ax, picture.gy - picture.ay);

    // Most of the light lies behind the lamp, or a white one would be nothing but a white spot.
    const isLit = level > 0.02;
    if (isLit) this.shine(gx, gy, 480, picture.light, 0.34 * level);
    if (isLit) this.shine(gx, gy, picture.gr * 5.4, picture.light, 0.5 * level);
    const tint = DARK.map((dark) => lerp(dark, 1, clamp(level))) as RGB;
    const flare = clamp(level - 1);
    const inner = picture.light.map((c) => c * (0.05 * clamp(level) + 0.3 * flare)) as RGB;
    gfx.sprite(picture.tex, at, { tint, glow: inner });
    if (isLit) this.shine(gx, gy, picture.gr * 4, picture.light, 0.14 * level + 0.4 * flare);
    if (hanging.kissed) this.drawKiss(hung, picture, hanging.underGlass);
    if (isTouched) this.drawFingerprint(hung, picture);
    this.drawParts(hung, hanging);
  }

  private shine(x: number, y: number, size: number, tint: RGB, alpha: number): void {
    const flicker = 1 + 0.03 * Math.sin(this.time * 7.3 + x);
    const { glow } = this.art;
    const k = (size * flicker) / glow.w;
    this.gfx.sprite(glow, place(x, y, 0, k, k, glow.w / 2, glow.h / 2), { tint, alpha, blend: 'add' });
  }

  /** Her kiss on the glass: this lamp works twice. */
  private drawKiss(hung: Mat, { gx, gy, ax, ay }: LampPicture, isUnderGlass: boolean): void {
    const { kiss } = this.art;
    const { glass } = this;
    const strength = this.isKissBeating ? 0.24 : 0.05;
    const beat = 0.62 * (1 + strength * Math.sin(this.time * 6));
    this.gfx.sprite(kiss, mul(hung, place(gx - ax + 8, gy - ay + 6, 0.12, beat, beat, 64, 64)), {
      alpha: 0.95,
    });
    if (!isUnderGlass) return;
    this.gfx.sprite(
      glass,
      mul(hung, place(gx - ax + 6, gy - ay + 4, 0.06, 0.6, 0.6, glass.w / 2, glass.h / 2)),
    );
  }

  /** Something sticky and pink. She has had cake. */
  private drawFingerprint(hung: Mat, { gx, gy, ax, ay }: LampPicture): void {
    const print = this.fingerprint;
    this.gfx.sprite(print, mul(hung, place(gx - ax, gy - ay, 0.25, 0.62, 0.62, print.w / 2, print.h / 2)));
  }

  /** A coloured lamp gives one of her parts one more lie. Its sign hangs at the socket. */
  private drawParts(hung: Mat, { lamp }: Hanging): void {
    if (!lamp || this.isDecoration || !this.signs) return;
    PARTS_OF_COLOUR[lampKind(lamp).colour].forEach((part, nth) => {
      const sign = this.art.stamp[part];
      const at = place(-40, 16 + nth * 38, -0.12, 0.27, 0.27, sign.w / 2, sign.h / 2);
      this.gfx.sprite(sign, mul(hung, at));
    });
  }
}

/** How high the cable hangs at this place. */
function cableHeight(x: number): number {
  const next = Math.max(
    1,
    CABLE_POINTS.findIndex(([px]) => px >= x),
  );
  const [x0, y0] = CABLE_POINTS[next - 1];
  const [x1, y1] = CABLE_POINTS[next];
  return lerp(y0, y1, clamp((x - x0) / Math.max(1, x1 - x0)));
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
