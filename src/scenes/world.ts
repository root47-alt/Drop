/** The bedroom at night, its lights, Lumi, the table and every card on it. It has no rules: whoever plays a scene tells it what to show. */
import type { P2 } from '../art/brush.ts';
import { CH, CW, type CardArt, type CardFace } from '../art/cards.ts';
import { Lumi, MID, type LumiLight } from '../art/lumi.ts';
import { needsTheRightArm } from '../art/gestures.ts';
import type { ArmLight } from '../art/reach.ts';
import { paintTable } from '../art/tabletop.ts';
import { paintMoons, paintTheHourBeforeDawn, paintWindowLeaf, withoutItsMoon } from '../art/window.ts';
import type { Wings } from '../content/types.ts';
import { newCanvas } from '../engine/dom.ts';
import { Spring, clamp, damp, lerp, smooth } from '../engine/ease.ts';
import {
  Mesh,
  apply,
  ident,
  invert,
  mul,
  place,
  type Gfx,
  type Mat,
  type RGB,
  type Tex,
} from '../engine/gfx.ts';
import { H, W, type Pt } from '../engine/stage.ts';
import { Arms } from './arms.ts';
import { Drapes } from './drapes.ts';
import { DustWriting } from './dustwriting.ts';
import {
  BELOW_THE_PICTURE,
  BOW,
  FAN,
  isOnBow,
  isOnTag,
  liftOf,
  stripFor,
  tagPlace,
  turnsOf,
  type TagPlace,
} from './fanshape.ts';
import { Flyer } from './flyer.ts';
import { Rain } from './rain.ts';
import { tableToStage } from './tabletop.ts';
import { Things } from './things.ts';
import { SILL, windowSill } from './windowsill.ts';

/** How big she sits in the room. */
const SIZE = 1.16;
const PINK: RGB = [1, 0.3, 0.62];
const BLUE: RGB = [0.45, 0.6, 1];
const mixc = (a: RGB, b: RGB, t: number): RGB => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];

/** How far away something is: the camera moves what lies behind her less than herself, and the table more. */
const DEPTH = { room: 0.55, lamps: 1.06, table: 1.12 } as const;
/** However far you lean back: the painted room still reaches past both sides of the screen, even while it shakes. */
const ROOM_FILLS = 0.957;

/** Where the left edge of her wing is beside the line of her inner voice, and how far to the right that line goes. */
const EDGE: Record<Wings, number> = { calm: 520, open: 418, flap: 418, fold: 620, droop: 414 };
const LANE = 512;
/** Where her right hand lies, in units of her drawing. */
const RIGHT_HAND: P2 = [646, 685];

/** A thing on the page that she holds on to. The scene draws her arm and tells the page where the picture of her hand goes. */
export interface Grip {
  at: readonly [number, number];
  /** `matrix` places the picture `art/lumi/reach_flat.webp` on the stage, null: no hand. `light`: its colour, white = as painted. */
  show(matrix: Mat | null, light: RGB): void;
}

/** Where a card is: in her fan, out of it but still between her fingers, in the air, in front of you, or left lying on the table. */
export type Zone = 'lumi' | 'held' | 'fly' | 'you' | 'table';
/** Something flat on the table is seen from the side: this much of its height is left. */
const LYING = 0.56;
/** A paper tag on the free strip of one of her cards. `k` is its size, 1 when it is at rest. */
export interface Tag {
  tex: Tex;
  k: Spring;
}

/** The edge around the card that you look at. */
const EDGE_COLOUR: RGB = [1, 0.85, 0.93];
/** The painting on a card that lies open, and the colour of the paper around it (art/cards.ts). */
const PAINTING = { w: 142, h: 186 };
const PAPER: RGB = [1, 0.957, 0.878];
/** The same painting on its strip, beside a tag of the size 1: so many pixels wide. */
const CORNER = 140;
/** The tag of a card that you look at goes up with it. So far below it the place where it hung still counts. */
const STILL_ITS_PLACE = 60;
/** A little beside the fan still counts (radians). */
const BESIDE_THE_FAN = 0.04;
/** Where her bow sits on a card, seen from the middle of it. */
const KNOT = { x: BOW.x - CW / 2, y: BOW.y - CH / 2, turn: -0.08, size: 0.64 } as const;
/** On a card that lies open they hang at the corners, so that nothing covers its picture: left, right, left again. */
const TAG_STEP = 98;
const atTheCorner = (i: number): Mat =>
  place((i % 2 ? 1 : -1) * (CW / 2 + 6), -CH / 2 + 48 + Math.floor(i / 2) * TAG_STEP);

/** Something in the room that draws itself. */
export interface Scenery {
  update(dt: number): void;
  draw(view: Mat): void;
}

/** She, while she sleeps on the table: her wings hang behind it, the rest of her lies on it. */
export interface Sleeping extends Scenery {
  drawBehind(view: Mat): void;
  /** The middle of her face on the stage, and how large it is. */
  readonly face: readonly [x: number, y: number, radius: number];
}

/** The lamps over the table: they say how bright the room is. */
export interface Lights extends Scenery {
  readonly light: number;
}

export class CardView {
  x = new Spring(W / 2, W / 2, 190, 0.78);
  y = new Spring(-200, -200, 190, 0.78);
  r = new Spring(0, 0, 170, 0.7);
  s = new Spring(1, 1, 230, 0.62);
  /** 0 back, 1 face. */
  flip = new Spring(0, 0, 150, 0.85);
  zone: Zone = 'fly';
  /** What lies higher covers the rest. */
  z = 0;
  /** You look at it, 0 to 1. */
  hot = 0;
  hotNow = 0;
  /** It is darker than the others, 0 to 1. */
  dim = 0;
  tags: Tag[] = [];
  /** So many tags hang on it or are about to: the fan makes room for them. */
  tagged = 0;
  /** Holds several tags together. */
  clip: Tex | null = null;
  /** It lies open in her hand. */
  open = false;
  /** Its painting once more, for the strip that the next card leaves free. */
  corner: Tex | null = null;
  /** Her bow is tied to it. */
  bow = false;

  constructor(
    public id: number,
    readonly sym: CardFace,
  ) {}

  to(x: number, y: number, r = 0, s = 1): this {
    this.x.to = x;
    this.y.to = y;
    this.r.to = r;
    this.s.to = s;
    return this;
  }

  jump(x: number, y: number, r = 0, s = 1): this {
    this.x.snap(x);
    this.y.snap(y);
    this.r.snap(r);
    this.s.snap(s);
    return this;
  }

  step(dt: number): void {
    for (const spring of [this.x, this.y, this.r, this.s, this.flip]) spring.step(dt);
    for (const tag of this.tags) tag.k.step(dt);
    this.hotNow = damp(this.hotNow, this.hot, 0.05, dt);
  }
}

/** Where the dust flies up when she wipes the table, seen from the middle of her hand: behind her fingertips and below them. */
const SWEPT = { behind: 130, below: 44 };
/** A grain of dust, or a spark. */
interface Bit {
  t: Tex;
  x: number;
  y: number;
  vx: number;
  vy: number;
  g: number;
  r: number;
  vr: number;
  s: number;
  life: number;
  max: number;
  c: RGB;
  add: boolean;
  sway: number;
}
/** How sparks fly apart: how fast, how hard they are pulled down, how big they are, and for how many seconds. */
interface Pace {
  v: number;
  g: number;
  s: number;
  life: number;
}

/** The painted room (public/art/room). */
export interface WorldTex {
  night: Tex;
  noon: Tex;
  /** The window frame with the glass cut out: things outside are drawn behind it. */
  window: Tex;
  /** The sky without the bars, for when the window is open. */
  open: Tex;
  /** Painted wood grain, only the ink of it, laid over the table. */
  grain: Tex;
}
/** Where the window frame sits in the room picture (2304 x 1317). */
const PANE = { x: 566, y: 69, w: 2304, h: 1317 };
/** The panes, in the same pixels. */
export const GLASS = { x: 860, y: 176, w: 562, h: 640 };
/** The middle of the moon that fills the whole window. */
const FULL = { x: 950, y: 392 };
/** Where the moon hangs in the painted window, and where it hangs while she stands in the open one: beside her head and not behind her antennae. */
const MOON = { x: 924, y: 202 };
const BESIDE = { x: 786, y: 200 };
/** The open window, in pixels of the room picture: where its sky lies, where the two leaves hang, and how big one is. */
const OPEN = { x: 850, y: 176, hinge: [858, 1416], w: 290, h: 640 } as const;
/** How low she stands in the open window, so that her arms rest on its sill. */
const ON_THE_SILL = 353;
/** Where the camera stands when nobody looks at anything special. */
const CHAIR: { readonly x: number; readonly y: number; readonly zoom: number } = { x: 0, y: 0, zoom: 1 };

/** Dust in the light of the lamps. */
const MOTES = Array.from({ length: 26 }, (_, i) => ({
  x: (i * 397) % W,
  y: (i * 263) % 900,
  z: 0.4 + ((i * 7) % 10) / 14,
  p: i * 1.7,
}));

export class World {
  readonly lumi: Lumi;
  readonly cards = new Map<number, CardView>();
  /** The cards in front of you and those in her hands, from left to right. */
  readonly you: number[] = [];
  readonly hers: number[] = [];
  /** The card of hers, and the one of yours, that you look at. */
  selected = -1;
  hoverYou = -1;
  /** The mouse lies on her fan: it waits for you, however much the rest of her sways. */
  isFanStill = false;
  /** She needs her hands for something else, and her fan is out of the picture until she picks it up again. */
  hersAreAside = false;
  /** Her arms, when they lie on the table and do something there. */
  readonly arms: Arms;
  readonly dustWriting: DustWriting;
  readonly things: Things;

  // ------------------------------------------------------------ what a scene sets
  /** All of these go from 0 to 1: a flame on the candle, daylight, the grey before dawn, the end of an afternoon, moonlight when every lamp is out, and rain. */
  candle = 0;
  noon = 0;
  dawn = 0;
  dusk = 0;
  moon = 0;
  rain = 0;
  /** The moon fills the whole window, and she sits in front of it. */
  full = 0;
  /** Without a table one sees only the room. */
  showTable = 1;
  /** Your fridge is open: this many seconds from now it falls shut by itself. Cold light, from the right. */
  fridge = 0;
  /** What of that can be seen just now. */
  private readonly now = {
    candle: 0,
    noon: 0,
    dawn: 0,
    dusk: 0,
    moon: 0,
    rain: 0,
    full: 0,
    table: 1,
    cold: 0,
  };
  /** She is not in the room. With `peek` she looks in through the window. */
  outside = false;
  peek = false;
  windowOpen = false;
  /** She has flown off to the moon: 0 at the window, 1 as far as one can see. Null: she has not. */
  flown: number | null = null;
  /** The picture is black (scenes/fade.ts). */
  black = false;
  /** More light on her outline. In the dark she is almost covered by her own shade, so it takes about 10 to see the edge of her wings. */
  rim = 0;
  /** The lamps over the table. */
  strand: Lights | null = null;
  /** On the wall behind her. */
  backdrop: Scenery | null = null;
  /** On the other side of the glass. */
  weather: Scenery | null = null;
  /** As long as she sleeps on the table her puppet is not drawn. */
  asleep: Sleeping | null = null;
  /** What her right hand holds on to instead of the cards. */
  holdsOnTo: Grip | null = null;

  /** How bright it is, 0 to 1. */
  lit = 0;
  t = 0;

  // ------------------------------------------------------------ the camera
  cam = {
    x: new Spring(0, 0, 46, 0.95),
    y: new Spring(0, 0, 46, 0.95),
    z: new Spring(1, 1, 46, 0.95),
  };
  chair = CHAIR;
  shakeOk = true;
  private quake = 0;
  /** Her inner voice stands left of her: the picture moves over until her wing does not lie under it. */
  inner = false;
  private readonly over = new Spring(0, 0, 22, 1);
  /** She does something on the table: you look down at it, and she takes her folded arms off. */
  private readonly desk = new Spring(0, 0, 46, 0.95);

  // ------------------------------------------------------------ her hands
  /** She reaches out to you: 1 when her hand is over your head. */
  private readonly palm = new Spring(0, 0, 90, 0.72);
  /** Her finger on its way to what she writes. `there`: how much of that arm there is, 0 to 1. */
  private readonly finger = { x: 0, y: 0, there: 0 };
  private gripped: Grip | null = null;
  private gripNow = 0;
  /** The fan moves with her body. */
  private readonly drift = { x: 0, y: 0 };

  // ------------------------------------------------------------ the window
  private readonly drapes: Drapes;
  private readonly wet: Rain;
  private readonly flyer: Flyer;
  private readonly sash = new Spring(0, 0, 90, 0.62);
  /** The moon has gone out of her way, 0 to 1. */
  private beside = 0;
  /** Painted when they are needed for the first time: the open window, its sill, the night sky and its moon, the grey sky. */
  private casement: { frame: Tex; leaf: Tex; mesh: Mesh } | null = null;
  private sill: Tex | null = null;
  private heaven: { sky: Tex; moon: Tex; full: Tex } | null = null;
  private greySky: Tex | null = null;

  private readonly table: Tex;
  private bits: Bit[] = [];

  constructor(
    readonly g: Gfx,
    readonly art: CardArt,
    readonly tex: WorldTex,
    lumi: Lumi,
  ) {
    this.lumi = lumi;
    this.arms = new Arms(g, lumi);
    this.dustWriting = new DustWriting(g);
    this.things = new Things(g, art);
    this.drapes = new Drapes(g, tex.night);
    this.wet = new Rain(g, art.dot, GLASS);
    this.flyer = new Flyer(g, lumi);
    this.table = g.tex(paintTable(), true);
  }

  // ------------------------------------------------------------ camera
  view(depth = 1): Mat {
    const down = this.desk.x;
    const zoom = lerp(this.cam.z.x, 1 + (this.cam.z.x - 1) * 0.3, down);
    const x = this.cam.x.x * (1 - down);
    const y = lerp(this.cam.y.x, 108 + (zoom - 1) * 380, down);
    const isTheRoom = depth < 0.6;
    const over = this.over.x * (isTheRoom ? 0.34 : depth); // its picture ends just outside of the screen
    const quake = this.shakeOk ? this.quake : 0;
    const shakeX = quake * Math.sin(this.t * 61) * 13;
    const shakeY = quake * Math.cos(this.t * 53) * 11;
    const size = Math.max(isTheRoom ? ROOM_FILLS : 0, 1 + (zoom - 1) * depth);
    return place(W / 2 - x * depth + over + shakeX, H / 2 - y * depth + shakeY, 0, size, size, W / 2, H / 2);
  }

  /** Moves the camera: x, y in stage pixels around the middle, zoom. */
  look(x: number, y: number, zoom: number, snap = false): void {
    const { cam } = this;
    cam.x.to = x * zoom;
    cam.y.to = y * zoom;
    cam.z.to = zoom;
    if (snap) for (const spring of [cam.x, cam.y, cam.z]) spring.snap(spring.to);
  }

  sitBack(snap = false): void {
    this.look(this.chair.x, this.chair.y, this.chair.zoom, snap);
  }

  shake(k: number): void {
    this.quake = Math.min(1.6, this.quake + k);
  }

  /** Where her drawing is on the stage. When she hangs from the ceiling, it stands on its head. */
  get lumiCam(): Mat {
    const seat = place(W / 2, 1045, 0, SIZE, SIZE, MID.x, 896);
    const upsideDown = place(W / 2, 372, Math.PI, 1, 1, W / 2, 522);
    return mul(this.view(), this.lumi.hang ? mul(upsideDown, seat) : seat);
  }

  /** The same, wherever she is: at her table or on the other side of the window. Null: nobody can see her face. */
  get herCam(): Mat | null {
    if (!this.outside) return this.lumiCam;
    return this.isInTheWindow ? this.outThere().at : null;
  }

  /** A cut behind a black screen: the light of the last scene does not glide into the next one. */
  cut(): void {
    const { now, candle, noon, dawn, dusk, rain, full } = this;
    Object.assign(now, { candle, noon, dawn, dusk, rain, full, moon: this.moonlight, table: this.showTable });
    this.over.snap(0);
    this.desk.snap(this.isDeskInUse ? 1 : 0);
    this.sash.snap(this.windowOpen ? 1 : 0);
    this.beside = this.isInTheWindow ? 1 : 0;
    this.drapes.still(this.windowOpen);
    this.things.snap();
  }

  reset(): void {
    this.chair = CHAIR;
    this.look(0, 0, 1);
    this.clearCards();
    this.things.clear();
    this.things.snap();
    this.dustWriting.clear();
    this.arms.stop();
    this.palm.snap(0);
    this.bits = [];
    this.candle = this.noon = this.dawn = this.dusk = this.moon = this.rain = this.full = this.fridge = 0;
    this.showTable = 1;
    this.outside = this.peek = this.windowOpen = this.black = false;
    this.drapes.still(false);
    this.flown = null;
    this.strand = this.backdrop = this.asleep = this.weather = null;
    this.holdsOnTo = null;
    this.rim = 0;
    this.lumi.reset();
    Object.assign(this.g.post, { fade: 0, flashK: 0, lids: 0, aberration: 0, wave: 0 });
  }

  // ------------------------------------------------------------ her hands
  /** Her open hand reaches for your head and stays there, or goes back. */
  reachOver(isOver: boolean): void {
    this.palm.to = isOver ? 1 : 0;
  }

  /** One pat: the hand dips, and the whole picture nods, because it is your head. */
  nod(): void {
    this.palm.kick(4.4);
    this.cam.y.kick(this.shakeOk ? 330 : 90);
  }

  // ------------------------------------------------------------ cards
  add({ id, sym, bow }: { id: number; sym: CardFace; bow: boolean }, zone: Zone): CardView {
    const card = new CardView(id, sym);
    card.bow = bow;
    card.zone = zone;
    this.cards.set(id, card);
    return card;
  }

  clearCards(): void {
    this.cards.clear();
    this.you.length = this.hers.length = 0;
    this.hersAreAside = false;
    this.selected = this.hoverYou = -1;
  }

  /** She squares her cards into one pile. With a side they part to the left and right, for the shuffle. */
  pack(side = 0): void {
    const all = this.hers.length;
    this.hers.forEach((id, nth) => {
      const card = this.cards.get(id)!;
      const way = side ? ((nth + side) % 2 ? 1 : -1) : 0;
      const beside = nth - (all - 1) / 2;
      card.zone = 'lumi';
      card.z = side % 2 ? all - nth : nth;
      card.hot = 0;
      card.to(
        W / 2 + way * 150 + beside * 2,
        FAN.y - FAN.radius + way * 12,
        way * 0.24 + beside * 0.006,
        FAN.size,
      );
    });
  }

  /** Puts every card where its place is: hers in the fan, yours side by side in front of you. */
  layout(): void {
    const turns = this.turns(true);
    const down = this.hersAreAside ? BELOW_THE_PICTURE : 0;
    this.hers.forEach((id, nth) => {
      const card = this.cards.get(id)!;
      const isChosen = id === this.selected;
      const turn = turns[nth];
      const radius = FAN.radius + (isChosen ? liftOf(turn) : 0);
      card.zone = 'lumi';
      card.z = nth;
      card.hot = isChosen ? 1 : 0;
      card.flip.to = card.open ? 1 : 0;
      card.to(
        W / 2 + Math.sin(turn) * radius,
        FAN.y - Math.cos(turn) * radius + down,
        turn,
        FAN.size * (isChosen ? 1.04 : 1),
      );
    });
    const step = Math.min(0.094, 0.56 / Math.max(1, this.you.length - 1));
    this.you.forEach((id, nth) => {
      const card = this.cards.get(id)!;
      const isChosen = id === this.hoverYou;
      const turn = (nth - (this.you.length - 1) / 2) * step;
      const radius = 1400 + (isChosen ? 16 : 0);
      card.zone = 'you';
      card.z = nth;
      card.hot = isChosen ? 0.35 : 0;
      card.flip.to = 1;
      card.to(W / 2 + Math.sin(turn) * radius, 2458 - Math.cos(turn) * radius, turn, isChosen ? 1.05 : 1);
    });
  }

  /** The card at this place, or -1. */
  cardAt(p: Pt, whose: 'hers' | 'you'): number {
    return whose === 'you' ? this.yoursAt(p) : this.hersAt(p);
  }

  private yoursAt({ x, y }: Pt): number {
    if (y < 830) return -1;
    let nearest = -1;
    let distance = 96;
    for (const id of this.you) {
      const here = Math.abs(x - this.cards.get(id)!.x.to);
      if (here >= distance) continue;
      distance = here;
      nearest = id;
    }
    return nearest;
  }

  /** Her fan is measured as an angle around its point. What counts is the strip of a card that the next one leaves free, and never where a lifted card has moved to. */
  private hersAt(p: Pt): number {
    if (!this.hers.length || this.hersAreAside) return -1;
    const [x, y] = apply(invert(this.view()), p.x, p.y);
    const tagged = this.hers.findLast((id) => this.hasSignAt(this.cards.get(id)!, x, y));
    if (tagged !== undefined) return tagged;
    const aside = x - W / 2 - this.drift.x;
    const up = FAN.y + this.drift.y - y;
    const distance = Math.hypot(aside, up);
    const halfHeight = (CH * FAN.size) / 2;
    const isBeside = distance < FAN.radius - halfHeight || distance > FAN.radius + halfHeight + 56;
    if (y > 866 || isBeside) return -1;
    return this.cardUnder(Math.atan2(aside, up), Math.asin((CW * FAN.size) / 2 / distance));
  }

  /** A tag or her bow reaches over the edge of its card. Whoever clicks on it means the card that it hangs on, and not the one below it. */
  private hasSignAt(card: CardView, x: number, y: number): boolean {
    const at = place(card.x.x + this.drift.x, card.y.x + this.drift.y, card.r.x, card.s.x, card.s.x);
    const [fromMiddle, below] = apply(invert(at), x, y);
    const spot = { x: fromMiddle + CW / 2, y: below + CH / 2 };
    if (card.bow && isOnBow(spot)) return true;
    const isLifted = card.id === this.selected;
    return card.tags.some(({ tex }, nth) =>
      isOnTag(spot, tex, this.tagOn(card, nth), isLifted ? STILL_ITS_PLACE : 0),
    );
  }

  /** Where the nth tag of this card hangs. The painting of an open card stands beside them like one more tag. */
  private tagOn(card: CardView, nth: number): TagPlace {
    return tagPlace(nth, card.tagged + (this.hasCorner(card) ? 1 : 0), card.bow);
  }

  /** Where to point at one of her cards: the middle of the strip that shows. */
  cardSpot(id: number): [number, number] {
    const card = this.cards.get(id);
    const nth = this.hers.indexOf(id);
    if (!card || nth < 0) return this.cardPos(id);
    const turns = this.turns(false);
    const strip = nth === turns.length - 1 ? 0 : turns[nth + 1] - turns[nth];
    const left = strip ? Math.min(0, (FAN.radius * strip - CW * FAN.size) / 2) : 0;
    const turn = card.r.to;
    return apply(
      this.view(),
      card.x.to + Math.cos(turn) * left + this.drift.x,
      card.y.to + Math.sin(turn) * left - 20 + this.drift.y,
    );
  }

  /** How far each of her cards is turned. The one you look at gets some more room (`chosen`), and only the places that something points at stay where they were. */
  private turns(chosen: boolean): number[] {
    const strips = this.hers.map((id) => {
      const { tagged, open, bow } = this.cards.get(id)!;
      return stripFor({ tags: tagged, open, bow, chosen: chosen && id === this.selected });
    });
    return turnsOf(strips, FAN.step, FAN.angle);
  }

  /** The card whose strip lies at this angle, or -1 beside the fan. A card reaches `wide` to both sides of its middle. The lifted one has the wider strip that one sees. */
  private cardUnder(angle: number, wide: number): number {
    const turns = this.turns(true);
    if (angle > turns.at(-1)! + wide + BESIDE_THE_FAN || angle < turns[0] - wide - BESIDE_THE_FAN) return -1;
    const card = turns.findLastIndex((turn) => angle >= turn - wide);
    return this.hers[Math.max(0, card)];
  }

  /** Stage position of a card, for effects. */
  cardPos(id: number): [number, number] {
    const card = this.cards.get(id);
    if (!card) return [W / 2, H / 2];
    if (card.zone !== 'lumi') return [card.x.x, card.y.x];
    return apply(this.view(), card.x.x + this.drift.x, card.y.x + this.drift.y);
  }

  // ------------------------------------------------------------ little things that fly
  /** So many dots of light or stars fly apart from one point. */
  burst(kind: 'dot' | 'star', x: number, y: number, count: number, c: RGB, pace: Pace): void {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * 2 * Math.PI;
      const speed = pace.v * (0.3 + Math.random());
      const life = pace.life * (0.6 + Math.random() * 0.7);
      this.bits.push({
        t: this.art[kind],
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 60,
        g: pace.g,
        r: Math.random() * 6,
        vr: (Math.random() - 0.5) * 6,
        s: pace.s * (0.5 + Math.random() * 0.8),
        life,
        max: life,
        c,
        add: kind === 'dot',
        sway: 0,
      });
    }
  }

  /** Her sleeve goes over the table: what was written there comes off and flies. */
  private sweep(from: number, to: number): void {
    if (!this.dustWriting.wipe(from, to)) return;
    const [x, y] = apply(this.view(DEPTH.table), ...tableToStage(to, 230));
    const way = Math.sign(to - from) || 1;
    for (let i = 0; i < 3; i++) this.bits.push(this.sweptUp(x - way * SWEPT.behind, y, way));
  }

  /** A grain that her hand has swept up. It flies on in the same direction, but never over her hand. */
  private sweptUp(x: number, y: number, way: number): Bit {
    const life = 0.7 + Math.random();
    return {
      t: Math.random() < 0.2 ? this.art.star : this.art.dot,
      x: x + (Math.random() - 0.5) * 60,
      y: y + SWEPT.below + Math.random() * 40,
      vx: way * (40 + Math.random() * 90),
      vy: -10 - Math.random() * 40,
      g: 120,
      r: 0,
      vr: 1,
      s: 0.05 + Math.random() * 0.1,
      life,
      max: life,
      c: [0.95, 0.9, 0.7],
      add: true,
      sway: 20,
    };
  }

  /** She shakes one wing over the table: the dust comes down there, and there is something to write in. */
  shed(): void {
    for (let i = 0; i < 46; i++) {
      const life = 1 + Math.random() * 1.1;
      this.bits.push({
        t: Math.random() < 0.25 ? this.art.star : this.art.dot,
        x: 560 + Math.random() * 620,
        y: 300 + Math.random() * 260,
        vx: 60 + Math.random() * 130,
        vy: 60 + Math.random() * 120,
        g: 210,
        r: 0,
        vr: 1,
        s: 0.08 + Math.random() * 0.22,
        life,
        max: life,
        c: [0.95, 0.92, 0.7],
        add: true,
        sway: 22,
      });
    }
    this.lumi.flutter(0.7);
    this.dustWriting.spread();
  }

  /** Wind through the open window. */
  blow(): void {
    this.drapes.blow(1);
    for (let i = 0; i < 26; i++) {
      const life = 0.9 + Math.random() * 1.1;
      this.bits.push({
        t: this.art.dot,
        x: 900 + (Math.random() - 0.5) * 500,
        y: 160 + Math.random() * 460,
        vx: (Math.random() < 0.5 ? -1 : 1) * (380 + Math.random() * 700),
        vy: (Math.random() - 0.3) * 130,
        g: 30,
        r: 0,
        vr: 0,
        s: 0.05 + Math.random() * 0.13,
        life,
        max: life,
        c: [0.86, 0.9, 1],
        add: true,
        sway: 60,
      });
    }
  }

  /** Dust that comes off her wings and sinks slowly. */
  dust(n = 26): void {
    for (let i = 0; i < n; i++) {
      const side = i % 2 ? 1 : -1;
      const life = 1.6 + Math.random() * 1.6;
      const [x, y] = this.lumi.at(
        this.lumiCam,
        566 + side * (190 + Math.random() * 290),
        160 + Math.random() * 330,
      );
      this.bits.push({
        t: Math.random() < 0.3 ? this.art.star : this.art.dot,
        x,
        y,
        vx: -side * Math.random() * 50,
        vy: 20 + Math.random() * 40,
        g: 26,
        r: 0,
        vr: 1,
        s: 0.1 + Math.random() * 0.24,
        life,
        max: life,
        c: [0.9, 1, 0.72],
        add: true,
        sway: 26,
      });
    }
  }

  // ------------------------------------------------------------ time
  update(dt: number): void {
    this.t += dt;
    this.g.time = this.t;
    this.moveCamera(dt);
    this.moveLights(dt);
    this.moveWindow(dt);
    for (const scenery of [this.strand, this.backdrop, this.asleep, this.weather]) scenery?.update(dt);
    this.lit = this.brightness();
    this.lumi.light = this.lightOnHer();
    this.moveHer(dt);
    for (const card of this.cards.values()) card.step(dt);
    this.moveHands(dt);
    this.moveBits(dt);
  }

  /** You look down at the table. While she holds cards you look at her. */
  private get isDeskInUse(): boolean {
    return (this.dustWriting.isInTheMiddle || this.arms.busy) && !this.hers.length;
  }

  private moveCamera(dt: number): void {
    const { cam, palm, desk, over } = this;
    desk.to = this.isDeskInUse ? 1 : 0;
    const wing = W / 2 - (W / 2 - EDGE[this.lumi.lastPose.wings ?? 'calm']) * cam.z.to;
    const isBesideHer = this.inner && !this.hers.length && !this.outside;
    over.to = isBesideHer ? clamp(LANE - wing, 0, 150) : 0;
    for (const spring of [cam.x, cam.y, cam.z, palm, desk, over]) spring.step(dt);
    this.quake = Math.max(0, this.quake - dt * 2.6);
  }

  /** Before dawn and by day one does not see the moon. */
  private get moonlight(): number {
    return this.moon * (1 - Math.max(this.dawn, this.noon));
  }

  private moveLights(dt: number): void {
    const { now } = this;
    this.fridge = Math.max(0, this.fridge - dt);
    const isCold = this.fridge > 0;
    now.candle = damp(now.candle, this.candle, 0.25, dt);
    now.noon = damp(now.noon, this.noon, 0.4, dt);
    now.dawn = damp(now.dawn, this.dawn, 0.8, dt);
    now.dusk = damp(now.dusk, this.dusk, 0.5, dt);
    now.rain = damp(now.rain, this.rain, 0.6, dt);
    now.full = damp(now.full, this.full, 0.75, dt);
    now.moon = damp(now.moon, this.moonlight, this.moon ? 0.9 : 0.3, dt);
    now.cold = damp(now.cold, isCold ? 1 : 0, isCold ? 0.09 : 0.05, dt);
    now.table = damp(now.table, this.showTable, 0.12, dt);
    this.things.update(dt, now.candle);
  }

  private moveWindow(dt: number): void {
    if (this.windowOpen && !this.sash.to) this.drapes.blow(0.45);
    this.sash.to = this.windowOpen ? 1 : 0;
    this.sash.step(dt);
    this.drapes.update(dt, this.windowOpen);
    if (this.isInTheWindow)
      this.beside = 1; // she covers the place where it hung, so nobody sees it jump
    else if (!this.outside || this.moon) this.beside = damp(this.beside, 0, 0.4, dt);
  }

  private brightness(): number {
    const { candle, noon, dawn, dusk, moon } = this.now;
    const flame = candle * 0.58 * this.flicker;
    return Math.max(this.strand?.light ?? 0, flame, noon, dawn * 0.55, dusk * 0.8, moon * 0.21);
  }

  /** The flame of the candle is never quite still. */
  private get flicker(): number {
    return 0.92 + 0.05 * Math.sin(this.t * 9.1) + 0.04 * Math.sin(this.t * 14.7 + 2);
  }

  private lightOnHer(): LumiLight {
    const { lit } = this;
    const { noon, dawn, moon, full, cold } = this.now;
    const tint = this.tintOnHer();
    const lamplight = mixc(BLUE, PINK, smooth(0.1, 0.6, lit));
    const edge = mixc(mixc(lamplight, [0.72, 0.84, 1], moon), [1, 0.9, 0.86], 0.8 * full);
    const fromTheLamps = 0.62 * lit * clamp(1 - noon - dawn);
    const k = lerp(0.2, 0.28, smooth(0, 0.4, lit)) + fromTheLamps + 0.3 * moon + 0.5 * full + this.rim;
    const rims =
      noon > 0.5
        ? [{ x: -5, y: -6, color: [1, 0.96, 0.8] as RGB, k: 0.5 }]
        : [
            { x: -7, y: -6, color: edge, k },
            { x: 7, y: -6, color: edge, k },
          ];
    const shade = mixc([0.045, 0.02, 0.1], [0.075, 0.09, 0.26], moon);
    if (cold < 0.01) return { lit, tint, shade, rims };
    rims.push({ x: 10, y: -1, color: [0.62, 0.86, 1], k: 1.9 * cold });
    return { lit, tint: mixc(tint, [0.7, 0.85, 1.04], 0.5 * cold), shade, rims };
  }

  private tintOnHer(): RGB {
    const { candle, dawn, dusk, moon } = this.now;
    const lamplight = mixc([1, 0.92, 0.86], [1, 1, 1], smooth(0.55, 0.95, this.lit));
    let tint = mixc([0.42, 0.36, 0.78], lamplight, smooth(0.05, 0.8, this.lit));
    if (candle > 0.01) {
      // It flickers in brightness only: her green must not come and go with the flame. When it is back, the candle leaves it alone.
      const f = 0.96 + 0.5 * (this.flicker - 0.92);
      const { green } = this.lumi;
      tint = mixc(tint, [1.06 * f, lerp(0.87, 0.97, green) * f, lerp(0.69, 0.78, green) * f], candle * 0.8);
    }
    if (dawn > 0.01) tint = mixc(tint, [0.92, 0.86, 1], dawn * 0.7);
    if (dusk > 0.01) tint = mixc(tint, [1, 0.86, 0.84], dusk * 0.7);
    if (moon > 0.01) tint = mixc(tint, [0.66, 0.74, 1.12], moon);
    return tint;
  }

  private moveHer(dt: number): void {
    const { lumi, dustWriting, arms } = this;
    if (this.moon) lumi.colour = 1;
    lumi.armsUp = this.desk.to > 0 || this.things.has('plate');
    lumi.apart = [...this.cards.values()].some(({ zone }) => zone === 'held') ? 1 : 0;
    const writesAt = dustWriting.fingertip?.[0] ?? null;
    lumi.rightArmWorks = writesAt !== null || arms.busy;
    lumi.follows = arms.lean(this.desk.to > 0 ? writesAt : null);
    const looksAt = arms.eye ?? (writesAt === null ? null : clamp((writesAt - W / 2) / 560, -1, 1));
    lumi.glance = this.outside || looksAt === null ? null : { x: looksAt, y: 1.3 };
    lumi.update(dt);
    dustWriting.update(dt, this.view(DEPTH.table));
    arms.update(
      dt,
      (from, to) => this.sweep(from, to),
      () => dustWriting.fade(),
    );
  }

  private moveHands(dt: number): void {
    const { lumi, finger, drift } = this;
    if (!this.isFanStill) {
      const [x, y] = lumi.at(ident(), 566, 660);
      drift.x = damp(drift.x, clamp((x - 566) * SIZE, -60, 60), 0.06, dt);
      drift.y = damp(drift.y, clamp((y - 660) * SIZE, -30, 60), 0.06, dt);
    }
    const tip = this.outside ? null : this.dustWriting.fingertip;
    if (tip) {
      if (finger.there < 0.04) [finger.x, finger.y] = lumi.at(this.lumiCam, ...RIGHT_HAND);
      finger.x = damp(finger.x, tip[0], 0.035, dt);
      finger.y = damp(finger.y, tip[1], 0.035, dt);
    }
    finger.there = damp(finger.there, tip ? 1 : 0, 0.07, dt);
    this.gripped = this.holdsOnTo ?? this.gripped;
    const holdsOn = this.holdsOnTo && !needsTheRightArm(lumi.hands);
    this.gripNow = damp(this.gripNow, holdsOn ? 1 : 0, 0.07, dt);
    // Both of these hands are the ones that hold her cards.
    lumi.away[0] = clamp(this.palm.x * 3);
    lumi.away[1] = Math.max(clamp(this.gripNow * 4), finger.there);
  }

  private moveBits(dt: number): void {
    for (const bit of this.bits) {
      bit.life -= dt;
      bit.vy += bit.g * dt;
      bit.vx *= 1 - dt * 1.4;
      bit.x += bit.vx * dt + (bit.sway ? Math.sin(this.t * 2 + bit.y * 0.02) * bit.sway * dt : 0);
      bit.y += bit.vy * dt;
      bit.r += bit.vr * dt;
    }
    this.bits = this.bits.filter(({ life }) => life > 0);
  }

  // ------------------------------------------------------------ drawing
  /** From the far to the near: the sky, the room, the lamps, her, the table, the cards, and whatever flies about. */
  draw(): void {
    const { g, lumi, lit } = this;
    g.begin([0.02, 0.012, 0.04]);
    this.drawRoom();
    this.drawGlowOnTheWall();
    this.backdrop?.draw(this.view(0.8));
    // Whoever hangs from the ceiling hangs in front of the lamps: else their cord lies across her hands.
    if (lumi.hang) this.drawLamps();
    if (this.asleep) this.asleep.drawBehind(this.view(1.1));
    else if (!this.outside) lumi.draw(this.lumiCam);
    this.drawColdLight();
    if (!lumi.hang) this.drawLamps();
    if (this.now.table > 0.01) this.drawTable();
    this.drawMotes();
    this.drawCards('you');
    if (this.finger.there > 0.5)
      this.arms.drawWriting(this.lumiCam, [this.finger.x, this.finger.y], this.armLight);
    this.drawCards('fly');
    this.arms.drawWiping(this.lumiCam, this.view(DEPTH.table), this.armLight);
    this.holdOn();
    this.drawBits();
    const isReachingOut = this.palm.x > 0.02 && !lumi.hang && !this.outside; // from the ceiling only its two pats can be felt
    if (isReachingOut) this.arms.drawReaching(this.lumiCam, this.palm.x, this.armLight);
    const besideTheMoon = this.outside ? 1 - this.now.full : 1; // before the big moon her face would burn
    g.post.bloom = (0.5 + 0.25 * (1 - lit)) * besideTheMoon;
    g.post.saturation = 0.82 + 0.2 * lit;
    g.end();
  }

  private drawLamps(): void {
    this.strand?.draw(this.view(DEPTH.lamps));
  }

  /** A soft spot of light, `size` pixels wide. */
  private glow(x: number, y: number, size: number, tint: RGB, alpha: number, depth = 1): void {
    const { glow } = this.art;
    const spot = place(x, y, 0, size / glow.w, size / glow.h, glow.w / 2, glow.h / 2);
    this.g.sprite(glow, mul(this.view(depth), spot), { tint, alpha, blend: 'add' });
  }

  private drawGlowOnTheWall(): void {
    const { candle, noon, dawn, full, cold } = this.now;
    if (noon < 0.5) {
      const colour = mixc([0.5, 0.18, 0.62], [1, 0.62, 0.36], candle);
      this.glow(W / 2, 330, 1900, colour, 0.1 + 0.3 * this.lit * (1 - dawn), 0.8);
      if (full > 0.01) {
        for (const x of [560, 950, 1340]) {
          this.glow(x, 380, 1500, [0.72, 0.52, 0.66], 0.13 * full, DEPTH.room);
        }
      }
    }
    if (cold > 0.01) this.glow(2060, 520, 2500, [0.2, 0.44, 0.95], 0.8 * cold, DEPTH.room);
  }

  /** The light of your open fridge lies on her side, too. */
  private drawColdLight(): void {
    const { cold } = this.now;
    if (cold < 0.01) return;
    this.glow(2010, 560, 1150, [0.5, 0.78, 1], 0.75 * cold);
    this.glow(1960, 960, 1500, [0.3, 0.55, 1], 0.4 * cold);
  }

  private drawTable(): void {
    const { lumi } = this;
    const cam = this.lumiCam;
    this.tabletop();
    this.drawLyingCards();
    if (this.asleep) this.asleep.draw(this.view(1.1));
    else if (!this.outside) {
      lumi.onTable(cam);
      lumi.dangling(cam);
    }
    const isAtTheTable = !this.outside && !this.asleep;
    if (isAtTheTable) lumi.armsAtCards(cam, true);
    this.reachForIt();
    for (const card of this.sortedCards) {
      if (card.zone === 'lumi') this.card(card, this.view(), true);
      else if (card.zone === 'held') this.card(card, ident(), false);
    }
    if (isAtTheTable) lumi.armsAtCards(cam, false);
    if (this.now.noon < 0.5) this.things.draw(this.tableView, this.laidLight);
  }

  /** Cards that somebody has left on the table. Her arms may lie on them. */
  private drawLyingCards(): void {
    for (const card of this.sortedCards) {
      if (card.zone !== 'table') continue;
      const flat: Mat = [1, 0, 0, LYING, 0, card.y.x * (1 - LYING)];
      this.card(card, mul(this.view(DEPTH.table), flat), false);
    }
  }

  /** The camera for whatever lies on the table. Without a table it is far below the picture. */
  private get tableView(): Mat {
    return mul(this.view(DEPTH.table), place(0, (1 - this.now.table) * 420));
  }

  /** The lowest first. */
  private get sortedCards(): CardView[] {
    return [...this.cards.values()].sort((a, b) => a.z - b.z);
  }

  private drawCards(zone: Zone): void {
    for (const card of this.sortedCards) if (card.zone === zone) this.card(card, ident(), false);
  }

  private drawMotes(): void {
    const { t, lit, now } = this;
    const beside = this.besideHerFace();
    const tint = mixc(mixc([1, 0.8, 0.6], [1, 1, 1], now.noon), [0.6, 0.75, 1], now.moon);
    for (const { x, y, z, p } of MOTES) {
      const spot = place(
        (x + t * 9 * z + Math.sin(t * 0.3 + p) * 40) % W,
        (y + Math.sin(t * 0.21 + p * 2) * 50 + t * 4) % 1000,
        0,
        0.13 * z,
      );
      const at = mul(this.view(1.2), spot);
      const light = 0.13 * (lit + now.moon * 1.6) * z * (0.6 + 0.4 * Math.sin(t * 0.7 + p));
      const alpha = light * beside(at[4], at[5]) * (1 - 0.6 * now.noon);
      this.g.sprite(this.art.dot, at, { tint, alpha, blend: 'add' });
    }
  }

  private drawBits(): void {
    const beside = this.besideHerFace();
    for (const { t, x, y, r, s, life, max, c, add, sway } of this.bits) {
      const alpha = clamp((life / max) * 1.8) * (sway ? beside(x, y) : 1);
      const spot = place(x, y, r, s, s, t.w / 2, t.h / 2);
      this.g.sprite(t, spot, { tint: c, alpha, blend: add ? 'add' : 'normal' });
    }
  }

  /** No dust floats in front of her eyes or her mouth: 0 before her face, 1 beside it. */
  private besideHerFace(): (x: number, y: number) => number {
    if (this.outside) return () => 1;
    const [faceX, faceY, radius] = this.asleep?.face ?? [
      ...this.lumi.at(this.lumiCam, 566, 418),
      128 * this.lumiCam[0],
    ];
    return (x, y) => smooth(0.9, 1.25, Math.hypot(x - faceX, y - faceY) / radius);
  }

  /** The light on whatever lies on the table. */
  private get laidLight(): RGB {
    const { candle, moon } = this.now;
    let light = mixc([0.24, 0.2, 0.46], [1, 0.97, 1], smooth(0, 1, this.lit));
    if (candle > 0.01) light = mixc(light, [1, 0.8, 0.62], candle * 0.6);
    if (moon > 0.01) light = mixc(light, [0.5, 0.58, 1], moon * 0.8);
    return light;
  }

  // ------------------------------------------------------------ the room and its window
  /** From pixels of the room picture to the stage. */
  private get room(): Mat {
    const size = Math.max(W / PANE.w, H / PANE.h) * 1.06;
    return mul(this.view(DEPTH.room), place(W / 2, H / 2, 0, size, size, PANE.w / 2, PANE.h / 2));
  }

  /** The light on the painted room at night. */
  private get paint(): RGB {
    const { candle, dawn, dusk, moon } = this.now;
    let light = mixc([0.1, 0.1, 0.23], [0.66, 0.58, 0.7], smooth(0, 1, this.lit));
    if (candle > 0.01) light = mixc(light, [0.62, 0.4, 0.3], candle * 0.6);
    if (dawn > 0.01) light = mixc(light, [0.72, 0.68, 0.86], dawn);
    if (dusk > 0.01) light = mixc(light, [1.02, 0.72, 0.74], dusk);
    if (moon > 0.01) light = mixc(light, [0.3, 0.37, 0.74], moon);
    return light;
  }

  private drawRoom(): void {
    const { noon } = this.now;
    if (noon < 0.99) this.drawNight(this.paint);
    if (noon > 0.01) this.g.sprite(this.tex.noon, this.room, { alpha: noon });
  }

  private get isSashOpen(): boolean {
    return this.sash.x > 0.004;
  }

  /** The bright part of the moonlight stays behind the frame and behind her, the haze lies over everything. */
  private drawNight(paint: RGB): void {
    const { g, tex, now } = this;
    const isNight = now.noon < 0.5;
    const isOpen = this.isSashOpen;
    const isRaining = now.rain > 0.01 && isNight;
    const isDawning = now.dawn > 0.02 && isNight;
    const isFlying = this.flown !== null;
    const isInFrontOfTheSky = this.outside && this.peek && !isFlying;
    const isFull = now.full > 0.01;
    const isMoonlit = now.moon > 0.01;
    g.sprite(tex.night, this.room, { tint: paint });
    if (isDawning && !isOpen) this.dawning(now.dawn);
    if (isOpen) this.swing(paint, isInFrontOfTheSky);
    else if ((isInFrontOfTheSky || isFull) && isNight) this.nightSky(paint);
    if (isMoonlit) {
      // A moon that fills the window is bright enough, and would burn her face away.
      const small = 1 - smooth(0, 1, now.full);
      this.moonGlow(620, [0.5, 0.62, 1], 0.6 * small);
      this.moonGlow(250, [0.95, 0.97, 1], 0.9 * small);
    }
    const isSomethingOutside =
      isRaining ||
      isInFrontOfTheSky ||
      isFlying ||
      isOpen ||
      isMoonlit ||
      isFull ||
      isDawning ||
      !!this.weather;
    if (isSomethingOutside) this.behindGlass(paint, isRaining, isFlying || (isInFrontOfTheSky && !isOpen));
    if (isOpen) this.armsOnTheSill();
    if (isNight) this.drapes.draw(this.room, paint);
    if (!isMoonlit) return;
    this.moonGlow(1900, [0.2, 0.3, 0.9], 0.55 - 0.25 * smooth(0, 1, now.full));
    if (isFlying) this.flying(true);
  }

  /** The moon in the painted window, out of her way when she stands there, or in the middle when it is the big one. */
  private get moonAt(): { x: number; y: number } {
    const beside = smooth(0, 1, this.beside);
    const full = smooth(0, 1, this.now.full);
    return {
      x: lerp(lerp(MOON.x, BESIDE.x, beside), FULL.x, full),
      y: lerp(lerp(MOON.y, BESIDE.y, beside), FULL.y, full),
    };
  }

  private moonGlow(size: number, tint: RGB, alpha: number): void {
    const { x, y } = this.moonAt;
    this.glow(x, y, size, tint, alpha * this.now.moon, DEPTH.room);
  }

  /** She stands on the other side of the window. */
  private get isInTheWindow(): boolean {
    return this.outside && this.peek && this.flown === null;
  }

  /** Everything on the other side of the glass: clouds and rain, or two eyes and a shape. The painted window frame goes on top. */
  private behindGlass(paint: RGB, isRaining: boolean, isSheThere: boolean): void {
    const { g } = this;
    const isOpen = this.isSashOpen;
    const glass = mul(this.room, place(GLASS.x, GLASS.y));
    if (isRaining && !isOpen) this.veil(paint);
    if (isSheThere) this.outsideHer();
    if (isRaining) {
      const colour = mixc([0.3, 0.32, 0.62], [0.66, 0.64, 0.92], smooth(0, 1, this.lit));
      const rain = { time: this.t, strength: this.now.rain, colour };
      this.wet.drawStreaks(glass, rain);
      if (!isOpen) this.wet.drawDrops(glass, rain);
    }
    this.weather?.draw(glass);
    const frame = isOpen ? this.shutters().frame : this.tex.window;
    g.sprite(frame, mul(this.room, place(PANE.x, PANE.y)), { tint: paint });
  }

  /** Rain clouds, between the sky and whoever stands out there. */
  private veil([r, g, b]: RGB): void {
    const glass = mul(this.room, place(GLASS.x, GLASS.y));
    this.wet.drawClouds(glass, [r * 0.13, g * 0.12, b * 0.27], 0.84 * this.now.rain);
  }

  /** The painted frame without its bars, and one leaf of the window. */
  private shutters(): { frame: Tex; leaf: Tex; mesh: Mesh } {
    if (this.casement) return this.casement;
    const { window, open } = this.tex;
    const [canvas, pen] = newCanvas(window.w, window.h);
    pen.drawImage(window.src as CanvasImageSource, 0, 0);
    pen.globalCompositeOperation = 'destination-out';
    pen.drawImage(open.src as CanvasImageSource, OPEN.x - PANE.x, OPEN.y - PANE.y);
    this.casement = {
      frame: this.g.tex(canvas, true),
      leaf: this.g.tex(paintWindowLeaf(OPEN.w, OPEN.h), true),
      mesh: new Mesh(OPEN.w, OPEN.h, 12, 60), // few rows would bend the bars into a zigzag
    };
    return this.casement;
  }

  /**
   * Both leaves turn away from us, out into the night, in front of a sky without bars.
   * She stands behind them while they open. Once she leans on the sill, she is nearer to you than they are.
   */
  private swing(paint: RGB, isSheThere: boolean): void {
    const { g, room } = this;
    const { leaf, mesh } = this.shutters();
    this.nightSky(paint);
    if (this.now.rain > 0.01) this.veil(paint);
    const leansOnTheSill = this.sash.x > 0.9;
    if (isSheThere && !leansOnTheSill) this.outsideHer();
    const angle = 1.12 * this.sash.x;
    const middle = 380;
    OPEN.hinge.forEach((hinge, right) => {
      mesh.deform((x, y, point) => {
        const nearness = 1 / (1 + (x * Math.sin(angle)) / 820);
        point.x = hinge + (right ? -1 : 1) * x * Math.cos(angle) * nearness;
        point.y = OPEN.y + middle + (y - middle) * nearness;
      });
      g.mesh(leaf, mesh, room, { tint: paint });
    });
    if (isSheThere && leansOnTheSill) this.outsideHer();
    this.sill ??= g.tex(windowSill(), true);
    g.sprite(this.sill, mul(room, place(SILL.x, SILL.y)), { tint: paint });
  }

  private nightSky(paint: RGB): void {
    const { g, now } = this;
    const { sky, moon, full } = this.heavens();
    const whole = smooth(0, 1, now.full);
    const { x, y } = this.moonAt;
    g.sprite(sky, mul(this.room, place(OPEN.x, OPEN.y)), { tint: paint });
    if (whole < 0.01) {
      g.sprite(moon, mul(this.view(DEPTH.room), place(x, y, 0, 0.883, 0.883, 80, 80)), { tint: paint });
    } else {
      const size = lerp(68, 322, whole) / 340;
      const tint = mixc(paint, [1, 0.94, 0.94], 0.62 * whole);
      g.sprite(full, mul(this.view(DEPTH.room), place(x, y, 0, size, size, 350, 350)), { tint });
    }
    if (now.dawn > 0.02) this.dawning(now.dawn);
  }

  /** The night sky without its moon, the moon without its sky, and the moon of the nights on which it fills the window. */
  private heavens(): { sky: Tex; moon: Tex; full: Tex } {
    if (this.heaven) return this.heaven;
    const { g, tex } = this;
    const { moon, full } = paintMoons(tex.night.src as CanvasImageSource);
    const sky = withoutItsMoon(tex.open.src as CanvasImageSource);
    this.heaven = { sky: g.tex(sky, true), moon: g.tex(moon, true), full: g.tex(full, true) };
    return this.heaven;
  }

  /** The hour before the sun, laid over the night outside. */
  private dawning(k: number): void {
    const sky = (this.greySky ??= this.g.tex(paintTheHourBeforeDawn(), true));
    const glass = place(GLASS.x, GLASS.y, 0, GLASS.w / sky.w, GLASS.h / sky.h);
    this.g.sprite(sky, mul(this.room, glass), { alpha: Math.min(1, k) * (1 - 0.6 * this.now.rain) });
  }

  // ------------------------------------------------------------ she, on the other side of the window
  private flying(isShadow: boolean): void {
    this.flyer.draw(this.view(DEPTH.room), {
      flown: this.flown ?? 0,
      moon: this.moonAt,
      time: this.t,
      alpha: this.lumi.show,
      isShadow,
    });
  }

  private outsideHer(): void {
    if (this.flown !== null) return this.flying(false);
    const { light, at } = this.outThere();
    this.inThisLight(light, () => this.lumi.draw(at));
    if (this.sash.x < 1) this.hideTheTips(1 - smooth(0, 1, this.sash.x));
  }

  /**
   * Behind the glass she is two eyes and a shape, and a face as well when your room is bright: one lamp shows two eyes,
   * a bright room shows who it is. In the open window the light of your lamps reaches her, with the moon at her side.
   */
  private outThere(): { light: LumiLight; at: Mat } {
    const open = smooth(0, 1, this.sash.x);
    const warm = open * clamp(0.3 + 0.7 * this.lit);
    const face = (1 - open) * 0.27 * smooth(0.6, 0.85, this.lit);
    const color: RGB = [0.75 + 0.15 * open, 0.8 + 0.08 * open, 1];
    const light = {
      lit: lerp(0.02, 0.62, warm) + face,
      tint: mixc([0.5, 0.5, 0.8], [0.8, 0.7, 0.86], warm + face),
      shade: mixc([0.03, 0.025, 0.09], [0.07, 0.05, 0.16], open),
      rims: [{ x: -4 - 2 * open, y: -7, color, k: lerp(0.75, 0.9, open) }],
    };
    const size = lerp(0.72, 0.64, open);
    const at = place(lerp(1014, 978, open), lerp(352, ON_THE_SILL, open), 0, size, size, MID.x, MID.y);
    return { light, at: mul(this.view(0.55), at) };
  }

  /** Her folded arms lie on the sill of the open window, before its painted frame. */
  private armsOnTheSill(): void {
    if (!this.isInTheWindow || this.sash.x < 0.9) return;
    const { light, at } = this.outThere();
    this.inThisLight(light, () => this.lumi.onTable(at));
  }

  private inThisLight(light: LumiLight, draw: () => void): void {
    const usual = this.lumi.light;
    this.lumi.light = light;
    draw();
    this.lumi.light = usual;
  }

  /** The tips of her hair end above the sill of the closed window: the dark at the bottom of it takes them in. */
  private hideTheTips(k: number): void {
    for (const x of [740, 790, 1010]) {
      const at = mul(this.view(0.55), place(x, 672, 0, 1.3, 0.8, 128, 128));
      this.g.sprite(this.art.glow, at, {
        flat: { color: [0.06, 0.045, 0.14], k: 1 },
        alpha: this.lumi.show * k,
      });
    }
  }

  // ------------------------------------------------------------ one card
  private card(card: CardView, camera: Mat, isHers: boolean): void {
    const { g, art } = this;
    const cos = Math.cos(clamp(card.flip.x) * Math.PI);
    const isOpen = cos < 0;
    const tex = isOpen ? art.face[card.sym] : art.back;
    const x = card.x.x + (isHers ? this.drift.x : 0);
    const y = card.y.x + (isHers ? this.drift.y : 0);
    const brightness = isHers ? 0.35 + 0.65 * this.lit : 0.55 + 0.45 * this.lit;
    const light: RGB = [brightness, brightness * 0.985, brightness * 1.03];
    const placeOf = (dx: number, dy: number): Mat =>
      mul(camera, place(x + dx, y + dy, card.r.x, card.s.x, card.s.x));
    const at = placeOf(0, 0);
    const onCard = (picture: Tex): Mat =>
      place(0, 0, 0, Math.max(0.03, Math.abs(cos)) * 0.5, 0.5, picture.w / 2, picture.h / 2);
    g.sprite(tex, mul(placeOf(6, 10), onCard(tex)), { flat: { color: [0, 0, 0], k: 1 }, alpha: 0.38 });
    if (card.hotNow > 0.02) {
      if (isHers) g.sprite(art.edge, mul(at, onCard(art.edge)), { tint: EDGE_COLOUR, alpha: card.hotNow });
      const glow = place(0, 0, 0, (CW * 2.1) / 256, (CH * 1.9) / 256, 128, 128);
      g.sprite(art.glow, mul(at, glow), { tint: PINK, alpha: 0.42 * card.hotNow, blend: 'add' });
    }
    const tint = light.map((v) => Math.min(1.1, v * (1 - card.dim * 0.5) + card.hotNow * 0.06)) as RGB;
    g.sprite(tex, mul(at, onCard(tex)), { tint });
    const isTiedUp = card.bow && isHers;
    if (isTiedUp)
      g.sprite(art.ribbon, mul(at, place(KNOT.x, 0, 0, 0.5, 0.5, art.ribbon.w / 2, CH)), { tint });
    if (isHers && isOpen && this.hasCorner(card)) this.cornerOf(card, at, light);
    this.tagsOf(card, at);
    const knot = place(isHers ? KNOT.x : 0, KNOT.y, KNOT.turn, KNOT.size, KNOT.size, 64, 64);
    if (card.bow) g.sprite(art.bow, mul(at, knot), { tint });
  }

  /** Nothing lies on the last card of her fan, so one sees its painting anyway. */
  private hasCorner({ corner, id }: CardView): boolean {
    return !!corner && id !== this.hers.at(-1);
  }

  /** An open card behind another one: its painting stands on the strip that shows, like the sign in the corner of a playing card. When you look at the card, you see the large one again. */
  private cornerOf(card: CardView, at: Mat, light: RGB): void {
    const { edge } = this.art;
    const { corner, tagged, hotNow } = card;
    const { x, y, size } = this.tagOn(card, tagged);
    const k = (size * CORNER) / corner!.w;
    const alpha = 1 - hotNow;
    const painting = place(0, 0, 0, PAINTING.w / edge.w, PAINTING.h / edge.h, edge.w / 2, edge.h / 2);
    const strip = place(x - CW / 2, y - CH / 2, 0, k, k, corner!.w / 2, corner!.h / 2);
    const paper = light.map((v, i) => v * PAPER[i]) as RGB;
    this.g.sprite(edge, mul(at, painting), { tint: paper, alpha });
    this.g.sprite(corner!, mul(at, strip), { tint: light, alpha });
  }

  /** The paper tags of a card. A clip holds two of them together. */
  private tagsOf(card: CardView, at: Mat): void {
    const { tags, clip, zone } = card;
    if (zone === 'held') {
      const { size } = tagPlace(0, 1, false);
      return tags.forEach((tag, nth) => this.tag(tag, mul(at, atTheCorner(nth)), size));
    }
    const onCard = (nth: number, right = 0): Mat => {
      const { x, y } = this.tagOn(card, nth);
      return mul(at, place(x + right - CW / 2, y - CH / 2));
    };
    tags.forEach((tag, nth) => this.tag(tag, onCard(nth), this.tagOn(card, nth).size));
    if (!clip || tags.length < 2) return;
    this.g.sprite(clip, mul(onCard(0, 37), place(0, -31, 0.06, 0.42, 0.42, clip.w / 2, clip.h / 2)));
  }

  private tag({ tex, k }: Tag, at: Mat, full: number): void {
    const size = full * k.x;
    const turn = -0.05 + (k.x - 1) * 0.3;
    const spot = (x: number, y: number): Mat => mul(at, place(x, y, turn, size, size, tex.w / 2, tex.h / 2));
    this.g.sprite(tex, spot(3, 5), { flat: { color: [0, 0, 0], k: 1 }, alpha: 0.4 });
    this.g.sprite(tex, spot(0, 0));
  }

  // ------------------------------------------------------------ the table, and her arms on it
  private tabletop(): void {
    const { g, art, now } = this;
    const { grain } = this.tex;
    const view = this.view(DEPTH.table);
    const y = 800 + (1 - now.table) * 420;
    // When the picture moves over, no edge of the table may come into it, and none when you sit further back.
    const width = 2060 * Math.max(1, 1.02 / view[0]);
    const wider = 1 + (this.over.x * 1.12) / 1030;
    const tint = this.lightOnTheTable;
    const boards = (tex: Tex, size: number): Mat => place(W / 2, y, 0, size * wider, size, tex.w / 2, 0);
    g.sprite(this.table, mul(view, boards(this.table, width / this.table.w)), { tint });
    const size = width / grain.w;
    g.sprite(grain, mul(view, boards(grain, size)), { tint });
    // The part under your nose, for when you look down: the same boards turned round, and nearer.
    const nearer = place(W / 2 + 90, y + grain.h * size, 0, -size * 1.2, size * 1.1, grain.w / 2, 0);
    g.sprite(grain, mul(view, nearer), { tint });
    if (now.moon > 0.01) {
      const moonlight = place(W / 2, 960, 0, 1500 / 256, 300 / 256, 128, 128);
      g.sprite(art.glow, mul(view, moonlight), {
        tint: [0.3, 0.42, 1],
        alpha: 0.42 * now.moon,
        blend: 'add',
      });
    }
    this.dustWriting.draw(this.tableView, tint, now.table, this.lit);
  }

  private get lightOnTheTable(): RGB {
    const { candle, moon } = this.now;
    let light = mixc([0.2, 0.17, 0.4], [0.98, 0.94, 0.98], smooth(0, 1, this.lit));
    if (candle > 0.01) light = mixc(light, [1, 0.72, 0.5], candle * 0.5);
    if (moon > 0.01) light = mixc(light, [0.42, 0.5, 1], moon);
    return light;
  }

  /** The table in a photo: `cam` looks at the drawing of her, and in its units the table is 1776 wide and begins at 700. */
  tableInPhoto(cam: Mat): void {
    for (const top of [this.table, this.tex.grain]) {
      const size = 1776 / top.w;
      this.g.sprite(top, mul(cam, place(576, 700, 0, size, size, top.w / 2, 0)), { tint: [0.94, 0.9, 0.95] });
    }
  }

  /** The light on her working arms: the same as on the rest of her. */
  private get armLight(): Required<ArmLight> {
    const { tint, flat } = this.lumi.look(0, 0);
    return { tint, flat };
  }

  private get isHoldingOn(): boolean {
    return this.gripNow > 0.015 && !this.outside && !this.asleep;
  }

  /** The upper half of the arm that holds something: it comes out from behind her cards. */
  private reachForIt(): void {
    if (!this.gripped || !this.isHoldingOn) return;
    this.arms.drawHolding(this.lumiCam, this.gripped.at, this.gripNow, this.armLight, 'upper');
  }

  /** Her hand stays on something that belongs to the page. */
  private holdOn(): void {
    if (!this.gripped) return;
    const isThere = this.isHoldingOn;
    const light = this.armLight;
    const { at, show } = this.gripped;
    const hand = isThere ? this.arms.drawHolding(this.lumiCam, at, this.gripNow, light, 'fore') : null;
    show(hand, light.tint.map((part) => part * (1 - light.flat.k)) as RGB);
    if (!isThere) this.gripped = this.holdsOnTo;
  }
}
