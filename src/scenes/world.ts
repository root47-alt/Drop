import { CH, CW, type CardArt } from '../art/cards.ts';
import { shape, smudge, stroke, type P3 } from '../art/brush.ts';
import { LIP } from '../art/face.ts';
import { Lumi, MID, type LumiLight } from '../art/lumi.ts';
import { streetArt } from '../art/street.ts';
import { Spring, clamp, damp, lerp, smooth } from '../engine/ease.ts';
import { Mesh, apply, invert, mul, place, type Gfx, type Mat, type RGB, type Tex } from '../engine/gfx.ts';
import { H, W, type Pt } from '../engine/stage.ts';
import type { BulbId, Place, Sight, Wings } from '../content/types.ts';
import type { Card, Sym } from '../game/duel.ts';
import type { Bulb, Kept } from '../game/run.ts';
import type { Part } from '../game/talk.ts';
import { Flyer } from './ending/flyer.ts';
import { liftOf, stripFor, tagPlace, turnsOf } from './fanshape.ts';
import { POINTING_HAND } from '../art/bighands.ts';
import type { ArmLight } from '../art/reach.ts';
import { Arms, type Goal } from './arms.ts';
import { Offhand } from './offhand.ts';
import { Plane } from './plane.ts';
import { Drapes } from './drapes.ts';
import { Slates, lie } from './slate.ts';
import { Things } from './things.ts';
import { SILL, windowSill } from './windowsill.ts';

/** Sockets in the order they fill up: your own lamp first, then pairs left and right, hugging her like a mirror frame. */
export const SOCKETS: readonly [number, number][] = [[606, 62], [1314, 62], [468, 138], [1452, 138], [378, 262], [1542, 262], [344, 402], [1576, 402]];
/** How big she stands in the room. */
const SIZE = 1.16;
const LEVEL = [0, 0.56, 0.66, 0.75, 0.82, 0.88, 0.93, 0.97, 1];
const GLOW: Record<BulbId, RGB> = { warm: [1, 0.66, 0.28], rose: [1, 0.36, 0.6], mint: [0.45, 1, 0.68], violet: [0.62, 0.45, 1], night: [0.35, 0.6, 1], gold: [1, 0.74, 0.1], moon: [0.8, 0.86, 1] };
const PINK: RGB = [1, 0.3, 0.62], BLUE: RGB = [0.45, 0.6, 1];
const mixc = (a: RGB, b: RGB, t: number): RGB => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

/** Where the left edge of her wing is beside the line of her inner voice, and how far to the right that line goes. */
const EDGE: Record<Wings, number> = { calm: 520, open: 418, flap: 418, fold: 620, droop: 414 }, LANE = 512;

/** A thing on the page that she holds on to. The scene draws her arm and tells the page where the picture of her hand goes. */
export interface Grip { at: readonly [number, number]; /** `matrix` places the picture `art/lumi/reach_flat.webp` on the stage, null: no hand. `light`: 1 = as painted, less = darker. */ show(matrix: Mat | null, light: number): void }
/** `under` = flat on the table, below her arms. */
/** `held` = out of the fan, but still between her fingers. `under` = flat on the table, below everything. */
export type Zone = 'lumi' | 'held' | 'fly' | 'you' | 'pile' | 'under';
/** Something flat on the table is seen from the side: this much of its height is left. */
const LYING = 0.56;
export interface Mark { part: Part; k: Spring; wrong: boolean }
/** A paper tag on the free strip of one of her cards. `k` is its size, 1 when it is at rest. */
export interface Tag { tex: Tex; k: Spring }
/** The edge around the card that you look at. */
const EDGE_COLOUR: RGB = [1, 0.85, 0.93];
/** The painting on a card that lies open, and the colour of the paper around it (art/cards.ts). */
const PAINTING = { w: 142, h: 186 }, PAPER: RGB = [1, 0.957, 0.878];
/** The same painting on its strip, beside a tag of the size 1: so many pixels wide. */
const CORNER = 140;
/** A little beside the fan still counts (radians). */
const BESIDE_THE_FAN = 0.04;
/** On a card that lies open they hang at the corners, so that nothing covers its picture: left, right, left again. */
const TAG_STEP = 98;
const atTheCorner = (i: number): Mat => place((i % 2 ? 1 : -1) * (CW / 2 + 6), -CH / 2 + 48 + Math.floor(i / 2) * TAG_STEP);
/** Something in the room that draws itself. */
export interface Scenery { update(dt: number): void; draw(view: Mat): void }
/** She, while she sleeps on the table: her wings hang behind it, the rest of her lies on it. */
export interface Sleeping extends Scenery { drawBehind(view: Mat): void; /** The middle of her face on the stage, and how large it is. */ readonly face: readonly [x: number, y: number, radius: number] }
/** Another string of lamps over the table: it says how bright the room is. */
export interface Lights extends Scenery { readonly light: number }
/** How she holds her fan: the radius around which five cards turn, the widest step from card to card and the widest fan (radians). */
export interface Grasp {
  /** From the point the cards turn round to the middle of a card. */
  readonly radius: number;
  /** So much further for every card after the fifth. */
  readonly growth: number;
  /** From card to card, and from the first to the last at most (radians). */
  readonly step: number;
  readonly angle: number;
  /** Her forearms lie on the table: the fan stands in front of its far edge, and her hands close around the lower end. */
  readonly onTable: boolean;
}
export const OLD_GRASP: Grasp = { radius: 360, growth: 30, step: 0.205, angle: 1.02, onTable: false };
export class CardView {
  x = new Spring(W / 2, W / 2, 190, 0.78); y = new Spring(-200, -200, 190, 0.78); r = new Spring(0, 0, 170, 0.7); s = new Spring(1, 1, 230, 0.62);
  /** 0 back, 1 face. */ flip = new Spring(0, 0, 150, 0.85);
  zone: Zone = 'fly'; alpha = 1; hot = 0; hotNow = 0; marks: Mark[] = []; tags: Tag[] = []; /** So many tags hang on it or are about to: the fan makes room for them. */ tagged = 0; /** Holds several tags together. */ clip: Tex | null = null; /** It lies open in her hand. */ open = false; /** Its painting once more, for the strip that the next card leaves free. */ corner: Tex | null = null; bow = false; z = 0; shake = 0; dim = 0; /** You have looked at it: its face stays pinned to the back. */ seen = false; /** 0 new, 1 played four thousand times: the other side shines through. */ worn = 0;
  constructor(public id: number, readonly sym: Sym) {}
  to(x: number, y: number, r = 0, s = 1): this { this.x.to = x; this.y.to = y; this.r.to = r; this.s.to = s; return this; }
  jump(x: number, y: number, r = 0, s = 1): this { this.x.snap(x); this.y.snap(y); this.r.snap(r); this.s.snap(s); return this; }
  step(dt: number): void { this.x.step(dt); this.y.step(dt); this.r.step(dt); this.s.step(dt); this.flip.step(dt); this.hotNow = damp(this.hotNow, this.hot, 0.05, dt); for (const m of this.marks) m.k.step(dt); for (const tag of this.tags) tag.k.step(dt); this.shake = Math.max(0, this.shake - dt); }
}
class BulbView { glow = new Spring(0, 0, 160, 0.55); swing = new Spring(0, 0, 40, 0.16); there = 0; on = false; kind: BulbId = 'warm'; kissed = false; print: Tex | null = null; stake = 0; stakeNow = 0; hold = 0; flick = 0; hot = 0; hotNow = 0 }
/** Where the dust flies up when she wipes the table, seen from the middle of her hand: behind her fingertips and below them. */
const SWEPT = { behind: 130, below: 44 };
interface Bit { t: Tex; x: number; y: number; vx: number; vy: number; g: number; r: number; vr: number; s: number; life: number; max: number; c: RGB; add: boolean; sway: number }

export interface WorldTex { night: Tex; noon: Tex; /** The window frame with the glass cut out: things outside are drawn behind it. */ window: Tex | null; /** The sky without the bars, for when it is open, at night and by day. */ open?: Tex | null; day?: Tex | null; /** Painted wood grain, only the ink of it, laid over the table. */ grain: Tex | null }
/** Where the window frame sits in the room picture (2304 x 1317). */
const PANE = { x: 566, y: 69, w: 2304, h: 1317 };
/** The panes, in the same pixels. */
export const GLASS = { x: 860, y: 176, w: 562, h: 640 };
export type Sky = 'night' | 'noon';

/** The middle of the moon that fills the whole window. */
const FULL = { x: 950, y: 392 };
/** Where the moon hangs in the painted window, and where it hangs while she stands in the open one: beside her head and not behind her antennae. */
const MOON = { x: 924, y: 202 }, BESIDE = { x: 786, y: 200 }, /** And when she has pulled her chair over to the lamp: in the half of the window that is free then. */ FREE = { x: 1052, y: 226 };
/** The open window, in pixels of the room picture: where its sky lies, where the two leaves hang, and how big one is. */
const OPEN = { x: 850, y: 176, hinge: [858, 1416], w: 290, h: 640 } as const;
/** How low she stands in the open window, so that her arms rest on its sill. */
const ON_THE_SILL = 353;
export type { Thing } from './things.ts';
/** Where the camera looks when it goes to a thing: the middle of the picture on the stage, and how near. */
const CHAIR: { readonly x: number; readonly y: number; readonly zoom: number } = { x: 0, y: 0, zoom: 1 };
const SIGHTS: Record<Sight, readonly [number, number, number]> = { table: [960, 640, 1.16], window: [955, 420, 1.3], bulbs: [960, 420, 1.12], candle: [800, 625, 1.22], leaf: [780, 690, 1.34], plate: [960, 660, 1.24], bike: [1180, 680, 1.3], hand: [748, 690, 1.5], stub: [1076, 610, 1.95], lamp: [800, 380, 1.26], curtain: [690, 380, 1.4] };
/** The bedroom, the lights, Lumi, the table and every card. It has no rules: scenes tell it what to show. */
export class World {
  /** Where she is in your room. */ private seat: Place = 'table'; get at(): Place { return this.seat; } /** 0 at the table, 1 at the window. */ private back = new Spring(0, 0, 34, 0.92); /** How much of her one sees in the dark glass. */ private mirrorNow = 0; readonly plane = new Plane();
  readonly lumi: Lumi; readonly cards = new Map<number, CardView>(); readonly bulbs = SOCKETS.map(() => new BulbView());
  cam = { x: new Spring(0, 0, 46, 0.95), y: new Spring(0, 0, 46, 0.95), z: new Spring(1, 1, 46, 0.95) }; private quake = 0; shakeOk = true;
  /** 0..1: candle on the table, daylight, held breath, curtain of black in front of the room only. */
  candle = 0; private candleNow = 0; noon = 0; private noonNow = 0; hush = 0; private hushNow = 0; /** Light from outside, for the hour before dawn. */ dawn = 0; private dawnNow = 0; /** The end of the afternoon, for the phone scene. */ dusk = 0; private duskNow = 0; /** The moon through the window, as a stripe on the table. */ stripe = 0; private stripeNow = 0; private stripeTex: Tex | null = null; /** Pink and gold, for the moment when the string of lights comes on. */ rosy = 0; private rosyNow = 0; private skyTex: Tex | null = null; /** Rain on the window: the moon goes behind clouds. */ rain = 0; private rainNow = 0; private wetTex: { veil: Tex; streaks: Tex } | null = null;
  /** She is not in the room. With `peek` her eyes shine behind the window. */ outside = false; peek = false; windowOpen = false; black = false; /** More light on her outline. In the dark she is almost covered by her own shade, so it takes about 10 to see the edge of her wings. */ rim = 0; /** The lamp has lost its shade. */ bare = false; /** Your fridge is open: this many seconds from now it falls shut by itself. Cold light, from the right. */ fridge = 0; /** Somebody takes a whole second to shut it. */ gently = false; private coldNow = 0; /** Seconds since a small red light went down to the street, -1 when there is none. */ street = -1; /** Something on the inside of the window, behind its bars. The zero is the upper left corner of the panes. */ onGlass: ((room: Mat) => void) | null = null; /** A picture of its own instead of the room. */ shot: (() => void) | null = null;
  /** Moonlight, when every lamp is out and she turns round to it: cold, and from behind. */ moon = 0; private moonNow = 0; /** Seconds since she flew off toward it, -1 when she is not flying. */ fly = -1; /** How long her flight takes, until she is a crumb in front of the moon. */ flight = 8; private flyer: Flyer | null = null; private sash = new Spring(0, 0, 90, 0.62); private casement: { frame: Tex; leaf: Tex; mesh: Mesh } | null = null;
  /** Hangs instead of the old string while it is set. */ strand: Lights | null = null; /** On the wall behind her. */ backdrop: Scenery | null = null; /** On the other side of the glass. */ weather: Scenery | null = null; /** As long as she sleeps on the table her puppet is not drawn. */ asleep: Sleeping | null = null; grasp = OLD_GRASP; /** What her right hand holds on to instead of the cards. */ holdsOnTo: Grip | null = null; private gripped: Grip | null = null; private gripNow = 0;
  lit = 0; t = 0; private bits: Bit[] = []; private shadeTex: Tex; private cable: Tex; private table: Tex; private motes: { x: number; y: number; z: number; p: number }[] = Array.from({ length: 26 }, (_, i) => ({ x: (i * 397) % W, y: (i * 263) % 900, z: 0.4 + ((i * 7) % 10) / 14, p: i * 1.7 }));
  /** Something that stands behind her: its middle in stage pixels, how big, how far turned. */ stand: { tex: Tex; x: number; y: number; k: number; r: number; a?: number } | null = null; /** Another top for the table, of the same size. */ board: Tex | null = null;
  /** 1 while she hides behind her last two cards. */ ritual = 0; showBulbs = 1; showTable = 1; private tableNow = 1; private bulbsNow = 1; readonly you: number[] = []; readonly hers: number[] = []; selected = -1; liftedYou = -1; hoverYou = -1; private drift = { x: 0, y: 0 }; /** The mouse lies on her fan: it waits for you, however much the rest of her sways. */ isFanStill = false;
  /** Where her finger rests on your cards, or null. */ finger: { x: number; y: number; /** where it will end up: decides which hand she uses */ to?: number } | null = null; private fingerNow = { x: W / 2, y: 500, a: 0, vx: 0 };
  /** While someone holds a bulb. */ holding = -1; private palm = new Spring(0, 0, 90, 0.72); private goal: Goal = 'your head';

  /** 1 = the moon fills the whole window, and she sits in front of it. */ full = 0; private fullNow = 0; /** 1 = every window of the street is lit. */ city = 0; private cityNow = 0; private cityFor = 0; private town: { houses: Tex; lit: (Tex | (() => HTMLCanvasElement))[] } | null = null;
  /** The curtains, when there is wind. */ private drapes: Drapes; private beside = 0; private free = 0; private get moonAt(): { x: number; y: number } { const b = smooth(0, 1, this.beside), f = smooth(0, 1, this.free); return { x: lerp(lerp(MOON.x, BESIDE.x, b), FREE.x, f), y: lerp(lerp(MOON.y, BESIDE.y, b), FREE.y, f) }; }
  /** What lies about: her things in your room (she moves in, one spoon at a time), and what the story puts on the table. */ readonly props: Things; get things(): Things['set'] { return this.props.set; } get beanOn(): number { return this.props.beanOn; } set beanOn(v: number) { this.props.beanOn = v; } set candleNo(n: 8 | 9) { this.props.no = n; }
  /** What she writes on things. */ readonly slates: Slates; /** Her arms, when they lie on the table and do something there. */ readonly arms: Arms; /** The hand that wipes the smile off (night 6). */ readonly off: Offhand; /** Her finger writes on something, it does not point. */ private writes = false;

  constructor(readonly g: Gfx, readonly art: CardArt, readonly tex: WorldTex, lumi: Lumi) { this.slates = new Slates(g); this.props = new Things(g, art); this.arms = new Arms(g, lumi); this.off = new Offhand(g, lumi); this.drapes = new Drapes(g, tex.night); this.lumi = lumi; this.shadeTex = g.tex(lampShade(), true); this.cable = g.tex(cable(), true); this.table = g.tex(tableTop(!tex.grain), true); }

  // ------------------------------------------------------------ camera
  view(par = 1): Mat {
    const d = this.desk.x, p = this.pane.x, c = this.cam; let x = c.x.x, y = c.y.x, z = c.z.x; if (d) { z = lerp(z, 1 + (z - 1) * 0.3, d); x *= 1 - d; y = lerp(y, 108 + (z - 1) * 380, d); } if (p) { x = lerp(x, -14, p); y = lerp(y, -226, p); z = lerp(z, 1.46, p); } const o = this.over.x * (par < 0.6 ? 0.34 : par); // the room behind moves less: its picture ends just outside of the screen
    const k = 1 + (z - 1) * par, q = this.shakeOk ? this.quake : 0, sx = q * Math.sin(this.t * 61) * 13, sy = q * Math.cos(this.t * 53) * 11; return place(W / 2 - x * par + o + sx, H / 2 - y * par + sy, 0, k, k, W / 2, H / 2);
  }
  /** Something is being written on the table: you look down at it, and she takes her arms off. Or on the window: you go there. */ private desk = new Spring(0, 0, 46, 0.95); private pane = new Spring(0, 0, 30, 1); /** Her inner voice stands left of her: the picture moves over until her wing does not lie under it. */ inner = false; private over = new Spring(0, 0, 22, 1);
  /** Moves the camera: x, y in stage pixels around the middle, zoom. */
  look(x: number, y: number, z: number, snap = false): void { this.visit = false; this.cam.x.to = x * z; this.cam.y.to = y * z; this.cam.z.to = z; if (snap) for (const s of [this.cam.x, this.cam.y, this.cam.z]) s.snap(s.to); }
  /** Where it stands when nobody looks at anything special. */
  chair = CHAIR; sitBack(snap = false): void { this.look(this.chair.x, this.chair.y, this.chair.zoom, snap); }
  /** The camera goes to a thing. sitBack() comes back. */
  see(s: Sight): void { const [x, y, z] = SIGHTS[s]; this.look(x - W / 2, y - H / 2, z); this.visit = true; } private visit = false;
  shake(k = 1): void { this.quake = Math.min(1.6, this.quake + k); }
  /** Her open hand reaches for something and stays there. Null: it goes back. */
  reachOver(goal: Goal | null): void { this.palm.to = goal ? 1 : 0; if (goal) this.goal = goal; }
  /** One pat: the hand dips, and the whole picture nods, because it is your head. */
  nod(): void { const onYourHead = this.goal === 'your head'; this.palm.kick(onYourHead ? 4.4 : 3); if (onYourHead) this.cam.y.kick(this.shakeOk ? 330 : 90); }
  get lumiCam(): Mat { const q = this.back.x, s = lerp(SIZE, 0.6, q), m = place(lerp(W / 2, lerp(lerp(950, 862, this.cityNow), 890, this.mirrorNow), q), lerp(1045, 892 + 34 * this.mirrorNow, q), 0, s, s, MID.x, 896); return mul(this.view(lerp(1, 0.6, q)), this.lumi.hang ? mul(place(W / 2, 372, Math.PI, 1, 1, W / 2, 522), m) : m); }

  // ------------------------------------------------------------ lights
  /** Copies the state of the string without any show. */
  setBulbs(list: readonly Bulb[], snap = true): void { this.bulbs.forEach((b, i) => { const s = list[i]; b.there = s ? 1 : 0; b.on = !!s?.on; if (s) b.kind = s.kind; if (s?.on) b.kissed = false; b.glow.to = b.on ? 1 : 0; if (snap) b.glow.snap(b.glow.to); }); }
  /** A cut behind a black screen: the light of the last scene does not glide into the next one. */
  cut(): void { this.over.snap(0); this.desk.snap(this.slates.open && !this.hers.length ? 1 : 0); this.pane.snap(this.slates.window && this.outside && !this.visit ? 1 : 0); this.candleNow = this.candle; this.noonNow = this.noon; this.dawnNow = this.dawn; this.duskNow = this.dusk; this.stripeNow = this.stripe; this.rosyNow = this.rosy; this.hushNow = this.hush; this.rainNow = this.rain; this.moonNow = this.moon * (1 - Math.max(this.dawn, this.noon)); this.tableNow = this.showTable; this.bulbsNow = this.showBulbs; this.sash.snap(this.windowOpen ? 1 : 0); this.beside = this.framed ? 1 : 0; this.free = this.seat === 'lamp' ? 1 : 0; this.mirrorNow = this.seat === 'mirror' ? 1 : 0; this.drapes.still(this.windowOpen); this.props.snap(); }
  /** She stands on the other side of the window. */ private get framed(): boolean { return this.outside && this.peek && this.fly < 0; }
  /** What her mouth leaves on glass: a kiss, or on the nights when you drew it for her, exactly your line. */
  private lips(): Tex | null { const d = this.lumi.drawn; if (!d?.length) return null; if (d !== this.inked) { this.inked = d; this.inkedTex = this.g.tex(lipPrint(d), true); } return this.inkedTex; } private inked: unknown = null; private inkedTex: Tex | null = null;
  plug(i: number, kind: BulbId): void { const b = this.bulbs[i]; b.there = 1; b.on = true; b.kind = kind; b.kissed = false; b.glow.to = 1; b.glow.kick(9); b.swing.kick(0.7); this.burst('dot', ...this.bulbAt(i), 10, GLOW[kind]); }
  snuff(i: number, kiss = true): void { const b = this.bulbs[i]; b.on = false; b.kissed = kiss; b.print = this.lips(); b.glow.to = 0; b.stake = 0; b.swing.kick((i % 2 ? -1 : 1) * 1.1); this.burst('dot', ...this.bulbAt(i), 8, GLOW[b.kind]); }
  flicker(s = 0.5): void { for (const b of this.bulbs) if (b.on) b.flick = s * (0.6 + Math.random() * 0.8); }
  bulbAt(i: number): [number, number] { const [x, y] = SOCKETS[i]; return apply(this.view(1.06), x, y + 62); }
  bulbHit(p: Pt): number { let best = -1, d = 78; this.bulbs.forEach((b, i) => { if (!b.there) return; const [x, y] = this.bulbAt(i); const q = Math.hypot(p.x - x, p.y - y); if (q < d) { d = q; best = i; } }); return best; }
  get count(): number { return this.bulbs.filter((b) => b.on).length; }

  // ------------------------------------------------------------ cards
  add(c: Card, zone: Zone): CardView { const v = new CardView(c.id, c.sym); v.zone = zone; this.cards.set(c.id, v); return v; }
  clearCards(): void { this.cards.clear(); this.you.length = 0; this.hers.length = 0; this.selected = -1; this.liftedYou = -1; this.hoverYou = -1; this.finger = null; }
  /** The way two hands really hold cards: they lie on each other and turn around one point (W / 2, y) far below. R: from there to the middle of a card. */
  private fan(n = this.hers.length): { R: number; y: number; step: number; s: number } { if (this.ritual) return { R: 900, y: 1532, step: 0.146, s: 0.92 }; const { radius, growth, step, angle } = this.grasp, R = radius + Math.max(0, n - 5) * growth; return { R, y: 700 + R, step: n < 2 ? 0 : Math.min(step, angle / (n - 1)), s: 0.85 }; }
  /** Where her fingers close around a fan of n cards. */
  private grip(n: number, F: { R: number; y: number; step: number; s: number }): void { const a = (Math.max(0, n - 1) / 2) * F.step, half = (CW * F.s) / 2 - 8, low = this.ritual ? 62 : 42 - Math.max(0, n - 4) * 7; this.lumi.hold = { x: (Math.sin(a) * F.R + Math.cos(a) * half - Math.sin(a) * low) / SIZE, y: 896 - (1045 - (F.y - Math.cos(a) * F.R + Math.sin(a) * half + Math.cos(a) * low)) / SIZE, r: a * 0.55 }; }
  /** She squares her cards into one pile. With a side they part to the left and right, for the shuffle. */
  pack(side = 0): void { const F = this.fan(1), n = this.hers.length; this.hers.forEach((id, i) => { const v = this.cards.get(id)!, d = side ? ((i + side) % 2 ? 1 : -1) : 0; v.zone = 'lumi'; v.z = side % 2 ? n - i : i; v.hot = 0; v.to(W / 2 + d * 150 + (i - (n - 1) / 2) * 2, F.y - F.R + d * 12, d * 0.24 + (i - (n - 1) / 2) * 0.006, F.s); }); this.grip(side ? 2 : 1, this.fan(2)); }
  /** Puts every card where its place in the fan is, and her fingers around the two outer ones. */
  layout(): void {
    const n = this.hers.length, F = this.fan(n), sel = this.hers.indexOf(this.selected); if (n && (this.slates.open || this.slates.beside)) this.slates.aside();
    const turns = this.grasp.onTable ? this.turns(true) : null;
    this.hers.forEach((id, i) => { const v = this.cards.get(id)!; v.zone = 'lumi'; v.z = i; const on = i === sel, [lift, aside] = this.ritual ? [16, 0.012] : this.grasp.onTable ? [liftOf(turns![i]), 0] : [30, 0.036], a = turns ? turns[i] : (i - (n - 1) / 2) * F.step + (sel >= 0 && !on ? Math.sign(i - sel) * aside : 0), q = F.R + (on ? lift : 0); v.to(W / 2 + Math.sin(a) * q, F.y - Math.cos(a) * q, a, on ? F.s * 1.04 : F.s); v.hot = on ? 1 : 0; v.flip.to = v.open ? 1 : 0; });
    this.grip(n, F);
    const m = this.you.length, st = Math.min(0.094, 0.56 / Math.max(1, m - 1)); this.you.forEach((id, i) => { const v = this.cards.get(id)!; v.zone = 'you'; v.z = i; const up = id === this.liftedYou, on = id === this.hoverYou, a2 = (i - (m - 1) / 2) * st, q = 1400 + (up ? 74 : on ? 16 : 0); v.to(W / 2 + Math.sin(a2) * q, (this.grasp.onTable ? 2458 : 2398) - Math.cos(a2) * q, a2, on || up ? 1.05 : 1); v.flip.to = 1; v.hot = up ? 0.7 : on ? 0.35 : 0; });
  }
  cardAt(p: Pt, whose: 'hers' | 'you'): number {
    if (whose === 'you') { if (p.y < 830) return -1; let best = -1, d = 96; for (const id of this.you) { const k = Math.abs(p.x - this.cards.get(id)!.x.to); if (k < d) { d = k; best = id; } } return best; }
    // Her fan, measured as an angle around its point. What counts is the strip of a card that the next one leaves free, and never where a lifted card has moved to.
    const n = this.hers.length, F = this.fan(n), [x, y] = apply(invert(this.view(1)), p.x, p.y), dx = x - W / 2 - this.drift.x, dy = F.y + this.drift.y - y, q = Math.hypot(dx, dy), half = (CW * F.s) / 2, tall = (CH * F.s) / 2; if (!n || y > (this.grasp.onTable ? 866 : 838) || q < F.R - tall || q > F.R + tall + 56) return -1;
    const at = Math.atan2(dx, dy), wide = Math.asin(half / q); if (this.grasp.onTable) return this.cardUnder(at, wide);
    const a0 = -((n - 1) / 2) * F.step; if (at < a0 - wide - 0.04 || at > wide - a0 + 0.04) return -1; return this.hers[F.step ? clamp(Math.floor((at + wide - a0) / F.step), 0, n - 1) : 0];
  }
  /** Just above the upper edge of one of your cards, where her finger comes down. */
  above(id: number): [number, number] { const v = this.cards.get(id); return v ? [v.x.to + Math.sin(v.r.to) * 96, v.y.to - Math.cos(v.r.to) * 96] : [W / 2, 880]; }
  /** Where to point at one of her cards: the middle of the strip that shows. */
  cardSpot(id: number): [number, number] { const v = this.cards.get(id), i = this.hers.indexOf(id); if (!v || i < 0) return this.cardPos(id); const F = this.fan(), turns = this.grasp.onTable ? this.turns(false) : null, step = turns ? turns[Math.min(i + 1, turns.length - 1)] - turns[i] : F.step, d = i === this.hers.length - 1 ? 0 : Math.min(0, (F.R * step - CW * F.s) / 2), a = v.r.to; return apply(this.view(1), v.x.to + Math.cos(a) * d + this.drift.x, v.y.to + Math.sin(a) * d - 20 + this.drift.y); }
  /** Everything pinned to a card of hers sits on the strip that the next card leaves free: its middle, in units of the card. */
  private stripMiddle({ R, step, s }: { R: number; step: number; s: number }): number {
    if (this.grasp.onTable) return -CW / 2 + tagPlace(0, 1).x;
    const strip = step ? ((R + 60) * step) / s : CW;
    return -CW / 2 + Math.min(52, strip / 2);
  }
  /** How far each of her cards is turned. The one you look at gets some more room (`chosen`), and only the places that something points at stay where they were. */
  private turns(chosen: boolean): number[] {
    const strips = this.hers.map((id) => {
      const { tagged, open } = this.cards.get(id)!;
      return stripFor({ tags: tagged, open, chosen: chosen && id === this.selected });
    });
    return turnsOf(strips, this.grasp.step, this.grasp.angle);
  }
  /** The card whose strip lies at this angle, or -1 beside the fan. A card reaches `wide` to both sides of its middle. The lifted one has the wider strip that one sees. */
  private cardUnder(angle: number, wide: number): number {
    const turns = this.turns(true);
    if (angle > turns.at(-1)! + wide + BESIDE_THE_FAN || angle < turns[0] - wide - BESIDE_THE_FAN) return -1;
    const card = turns.findLastIndex((turn) => angle >= turn - wide);
    return this.hers[Math.max(0, card)];
  }
  /** Stage position of a card, for effects. */
  cardPos(id: number): [number, number] { const v = this.cards.get(id); if (!v) return [W / 2, H / 2]; return v.zone === 'lumi' ? apply(this.view(1), v.x.x + this.drift.x, v.y.x + this.drift.y) : [v.x.x, v.y.x]; }
  mark(id: number, part: Part): boolean { const v = this.cards.get(id); if (!v || v.marks.some((m) => m.part === part)) return false; v.marks.push({ part, k: new Spring(2.4, 1, 320, 0.55), wrong: false }); return true; }
  unmark(): void { for (const v of this.cards.values()) v.marks = []; }

  // ------------------------------------------------------------ little things that fly
  burst(kind: 'dot' | 'star', x: number, y: number, n: number, c: RGB = [1, 1, 1], o: { v?: number; g?: number; s?: number; life?: number } = {}): void { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = (o.v ?? 260) * (0.3 + Math.random()); const life = (o.life ?? 0.8) * (0.6 + Math.random() * 0.7); this.bits.push({ t: kind === 'star' ? this.art.star : this.art.dot, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, g: o.g ?? 260, r: Math.random() * 6, vr: (Math.random() - 0.5) * 6, s: (o.s ?? (kind === 'star' ? 0.5 : 0.22)) * (0.5 + Math.random() * 0.8), life, max: life, c, add: kind === 'dot', sway: 0 }); } }
  /** She goes to another place in your room. Nothing here is a walk: she is quick, and one flutter is enough. */
  go(p: Place): void { if (p === this.seat) return; const L = this.lumi, was = this.seat; this.seat = p; this.drapes.hides = p === 'drapes'; if (p === 'lamp' || was === 'lamp') { L.aside.x.to = p === 'lamp' ? -168 : 0; L.jump(0.5); } const far = p === 'window' || p === 'mirror'; if (far !== !!this.back.to) { L.flutter(0.7); L.sway(2); } this.back.to = far ? 1 : 0; }
  /** Her sleeve goes over the table: what was written there comes off and flies. */
  private rubbed(a: number, b: number, side: number): void {
    if (!this.slates.rub(a, b)) return;
    const [x, y] = apply(this.view(1.12), ...lie(b, 230));
    const way = side * Math.sign((b - a) * side || 1);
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
  shed(): void { for (let i = 0; i < 46; i++) { const life = 1 + Math.random() * 1.1; this.bits.push({ t: Math.random() < 0.25 ? this.art.star : this.art.dot, x: 560 + Math.random() * 620, y: 300 + Math.random() * 260, vx: 60 + Math.random() * 130, vy: 60 + Math.random() * 120, g: 210, r: 0, vr: 1, s: 0.08 + Math.random() * 0.22, life, max: life, c: [0.95, 0.92, 0.7], add: true, sway: 22 }); } this.lumi.flutter(0.7); this.slates.blank('table'); }
  /** The toast shoots up out of the toaster, if that is on the table. */
  popToast(): void { if (!this.things.has('toasting')) return; this.props.toast(); const [x, y] = apply(this.view(1.12), ...this.props.grill); this.burst('dot', x, y + 40, 16, [1, 0.62, 0.25], { v: 420, g: 1100, s: 0.12, life: 0.8 }); }
  /** She jumps, and so do you. */
  startle(): void { const L = this.lumi; L.jump(1.15); L.flutter(0.6); L.antennae('up'); L.focus(); this.cam.y.kick(this.shakeOk ? -330 : -80); this.shake(0.25); for (const id of this.hers) this.cards.get(id)!.shake = 0.5; }
  /** Wind through the open window. */
  blow(): void { this.drapes.blow(1); for (let i = 0; i < 26; i++) { const life = 0.9 + Math.random() * 1.1; this.bits.push({ t: this.art.dot, x: 900 + (Math.random() - 0.5) * 500, y: 160 + Math.random() * 460, vx: (Math.random() < 0.5 ? -1 : 1) * (380 + Math.random() * 700), vy: (Math.random() - 0.3) * 130, g: 30, r: 0, vr: 0, s: 0.05 + Math.random() * 0.13, life, max: life, c: [0.86, 0.9, 1], add: true, sway: 60 }); } }
  /** Dust that comes off her wings and sinks slowly. */
  dust(n = 26): void { for (let i = 0; i < n; i++) { const side = i % 2 ? 1 : -1; const life = 1.6 + Math.random() * 1.6; const [x, y] = this.lumi.at(this.lumiCam, 566 + side * (190 + Math.random() * 290), 160 + Math.random() * 330); this.bits.push({ t: Math.random() < 0.3 ? this.art.star : this.art.dot, x, y, vx: -side * Math.random() * 50, vy: 20 + Math.random() * 40, g: 26, r: 0, vr: 1, s: 0.1 + Math.random() * 0.24, life, max: life, c: [0.9, 1, 0.72], add: true, sway: 26 }); } }

  // ------------------------------------------------------------ what the story has changed
  /** As stage directions, for the saved run. */
  get kept(): Kept { const p = this.props, word = this.slates.left; return { on: [...p.kept, ...(this.lumi.curtain ? ['curtain'] : []), ...(this.full ? ['moon'] : []), ...(this.city ? ['city'] : []), ...(this.lumi.colour === 1 ? ['green'] : []), ...(p.nearHer ? ['candle-hers'] : []), ...(this.windowOpen ? ['window-open'] : [])], ...(p.burn ? { burn: Math.round(p.burn * 100) / 100 } : {}), ...(word ? { word } : {}), ...(this.slates.rules.length ? { lines: [...this.slates.rules] } : {}) }; }
  /** Everything lies where it lay before the break. */
  restore(k?: Kept): void { const p = this.props; p.burn = k?.burn ?? 0; p.nearHer = !!k?.on.includes('candle-hers'); this.lumi.curtain = !!k?.on.includes('curtain'); this.full = this.fullNow = k?.on.includes('moon') ? 1 : 0; this.city = this.cityNow = k?.on.includes('city') ? 1 : 0; this.cityFor = 9; if (k?.on.includes('green')) this.lumi.colour = 1; if (k?.on.includes('window-open')) { this.windowOpen = true; this.sash.snap(1); this.drapes.still(true); } for (const x of k?.on ?? []) if (p.knows(x)) p.set.add(x); p.snap(); if (k?.word) this.slates.leave(k.word); this.slates.rules = [...(k?.lines ?? [])]; }

  reset(): void { this.chair = CHAIR; this.slates.clear(); this.arms.stop(); this.off.stop(); this.clearCards(); this.bits = []; this.stand = this.board = null; this.fly = -1; this.flight = 8; this.moon = this.candle = this.noon = this.hush = this.dawn = this.dusk = this.stripe = this.rosy = this.rain = 0; this.things.clear(); this.props.beanOn = 1; this.props.burn = 0; this.props.nearHer = this.props.held = false; this.props.snap(); this.outside = this.peek = this.windowOpen = this.black = false; this.onGlass = this.shot = null; this.strand = this.backdrop = this.asleep = this.weather = null; this.grasp = OLD_GRASP; this.holdsOnTo = null; this.rim = 0; this.bare = false; this.full = this.fridge = this.city = this.cityNow = 0; this.street = -1; this.plane.gone(); if (this.seat === 'lamp') this.lumi.aside.x.snap(0); this.seat = 'table'; this.free = this.mirrorNow = 0; this.back.snap(0); this.drapes.hides = false; this.drapes.still(false); this.ritual = 0; this.holding = -1; this.showTable = 1; this.showBulbs = 1; for (const b of this.bulbs) { b.stake = 0; b.hold = 0; b.hot = 0; } this.look(0, 0, 1); const L = this.lumi; L.hands = 'arms'; L.curtain = false; L.colour = 0.5; L.talk = 0; L.gaze = null; L.drawn = null; L.smear = 0; L.blush = L.flush = 0; this.palm.snap(0); L.wet = 0; L.mouthAlpha = 1; L.hot = { eyes: 0, antennae: 0, wings: 0, mouth: 0 }; L.still = false; this.g.post.fade = 0; this.g.post.flashK = 0; this.g.post.lids = 0; this.g.post.aberration = 0; this.g.post.wave = 0; }

  // ------------------------------------------------------------ time
  update(dt: number): void {
    this.t += dt; this.g.time = this.t; this.desk.to = (this.slates.open || this.arms.busy || this.off.busy) && !this.hers.length ? 1 : 0; this.pane.to = this.slates.window && this.outside && !this.visit ? 1 : 0; this.over.to = this.inner && !this.hers.length && !this.outside && !this.back.to ? clamp(LANE - (W / 2 - (W / 2 - EDGE[this.lumi.lastPose.wings ?? 'calm']) * this.cam.z.to), 0, 150) : 0; for (const s of [this.cam.x, this.cam.y, this.cam.z, this.palm, this.desk, this.pane, this.over]) s.step(dt); this.quake = Math.max(0, this.quake - dt * 2.6);
    let sum = 0; for (const b of this.bulbs) { b.glow.step(dt); b.swing.step(dt); b.stakeNow = damp(b.stakeNow, b.stake, 0.08, dt); b.hotNow = damp(b.hotNow, b.hot, 0.06, dt); if (b.flick > 0) b.flick -= dt; if (Math.random() < dt * 0.05) b.swing.kick((Math.random() - 0.5) * 0.12); sum += clamp(this.bulbLevel(b)); }
    this.candleNow = damp(this.candleNow, this.candle, 0.25, dt); this.props.cards = this.cards.size > 0; /* also when the last one lies open in the middle */ this.props.update(dt, this.candleNow); this.fridge = Math.max(0, this.fridge - dt); /* cards are dealt at the table, and nobody leaves from behind a curtain */ if (this.seat !== 'table' && (this.hers.length || (this.seat === 'drapes') !== this.outside)) { this.go('table'); if (this.outside) this.back.snap(0); } this.back.step(dt); this.mirrorNow = damp(this.mirrorNow, this.seat === 'mirror' ? 1 : 0, 0.3, dt); this.plane.update(dt, this.lumi.lastPose.ant); if (this.fridge > 0) this.gently = false; this.coldNow = damp(this.coldNow, this.fridge > 0 ? 1 : 0, this.fridge > 0 ? 0.09 : this.gently ? 0.42 : 0.05, dt); if (this.street >= 0 && (this.street += dt) > 6) this.street = -1; this.noonNow = damp(this.noonNow, this.noon, 0.4, dt); this.hushNow = damp(this.hushNow, this.hush, 0.1, dt); this.dawnNow = damp(this.dawnNow, this.dawn, 0.8, dt); this.duskNow = damp(this.duskNow, this.dusk, 0.5, dt); this.stripeNow = damp(this.stripeNow, this.stripe * (1 - Math.max(this.dawn, this.noon)), 0.8, dt); this.rosyNow = damp(this.rosyNow, this.rosy, this.rosy > this.rosyNow ? 0.25 : 1.6, dt); this.rainNow = damp(this.rainNow, this.rain, 0.6, dt); this.fullNow = damp(this.fullNow, this.full, 0.75, dt); this.cityFor = this.city ? this.cityFor + dt : 0; this.cityNow = damp(this.cityNow, this.city, 0.2, dt); this.moonNow = damp(this.moonNow, this.moon * (1 - Math.max(this.dawn, this.noon)), this.moon ? 0.9 : 0.3, dt); if (this.windowOpen && !this.sash.to) this.drapes.blow(0.45); this.sash.to = this.windowOpen ? 1 : 0; this.sash.step(dt); this.drapes.update(dt, this.windowOpen); /* she covers the place where it hung, so nobody sees it jump */ if (this.framed) this.beside = 1; else if (!this.outside || this.moon) this.beside = damp(this.beside, 0, 0.4, dt); this.free = damp(this.free, this.seat === 'lamp' ? 1 : 0, this.seat === 'lamp' ? 0.05 : 0.3, dt); if (this.moon) this.lumi.colour = 1; if (this.fly >= 0 && (this.fly += dt) > this.flight) { this.fly = -1; this.lumi.show = 0; } this.tableNow = damp(this.tableNow, this.showTable, 0.12, dt); this.bulbsNow = damp(this.bulbsNow, this.showBulbs, 0.15, dt);
    const i = Math.floor(sum), f = sum - i; this.strand?.update(dt); this.backdrop?.update(dt); this.asleep?.update(dt); this.weather?.update(dt); const lv = (this.strand ? this.strand.light : lerp(LEVEL[Math.min(8, i)], LEVEL[Math.min(8, i + 1)], f)) * this.bulbsNow; const fl = 0.92 + 0.05 * Math.sin(this.t * 9.1) + 0.04 * Math.sin(this.t * 14.7 + 2);
    this.lit = Math.max(lv, this.candleNow * 0.58 * fl, this.noonNow, this.dawnNow * 0.55, this.duskNow * 0.8, this.moonNow * 0.21) * (1 - 0.55 * this.hushNow);
    const L = this.lumi, k = this.lit; const warm = clamp(1 - this.noonNow - this.dawnNow); let tint = mixc([0.42, 0.36, 0.78], mixc([1, 0.92, 0.86], [1, 1, 1], smooth(0.55, 0.95, k)), smooth(0.05, 0.8, k)); /* It flickers in brightness only: her green must not come and go with the flame. When it is back, the candle leaves it alone. */ if (this.candleNow > 0.01) { const f = 0.96 + 0.5 * (fl - 0.92), c = L.green; tint = mixc(tint, [1.06 * f, lerp(0.87, 0.97, c) * f, lerp(0.69, 0.78, c) * f], this.candleNow * 0.8); } if (this.dawnNow > 0.01) tint = mixc(tint, [0.92, 0.86, 1], this.dawnNow * 0.7); if (this.duskNow > 0.01) tint = mixc(tint, [1, 0.86, 0.84], this.duskNow * 0.7); const mo = this.moonNow; if (mo > 0.01) tint = mixc(tint, [0.66, 0.74, 1.12], mo); const edge = mixc(mixc(mixc(BLUE, PINK, smooth(0.1, 0.6, k)), [0.72, 0.84, 1], mo), [1, 0.9, 0.86], 0.8 * this.fullNow), ek = lerp(0.2, 0.28, smooth(0, 0.4, k)) + 0.62 * k * warm + 0.3 * mo + 0.5 * this.fullNow + this.rim;
    L.light = { lit: k, tint, shade: mixc([0.045, 0.02, 0.1], [0.075, 0.09, 0.26], mo), rims: this.noonNow > 0.5 ? [{ x: -5, y: -6, color: [1, 0.96, 0.8], k: 0.5 }] : [{ x: -7, y: -6, color: edge, k: ek }, { x: 7, y: -6, color: edge, k: ek }] };
    // Light that belongs to a thing: orange from the toaster under her chin, cold from the open fridge, red with every blink of a bicycle light. The strongest gets the edge.
    const heat = this.outside ? 0 : this.props.heat, cold = this.coldNow, red = this.props.red; if (heat + cold + red > 0.01) { L.light.tint = mixc(mixc(mixc(tint, [1.24, 0.7, 0.34], 0.86 * heat), [0.7, 0.85, 1.04], 0.5 * cold), [1.2, 0.78, 0.82], 0.2 * red); L.light.rims.push(cold > heat && cold > red ? { x: 10, y: -1, color: [0.62, 0.86, 1], k: 1.9 * cold } : heat > red ? { x: 0, y: 9, color: [1, 0.5, 0.12], k: 1.7 * heat } : { x: 9, y: 3, color: [1, 0.12, 0.16], k: 1.3 * red }); }
    L.armsUp = this.desk.to > 0 || this.props.inMiddle || this.back.to > 0; L.apart = [...this.cards.values()].some((c) => c.zone === 'held') ? 1 : 0; const eye = this.arms.eye, pen = this.slates.nib; L.follows = this.arms.lean(pen && this.desk.to > 0 ? pen.x : null); L.glance = this.outside ? null : eye !== null ? { x: eye, y: 1.3 } : pen && !pen.up ? { x: clamp((pen.x - W / 2) / 560, -1, 1), y: 1.3 } : null; L.update(dt); this.slates.update(dt, this.view(1.12), mul(this.room, place(GLASS.x, GLASS.y))); this.arms.update(dt, (a, b, side) => this.rubbed(a, b, side), () => this.slates.rubbed()); const nib = this.slates.nib, tip = this.finger ?? (nib && !this.outside ? { x: nib.x, y: nib.y, to: W } : null); for (const c of this.cards.values()) c.step(dt);
    const o = L.at([1, 0, 0, 1, 0, 0], 566, 660); if (!this.isFanStill) { this.drift.x = damp(this.drift.x, clamp((o[0] - 566) * SIZE, -60, 60), 0.06, dt); this.drift.y = damp(this.drift.y, clamp((o[1] - 660) * SIZE, -30, 60), 0.06, dt); }
    if (tip && this.fingerNow.a < 0.04) { const k = (this.reach = nib || this.lumi.handSmile > 0 || ((tip as { to?: number }).to ?? tip.x) > W / 2 + 1 ? 1 : 0); [this.fingerNow.x, this.fingerNow.y] = this.from(k); }
    const fx = this.fingerNow.x; if (tip) { const m = nib ? 0.035 : 0.07; this.fingerNow.x = damp(fx, tip.x, m, dt); this.fingerNow.y = damp(this.fingerNow.y, tip.y, m, dt); } this.fingerNow.vx = damp(this.fingerNow.vx, dt > 0 ? (this.fingerNow.x - fx) / dt : 0, 0.05, dt); this.fingerNow.a = damp(this.fingerNow.a, tip ? 1 : 0, 0.07, dt); if (tip) this.writes = L.armsUp && !this.finger;
    if (this.off.update(dt)) L.pose({ mouth: 'none' }); L.away[0] = Math.max(this.reach === 0 ? this.fingerNow.a : 0, this.off.a, clamp(this.palm.x * 3)) /* the hand that pats your head is one of the two that hold her cards */; this.gripped = this.holdsOnTo ?? this.gripped; this.gripNow = damp(this.gripNow, this.holdsOnTo ? 1 : 0, 0.07, dt); L.away[1] = Math.max(clamp(this.gripNow * 4), this.reach === 1 ? this.fingerNow.a : 0);
    for (const b of this.bits) { b.life -= dt; b.vy += b.g * dt; b.vx *= 1 - dt * 1.4; b.x += b.vx * dt + (b.sway ? Math.sin(this.t * 2 + b.y * 0.02) * b.sway * dt : 0); b.y += b.vy * dt; b.r += b.vr * dt; } this.bits = this.bits.filter((b) => b.life > 0);
  }
  private bulbLevel(b: BulbView): number { let v = b.glow.x; if (b.flick > 0) v *= Math.sin(this.t * 70 + b.swing.x * 9) > -0.2 ? 1 : 0.25; return v * (1 - 0.45 * b.hold); }

  // ------------------------------------------------------------ drawing
  draw(): void {
    const g = this.g, A = this.art, k = this.lit, n = this.noonNow; g.begin([0.02, 0.012, 0.04]);
    if (this.shot) { this.shot(); g.end(); return; }
    const R = (t: Tex, tint: RGB, alpha: number) => { const s = Math.max(W / t.w, H / t.h) * 1.06; g.sprite(t, mul(this.view(0.55), place(W / 2, H / 2, 0, s, s, t.w / 2, t.h / 2)), { tint, alpha }); };
    let paint: RGB = [1, 1, 1]; if (n < 0.99) { let c = mixc([0.1, 0.1, 0.23], [0.66, 0.58, 0.7], smooth(0, 1, k)); if (this.candleNow > 0.01) c = mixc(c, [0.62, 0.4, 0.3], this.candleNow * 0.6); if (this.dawnNow > 0.01) c = mixc(c, [0.72, 0.68, 0.86], this.dawnNow); if (this.duskNow > 0.01) c = mixc(c, [1.02, 0.72, 0.74], this.duskNow); if (this.moonNow > 0.01) c = mixc(c, [0.3, 0.37, 0.74], this.moonNow); paint = c; R(this.tex.night, c, 1); } const wet = this.rainNow > 0.01 && n < 0.5 && !!this.tex.window, her = (this.outside && this.peek) || this.fly >= 0, grey = n < 0.5 && !!this.tex.window ? this.dawnNow : 0, open = n < 0.99 && this.sash.x > 0.004 && !!this.tex.open && !!this.tex.window, moon = this.moonNow > 0.01, full = this.fullNow > 0.01, aside = this.free > 0.004 || this.mirrorNow > 0.01 || this.cityNow > 0.01, mo = this.moonAt, whole = smooth(0, 1, this.fullNow), disc = (s: number, tint: RGB, alpha: number) => g.sprite(A.glow, mul(this.view(0.55), place(lerp(mo.x, FULL.x, whole), lerp(mo.y, FULL.y, whole), 0, s / 256, s / 256, 128, 128)), { tint, alpha: alpha * this.moonNow, blend: 'add' });
    // The bright part of the moonlight stays behind the frame and behind her, the haze lies over everything.
    if (grey > 0.02 && !open) this.dawning(grey);
    if (open) this.swing(paint, her && this.fly < 0); else if (((her && this.fly < 0) || full || aside) && n < 0.5 && this.tex.open) this.nightSky(paint); if (moon) { disc(620, [0.5, 0.62, 1], 0.6 * (1 - whole)); disc(250, [0.95, 0.97, 1], 0.9 * (1 - whole)); } /* a moon that fills the window is bright enough, and would burn her face away */ if (wet || her || open || moon || full || aside || grey > 0.02 || this.slates.window || this.onGlass || this.weather) this.behindGlass(paint, wet, her && !(open && this.fly < 0), open); if (open) this.armsOnTheSill(); if (n < 0.5) this.plane.draw(g, A.glow, this.view(0.55)); if (this.drapes.hiding > 0.01) this.lumi.behind(mul(this.view(0.55), place(603, 336, 0, 0.64, 0.64, MID.x, 470)), this.drapes.hiding); if (n < 0.5) this.drapes.draw(this.room, paint); if (moon) { disc(1900, [0.2, 0.3, 0.9], 0.55 - 0.25 * whole); if (this.fly >= 0) this.flying(true); } if (n > 0.01) { R(this.tex.noon, [1, 1, 1], n); if (this.sash.x > 0.004 && this.tex.day && this.tex.window && this.tex.open) this.swing([1.04, 1, 0.9], false, this.tex.day, n); }
    const glow = (x: number, y: number, s: number, c: RGB, a: number, par = 1) => g.sprite(A.glow, mul(this.view(par), place(x, y, 0, s / A.glow.w, s / A.glow.h, A.glow.w / 2, A.glow.h / 2)), { tint: c, alpha: a, blend: 'add' });
    if (n < 0.5) glow(W / 2, 330, 1900, mixc([0.5, 0.18, 0.62], [1, 0.62, 0.36], this.candleNow), 0.1 + 0.3 * k * (1 - this.dawnNow), 0.8);
    if (this.cityNow > 0.01 && n < 0.5) glow(950, 560, 1100, [1, 0.62, 0.26], 0.2 * this.cityNow, 0.55);
    if (this.rosyNow > 0.01) { const q = this.rosyNow; glow(380, 240, 1900, [1, 0.24, 0.56], 0.5 * q, 0.8); glow(1560, 250, 1900, [1, 0.62, 0.12], 0.5 * q, 0.8); }
    if (full && n < 0.5) for (const x of [560, 950, 1340]) glow(x, 380, 1500, [0.72, 0.52, 0.66], 0.13 * this.fullNow, 0.55);
    const cold = this.coldNow, heat = this.outside ? 0 : this.props.heat; if (cold > 0.01) glow(2060, 520, 2500, [0.2, 0.44, 0.95], 0.8 * cold, 0.55);
    if (n < 0.5) this.props.room(this.view(0.55), paint, this.framed);
    this.backdrop?.draw(this.view(0.8));
    /* Whoever hangs from the ceiling hangs in front of the lamps: else their cord lies across her hands. */ const lamps = (): void => { if (this.strand) this.strand.draw(this.view(1.06)); else if (this.bulbsNow > 0.01 && n < 0.9) this.string(); }; if (this.lumi.hang) lamps();
    const cam = this.lumiCam, q = this.stand; if (q) g.sprite(q.tex, mul(this.view(1), place(q.x, q.y, q.r, q.k, q.k, q.tex.w / 2, q.tex.h / 2)), { alpha: q.a ?? 1 }); if (this.asleep) this.asleep.drawBehind(this.view(1.1)); else if (!this.outside) { this.lumi.draw(cam); this.off.draw(cam, this.view(1.12), this.sleeved, false); }
    const order = [...this.cards.values()].sort((a, b) => a.z - b.z), { onTable } = this.grasp, hers = (): void => { for (const c of order) if (c.zone === 'lumi') this.card(c, this.view(1), true); else if (c.zone === 'held') this.card(c, [1, 0, 0, 1, 0, 0], false); };
    if (!onTable) { hers(); if (!this.outside && !this.asleep) this.lumi.front(cam); } if (cold > 0.01) { glow(2010, 560, 1150, [0.5, 0.78, 1], 0.75 * cold); glow(1960, 960, 1500, [0.3, 0.55, 1], 0.4 * cold); } if (heat > 0.01) { const [hx, hy] = this.props.grill, f = heat * (0.9 + 0.1 * Math.sin(this.t * 7.3)); glow(hx, hy + 60, 1500, [1, 0.3, 0.03], 0.42 * f); glow(hx, hy - 60, 640, [1, 0.42, 0.06], 0.34 * f); }
    if (!this.lumi.hang) lamps(); this.slates.air(this.view(1.04), this.paperLight); if (this.tableNow > 0.01) { this.tabletop(); if (this.stripeNow > 0.01) this.moonStripe(); for (const c of order) if (c.zone === 'under') this.card(c, mul(this.view(1.12), [1, 0, 0, LYING, 0, c.y.x * (1 - LYING)]), false); if (this.asleep) this.asleep.draw(this.view(1.1)); else if (!this.outside) { this.lumi.onTable(cam); this.lumi.dangling(cam); } if (onTable) { const arms = (behind: boolean): void => { if (!this.outside && !this.asleep) this.lumi.armsAtCards(cam, behind); }; arms(true); this.reachForIt(); hers(); arms(false); } if (n < 0.5) this.props.table(mul(this.view(1.12), place(0, (1 - this.tableNow) * 420)), this.laidLight, 1, k); }
    const beside = this.besideHerFace(); for (const m of this.motes) { const at = mul(this.view(1.2), place((m.x + this.t * 9 * m.z + Math.sin(this.t * 0.3 + m.p) * 40) % W, (m.y + Math.sin(this.t * 0.21 + m.p * 2) * 50 + this.t * 4) % 1000, 0, 0.13 * m.z)), a = 0.13 * (k + this.moonNow * 1.6) * m.z * (0.6 + 0.4 * Math.sin(this.t * 0.7 + m.p)) * beside(at[4], at[5]); g.sprite(A.dot, at, { tint: mixc(mixc([1, 0.8, 0.6], [1, 1, 1], n), [0.6, 0.75, 1], this.moonNow), alpha: a * (1 - 0.6 * n), blend: 'add' }); }
    for (const z of ['pile', 'you', 'fly'] as const) { for (const c of order) if (c.zone === z) this.card(c, z === 'you' || z === 'fly' ? [1, 0, 0, 1, 0, 0] : this.view(1.15), false); if (z === 'you') this.pointer(); } this.arms.drawWiping(this.lumiCam, this.view(1.12), this.armLight); this.holdOn(); if (!this.outside) this.off.draw(cam, this.view(1.12), this.sleeved, true);
    const wool = this.props.woolly * this.bulbsNow; if (wool > 0.01) { g.rect(0, 0, W, H, [0.3, 1, 0.8], 0.5 * wool, 'multiply'); glow(500, 170, 2100, [0.1, 0.86, 0.66], 0.24 * wool * k); }
    for (const b of this.bits) { const a = clamp(b.life / b.max * 1.8) * (b.sway ? beside(b.x, b.y) : 1); g.sprite(b.t, place(b.x, b.y, b.r, b.s, b.s, b.t.w / 2, b.t.h / 2), { tint: b.c, alpha: a, blend: b.add ? 'add' : 'normal' }); }
    if (this.palm.x > 0.02 && !this.lumi.hang) this.reachOut(this.palm.x); // from the ceiling only its two pats can be felt
    g.post.bloom = (0.5 + 0.25 * (1 - k)) * (this.outside ? 1 - this.fullNow : 1); /* before the big moon her face would burn */ g.post.saturation = 0.82 + 0.2 * k; g.end();
  }
  /** No dust floats in front of her eyes or her mouth: 0 before her face, 1 beside it. */
  private besideHerFace(): (x: number, y: number) => number {
    if (this.outside) return () => 1;
    const [faceX, faceY, radius] = this.asleep?.face ?? [...this.lumi.at(this.lumiCam, 566, 418), 128 * this.lumiCam[0]];
    return (x, y) => smooth(0.9, 1.25, Math.hypot(x - faceX, y - faceY) / radius);
  }
  /** The light on whatever lies on the table. */
  private get laidLight(): RGB { let c = mixc([0.24, 0.2, 0.46], [1, 0.97, 1], smooth(0, 1, this.lit)); if (this.candleNow > 0.01) c = mixc(c, [1, 0.8, 0.62], this.candleNow * 0.6); if (this.moonNow > 0.01) c = mixc(c, [0.5, 0.58, 1], this.moonNow * 0.8); return c; }
  /** And on a paper beside her: whatever is written there can be read, even when nearly every light is out. */
  private get paperLight(): RGB { return this.laidLight.map((v) => lerp(0.5, 1, clamp(v))) as RGB; }
  private reachOut(up: number): void {
    if (!this.outside) this.arms.drawReaching(this.lumiCam, up, this.goal, this.bulbAt(0), this.armLight);
  }
  /** Everything on the other side of the glass: clouds and rain, or two eyes and a shape. The painted window frame goes on top. */
  private behindGlass(paint: RGB, wet: boolean, her: boolean, open: boolean): void {
    const g = this.g, t = open ? this.shutters().frame : this.tex.window, room = this.room, q = this.rainNow; const T = wet ? (this.wetTex ??= rainArt(g)) : null; const pale = mixc([0.3, 0.32, 0.62], [0.66, 0.64, 0.92], smooth(0, 1, this.lit));
    if (T && !open) this.veil(paint); if (her) this.outsideHer(); if (this.mirrorNow > 0.01 && !open) this.mirrored(paint);
    if (T) {
      for (let i = 0; i < 26; i++) { const near = i % 3 === 0, v = near ? 1900 : 1350, h = GLASS.h - 150, y = (i * 211.7 + this.t * v) % h, x = GLASS.x + ((i * 137.3 + Math.floor((i * 211.7 + this.t * v) / h) * 89.1) % (GLASS.w - 60)) - (y / h) * 40; g.sprite(T.streaks, mul(room, place(x + 30, GLASS.y + 8 + y, 0, near ? 1.15 : 0.8, near ? 1.1 : 0.85)), { tint: pale, alpha: (near ? 0.62 : 0.36) * q, blend: 'add' }); }
      if (!open) for (let i = 0; i < 16; i++) { const f = this.t * (0.05 + (i % 5) * 0.02) + i * 0.37, u = f % 1, y = u + 0.035 * Math.sin(f * 60) * (i % 2), x = GLASS.x + 24 + ((i * 97.7 + Math.floor(f) * 61) % (GLASS.w - 48)); g.sprite(this.art.dot, mul(room, place(x + Math.sin(y * 22 + i) * 5, GLASS.y + 20 + clamp(y) * (GLASS.h - 60), 0, 0.11, 0.17, 32, 32)), { tint: pale, alpha: 0.85 * q * Math.min(1, u * 8, (1 - u) * 8) }); }
    }
    const glass = mul(room, place(GLASS.x, GLASS.y)); this.weather?.draw(glass); this.slates.glass(glass, this.dawnNow); this.onGlass?.(glass); if (t) g.sprite(t, mul(room, place(PANE.x, PANE.y)), { tint: paint });
  }
  /** Rain clouds, between the sky and whoever stands out there. */
  private veil(paint: RGB): void { const T = (this.wetTex ??= rainArt(this.g)); this.g.sprite(T.veil, mul(this.room, place(GLASS.x, GLASS.y, 0, GLASS.w / 8, GLASS.h / 8)), { flat: { color: [paint[0] * 0.13, paint[1] * 0.12, paint[2] * 0.27], k: 1 }, alpha: (this.onGlass ? 1 : 0.84) * this.rainNow }); }
  /** From pixels of the room picture to the stage. */
  private get room(): Mat { const s = Math.max(W / PANE.w, H / PANE.h) * 1.06; return mul(this.view(0.55), place(W / 2, H / 2, 0, s, s, PANE.w / 2, PANE.h / 2)); }
  /** The painted frame without its bars, and one leaf of the window. Made when it is opened for the first time. */
  private shutters(): { frame: Tex; leaf: Tex; mesh: Mesh } {
    if (this.casement) return this.casement; const [e, c] = cv(this.tex.window!.w, this.tex.window!.h); c.drawImage(this.tex.window!.src as CanvasImageSource, 0, 0); c.globalCompositeOperation = 'destination-out'; c.drawImage(this.tex.open!.src as CanvasImageSource, OPEN.x - PANE.x, OPEN.y - PANE.y); return (this.casement = { frame: this.g.tex(e, true), leaf: this.g.tex(windowLeaf(), true), mesh: new Mesh(OPEN.w, OPEN.h, 12, 60) /* few rows would bend the bars into a zigzag */ });
  }
  /** Both leaves turn away from us, out into the night, in front of a sky without bars. Whoever stands out there stands behind them. */
  private swing(paint: RGB, her: boolean, sky = this.tex.open!, alpha = 1): void {
    const g = this.g, { leaf, mesh } = this.shutters(), room = this.room, a = 1.12 * this.sash.x, c = Math.cos(a), s = Math.sin(a) / 820, y0 = 380; if (sky !== this.tex.open) g.sprite(sky, mul(room, place(OPEN.x, OPEN.y)), { alpha }); else { this.nightSky(paint); if (this.rainNow > 0.01) this.veil(paint); } if (her) this.outsideHer();
    OPEN.hinge.forEach((h, i) => { mesh.deform((x, y, q) => { const p = 1 / (1 + x * s); q.x = h + (i ? -1 : 1) * x * c * p; q.y = OPEN.y + y0 + (y - y0) * p; }); g.mesh(leaf, mesh, room, { tint: paint, alpha }); });
    this.sill ??= g.tex(windowSill(), true);
    g.sprite(this.sill, mul(room, place(SILL.x, SILL.y)), { tint: paint, alpha });
  }
  private sill: Tex | null = null;
  /** The night sky without its moon, the moon without its sky, and the moon of the nights on which it fills the window. */ private heaven: { sky: Tex; moon: Tex; full: Tex } | null = null;
  private nightSky(paint: RGB, alpha = 1): void {
    const g = this.g, N = (this.heaven ??= heavens(g, this.tex.open!.src as CanvasImageSource, this.tex.night.src as CanvasImageSource)), m = this.moonAt, f = smooth(0, 1, this.fullNow), v = this.view(0.55); g.sprite(N.sky, mul(this.room, place(OPEN.x, OPEN.y)), { tint: paint, alpha });
    if (f < 0.01) g.sprite(N.moon, mul(v, place(m.x, m.y, 0, 0.883, 0.883, 80, 80)), { tint: paint, alpha }); else { const s = lerp(68, 322, f) / 340; g.sprite(N.full, mul(v, place(lerp(m.x, FULL.x, f), lerp(m.y, FULL.y, f), 0, s, s, 350, 350)), { tint: mixc(paint, [1, 0.94, 0.94], 0.62 * f), alpha }); } if (this.dawnNow > 0.02) this.dawning(this.dawnNow); if (this.cityNow > 0.01 && alpha === 1) this.windows(paint); if (this.street >= 0) this.taillight(this.street); }
  /** The moon that fills the window, for whatever else it shines into. */ get bigMoon(): CanvasImageSource | null { return this.full && this.heaven ? (this.heaven.full.src as CanvasImageSource) : null; }
  /** Everybody had tried the switch: four handfuls of windows, one after the other, and each of them flickers first. Where she has written on the glass, the lights behind it step back. */
  private windows(paint: RGB): void {
    const g = this.g, T = (this.town ??= ((a) => ({ houses: g.tex(a.houses, true), lit: a.lit }))(streetArt())), m = mul(this.room, place(OPEN.x, OPEN.y)), k = this.cityNow, w = 1 - 0.68 * this.pane.x; g.sprite(T.houses, m, { tint: mixc(paint, [1, 0.94, 1], 0.2), alpha: k });
    T.lit.forEach((q, i) => { const s = this.cityFor - 0.12 - 0.3 * i; if (s <= 0) return; const t = typeof q === 'function' ? (T.lit[i] = g.tex(q(), true)) : q; g.sprite(t, m, { tint: [lerp(0.7, 1, w), lerp(0.66, 1, w), 1], alpha: k * w * (s < 0.16 && Math.sin(s * 90 + i) < 0 ? 0.25 : 1) }); });
  }
  /** The light of a bicycle: down between the roofs, where it goes on blinking until somebody switches it off. */
  private taillight(t: number): void { const u = clamp(t / 2.3), a = t > 4.5 ? 0 : clamp(0.75 + 1.4 * Math.sin(t * 6.6)) * (1 - 0.3 * u), m = this.view(0.55), x = 1000 + 74 * u + Math.sin(u * 10) * 20 * (1 - u), y = lerp(430, 640, u ** 1.5); for (const [s, k] of [[150, 0.55], [44, 1], [20, 1]]) this.g.sprite(this.art.glow, mul(m, place(x, y, 0, (s * (1.3 - 0.4 * u)) / 256, (s * (1.3 - 0.4 * u)) / 256, 128, 128)), { tint: s < 30 ? [1, 0.7, 0.6] : [1, 0.12, 0.14], alpha: k * a, blend: 'add' }); }
  /** The hour before the sun, laid over the night outside. */
  private dawning(k: number): void { const S = (this.skyTex ??= this.g.tex(greySky(), true)); this.g.sprite(S, mul(this.room, place(GLASS.x, GLASS.y, 0, GLASS.w / S.w, GLASS.h / S.h)), { alpha: Math.min(1, k) * (1 - 0.6 * this.rainNow) }); }
  /** Out of the window and up, smaller and smaller, until she is a crumb in front of the moon. She waves as long as one can see it. The second time she is only a shadow, laid over the haze, which would make her pale otherwise. */
  private flying(shadow: boolean): void {
    const L = this.lumi, u = clamp(this.fly / this.flight), s = 0.66 * 0.034 ** (u ** 0.82), far = smooth(0.36, 0.6, u), m = this.moonAt, x = m.x + 12 + 128 * Math.sin(u * 7.4) * (1 - u) ** 1.35, y = lerp(690, m.y + 12, 1 - (1 - u) ** 2.1), a = L.show * (1 - smooth(0.97, 1, u)) * (shadow ? far : 1); if (a < 0.01) return; this.flyer ??= new Flyer(this.g, L.tex, L.rig);
    this.flyer.draw(mul(this.view(0.55), place(x, y, 0.15 * Math.cos(u * 7.4) * (1 - u) ** 1.2, s, s, MID.x, 640)), L.wear, { t: this.t, wave: smooth(0.13, 0.2, u), beat: lerp(1.7, 2.7, far), tint: mixc([0.4, 0.33, 0.56], [0.42, 0.5, 0.92], this.moonNow), dark: shadow ? [0.32, 0.34, 0.46] : [0.02, 0.025, 0.09], k: shadow ? 1 : lerp(0.24, 0.9, far), rim: shadow ? 0 : 1.2 * (1 - far), alpha: a, shadow });
  }
  /** A dark window is a mirror. She is drawn whole, and then the night lies over her once more: so the moon shines through her, and nothing of her shines through herself. */
  private mirrored(paint: RGB): void { const L = this.lumi, keep = L.light; L.light = { lit: 0.62, tint: [0.86, 0.78, 0.98], shade: [0.07, 0.05, 0.16], rims: [] }; L.image(mul(this.view(0.55), place(901, 296, 0, -0.7, 0.7, MID.x, MID.y))); L.light = keep; for (const x of [730, 870, 1010, 1150]) this.g.sprite(this.art.glow, mul(this.view(0.55), place(x, 656, 0, 1.25, 0.62, 128, 128)), { flat: { color: [0.06, 0.045, 0.14], k: 1 } }); this.nightSky(paint, 1 - 0.62 * this.mirrorNow); }
  private outsideHer(): void {
    if (this.fly >= 0) {
      this.flying(false);
      return;
    }
    const { light, at } = this.outThere();
    const paint = light.tint.map((v) => v * lerp(0.62, 0.8, this.sash.x)) as RGB;
    this.inThisLight(light, () => this.lumi.draw(at));
    this.props.outside(this.view(0.55), paint);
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
    const at = place(lerp(1014, 1002, open), lerp(352, ON_THE_SILL, open), 0, size, size, MID.x, MID.y);
    return { light, at: mul(this.view(0.55), at) };
  }
  /** Her folded arms lie on the sill of the open window, before its painted frame. */
  private armsOnTheSill(): void {
    if (!this.outside || !this.peek || this.fly >= 0 || this.sash.x < 0.9) return;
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
      this.g.sprite(this.art.glow, at, { flat: { color: [0.06, 0.045, 0.14], k: 1 }, alpha: this.lumi.show * k });
    }
  }
  private card(c: CardView, m: Mat, hers: boolean): void {
    if (c.alpha < 0.01) return; const g = this.g, f = Math.cos(clamp(c.flip.x) * Math.PI), front = f < 0, t = front ? this.art.face[c.sym] : this.art.back; const sx = Math.max(0.03, Math.abs(f)); const dx = hers ? this.drift.x : 0, dy = hers ? this.drift.y : 0, q = c.shake > 0 ? Math.sin(this.t * 60) * 7 * Math.min(1, c.shake * 3) : 0;
    const L = hers ? 0.35 + 0.65 * this.lit : 0.55 + 0.45 * this.lit; const at = mul(m, place(c.x.x + dx + q, c.y.x + dy, c.r.x, c.s.x, c.s.x)); const base = mul(at, place(0, 0, 0, sx * 0.5, 0.5, t.w / 2, t.h / 2));
    g.sprite(t, mul(mul(m, place(c.x.x + dx + q + 6, c.y.x + dy + 10, c.r.x, c.s.x, c.s.x)), place(0, 0, 0, sx * 0.5, 0.5, t.w / 2, t.h / 2)), { flat: { color: [0, 0, 0], k: 1 }, alpha: 0.38 * c.alpha });
    if (hers && this.grasp.onTable && c.hotNow > 0.02) g.sprite(this.art.edge, mul(at, place(0, 0, 0, sx * 0.5, 0.5, this.art.edge.w / 2, this.art.edge.h / 2)), { tint: EDGE_COLOUR, alpha: c.hotNow * c.alpha });
    if (c.hotNow > 0.02) g.sprite(this.art.glow, mul(at, place(0, 0, 0, (CW * 2.1) / 256, (CH * 1.9) / 256, 128, 128)), { tint: [1, 0.3, 0.62], alpha: 0.42 * c.hotNow * c.alpha, blend: 'add' });
    g.sprite(t, base, { alpha: c.alpha, tint: [L, L * 0.985, L * 1.03].map((v) => Math.min(1.1, v * (1 - c.dim * 0.5) + c.hotNow * 0.06)) as RGB });
    if (c.worn > 0.01) { const o = front ? this.art.back : this.art.face[c.sym]; g.sprite(o, mul(at, place(0, 0, 0, -sx * 0.5, 0.5, o.w / 2, o.h / 2)), { alpha: c.alpha * c.worn * (front ? 0.14 : 0.46), tint: [L, L * 0.985, L * 1.03] }); }
    // Everything pinned to a card of hers sits on the strip that the next card leaves free.
    const F = hers ? this.fan() : null, col = F && !this.ritual ? this.stripMiddle(F) : 0, side = F && this.ritual && c.id === this.hers[0] ? -16 : 0;
    if (c.bow && !front) g.sprite(this.art.bow, mul(at, place(col, -CH / 2 + 4, -0.08, 0.58, 0.58, 64, 64)), { alpha: c.alpha, tint: [L, L, L] });
    if (c.seen && !front) { const f2 = this.art.face[c.sym]; g.sprite(f2, mul(at, place(col, CH / 2 - 66, 0.05, 0.18, 0.18, f2.w / 2, f2.h / 2)), { alpha: c.alpha, tint: [L, L, L] }); }
    if (hers && front && this.hasCorner(c)) this.cornerOf(c, at, [L, L * 0.985, L * 1.03]);
    this.tagsOf(c, at);
    const n = c.marks.length; c.marks.forEach((k, i) => { const t2 = this.art.stamp[k.part], s = (n > 2 ? 0.46 : 0.52) * k.k.x, row = col ? i : n > 2 ? Math.floor(i / 2) : 0, x = col || (n > 2 ? (i % 2) - 0.5 : i - (n - 1) / 2) * 66 + side; g.sprite(t2, mul(at, place(x, -CH / 2 + 46 + row * (n > 2 ? 54 : 62) + (c.bow ? 40 : 0), (i % 2 ? 0.12 : -0.1), s, s, 66, 66)), { alpha: c.alpha * clamp(2.6 - k.k.x), tint: [0.7 + 0.3 * L, 0.7 + 0.3 * L, 0.7 + 0.3 * L] }); });
  }
  /** Nothing lies on the last card of her fan, so one sees its painting anyway. */
  private hasCorner({ corner, id }: CardView): boolean { return !!corner && id !== this.hers.at(-1); }
  /** An open card behind another one: its painting stands on the strip that shows, like the sign in the corner of a playing card. When you look at the card, you see the large one again. */
  private cornerOf({ corner, tagged, alpha, hotNow }: CardView, at: Mat, light: RGB): void {
    const { edge } = this.art, { x, y, size } = tagPlace(tagged, tagged + 1), k = (size * CORNER) / corner!.w, rest = alpha * (1 - hotNow);
    this.g.sprite(edge, mul(at, place(0, 0, 0, PAINTING.w / edge.w, PAINTING.h / edge.h, edge.w / 2, edge.h / 2)), { tint: light.map((v, i) => v * PAPER[i]) as RGB, alpha: rest });
    this.g.sprite(corner!, mul(at, place(x - CW / 2, y - CH / 2, 0, k, k, corner!.w / 2, corner!.h / 2)), { tint: light, alpha: rest });
  }
  /** The paper tags of a card. A clip holds two of them together. */
  private tagsOf(card: CardView, at: Mat): void {
    const { tags, clip, zone, alpha } = card, things = card.tagged + (this.hasCorner(card) ? 1 : 0);
    if (zone === 'held') return tags.forEach((tag, i) => this.tag(tag, mul(at, atTheCorner(i)), tagPlace(0, 1).size, alpha));
    const onCard = (nth: number, right = 0): Mat => {
      const { x, y } = tagPlace(nth, things);
      return mul(at, place(x + right - CW / 2, y - CH / 2));
    };
    tags.forEach((tag, nth) => this.tag(tag, onCard(nth), tagPlace(nth, things).size, alpha));
    if (clip && tags.length > 1) this.g.sprite(clip, mul(onCard(0, 37), place(0, -31, 0.06, 0.42, 0.42, clip.w / 2, clip.h / 2)), { alpha });
  }
  private tag({ tex, k }: Tag, at: Mat, full: number, alpha: number): void {
    const size = full * k.x, turn = -0.05 + (k.x - 1) * 0.3;
    this.g.sprite(tex, mul(at, place(3, 5, turn, size, size, tex.w / 2, tex.h / 2)), { flat: { color: [0, 0, 0], k: 1 }, alpha: 0.4 * alpha });
    this.g.sprite(tex, mul(at, place(0, 0, turn, size, size, tex.w / 2, tex.h / 2)), { alpha });
  }
  private string(): void {
    const g = this.g, A = this.art, v = this.view(1.06), a = this.bulbsNow; g.sprite(this.cable, v, { alpha: a });
    this.bulbs.forEach((b, i) => {
      const [x, y] = SOCKETS[i]; if (!b.there) { if (i) g.sprite(A.bulbOff, mul(v, place(x, y - 4, 0, 0.5, 0.5, 110, 12)), { alpha: a, uv: undefined, wipe: 0.26 }); return; } const l = clamp(this.bulbLevel(b), 0, 1.4), c = GLOW[b.kind], h = b.hold, q = h > 0 ? Math.sin(this.t * 55) * 0.05 * h : 0, s = 0.56 * (1 + 0.16 * h + 0.1 * b.hotNow), m = mul(v, place(x, y, b.swing.x * 0.22 + q, s, s, 110, 10));
      if (l > 0.02) { const [gx, gy] = apply(m, 110, 135); for (const [sz, al] of [[560, 0.26], [230, 0.6]]) g.sprite(A.glow, place(gx, gy, 0, (sz * (1 + 0.2 * h)) / 256, (sz * (1 + 0.2 * h)) / 256, 128, 128), { tint: c, alpha: al * l * a, blend: 'add' }); }
      g.sprite(A.bulbOff, m, { alpha: a, tint: [0.6 + 0.4 * this.lit, 0.6 + 0.4 * this.lit, 0.7 + 0.3 * this.lit] }); if (l > 0.02) g.sprite(A.bulbOn[b.kind], m, { alpha: clamp(l) * a, tint: [1.02, 1, 0.98] });
      if (i === 0 && !this.bare) g.sprite(this.shadeTex, mul(m, place(110, 66, 0, 0.98, 0.98, 150, 92)), { alpha: a, tint: mixc([0.4, 0.34, 0.6], [1, 1, 1], clamp(l)), glow: [0.2 * l, 0.07 * l, 0.06 * l] });
      if (i === 0 && !this.bare) this.props.onLamp(m, b.swing.x, a, mixc([0.42, 0.36, 0.62], [1, 0.98, 1], clamp(l * 0.6 + this.lit * 0.4)));
      if (b.kissed && !b.on) g.sprite(b.print ?? A.kissOff, mul(m, place(116, 146, 0.1, 0.72, 0.72, 64, 64)), { alpha: a }); else if (b.stakeNow > 0.02) g.sprite(this.lips() ?? A.kiss, mul(m, place(112, 142, 0.1, 0.8 * (1 + 0.06 * Math.sin(this.t * 6)), 0.8 * (1 + 0.06 * Math.sin(this.t * 6)), 64, 64)), { alpha: b.stakeNow * a * 0.92 });
    });
  }
  private tabletop(): void {
    const t = this.board ?? this.table, k = this.lit, y = (1 - this.tableNow) * 420; const v = this.view(1.12), wide = 1 + (this.over.x * 1.12) / 1030; /* when the picture moves over, no edge of the table may come into it, and none when you sit further back */ const across = 2060 * Math.max(1, 1.02 / v[0]), s = across / t.w; let c = mixc([0.2, 0.17, 0.4], [0.98, 0.94, 0.98], smooth(0, 1, k)); if (this.candleNow > 0.01) c = mixc(c, [1, 0.72, 0.5], this.candleNow * 0.5); if (this.moonNow > 0.01) c = mixc(c, [0.42, 0.5, 1], this.moonNow); this.g.sprite(t, mul(v, place(W / 2, 800 + y, 0, s * wide, s, t.w / 2, 0)), { tint: c }); const gr = this.tex.grain; if (gr) { const q = across / gr.w; this.g.sprite(gr, mul(v, place(W / 2, 800 + y, 0, q * wide, q, gr.w / 2, 0)), { tint: c }); /* the part under your nose, for when you look down: the same boards turned round, and nearer */ if (!this.board) this.g.sprite(gr, mul(v, place(W / 2 + 90, 800 + y + gr.h * q, 0, -q * 1.2, q * 1.1, gr.w / 2, 0)), { tint: c }); } if (this.moonNow > 0.01) this.g.sprite(this.art.glow, mul(v, place(W / 2, 960, 0, 1500 / 256, 300 / 256, 128, 128)), { tint: [0.3, 0.42, 1], alpha: 0.42 * this.moonNow, blend: 'add' });
    this.slates.table(mul(v, place(0, y)), c, this.tableNow, k);
  }
  /** The table in a photo: `cam` looks at the drawing of her, and in its units the table is 1776 wide and begins at 700. */
  tableInPhoto(cam: Mat, tint: RGB): void {
    for (const top of [this.table, this.tex.grain]) {
      if (!top) continue;
      const size = 1776 / top.w;
      this.g.sprite(top, mul(cam, place(576, 700, 0, size, size, top.w / 2, 0)), { tint });
    }
  }
  /** The light of the window lies on the table, with the shadow of its bars in it. */
  private moonStripe(): void {
    const g = this.g, T = (this.stripeTex ??= g.tex(moonlight(), true)), v = mul(this.view(1.12), place(0, (1 - this.tableNow) * 420)), a = this.stripeNow * (0.93 + 0.07 * Math.sin(this.t * 0.6)); g.sprite(T, mul(v, place(STRIPE.x, 806)), { tint: [0.6, 0.74, 1], alpha: a * lerp(0.95, 0.72, this.lit), blend: 'add' });
    g.sprite(this.art.glow, mul(v, place(STRIPE.x + 330, 930, 0, 900 / 256, 330 / 256, 128, 128)), { tint: [0.3, 0.45, 1], alpha: 0.3 * a, blend: 'add' });
  }
  /** Which of her hands has let go of the fan (as in the picture: 0 left, 1 right), and where it held it. */
  private reach: 0 | 1 = 0; private from(k: 0 | 1): [number, number] { const h = this.lumi.hold; return this.lumi.at(this.lumiCam, 566 + (k ? 1 : -1) * (h.x + 24), h.y + 30) as [number, number]; }
  /** The light on her working arms: the same as on the rest of her. */
  private get armLight(): Required<ArmLight> {
    const { tint, flat } = this.lumi.look(0, 0);
    return { tint, flat };
  }
  /** The light on her hands and sleeves. */ private get sleeved(): RGB { const q = 0.4 + 0.6 * smooth(0, 0.6, this.lit); return this.lumi.light.tint.map((v) => v * q) as RGB; }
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
    show(hand, Math.max(...light.tint) * (1 - light.flat.k));
    if (!isThere) this.gripped = this.holdsOnTo;
  }
  /** Her finger, wherever it is: on a page, or over your cards. */
  private pointer(): void {
    const { x, y, a } = this.fingerNow;
    if (a < 0.02) return;
    if (!this.writes) this.hand(clamp(a * 1.5));
    else if (a > 0.5) this.arms.drawWriting(this.lumiCam, [x, y], this.armLight);
  }
  /** Only the hand: it lets go of the fan, comes over and hangs in the air, leaning a little toward her. */
  private hand(alpha: number): void {
    const { finger } = this.art;
    const { x, vx, a } = this.fingerNow;
    if (!finger) return;
    const isRight = this.reach === 1;
    const turn = clamp((W / 2 - x) / 2100 + (isRight ? 0.13 : -0.13) - vx * 0.00016, -0.5, 0.5);
    const y = this.fingerNow.y + 5 * Math.sin(this.t * 2.6);
    const size = (250 / 693) * (0.86 + 0.14 * a);
    const at = (dx: number, dy: number): Mat =>
      place(x + dx, y + dy, turn, isRight ? -size : size, size, ...POINTING_HAND.middle);
    const rims = this.lumi.light.rims.map((rim) => ({ ...rim, k: rim.k * 0.7 }));
    this.g.sprite(finger, at(12, 16), { alpha: alpha * 0.34, tint: [0, 0, 0] });
    this.g.sprite(finger, at(0, 0), { alpha, tint: this.sleeved, rims });
  }
}

// ---------------------------------------------------------------- things drawn once with the brush
const cv = (w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] => { const e = document.createElement('canvas'); e.width = w; e.height = h; return [e, e.getContext('2d')!]; };
function cable(): HTMLCanvasElement { const [e, c] = cv(W, 520); for (const s of [0, 1]) { const f = (x: number) => (s ? W - x : x); const p = SOCKETS.filter((_, i) => i % 2 === s).map(([x, y]) => [x, y + 6] as [number, number]); stroke(c, [[f(700), -20, 6], [p[0][0], p[0][1] - 4, 7], [p[1][0], p[1][1] - 2, 7], [p[2][0], p[2][1], 7], [p[3][0], p[3][1], 6], [f(300), 470, 5], [f(290), 500, 3]] as P3[], '#0a0614', 0.5, 5 + s); stroke(c, [[f(700), -22, 1], [p[0][0], p[0][1] - 7, 1.6], [p[1][0], p[1][1] - 5, 1.6], [p[2][0] + 2, p[2][1] - 3, 1.4], [p[3][0] + 2, p[3][1], 1]] as P3[], '#57407f', 0.4, 9); } return e; }
/** The line you drew, as a print on a bulb. */
function lipPrint(d: readonly (readonly (readonly number[])[])[]): HTMLCanvasElement { const [e, c] = cv(128, 128), p = d.flat(), x = p.map((q) => q[0]), y = p.map((q) => q[1]), w = Math.max(40, Math.max(...x) - Math.min(...x)), k = Math.min(1.5, 104 / w), mx = (Math.min(...x) + Math.max(...x)) / 2, my = (Math.min(...y) + Math.max(...y)) / 2; for (const s of d) if (s.length > 1) smudge(c, s.map((q) => [64 + (q[0] - mx) * k, 64 + (q[1] - my) * k, Math.max(6, q[2] * k * 2)] as P3), LIP, 5, 'rgba(255,240,215,.9)'); return e; }
/** Rain as somebody with a brush would draw it: a few thin strokes that swell in the middle. */
/** Where the stripe of moonlight starts on the table. It leans toward you. */
const STRIPE = { x: 560 };
/** Four panes of light, drawn with a dry brush: the edges are never quite straight. */
function moonlight(): HTMLCanvasElement {
  const [e, c] = cv(900, 280), at = (u: number, v: number): [number, number] => { const y = v * 268 + 4, far = 330 + u * 210, near = 40 + u * 430; return [lerp(far, near, v ** 0.92), y]; };
  const pane = (u0: number, u1: number, v0: number, v1: number, seed: number): void => { const P = (u: number, v: number, i: number): [number, number] => { const [x, y] = at(u, v), w = 3 + 5 * v; return [x + Math.sin(i * 12.9 + seed) * w, y + Math.sin(i * 7.7 + seed * 3) * w * 0.4]; }; c.beginPath(); const N = 7, L: [number, number][] = []; for (let i = 0; i <= N; i++) L.push(P(lerp(u0, u1, i / N), v0, i)); for (let i = 1; i <= N; i++) L.push(P(u1, lerp(v0, v1, i / N), i + 20)); for (let i = 1; i <= N; i++) L.push(P(lerp(u1, u0, i / N), v1, i + 40)); for (let i = 1; i < N; i++) L.push(P(u0, lerp(v1, v0, i / N), i + 60)); L.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };
  const f = c.createLinearGradient(0, 0, 0, 280); f.addColorStop(0, 'rgba(255,255,255,.5)'); f.addColorStop(0.45, 'rgba(255,255,255,.86)'); f.addColorStop(1, 'rgba(255,255,255,.62)'); c.fillStyle = f; for (const [a, b, d, q, s] of [[0, 0.47, 0, 0.36, 1], [0.53, 1, 0, 0.36, 2], [0, 0.47, 0.43, 1, 3], [0.53, 1, 0.43, 1, 4]] as const) pane(a, b, d, q, s);
  // Where the brush was dry the table shows through.
  c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 16; i++) { const v = 0.06 + ((i * 0.618) % 1) * 0.9, u = (i * 0.37) % 0.7, [x, y] = at(u, v), [x2, y2] = at(u + 0.22 + 0.12 * Math.sin(i), v + 0.01); stroke(c, [[x, y, 0.6], [(x + x2) / 2, (y + y2) / 2 + 1.5, 2.4 + v * 2], [x2, y2, 0.6]], 'rgba(0,0,0,.55)', 0.5, i); } return e;
}
/** The painted sky for an open window has its moon in it. Here the two are taken apart: the moon goes into a picture of its own, and the hole is filled from both sides. */
function heavens(g: Gfx, open: CanvasImageSource, night: CanvasImageSource): { sky: Tex; moon: Tex; full: Tex } {
  const [a, c] = cv(572, 640), [b, d] = cv(160, 160); c.drawImage(open, 0, 0); const D = c.getImageData(0, 0, 572, 200), p = D.data, x0 = 172, x1 = 344; for (let y = 16; y < 184; y++) { const r = Math.max(44, y) * 572; for (let x = x0; x <= x1; x++) { const i = (y * 572 + x) * 4, k = (x - x0) / (x1 - x0); if (Math.hypot(x - 258, y - 100) < 84) for (let q = 0; q < 3; q++) p[i + q] = lerp(p[(r + x0) * 4 + q], p[(r + x1) * 4 + q], k); } } c.putImageData(D, 0, 0);
  d.beginPath(); d.arc(80, 80, 77, 0, 7); d.clip(); d.drawImage(night, -1028, -195);
  // The big one: the same flat colour, a few craters, no smoother than anything else here.
  const [e, q] = cv(700, 700); q.fillStyle = '#ecd7bf'; q.beginPath(); for (let i = 0; i <= 90; i++) { const u = (i / 90) * 6.2832, r = 339 + 2.4 * Math.sin(u * 7) + 1.8 * Math.sin(u * 17 + 2); q.lineTo(350 + r * Math.cos(u), 350 + r * Math.sin(u)); } q.fill(); q.save(); q.clip();
  for (const [x, y, r, k] of [[120, 250, 62, 1], [196, 150, 30, 0.8], [566, 210, 74, 1], [470, 96, 26, 0.7], [610, 400, 40, 0.8], [78, 410, 34, 0.7], [180, 560, 70, 1], [520, 590, 52, 0.9], [350, 640, 24, 0.7]] as const) { q.fillStyle = '#e2c8b2'; q.beginPath(); q.ellipse(x, y, r, r * 0.86, 0.3, 0, 7); q.fill(); const arc = (from: number, to: number, w: number, s: number): void => stroke(q, Array.from({ length: 9 }, (_, i) => { const u = from + ((to - from) * i) / 8; return [x + r * Math.cos(u), y + r * 0.86 * Math.sin(u), w * Math.sin((i / 8) * 3.1416) + 0.6] as P3; }), '#b8947f', 1.1, s); arc(2.4, 5.3, 6 * k, x); arc(-0.3, 1.2, 3 * k, y); }
  q.restore(); return { sky: g.tex(a, true), moon: g.tex(b, true), full: g.tex(e, true) };
}
/** The hour before the sun: a pale stripe over the roofs, and clouds like wiped chalk. */
function greySky(): HTMLCanvasElement {
  const [e, c] = cv(281, 320), f = c.createLinearGradient(0, 0, 0, 320); for (const [k, q] of [[0, 'rgba(96,96,140,.86)'], [0.4, 'rgba(142,134,170,.88)'], [0.66, 'rgba(204,178,190,.9)'], [0.78, 'rgba(236,200,186,.8)'], [0.9, 'rgba(150,120,150,.3)'], [1, 'rgba(90,80,120,.1)']] as const) f.addColorStop(k, q); c.fillStyle = f; c.fillRect(0, 0, 281, 320);
  for (const [x, y, l, w, a] of [[20, 60, 150, 9, 0.3], [130, 92, 140, 7, 0.34], [-10, 128, 130, 8, 0.36], [90, 158, 170, 6, 0.4], [10, 188, 120, 5, 0.42]] as const) stroke(c, [[x, y, 1], [x + l * 0.4, y - 4, w], [x + l * 0.75, y + 1, w * 0.8], [x + l, y - 2, 1]], `rgba(246,224,226,${a})`, 0.6, y); return e;
}
/** Half of the window, with its hinge on the left: the upper edge follows the painted arch. */
function windowLeaf(): HTMLCanvasElement {
  const w = OPEN.w, h = OPEN.h, [e, c] = cv(w, h), top = (x: number): number => 62 - 40 * (x / w) ** 0.7, N = '#090b1a'; c.beginPath(); c.moveTo(4, top(0)); for (let x = 0; x <= w - 4; x += 20) c.lineTo(x, top(x)); c.lineTo(w - 4, h - 12); c.lineTo(4, h - 8); c.closePath(); c.save(); c.clip(); c.fillStyle = 'rgba(126,158,228,.3)'; c.fillRect(0, 0, w, h);
  // The glass catches some light: dry strokes, all in the same direction.
  for (const [x, y, l, t, a] of [[40, 330, 230, 30, 0.3], [84, 340, 260, 9, 0.34], [170, 560, 220, 22, 0.26], [206, 580, 190, 7, 0.3], [30, 600, 120, 12, 0.2]] as const) stroke(c, [[x, y, t * 0.3], [x + l * 0.28, y - l * 0.5, t], [x + l * 0.52, y - l, t * 0.2]], `rgba(205,222,255,${a})`, 1.4, x); c.restore();
  const bar = (p: P3[], s: number, q = 0.7): void => { stroke(c, p.map(([x, y, t]) => [x, y, t + 17] as P3), N, q, s); stroke(c, p, '#d59aa6', q, s + 1); stroke(c, p.map(([x, y, t]) => [x + 1.6, y + 1.6, t * 0.34] as P3), '#9c5f7c', q, s + 2); };
  bar([[w * 0.47, top(w * 0.47) + 6, 6], [w * 0.47 + 1, h / 2, 7], [w * 0.47, h - 18, 6]], 2); bar([[12, 326, 7], [w / 2, 325, 7.5], [w - 14, 326, 7]], 5, 0); bar([[13, top(10) + 4, 9], [12, h / 2, 10], [13, h - 16, 9]], 8); bar([[w - 14, top(w) + 6, 9], [w - 13, h / 2, 10], [w - 14, h - 18, 9]], 11); bar([[14, h - 17, 9], [w / 2, h - 16, 10], [w - 14, h - 18, 9]], 14, 0); bar([[14, top(14) + 4, 8], [w * 0.4, top(w * 0.4) + 5, 9], [w - 14, top(w) + 5, 8]], 17); stroke(c, [[w - 22, 300, 5], [w - 40, 308, 12], [w - 46, 330, 7]], N, 0.5, 20); stroke(c, [[w - 24, 301, 2], [w - 39, 309, 6], [w - 44, 326, 3]], '#ffc861', 0.5, 21); return e;
}
function rainArt(g: Gfx): { veil: Tex; streaks: Tex } {
  const v = document.createElement('canvas'); v.width = v.height = 8; const a = v.getContext('2d')!; a.fillStyle = '#fff'; a.fillRect(0, 0, 8, 8);
  const c = document.createElement('canvas'); c.width = 120; c.height = 140; const x = c.getContext('2d')!; x.fillStyle = '#fff'; for (const [px, py, l, w] of [[22, 6, 84, 2.6], [47, 52, 60, 1.8], [70, 20, 104, 3], [92, 0, 46, 1.6], [108, 66, 70, 2.4]] as const) { x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px - l * 0.05 + w, py + l * 0.5, px - l * 0.12, py + l); x.quadraticCurveTo(px - l * 0.05 - w * 0.4, py + l * 0.5, px, py); x.fill(); }
  return { veil: g.tex(v, true), streaks: g.tex(c, true) };
}
function lampShade(): HTMLCanvasElement { const [e, c] = cv(300, 190); shape(c, [[96, 12], [204, 12], [282, 150], [18, 150]], '#f0709f', false); shape(c, [[96, 12], [132, 12], [92, 150], [18, 150]], '#ff9dc0', false); shape(c, [[182, 12], [204, 12], [282, 150], [222, 150]], '#bd4577', false); stroke(c, [[96, 12, 8], [18, 151, 9], [150, 158, 8], [282, 151, 9], [204, 12, 8], [96, 12, 7]], '#07050b', 0.7, 3); stroke(c, [[30, 138, 3], [150, 145, 4], [270, 138, 3]], '#ffe3ee', 0.5, 4); for (let i = 0; i < 9; i++) { const x = 32 + i * 29.5; stroke(c, [[x, 154, 4], [x + Math.sin(i) * 3, 176, 5], [x, 184, 2]], '#ffd0e0', 0.5, i); } return e; }
function tableTop(grain: boolean): HTMLCanvasElement {
  const w = 2060, h = 560, [e, c] = cv(w, h); const top = (x: number) => 64 - 54 * Math.sin((x / w) * Math.PI); const pts: [number, number][] = []; for (let i = 0; i <= 24; i++) pts.push([(i / 24) * w, top((i / 24) * w)]); shape(c, [...pts, [w, h], [0, h]], '#4a3050', false);
  shape(c, [...pts, ...[...pts].reverse().map(([x, y]) => [x, y + 20 + 8 * Math.sin(x * 0.01)] as [number, number])], '#7b4d70', false); if (grain) for (let i = 0; i < 16; i++) { const x = 60 + ((i * 251) % (w - 220)), y = top(x) + 48 + ((i * 53) % 210), l = 120 + ((i * 97) % 260); stroke(c, [[x, y, 0.8], [x + l * 0.3, y - 3, 4], [x + l * 0.7, y + 3, 3], [x + l, y, 0.6]], i % 3 ? '#2b1b38' : '#6a4164', 0.9, i); }
  stroke(c, pts.map(([x, y], i) => [x, y, 8 + 3 * Math.sin(i * 1.3)] as P3), '#07050b', 1, 4); return e;
}
