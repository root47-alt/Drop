/** The string of lamps over the table: eight sockets on one cable, four on each side of her. */
import type { CardArt } from '../art/cards.ts';
import { clamp, damp, lerp } from '../engine/ease.ts';
import { apply, mul, place, type Gfx, type Mat, type RGB, type Tex } from '../engine/gfx.ts';
import type { Pt } from '../engine/stage.ts';
import type { LampId } from '../rules/lamps.ts';
import { canStillWork } from '../rules/kisses.ts';
import type { Run } from '../rules/model.ts';
import { isKissed } from '../rules/sockets.ts';
import type { Lights } from '../scenes/world.ts';
import { CABLE_POINTS, SOCKET_PLACES, cableHeight } from './cable.ts';
import { Current } from './current.ts';
import { counterOf, isFull } from './growth.ts';
import { Hanging } from './hanging.ts';
import type { LampPicture, LampPictures } from './lampart.ts';
import { LampSigns } from './lampsigns.ts';
import { EMPTY_SOCKET, paintCable, paintEmptySocket } from './strandart.ts';

/** Both ends of the tube over her head: there the light leaves the cable. */
const TUBE_ENDS = { left: 632, right: 1288 } as const;

/** The room is never quite dark, and every lamp makes it a little brighter. */
const LIGHT_WITHOUT_LAMPS = 0.5;
const LIGHT_WITH_ALL = 1;
/** So bright the room is if nothing burns but the lamp in her hand. */
const LIGHT_IN_HER_HAND = 0.44;
/** An unlit lamp. */
const DARK: RGB = [0.34, 0.29, 0.48];
/** Without power a lamp that you could give her still glows, because her kiss is on it. */
const EMBER = 0.42;
/** How far from its middle a lamp can be clicked. */
const REACH = 84;

export class Strand implements Lights {
  readonly hangings = SOCKET_PLACES.map(() => new Hanging());
  /** A short cord has fewer sockets than there is room for. */
  private sockets = SOCKET_PLACES.length;
  /** 1 as long as there is power, 0 when it fails. */
  power = 1;
  private powerNow = 1;
  /** You have given her a lamp, and she holds it. It burns without any power: 1 as long as she has it, else 0. */
  inHerHand = 0;
  private inHerHandNow = 0;
  private readonly current = new Current(cableHeight);
  /** Without the signs that are only needed for playing. */
  private isDecoration = false;
  /** The first night of all does without these signs (lessons/arrivals.ts). */
  hasSigns = true;
  /** She keeps a finger on this lamp tonight. */
  touched: number | null = null;
  /** You could give her a lamp that she has kissed, and it would help: the kiss beats like a heart. */
  isKissBeating = false;
  private readonly cable: Tex;
  private readonly emptySocket: Tex;
  private readonly lampSigns: LampSigns;
  private view: Mat = [1, 0, 0, 1, 0, 0];
  private time = 0;

  constructor(
    private readonly gfx: Gfx,
    private readonly art: CardArt,
    private readonly pictures: LampPictures,
  ) {
    this.cable = gfx.tex(paintCable(CABLE_POINTS), true);
    this.emptySocket = gfx.tex(paintEmptySocket(), true);
    this.lampSigns = new LampSigns(gfx, art);
  }

  /** Brightness of the room, 0..1. */
  get light(): number {
    const lit = this.hangings.reduce((sum, { glow }) => sum + clamp(glow.x), 0);
    const fromTheString =
      lerp(LIGHT_WITHOUT_LAMPS, LIGHT_WITH_ALL, lit / this.hangings.length) * this.powerNow;
    return Math.max(fromTheString, LIGHT_IN_HER_HAND * this.inHerHandNow);
  }

  /** Hangs up what the run has. */
  show(run: Run): void {
    this.sockets = run.sockets.length;
    this.hangings.forEach((hanging, socket) => {
      const lamp = run.sockets[socket] ?? null;
      hanging.lamp = lamp?.id ?? null;
      hanging.lit = !!lamp && !lamp.dark;
      hanging.kissed = isKissed(run, socket);
      hanging.underGlass = !!lamp?.underGlass;
    });
    this.count(run);
  }

  /**
   * What the lamps have collected and counted by now, and which of them still have something to do.
   * Everything else about them stays as it was.
   */
  count(run: Run): void {
    const isPlaying = run.phase === 'card' || run.phase === 'word';
    this.hangings.forEach((hanging, socket) => {
      const counter = counterOf(run.sockets[socket] ?? null, run);
      const isReadyNow = !!hanging.counter && hanging.counter !== counter && isFull(counter);
      hanging.counter = counter;
      if (isReadyNow) this.flare(socket);
      hanging.rests = isPlaying && !canStillWork(run, socket);
    });
  }

  /** The night is over, and nobody cares any more what they were counting. */
  stopCounting(): void {
    for (const hanging of this.hangings) {
      hanging.counter = '';
      hanging.rests = false;
    }
  }

  /** Hangs up these lamps, all of them lit, with nothing that belongs to a game. */
  hang(lamps: readonly LampId[]): void {
    this.isDecoration = true;
    this.sockets = SOCKET_PLACES.length;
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
    const distances = this.hangings.slice(0, this.sockets).map((_, socket) => {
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
    this.inHerHandNow = damp(this.inHerHandNow, this.inHerHand, 0.04, dt);
  }

  draw(view: Mat): void {
    this.view = view;
    this.gfx.sprite(this.cable, view);
    this.hangings.forEach((hanging, socket) => {
      const picture = this.pictureOf(hanging);
      if (picture) this.drawLamp(hanging, picture, SOCKET_PLACES[socket]);
      else if (socket < this.sockets) this.drawEmptySocket(SOCKET_PLACES[socket]);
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
    const level = Math.max(this.brightnessOf(hanging) * (isTouched ? 0.25 : 1), this.emberOf(hanging));
    const size = 1 + 0.07 * hanging.hotNow + 0.1 * clamp(level - 1);
    const wide = size * Math.cos(hanging.twirl);
    const hung = mul(this.view, place(x + hanging.aside.x, y, hanging.swing.x * 0.24, wide, size));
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
    this.drawSigns(hung, hanging, picture, isTouched);
  }

  private drawSigns(hung: Mat, hanging: Hanging, picture: LampPicture, isTouched: boolean): void {
    const { lampSigns, isKissBeating, time } = this;
    if (hanging.kissed) lampSigns.kiss(hung, picture, isKissBeating, time);
    if (hanging.kissed && hanging.underGlass) lampSigns.glass(hung, picture);
    if (isTouched) lampSigns.fingerprint(hung, picture);
    if (this.isDecoration || !this.hasSigns) return;
    lampSigns.parts(hung, hanging.lamp!);
    if (hanging.counter) lampSigns.counter(hung, picture, hanging.counter);
  }

  /** From 0 to 2. A lamp that does something needs no power for it: it flares up in the dark as well. */
  private brightnessOf({ glow }: Hanging): number {
    return clamp(glow.x) * this.powerNow + clamp(glow.x - 1);
  }

  private emberOf({ kissed }: Hanging): number {
    return kissed && this.isKissBeating ? EMBER * (1 + 0.2 * Math.sin(this.time * 6)) : 0;
  }

  private shine(x: number, y: number, size: number, tint: RGB, alpha: number): void {
    const flicker = 1 + 0.03 * Math.sin(this.time * 7.3 + x);
    const { glow } = this.art;
    const k = (size * flicker) / glow.w;
    this.gfx.sprite(glow, place(x, y, 0, k, k, glow.w / 2, glow.h / 2), { tint, alpha, blend: 'add' });
  }
}
