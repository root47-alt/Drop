import { CANDLE, numberCandle } from '../art/candle.ts';
import { INK, curve, path, shape, stroke, type P2 } from '../art/brush.ts';
import type { CardArt } from '../art/cards.ts';
import { texture } from '../art/load.ts';
import { mug } from '../art/mug.ts';
import { gifts } from '../content/index.ts';
import { clamp, damp, lerp, smooth } from '../engine/ease.ts';
import { apply, mul, place, type Gfx, type Mat, type RGB, type Tex } from '../engine/gfx.ts';
import { tr } from '../engine/i18n.ts';
import { canvas } from './slate.ts';

/**
 * Things that lie about: hers in your room, presents on her side of the table, and whatever the story puts down. A scene only says that a thing is there (world.things) or not. It comes and goes by itself, a little softer than a cut.
 */
export type Thing = 'umbrella' | 'toaster' | 'spoons' | 'leaves' | 'slippers' | /** Presents from Watt's shop: on her side of the table, and around the neck of your lamp. */ 'mug' | 'bean' | 'scarf'
  /** What a story puts on the table. */ | 'leaf' | 'leaf2' | 'tin' | /** Yours, and they stick out of her tin. */ 'stolen-spoon' | 'stolen-bill' | 'plate' | 'crumbs' | 'tube' | 'bike' | /** Second week: more of the bicycle. It leans on the other side of the table, or stands next to her when she is outside. */ 'wheel' | /** Your toaster with its lever down, and with two slices standing in it. */ 'toasting' | 'toasted' | /** Your phone, with somebody in it. */ 'phone' | /** One of your socks. It hangs on the lamp. */ 'sock'
  /** The birthday candle: it stands there without a flame too. The stub of last week, on the window sill. */ | 'candle' | 'stub';
/** The foot of each picture, how wide it is and how it is turned. */
interface Place { x: number; y: number; s: number; r?: number; px?: number; py?: number; on?: 'table' | 'lamp'; /** It lies flat: how much of its height is left. */ flat?: number; /** Its picture, when it has another name. */ pic?: string; /** It stands in another thing and throws no shadow of its own. */ inside?: true; draw?: (score: readonly [you: number, her: number]) => HTMLCanvasElement; /** It stands in the middle of the table, between her and you. When there are cards it stands here instead. */ side?: { x: number; y: number; s: number } }
/** The picture of the tin, and the room above and beside it for what sticks out. */
const IN_TIN = { w: 348, h: 383, top: 130, side: 60 } as const, WIDER = (IN_TIN.w + 2 * IN_TIN.side) / IN_TIN.w;
const GRILL = { x: 1000, y: 1022, s: 336, px: 0.44, on: 'table', pic: 'props/toaster0', side: { x: 1668, y: 1012, s: 232 } } as const;
export const THINGS: Record<Exclude<Thing, 'candle'>, Place> = {
  toaster: { x: 1512, y: 652, s: 128 }, leaves: { x: 1650, y: 655, s: 98 }, spoons: { x: 404, y: 644, s: 92, r: -0.12 }, umbrella: { x: 1604, y: 792, s: 290, r: -1.92, px: 0.45, py: 0.3 }, slippers: { x: 1790, y: 842, s: 150 }, stub: { x: 1112, y: 696, s: 84, pic: ' ' }, wheel: { x: 1636, y: 866, s: 420, r: 0.05, draw: wheel },
  mug: { x: 420, y: 850, s: 124, on: 'table' }, bean: { x: 590, y: 850, s: 58, on: 'table' }, scarf: { x: 110, y: -34, s: 176, py: 0, on: 'lamp' },
  leaf: { x: 640, y: 872, s: 104, r: 1.2, py: 0.5, flat: 0.5, on: 'table', pic: 'cut/leaf' }, leaf2: { x: 790, y: 902, s: 96, r: -1.35, py: 0.5, flat: 0.5, on: 'table', pic: 'cut/leaf' }, tin: { x: 1500, y: 896, s: 250, on: 'table', pic: 'cut/tin' }, 'stolen-spoon': { x: 1500, y: 896.1, s: 250 * WIDER, on: 'table', inside: true, draw: spoon }, 'stolen-bill': { x: 1500, y: 896.2, s: 250 * WIDER, on: 'table', inside: true, draw: letter }, plate: { x: 960, y: 985, s: 330, on: 'table', pic: 'cut/toast', side: { x: 1650, y: 1000, s: 256 } }, toasting: GRILL, toasted: GRILL,
  crumbs: { x: 1480, y: 930, s: 190, py: 0.5, flat: 0.55, on: 'table', draw: crumbs }, tube: { x: 1500, y: 905, s: 330, r: -0.04, on: 'table', draw: tube }, bike: { x: 1450, y: 880, s: 132, r: 0.1, on: 'table', pic: 'cut/bike' }, phone: { x: 196, y: 988, s: 312, py: 0.5, on: 'table', draw: phone }, sock: { x: 138, y: -18, s: 206, r: 0.1, py: 0, on: 'lamp', draw: sock },
};
/** What Watt sold you, what she left here on the nights before: night.ts puts these out itself. All others belong to the story of tonight and are remembered in the saved run. */
const HOUSE = new Set<Thing>(['umbrella', 'toaster', 'spoons', 'leaves', 'slippers', 'mug', 'bean', 'scarf']);
/** Where the candle stands, where she puts it back on night 5, and where you hold it up for whoever is out there. */
const SPOT: Record<'you' | 'her' | 'glass', P2> = { you: [490, 842], her: [592, 808], glass: [796, 612] };
const mix = (a: RGB, b: RGB, t: number): RGB => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

export class Things {
  /** There are cards on the table. */ cards = false; private aside = 0; /** Seconds since the toast has popped up. */ private pop = 9;
  readonly set = new Set<Thing>(); private now = new Map<Thing, number>(); private tex = new Map<string, Tex | null>(); private mugWord = '';
  /** Her small light is on. It does not need the lamp, so in the dark it is all there is. */ beanOn = 1; private beanNow = 0;
  /** The kind that is a number. */ no: 8 | 9 = 9; /** How far the candle has burned down, 0 to 1. */ burn = 0; private burnNow = 0; /** She has put it back a little closer to herself. */ nearHer = false; /** You hold it up to the window. */ held = false; private heldNow = 0; private wax: { tex: Tex; wick: P2; k: number; n: number } | null = null; private sill: Tex | null = null; private smoke = 0; private lit = 0; private t = 0;
  /** Hands you have won and hands you have lost this week: she writes it on the tube. */ private won: readonly [number, number] = [0, 0]; set score(s: readonly [number, number]) { this.won = s; const t = this.tex.get('props/tube'); if (t) this.g.free(t); this.tex.delete('props/tube'); }
  constructor(private g: Gfx, private art: CardArt) {}

  /** What the saved run has to know: everything that is not simply there every night. */
  get kept(): Thing[] { return [...this.set].filter((x) => !HOUSE.has(x)); }
  /** One of those, by the name it has in a saved run. */
  knows(x: string): x is Thing { return (x === 'candle' || x in THINGS) && !HOUSE.has(x as Thing); }
  /** Something stands in the middle of the table: her arms have no place there. */
  get inMiddle(): boolean { return !this.cards && [...this.set].some((x) => x !== 'candle' && !!THINGS[x].side); }
  /** 0 to 1: how hot it is under her chin. */ get heat(): number { return (this.now.get('toasting') ?? 0) * lerp(1, 0.34, this.aside); } /** Where the toaster stands. */ get grill(): P2 { return [lerp(GRILL.x, GRILL.side.x, this.aside), lerp(GRILL.y, GRILL.side.y, this.aside) - 240]; }
  /** The bicycle light on her, while it is on for a moment. When you play cards it leaves her alone: it blinks all night. */ get red(): number { return this.there('bike') * lerp(0.7, 0.2, this.aside) * Math.max(0, Math.sin(this.t * 5.2)) ** 0.35; }
  /** It buzzes, and moves a little by itself. */
  buzz(): void { this.rings = 0; } private rings = 9; private get glass(): Tex { return (this.screen ??= this.g.tex(phoneGlass(), true)); } private screen: Tex | null = null;
  /** Up they come. */
  toast(): void { if (this.set.delete('toasting')) { this.set.add('toasted'); this.now.set('toasted', this.now.get('toasting') ?? 1); this.pop = 0; } }
  /** Without any coming and going. */
  snap(): void { this.now.clear(); for (const x of this.set) if (this.ready(x)) this.now.set(x, 1); this.burnNow = this.burn; this.aside = this.cards ? 1 : 0; this.pop = 9; this.beanNow = this.beanOn; this.smoke = 0; this.heldNow = this.held ? 1 : 0; }
  update(dt: number, candle: number): void {
    this.t += dt; this.pop += dt; this.rings += dt; this.aside = damp(this.aside, this.cards ? 1 : 0, 0.16, dt); for (const x of this.set) if (this.ready(x)) this.now.set(x, damp(this.now.get(x) ?? 0, 1, 0.09, dt)); for (const [x, a] of this.now) if (!this.set.has(x)) { const b = damp(a, 0, x === 'toasting' ? 0.5 : 0.12, dt); if (b < 0.01) this.now.delete(x); else this.now.set(x, b); }
    this.beanNow = damp(this.beanNow, this.beanOn, 0.05, dt); if (candle > 0.5) { this.set.add('candle'); this.burn = Math.min(1, Math.max(this.burn, Math.min(0.72, this.burn + dt / 190))); } else if (this.lit > 0.5) this.smoke = 2.6; this.lit = candle; this.heldNow = damp(this.heldNow, this.held ? 1 : 0, 0.22, dt); this.smoke = Math.max(0, this.smoke - dt); this.burnNow = Math.min(this.burn, this.burnNow + dt * 0.62);
  }
  /** Its picture has arrived. Before that it is not there, and it gives no light either. */
  private ready(x: Thing): boolean { return x === 'candle' || x === 'stub' || !!this.pic(x); }
  /** 0 to 1: how much of a thing is there already. */
  private there(x: Thing): number { return this.now.get(x) ?? 0; }

  /** The pictures are only loaded when something lies there. The mug speaks the language of the game. */
  private pic(name: Exclude<Thing, 'candle'>): Tex | null {
    const p = THINGS[name], file = p.pic ?? `props/${name}`, word = name === 'mug' ? tr(gifts.mugWord) : ''; if (word && word !== this.mugWord) { this.mugWord = word; this.tex.delete(file); } const t = this.tex.get(file); if (t !== undefined) return t; if (p.draw) { const d = this.g.tex(p.draw(this.won), true); this.tex.set(file, d); return d; }
    this.tex.set(file, null); void (word ? mug(word).then((c) => this.g.tex(c, true)) : texture(this.g, `${file}.webp`)).then((x) => this.tex.set(file, x)).catch(() => {}); return null;
  }
  /** One of her things in the room, as dark as the room around it. */
  room(v: Mat, paint: RGB, outside = false): void {
    const g = this.g; for (const [name, a0] of this.now) {
      if (name === 'candle' || THINGS[name].on || (name === 'wheel' && outside)) continue; const a = name === 'toaster' ? a0 * (1 - Math.max(this.there('toasting'), this.there('toasted'))) : a0; const { x, y, s, r = 0, px = 0.5, py = 1 } = THINGS[name], t = name === 'stub' ? (this.sill ??= g.tex(numberCandle(9, 1).canvas, true)) : this.pic(name); if (!t) continue; const k = s / t.w;
      if (name !== 'stub') g.sprite(this.art.glow, mul(v, place(x + 6, y - 6, 0, (s * 1.25) / 256, 0.16 * (s / 150), 128, 128)), { tint: [0.02, 0.01, 0.05], alpha: 0.75 * a }); g.sprite(t, mul(v, place(x, y, r, k, k, t.w * px, t.h * py)), { tint: [paint[0] * 1.04, paint[1] * 0.86, paint[2] * 1.1], alpha: a });
    }
  }
  /** What she has with her on the other side of the window. */
  outside(v: Mat, tint: RGB): void { const a = this.there('wheel'), t = a > 0.01 ? this.pic('wheel') : null; if (t) this.g.sprite(t, mul(v, place(1096, 706, 0.1, 0.56, 0.56, t.w / 2, t.h)), { tint, alpha: a }); }
  /** The scarf hangs on the lamp, which swings, and so does the sock, which has come flying. */
  onLamp(m: Mat, swing: number, alpha: number, tint: RGB): void { for (const x of ['scarf', 'sock'] as const) { const a = this.there(x), t = a > 0.01 ? this.pic(x) : null, q = THINGS[x], fly = x === 'sock' ? 1 - a : 0; if (t) this.g.sprite(t, mul(m, place(q.x + 210 * fly, q.y - 330 * fly, (q.r ?? 0) - swing * 0.1 + 2.6 * fly, q.s / t.w, q.s / t.w, t.w / 2, 0)), { alpha: alpha * Math.min(1, a * 2.2), tint }); } }
  /** 0 to 1: how much of the light goes through a sock. */ get woolly(): number { return this.there('sock'); }
  /** Everything on the table, the far things first. `c` is the light there, `lit` how much of it there is. */
  table(v: Mat, c: RGB, alpha: number, lit: number): void {
    const g = this.g, A = this.art, list = [...this.now].filter(([n]) => n !== 'candle' && THINGS[n].on === 'table') as [Exclude<Thing, 'candle'>, number][]; list.sort((a, b) => THINGS[a[0]].y - THINGS[b[0]].y);
    const up = this.set.has('toasted'); for (const [name, a0] of list) {
      const t = this.pic(name); if (!t) continue; if (name === 'toasting') void this.slices; const bare = name === 'toasting' && up; /* only its heat is left */ const { side, r = 0, px = 0.5, py = 1, flat = 1, ...to } = THINGS[name], q = side ? this.aside : 0, x = lerp(to.x, side?.x ?? 0, q), y = lerp(to.y, side?.y ?? 0, q), s = lerp(to.s, side?.s ?? 0, q), a = a0 * alpha, shiver = name === 'phone' && this.rings < 0.75 && this.rings % 0.42 < 0.3 ? Math.sin(this.rings * 95) : 0, k = (s / t.w) * (bare ? 1 : lerp(1.12, 1, a0)), lift = bare ? 0 : -26 * (1 - a0), bean = name === 'bean' ? this.beanNow : 0, blink = name === 'bike' ? Math.max(0, Math.sin(this.t * 5.2)) ** 0.35 * a : 0;
      if (name !== 'crumbs' && !bare && !THINGS[name].inside) g.sprite(A.glow, mul(v, place(x + 8, y - (flat < 1 ? -6 : 5), 0, (s * (flat < 1 ? 1.5 : 1.35)) / 256, (s * (flat < 1 ? 0.62 : 0.34)) / 256, 128, 128)), { tint: [0.02, 0.01, 0.05], alpha: 0.8 * a }); if (bean > 0.02) g.sprite(A.glow, mul(v, place(x - s * 0.1, y - s * 0.2, 0, 420 / 256, 300 / 256, 128, 128)), { tint: [1, 0.74, 0.36], alpha: 0.44 * bean * a, blend: 'add' });
      if (blink) g.sprite(A.glow, mul(v, place(x - 10, y - 10, 0, 760 / 256, 330 / 256, 128, 128)), { tint: [1, 0.1, 0.12], alpha: 0.5 * blink * (1.2 - 0.5 * lit), blend: 'add' });
      const m = mul(mul(v, place(x + 3.5 * shiver, y + lift, 0, 1, flat)), place(0, 0, r + 0.008 * shiver, k, k, t.w * px, t.h * py)); if (!bare) g.sprite(t, m, { alpha: a, tint: bean > 0 ? mix(c, [1, 0.97, 0.9], 0.6 * bean) : blink ? mix(c, [1.25, 0.9, 0.9], 0.8 * blink) : name === 'bike' ? [c[0] * 0.72, c[1] * 0.72, c[2] * 0.8] : c });
      if (name === 'toasting') { const f = a0 * (0.88 + 0.12 * Math.sin(this.t * 7.3)); for (const [ex, ey, w, h, o] of [[236, 194, 1.05, 0.24, 1], [342, 181, 1, 0.22, 0.9], [236, 194, 0.7, 0.1, 0.9], [342, 181, 0.66, 0.1, 0.8], [290, 60, 2.1, 1.7, 0.42]]) g.sprite(A.glow, mul(m, place(ex, ey, h < 1 ? 0.24 : 0, w, h, 128, 128)), { tint: h === 0.1 ? [1, 0.86, 0.5] : [1, 0.4, 0.07], alpha: o * f * alpha, blend: 'add' }); }
      if (name === 'phone') { const q = a * (this.rings < 0.1 ? 0.4 : 1); g.sprite(this.glass, m, { alpha: q }); g.sprite(this.glass, m, { alpha: 0.22 * q, blend: 'add' }); g.sprite(A.glow, mul(v, place(x + 10, y - 10, 0, 1150 / 256, 640 / 256, 128, 128)), { tint: [0.34, 0.55, 1], alpha: q * (0.62 - 0.2 * lit), blend: 'add' }); }
      if (name === 'toasted') this.bread(m, a, c);
      if (bean > 0.02) { const [ex, ey] = apply(v, x - s * 0.12, y - s * 0.21); for (const [z, q] of [[150, 0.7], [54, 1]]) g.sprite(A.glow, place(ex, ey, 0, z / 256, z / 256, 128, 128), { tint: [1, 0.86, 0.55], alpha: q * bean * a, blend: 'add' }); }
      if (blink) { const [ex, ey] = apply(v, x - s * 0.12, y - s * 0.52); for (const [z, q] of [[330, 0.6], [120, 0.7]]) g.sprite(A.glow, place(ex, ey, 0, z / 256, z / 256, 128, 128), { tint: [1, 0.16, 0.14], alpha: q * blink, blend: 'add' }); }
    }
    this.candle(v, c, alpha);
  }
  /** Two slices of toast in the toaster, whose picture m draws: they shoot up out of the slots, and settle. */
  private bread(m: Mat, alpha: number, c: RGB): void {
    const t = this.slices; if (!t) return;
    const p = this.pop, d = p < 0.07 ? 200 * (1 - p / 0.07) : -170 * Math.sin(clamp((p - 0.07) / 0.42) * Math.PI) - 24 * Math.sin(clamp((p - 0.49) / 0.16) * Math.PI), h = Math.min(1, (t.h - d) / t.h); this.g.sprite(t, mul(m, place(108, d, 0, 1, h)), { alpha, tint: c, uv: [0, 0, 1, h] });
  }
  private loaf: Tex | null | undefined; private get slices(): Tex | null { if (this.loaf === undefined) { this.loaf = null; void texture(this.g, 'props/slices.webp').then((x) => { this.loaf = x; }).catch(() => {}); } return this.loaf; }
  /** Where the candle stands on the table, before the camera. */
  get candleAt(): P2 { const [x, y] = this.nearHer ? SPOT.her : SPOT.you, u = smooth(0, 1, this.heldNow); return [lerp(x, SPOT.glass[0], u), lerp(y, SPOT.glass[1], u) + (u > 0.9 ? 3 * Math.sin(this.t * 1.7) : 0)]; }
  private candle(v: Mat, c: RGB, alpha: number): void {
    const g = this.g, A = this.art, q = this.lit, a = Math.max(this.there('candle'), q) * alpha; if (a < 0.02) return; const f = 1 + 0.06 * Math.sin(this.t * 11) + 0.05 * Math.sin(this.t * 17), [x, z] = apply(v, ...this.candleAt), K = lerp(0.62, 0.8, this.heldNow);
    const step = Math.round(this.burnNow * 40) / 40; if (!this.wax || this.wax.k !== step || this.wax.n !== this.no) { const w = numberCandle(this.no, step); if (this.wax) g.free(this.wax.tex); this.wax = { tex: g.tex(w.canvas), wick: w.wick, k: step, n: this.no }; } const fx = x + (this.wax.wick[0] - CANDLE.x) * K + 1, fy = z + 40 + (this.wax.wick[1] - CANDLE.y) * K - 16;
    if (q > 0.02) { g.sprite(A.glow, place(x, z - 96, 0, (760 * f) / 256, (760 * f) / 256, 128, 128), { tint: [1, 0.55, 0.2], alpha: 0.42 * q, blend: 'add' }); g.sprite(A.glow, place(fx, fy, 0, 1.1 * f, 1.1 * f, 128, 128), { tint: [1, 0.5, 0.16], alpha: 0.5 * q, blend: 'add' }); }
    g.sprite(this.wax.tex, place(x, z + 40, 0.03, K, K, CANDLE.x, CANDLE.y), { alpha: a, tint: mix(c, [1, 0.93, 0.86], q) });
    if (q > 0.02) { g.sprite(A.dot, place(fx + Math.sin(this.t * 7) * 2, fy - 8, Math.sin(this.t * 5) * 0.05, 0.52, 1.15 * f, 32, 32), { tint: [1, 0.72, 0.26], alpha: q, blend: 'add' }); g.sprite(A.dot, place(fx, fy + 4, 0, 0.27, 0.6 * f, 32, 32), { tint: [1, 1, 0.9], alpha: q, blend: 'add' }); }
    // When it goes out, a thread of smoke stays for a moment.
    if (this.smoke > 0 && q < 0.6) for (let i = 0; i < 14; i++) { const u = i / 14, h = 150 * u * clamp((2.6 - this.smoke) * 1.4), w = clamp(this.smoke / 1.6) * (1 - u) * 0.34; g.sprite(A.dot, place(fx + Math.sin(u * 5 + this.t * 2.4) * 16 * u, fy + 10 - h, 0, 0.16 + 0.3 * u, 0.3, 32, 32), { tint: [0.8, 0.78, 0.92], alpha: w * alpha }); }
  }
}
/** Your phone of the evenings, on its back: the chunky case with a crack in the corner. Its screen is a picture of its own, because it does not need the lamp. */
const SLAB: readonly P2[] = [[30, 184], [238, 270], [432, 94], [266, 30]], onSlab = (u: number, v: number): P2 => { const [a, b, c, d] = SLAB, p = (i: 0 | 1): number => lerp(lerp(a[i], b[i], u), lerp(d[i], c[i], u), v); return [p(0), p(1)]; }, slab = (m: number, r: number): P2[] => ([[m, m], [1 - m, m], [1 - m, 1 - m], [m, 1 - m]] as const).flatMap(([u, v]) => { const x = u < 0.5 ? r : -r, y = (v < 0.5 ? r : -r) * 0.7; const q: P2[] = [onSlab(u, v + y), onSlab(u + x * 0.26, v + y * 0.26), onSlab(u + x, v)]; return (u < 0.5) === (v < 0.5) ? q : q.reverse(); });
function phone(): HTMLCanvasElement {
  const [e, c] = canvas(460, 320), out = slab(0, 0.14), low = out.map(([x, y]) => [x + 3, y + 26] as P2); shape(c, low.map(([x, y]) => [x, y + 5] as P2), INK); for (let i = 26; i > 0; i -= 2) shape(c, out.map(([x, y]) => [x + i / 9, y + i] as P2), i > 13 ? '#2c1850' : '#452b80'); stroke(c, [[60, 214, 2], [140, 250, 6], [226, 286, 3]], '#8f6fe0', 0.6, 2); stroke(c, [[262, 268, 2], [340, 196, 5], [420, 118, 2]], '#5b3aa0', 0.6, 3);
  shape(c, out, INK); shape(c, slab(0.022, 0.12), '#6b49b4'); shape(c, slab(0.06, 0.1), INK); shape(c, slab(0.085, 0.08), '#191231'); return e;
}
function phoneGlass(): HTMLCanvasElement {
  const [e, c] = canvas(460, 320), box = (u0: number, v0: number, u1: number, v1: number, col: string): void => shape(c, [onSlab(u0, v0), onSlab(u1, v0), onSlab(u1, v1), onSlab(u0, v1)], col, false), line = (u0: number, u1: number, v: number, w: number): void => { const [a, b] = [onSlab(u0, v), onSlab(u1, v)]; stroke(c, [[a[0], a[1], w * 0.6], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, w], [b[0], b[1], w * 0.6]], '#2a1f48', 0.8, v * 90); };
  c.save(); c.beginPath(); slab(0.085, 0.08).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.clip(); box(0, 0, 1, 1, '#c9dcff'); box(0, 0.8, 1, 1, '#8f7be0'); { const [x, y] = onSlab(0.24, 0.87); c.fillStyle = INK; c.beginPath(); c.ellipse(x, y, 17, 11, -0.2, 0, 7); c.fill(); c.fillStyle = '#ffb35c'; c.beginPath(); c.ellipse(x, y, 13, 8, -0.2, 0, 7); c.fill(); } line(0.38, 0.66, 0.87, 7);
  box(0.13, 0.5, 0.86, 0.74, '#2a1f48'); box(0.145, 0.512, 0.845, 0.728, '#ffffff'); line(0.2, 0.78, 0.665, 7); line(0.2, 0.62, 0.58, 7); box(0.13, 0.3, 0.6, 0.44, '#2a1f48'); box(0.145, 0.312, 0.585, 0.428, '#ffffff'); line(0.2, 0.52, 0.37, 7); box(0.12, 0.11, 0.88, 0.2, '#eef4ff'); c.restore();
  // It fell once, and the corner never recovered.
  for (const r of [[[0.9, 0.9], [0.8, 0.84], [0.74, 0.74]], [[0.9, 0.9], [0.86, 0.78], [0.88, 0.62]], [[0.9, 0.9], [0.72, 0.9], [0.6, 0.94]]]) { const p = r.map(([u, v]) => onSlab(u, v)); stroke(c, [[p[0][0], p[0][1], 3], [p[1][0], p[1][1], 2], [p[2][0], p[2][1], 0.8]], INK, 0.8, p[2][0]); } return e;
}
/** A long one with stripes. It has lost its other half. */
function sock(): HTMLCanvasElement {
  const [e, c] = canvas(280, 330), W: P2[] = [[62, 26], [148, 18], [156, 60], [152, 120], [162, 172], [206, 196], [250, 222], [258, 262], [226, 292], [168, 294], [104, 288], [66, 262], [54, 206], [60, 120]], C = '#25a08c';
  const edge = curve(W, 8, true).map(([x, y], i) => [x, y, 8 + 2.6 * Math.sin(i * 0.31)] as const); shape(c, W, C); c.save(); path(c, W); c.clip();
  for (const y of [78, 116, 154]) stroke(c, [[40, y + 6, 15], [104, y + 9, 18], [176, y - 2, 15]], '#f2ead2', 0.8, y); shape(c, [[40, 210], [84, 214], [112, 252], [110, 300], [40, 306]], '#ef8a4c'); shape(c, [[214, 180], [208, 230], [218, 306], [290, 306], [290, 180]], '#ef8a4c');
  stroke(c, [[70, 60, 4], [66, 150, 13], [66, 220, 9]], 'rgba(8,46,60,.4)', 1.2, 5); stroke(c, [[96, 286, 6], [160, 288, 12], [226, 284, 6]], 'rgba(8,46,60,.45)', 1.2, 6); stroke(c, [[136, 46, 3], [138, 100, 6], [142, 150, 2]], '#6fd6c2', 1, 7); c.restore();
  stroke(c, edge, INK, 0.6, 3); for (let i = 0; i < 8; i++) stroke(c, [[70 + i * 11, 24 - i * 0.8, 3], [71 + i * 11, 46 - i * 0.6, 4.4]], INK, 0.5, i); stroke(c, [[150, 176, 3], [168, 186, 6], [186, 190, 2]], INK, 0.6, 9); stroke(c, [[116, 244, 2], [122, 262, 5], [118, 280, 2]], INK, 0.6, 10); return e;
}
/** What is left of a piece of toast. */
function crumbs(): HTMLCanvasElement {
  const [e, c] = canvas(380, 220), r = (i: number, s: number): number => { const x = Math.sin(i * 91.7 + s * 47.3) * 9301.7; return x - Math.floor(x); };
  for (let i = 0; i < 23; i++) { const a = r(i, 1) * 6.283, q = r(i, 2) ** 0.7, x = 190 + Math.cos(a) * 160 * q, y = 110 + Math.sin(a) * 84 * q, s = 4 + 11 * r(i, 3) ** 2, t = r(i, 4) * 3; stroke(c, [[x - s * 0.5, y, s + 6], [x + Math.cos(t) * s * 0.7, y + Math.sin(t) * s * 0.6, s + 7]], '#07050b', 0.9, i); stroke(c, [[x - s * 0.5, y - 1, s], [x + Math.cos(t) * s * 0.7, y + Math.sin(t) * s * 0.6 - 1, s + 1]], i % 4 ? '#d9974a' : '#8a4f22', 0.9, i); if (s > 9) stroke(c, [[x - 3, y - 3, 1], [x + 2, y - 4, 3]], '#ffe0a0', 0.6, i); } return e;
}
/** The cardboard tube of a roll of toilet paper, and on it the score: a lamp for you, a moth for her, and a stroke for every hand. */
function tube([you, her]: readonly [number, number]): HTMLCanvasElement {
  const [e, c] = canvas(660, 250), body: P2[] = [[60, 58], [590, 40], [618, 122], [592, 206], [62, 222], [38, 140]], INKED = '#07050b'; shape(c, body.map(([x, y]) => [x + 8, y + 11] as P2), 'rgba(7,5,11,.55)', false); shape(c, body, '#c79a6b', false); shape(c, [[60, 176], [600, 160], [592, 206], [62, 222]], '#9c7149', false); shape(c, [[60, 62], [592, 44], [596, 62], [60, 82]], '#e2bb8c', false);
  for (const x of [190, 372, 540]) stroke(c, [[x, 52, 2], [x - 34, 134, 4], [x - 80, 216, 2]], 'rgba(92,58,34,.5)', 1, x); // it is wound, like all of them
  c.fillStyle = '#5d3f2b'; c.beginPath(); c.ellipse(604, 122, 29, 82, 0, 0, 7); c.fill(); c.fillStyle = '#2b1a18'; c.beginPath(); c.ellipse(608, 124, 19, 66, 0, 0, 7); c.fill(); stroke(c, [[60, 58, 7], [330, 47, 10], [592, 40, 7]], INKED, 0.8, 2); stroke(c, [[62, 222, 8], [330, 216, 11], [594, 205, 8]], INKED, 0.8, 3); stroke(c, [[60, 58, 7], [36, 140, 11], [62, 222, 8]], INKED, 0.8, 4);
  const ring = (x: number, y: number, a: number, b: number, w: number): void => stroke(c, Array.from({ length: 14 }, (_, i) => [x + a * Math.cos(i / 13 * 6.2832), y + b * Math.sin(i / 13 * 6.2832), w * (0.8 + 0.4 * Math.sin(i * 2.1))] as const), INKED, 0.7, 5); ring(604, 122, 29, 82, 7); ring(608, 124, 19, 66, 4);
  const tally = (x: number, y: number, n: number): void => { for (let i = 0; i < Math.min(n, 15); i++) { const g = Math.floor(i / 5), k = i % 5, x0 = x + g * 128 + k * 21; if (k < 4) stroke(c, [[x0 + 3, y - 22, 2.6], [x0, y, 5.4], [x0 - 2, y + 23, 2.8]], '#2a1240', 0.9, i + y); else stroke(c, [[x0 - 92, y + 13, 2.6], [x0 - 44, y, 5.4], [x0 + 6, y - 15, 2.8]], '#2a1240', 0.9, i + y); } };
  stroke(c, [[84, 96, 4], [98, 72, 6], [122, 72, 6], [136, 94, 4], [84, 97, 5]], '#2a1240', 0.7, 6); stroke(c, [[110, 98, 5], [110, 112, 6]], '#2a1240', 0.7, 7); tally(166, 92, you); // a lampshade
  stroke(c, [[110, 176, 5], [88, 150, 7], [80, 172, 6], [108, 184, 4]], '#2a1240', 0.7, 8); stroke(c, [[112, 176, 5], [134, 150, 7], [142, 172, 6], [114, 184, 4]], '#2a1240', 0.7, 9); stroke(c, [[111, 160, 6], [111, 196, 4]], '#2a1240', 0.7, 10); tally(166, 170, her); // two wings
  return e;
}
/** Front wheel, fork, handlebar and bell of somebody's bicycle. Where the rest was, it ends. */
function wheel(): HTMLCanvasElement {
  const [e, c] = canvas(560, 640), C: P2 = [236, 424], ring = (a: number, b: number, w: number, col: string, seed: number): void => stroke(c, Array.from({ length: 25 }, (_, i) => [C[0] + a * Math.cos(i / 24 * 6.2832 + 0.7), C[1] + b * Math.sin(i / 24 * 6.2832 + 0.7), w * (0.88 + 0.2 * Math.sin(i * 1.9 + seed))] as const), col, 0.7, seed), PAINT = '#e9b23c', DARK = '#a86a1c', STEEL = '#cfc8e2';
  const tube = (p: readonly (readonly [number, number, number])[], col: string, side: string, seed: number): void => { stroke(c, p.map(([x, y, w]) => [x, y, w + 13] as const), INK, 0.6, seed); stroke(c, p, col, 0.3, seed + 1); stroke(c, p.map(([x, y, w]) => [x + w * 0.24, y + w * 0.2, w * 0.34] as const), side, 0.5, seed + 2); };
  for (let i = 0; i < 18; i++) { const a = i / 18 * 6.2832 + 0.12, b = a + (i % 2 ? 0.16 : -0.16); stroke(c, [[C[0] + 12 * Math.cos(b), C[1] + 13 * Math.sin(b), 4.4], [C[0] + 172 * Math.cos(a), C[1] + 184 * Math.sin(a), 3.4]], INK, 0.3, i); stroke(c, [[C[0] + 12 * Math.cos(b), C[1] + 13 * Math.sin(b), 2.2], [C[0] + 172 * Math.cos(a), C[1] + 184 * Math.sin(a), 1.6]], '#a49bc4', 0.3, i); }
  ring(188, 201, 31, INK, 1); ring(171, 183, 12, STEEL, 2); ring(162, 173, 5, INK, 3); stroke(c, [[60, 372, 2], [96, 296, 5], [160, 246, 2]], '#6d5f8c', 0.6, 4);
  // the frame, sawn off behind the head tube
  tube([[332, 118, 22], [470, 146, 22]], PAINT, DARK, 5); tube([[326, 150, 24], [440, 262, 24]], PAINT, DARK, 8); for (const [x, y, r] of [[474, 146, 1.4], [446, 268, 2.3]] as const) { c.save(); c.translate(x, y); c.rotate(r - 1.57); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.moveTo(60, -40); for (const [u, v] of [[-3, -24], [6, -12], [-6, -3], [5, 7], [-5, 14], [4, 28]] as const) c.lineTo(u, v); c.lineTo(60, 40); c.fill(); c.restore(); stroke(c, [[x - 5, y - 15, 5], [x + 2, y, 7], [x - 7, y + 14, 4]], INK, 1, x); }
  // the fork and the head tube
  tube([[C[0], C[1], 13], [270, 300, 17], [312, 190, 19], [322, 150, 17]], PAINT, DARK, 11); tube([[320, 162, 26], [336, 96, 26]], PAINT, DARK, 14); c.fillStyle = INK; c.beginPath(); c.ellipse(C[0], C[1], 19, 20, 0, 0, 7); c.fill(); c.fillStyle = STEEL; c.beginPath(); c.ellipse(C[0] - 2, C[1] - 3, 9, 10, 0, 0, 7); c.fill();
  // the handlebar, with a bell
  tube([[336, 92, 12], [340, 66, 12]], STEEL, '#7d7598', 17); tube([[344, 62, 13], [386, 40, 13], [430, 50, 14], [470, 84, 14]], STEEL, '#7d7598', 20); tube([[344, 62, 13], [284, 34, 13], [216, 34, 13], [160, 70, 14]], STEEL, '#7d7598', 23); stroke(c, [[210, 36, 30], [176, 56, 34], [146, 88, 30]], INK, 0.6, 26); stroke(c, [[206, 34, 15], [174, 54, 19], [150, 80, 15]], '#e0568f', 0.4, 27); stroke(c, [[444, 56, 30], [466, 76, 34], [484, 108, 30]], INK, 0.6, 28); stroke(c, [[446, 58, 15], [466, 78, 19], [480, 100, 15]], '#e0568f', 0.4, 29);
  c.fillStyle = INK; c.beginPath(); c.ellipse(276, 20, 27, 20, -0.1, 0, 7); c.fill(); c.fillStyle = '#e6e0f4'; c.beginPath(); c.ellipse(275, 17, 19, 13, -0.1, 0, 7); c.fill(); stroke(c, [[262, 12, 1], [270, 8, 4], [280, 8, 1]], '#ffffff', 0.4, 30); stroke(c, [[258, 26, 2], [276, 30, 5], [294, 24, 2]], '#8a80aa', 0.5, 31); return e;
}
/** What she has put into her tin (cut/tin.webp) is drawn in the pixels of that picture and ends at its front rim. */
const inTin = (): [HTMLCanvasElement, CanvasRenderingContext2D] => { const [e, c] = canvas(IN_TIN.w + 2 * IN_TIN.side, IN_TIN.h + IN_TIN.top); c.translate(IN_TIN.side, 0); return [e, c]; }, RIM = (x: number): number => IN_TIN.top + (x < 160 ? lerp(206, 257, (x - 62) / 98) : lerp(257, 188, (x - 160) / 182));
/** One of your spoons, the bowl up. */
function spoon(): HTMLCanvasElement {
  const [e, c] = inTin(), foot = RIM(292); c.save(); c.beginPath(); c.rect(0, 0, IN_TIN.w + IN_TIN.side, foot + 2); c.clip(); c.translate(292, foot); c.rotate(0.17);
  const bowl: P2[] = [[-4, -152], [-27, -172], [-36, -206], [-28, -244], [-4, -264], [21, -260], [37, -234], [38, -200], [27, -170], [6, -152]], fat = bowl.map(([x, y]) => [(x - 1) * 1.17 + 1, (y + 207) * 1.12 - 207] as P2);
  stroke(c, [[0, 16, 26], [1, -60, 22], [2, -118, 18], [1, -158, 24]], INK, 0.5, 1); shape(c, fat, INK); stroke(c, [[0, 16, 15], [1, -60, 11.5], [2, -118, 8.5], [1, -158, 14]], '#d9d6e4', 0.4, 2); shape(c, bowl, '#d9d6e4'); stroke(c, [[5, 16, 4], [6, -60, 3.4], [5, -120, 2]], '#8c86a4', 0.5, 3);
  shape(c, [[8, -158], [24, -174], [32, -204], [29, -232], [18, -248], [22, -214], [14, -182]], '#8c86a4'); stroke(c, [[-24, -196, 2], [-25, -218, 7], [-14, -242, 2]], '#ffffff', 0.4, 4); stroke(c, [[-8, -166, 1], [0, -172, 2.6], [10, -167, 1]], INK, 0.4, 5); c.restore(); return e;
}
/** Your electricity bill, folded once. */
function letter(): HTMLCanvasElement {
  const [e, c] = inTin(), T = IN_TIN.top, a = 84, b = 206, page: P2[] = [[a, RIM(a)], [a - 30, T + 38], [a - 24, T + 28], [b - 50, T - 4], [b - 40, T + 2], [b, RIM(b)], [160, RIM(160)]], seen = page.map(([x, y]) => [x, y] as P2);
  shape(c, seen.map(([x, y], i) => [x + (i < 3 ? -6 : 7), y - (i > 0 && i < 5 ? 7 : 0)] as P2), INK, false); shape(c, seen, '#f1e6d4', false); c.save(); c.beginPath(); seen.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.clip(); c.translate(a - 28, T + 30); c.rotate(-0.29);
  c.fillStyle = '#8d63b8'; c.fillRect(-20, -12, 200, 46); shape(c, [[20, -10], [44, -12], [32, 8], [50, 6], [16, 40], [25, 16], [9, 18]], '#ffd23f', false); c.fillStyle = '#e3d4ee'; c.fillRect(66, 2, 44, 7); c.fillRect(66, 16, 30, 6); c.fillStyle = '#9a8bab'; for (let i = 0; i < 7; i++) { c.fillRect(14, 52 + i * 21, 40 + 14 * ((i * 7) % 3), 6); c.fillRect(92, 52 + i * 21, 20, 6); }
  c.fillStyle = 'rgba(90,70,110,.24)'; c.fillRect(-20, 112, 200, 90); stroke(c, [[-10, 112, 2], [60, 114, 4], [140, 110, 2]], INK, 0.5, 6); c.restore();
  stroke(c, [[a, RIM(a), 5], [a - 16, T + 120, 7], [a - 30, T + 36, 5]], INK, 0.7, 7); stroke(c, [[a - 30, T + 36, 5], [110, T + 10, 8], [b - 46, T - 5, 5]], INK, 0.7, 8); stroke(c, [[b - 45, T - 5, 5], [b - 20, T + 118, 7], [b, RIM(b), 5]], INK, 0.7, 9); return e;
}
