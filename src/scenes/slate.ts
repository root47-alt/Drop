import { INK, stroke, type P2, type P3 } from '../art/brush.ts';
import { clamp, damp, lerp } from '../engine/ease.ts';
import { Mesh, apply, mul, place, type Gfx, type Mat, type RGB, type Tex } from '../engine/gfx.ts';
import { fold, spaceless, words } from '../engine/words.ts';
import { getLang, onLang, tr, type T } from '../engine/i18n.ts';
import { face, thick } from '../ui/loud.ts';
import type { Sketch, Spot } from '../content/types.ts';
import type { Kept } from '../game/run.ts';
import { Doodle, PATCH } from './doodle.ts';
import { bill, door, roll } from './sheets.ts';
import './slate.css';

/**
 * Her handwriting on things: with a finger in the dust on your table, on the window, in the notebook, on a square of paper, on the back of your electricity bill, on toilet paper.
 * The line stays what it always was, a line of the interface: it is typed, hurried, logged and translated there. Only its letters are not shown on the page.
 * This class looks how far the line has got and draws the same letters into the room. There they lie in perspective, get the light of the room, and stay when the line is long gone.
 */
/** What this has to know about a line of the interface. */
export interface Typed { readonly el: HTMLElement; readonly text: string; readonly typing: boolean; readonly on: boolean }

/** The table seen from above: x as on the stage, y from its far edge to yours. On the stage it is lower than wide, and a little narrower at the far end. */
const TOP = { far: 812, near: 1262, deep: 720, slim: 0.91 } as const;
/** From there to the stage, before the camera. */
export const lie = (x: number, y: number): P2 => { const v = y / TOP.deep; return [960 + (x - 960) * lerp(TOP.slim, 1, v), lerp(TOP.far, TOP.near, v)]; };
/** And back: which place on the table is at this point of the stage. */
export const above = (x: number, y: number): P2 => { const v = (y - TOP.far) / (TOP.near - TOP.far); return [960 + (x - 960) / lerp(TOP.slim, 1, v), v * TOP.deep]; };

const dice = (i: number, s: number): number => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
export const canvas = (w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] => { const e = document.createElement('canvas'); e.width = Math.ceil(w); e.height = Math.ceil(h); return [e, e.getContext('2d')!]; };

// ---------------------------------------------------------------- letters
interface Letter { s: string; x: number; y: number; r: number; k: number }
export interface Laid { list: Letter[]; size: number; w: number; h: number }
export interface Room { wide: number; high: number; sizes: readonly number[]; /** Distance of the lines, in sizes. */ gap?: number; left?: boolean; /** Whose letters. */ font?: 'hand' | 'body'; seed?: number; /** How unsteady the hand is. */ shake?: number; /** Upright window bars in front of it: a finger jumps over them, so no letter ever stands behind one. */ bars?: readonly (readonly [number, number])[]; /** From where to where the glass can be seen at this height. */ clear?: (y: number) => readonly [number, number]; /** The middle of each row, when they do not simply follow each other. */ rows?: (n: number, size: number) => P2[] }
/** One row on a window. It moves a little to the side, or leaves a gap where a bar is, rather between two words than inside of one. Gives the place of every letter, and how much of the row does not fit. */
function hop(all: readonly { s: string; x: number; w: number }[], from: number, [a0, a1]: readonly [number, number], bars: NonNullable<Room['bars']>): [at: number[], over: number] {
  let at: number[] = [], over = 0, least = Infinity; const mid = from + (all.at(-1)!.x + all.at(-1)!.w) / 2; for (let d = -80; d <= 80; d += 4) {
    let push = 0, pain = 0; const p = all.map((q, i) => { for (const [x0, x1] of bars) { const l = from + d + push + q.x + q.w * 0.08; if (l + q.w * 0.8 > x0 + 3 && l < x1 - 3) { const j = x1 - l + 1; push += j; pain += i && q.x - all[i - 1].x - all[i - 1].w > 2 ? j * 0.25 : j; } } return from + d + push + q.x; }), end = p.at(-1)! + all.at(-1)!.w, out = Math.max(0, a0 - p[0]) + Math.max(0, end - a1), cost = pain + out * 9 + Math.abs((p[0] + end) / 2 - mid) * 0.35;
    if (cost < least) { least = cost; at = p; over = out; }
  } return [at, over];
}
/** Puts a text into lines that fit, as big as possible, and shakes every letter a little: a finger is not a printer. Everything counts from the upper left corner of the block. */
export function lay(text: string, o: Room): Laid {
  const [, c] = canvas(2, 2), lang = getLang(), gap = o.gap ?? 1, seed = o.seed ?? 1, q = o.shake ?? 1, list = words(text, lang); let out: Laid = { list: [], size: 0, w: 0, h: 0 }, over = 0;
  for (const size of o.sizes) {
    c.font = `${size}px ${face(o.font ?? 'hand')}`; const long = (s: string): number => c.measureText(s).width, rows: { s: string; x: number }[][] = [[]], ends = [0]; let at = 0; const next = (): void => { rows.push([]); ends.push(0); at = 0; }, put = (s: string, l: number): void => { rows.at(-1)!.push({ s, x: at }); at += l; ends[rows.length - 1] = at; };
    if (spaceless(lang)) { let x = 0; const p = list.map((w) => { const l = long(w.s), r = { s: w.s, x, w: l }; x += l; return r; }), cut = new Set(fold(p, o.wide)); p.forEach((a, i) => { if (a.s.trim()) put(a.s, a.w); else at += a.w; if (cut.has(i)) next(); }); }
    else for (const w of list) { const l = long(w.space ? ' ' : w.s); if (w.space) { if (at) at += l; continue; } if (at + l > o.wide && at) next(); put(w.s, l); }
    const mids = o.rows?.(rows.length, size), w = Math.max(...ends); out = { list: [], size, w: mids ? o.wide : w, h: rows.length * size * gap }; over = 0;
    rows.forEach((r, j) => {
      const all = r.flatMap((p) => { const l = [...p.s]; return l.map((s, i) => ({ s, x: p.x + long(l.slice(0, i).join('')), w: long(s) })); }), from = mids ? mids[j][0] - ends[j] / 2 : o.left ? 0 : (w - ends[j]) / 2; let at: number[] | null = null;
      if (o.bars && mids && all.length) { const [p, n] = hop(all, from, o.clear?.(mids[j][1]) ?? [0, o.wide], o.bars); at = p; over = Math.max(over, n); }
      all.forEach((a, n) => { const k = out.list.length; out.list.push({ s: a.s, x: at ? at[n] : from + a.x, y: (mids ? mids[j][1] + size * 0.3 : (j + 0.76) * size * gap) + q * size * (0.03 * Math.sin(n * 0.55 + j * 2 + seed) + 0.03 * (dice(k, seed) - 0.5)), r: q * 0.08 * (dice(k, seed + 3) - 0.5), k: 1 + q * 0.1 * (dice(k, seed + 5) - 0.5) }); });
    });
    if (out.h <= o.high && Math.max(...ends) <= o.wide && over < 2) break;
  }
  return out;
}
/** Several rules in one line of the script: on the bill every number begins a row of its own. In her report a number is only a number. */
function page(text: string, o: Room, on: Spot = 'bill'): Laid {
  if (on !== 'bill') return lay(text, o); const out: Laid = { list: [], size: o.sizes[0], w: 0, h: 0 }; for (const part of text.split(/(?<=[\s。])(?=\d+\.\s|その\d|[一二三四五六七八]、)/)) { const l = lay(part, o); for (const q of l.list) out.list.push({ ...q, y: q.y + out.h }); out.h += l.h; out.w = Math.max(out.w, l.w); } return out;
}

// ---------------------------------------------------------------- what she writes on
/** Wing dust, wiped on with a dry hand: pale gray gold, and the wood shows through it. */
function film(c: CanvasRenderingContext2D, w: number, h: number, seed: number): void {
  const rows = Math.max(3, Math.round(h / 40)); for (let q = 0; q < 2; q++) for (let i = 0; i < rows; i++) {
    const n = i + q * 20, v = (i + 0.5 + q * 0.4) / (rows + 0.4), y = h * (0.07 + 0.86 * v), full = Math.sin(Math.PI * clamp(0.12 + 0.76 * v)) ** 0.4, a = w * (0.5 - 0.48 * full) + 70 * dice(n, seed), b = w * (0.5 + 0.48 * full) - 70 * dice(n, seed + 1), t = (h / rows) * (0.8 + 0.34 * dice(n, seed + 2)), m = lerp(a, b, 0.35 + 0.3 * dice(n, seed + 4));
    stroke(c, [[a, y + 5, t * 0.14], [lerp(a, m, 0.4), y - 3, t * 0.86], [m, y + 3 * Math.sin(n), t], [lerp(m, b, 0.65), y, t * 0.8], [b, y + 8 * (dice(n, 8) - 0.5), t * 0.1]] as P3[], q ? 'rgba(226,216,176,.5)' : 'rgba(196,184,146,.72)', 2.6, n + seed);
  }
  c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 16; i++) { const x = w * dice(i, seed + 11), y = h * (0.06 + 0.88 * dice(i, seed + 12)), l = 60 + 190 * dice(i, seed + 13); stroke(c, [[x, y, 0.4], [x + l * 0.5, y + 4 * (dice(i, 3) - 0.5), 1.2 + 2 * dice(i, 4)], [x + l, y, 0.3]], 'rgba(0,0,0,.42)', 0.8, i); }
  c.globalCompositeOperation = 'source-over'; const n = Math.round((w + h) / 6); for (let i = 0; i < n; i++) { const a = dice(i, seed + 20) * Math.PI * 2, q = 0.82 + 0.3 * dice(i, seed + 21), x = w / 2 + Math.cos(a) * w * 0.47 * q, y = h / 2 + Math.sin(a) * h * 0.46 * q, r = 0.8 + 2.4 * dice(i, seed + 22) ** 2; c.fillStyle = i % 4 ? 'rgba(222,210,166,.7)' : 'rgba(255,246,214,.9)'; c.beginPath(); c.ellipse(x, y, r * 1.3, r, 0, 0, 7); c.fill(); }
}
/** The notebook from your table, open at a clean page: ruled, a little warped, held together by a wire at its far side. */
function book(c: CanvasRenderingContext2D, w: number, h: number, line: number): void {
  const L = 22, R = w - 26, T = 34, B = h - 20, edge = (x0: number, y0: number, x1: number, y1: number, s: number, t: number): void => { const n = 6; stroke(c, Array.from({ length: n + 1 }, (_, i) => [lerp(x0, x1, i / n) + 3 * (dice(i, s) - 0.5), lerp(y0, y1, i / n) + 4 * (dice(i, s + 1) - 0.5), t * (0.7 + 0.6 * dice(i, s + 2))] as P3), INK, 0.7, s); };
  c.fillStyle = '#07050b'; c.beginPath(); c.moveTo(L - 6, T + 8); c.lineTo(R + 16, T + 14); c.lineTo(R + 20, B + 14); c.lineTo(L + 2, B + 12); c.fill(); c.fillStyle = '#c9b796'; c.beginPath(); c.moveTo(L, T + 8); c.lineTo(R + 9, T + 6); c.lineTo(R + 11, B + 6); c.lineTo(L + 4, B + 5); c.fill();
  c.fillStyle = '#f3e6c8'; c.beginPath(); c.moveTo(L, T); c.lineTo(R, T - 2); c.quadraticCurveTo(R + 5, h / 2, R + 1, B - 12); c.lineTo(R - 34, B); c.lineTo(L - 2, B - 3); c.fill(); c.fillStyle = '#dcc7a0'; c.beginPath(); c.moveTo(R + 1, B - 12); c.lineTo(R - 34, B); c.lineTo(R - 26, B - 24); c.fill(); // the corner that has been turned too often
  for (let y = T + 94, i = 0; y < B - 8; y += line, i++) stroke(c, Array.from({ length: 7 }, (_, k) => [lerp(L + 8, R - 8, k / 6), y + 2 * (dice(k, i) - 0.5), 1.2 + 1.6 * dice(k, i + 4)] as P3), 'rgba(120,98,150,.5)', 0.8, i); stroke(c, [[L + 74, T + 8, 1.4], [L + 76, h / 2, 2.6], [L + 73, B - 8, 1.4]], 'rgba(217,85,143,.55)', 0.8, 3);
  edge(L, T, R, T - 2, 1, 7); edge(L, T, L - 2, B - 3, 4, 8); edge(R, T - 2, R + 1, B - 12, 7, 6); edge(L - 2, B - 3, R - 34, B, 9, 8); edge(R - 34, B, R + 1, B - 12, 12, 6); edge(R - 34, B, R - 26, B - 24, 14, 3); edge(R - 26, B - 24, R + 1, B - 12, 15, 3);
  for (let x = L + 26, i = 0; x < R - 16; x += 38, i++) { c.fillStyle = INK; c.beginPath(); c.ellipse(x, T + 15, 6, 5, 0, 0, 7); c.fill(); stroke(c, [[x, T + 14, 5], [x - 8, T - 4, 7.5], [x + 1, T - 22, 7], [x + 9, T - 8, 5]], INK, 0.4, i); stroke(c, [[x - 1, T + 9, 1.4], [x - 7, T - 5, 2.8], [x + 1, T - 19, 2.2]], '#cfc6dc', 0.3, i + 50); }
}
/** One square of toilet paper: thin, soft, torn off along the dots. */
function square(c: CanvasRenderingContext2D, w: number, h: number): void {
  const m = 26, tooth = (x: number, i: number, y: number): P2 => [x, y + (i % 2 ? 5 : -4) + 3 * dice(i, 4)], n = Math.round((w - 2 * m) / 15), up = Array.from({ length: n + 1 }, (_, i) => tooth(lerp(m, w - m, i / n), i, m)), low = Array.from({ length: n + 1 }, (_, i) => tooth(lerp(w - m + 4, m - 5, i / n), i, h - m)), path = (dx: number, dy: number): void => { c.beginPath(); [...up, [w - m + 6, h * 0.45] as P2, ...low, [m - 6, h * 0.55] as P2].forEach(([x, y], i) => (i ? c.lineTo(x + dx, y + dy) : c.moveTo(x + dx, y + dy))); c.closePath(); };
  path(9, 12); c.fillStyle = 'rgba(7,5,11,.62)'; c.fill(); path(0, 0); c.fillStyle = '#f6eee2'; c.fill(); c.save(); c.clip(); for (let j = 0; j < 9; j++) for (let i = 0; i < 12; i++) { const x = m + 20 + i * ((w - 2 * m) / 12) + (j % 2) * 20, y = m + 20 + j * ((h - 2 * m) / 9); stroke(c, [[x - 5, y + 2, 0.6], [x, y - 2, 2], [x + 6, y + 1, 0.6]], 'rgba(176,160,176,.42)', 0.4, i + j * 12); } for (const [x, a] of [[0.3, 0.34], [0.74, 0.26]]) stroke(c, [[w * x, m, 1], [w * x + 12, h * 0.4, 9], [w * x - 6, h - m, 1]], `rgba(196,180,196,${a})`, 1.5, x * 10); c.restore();
  for (const l of [up, low]) stroke(c, l.filter((_, i) => i % 3 === 0).map(([x, y], i) => [x, y, 2.4 + 2.6 * dice(i, 7)] as P3), INK, 0.9, 3); stroke(c, [[w - m, m, 3], [w - m + 6, h * 0.45, 6], [w - m + 4, h - m, 3]], INK, 0.8, 5); stroke(c, [[m, m, 3], [m - 6, h * 0.55, 6], [m - 5, h - m, 3]], INK, 0.8, 6);
}

/** Through the dust: a finger pushes a small bright bank to both sides and leaves bare wood. */
function plough(c: CanvasRenderingContext2D, l: Letter, x: number, y: number, size: number): void {
  c.save(); c.translate(x + l.x, y + l.y); c.rotate(l.r); c.scale(l.k, l.k); c.font = `${size}px ${face('hand')}`; c.lineJoin = c.lineCap = 'round'; const fat = size * (0.045 + thick());
  c.strokeStyle = 'rgba(255,248,220,.72)'; c.lineWidth = fat + size * 0.1; c.strokeText(l.s, 1.5, 3); c.globalCompositeOperation = 'destination-out'; c.strokeStyle = c.fillStyle = '#000'; c.lineWidth = fat; c.fillText(l.s, 0, 0); c.strokeText(l.s, 0, 0);
  c.globalCompositeOperation = 'source-over'; c.strokeStyle = c.fillStyle = 'rgba(16,8,24,.62)'; c.fillText(l.s, 0, 0); c.strokeText(l.s, 0, 0); c.restore();
}
/** Moth dust on the outside of a window: pale letters with a dark breath around them, so that they can be read in front of any sky. Some of it did not stick. */
function dab(c: CanvasRenderingContext2D, l: Letter, x: number, y: number, size: number): void {
  c.save(); c.translate(x + l.x, y + l.y); c.rotate(l.r); c.scale(l.k, l.k); c.font = `${size}px ${face('hand')}`; c.lineJoin = c.lineCap = 'round'; c.strokeStyle = 'rgba(16,12,38,.62)'; c.lineWidth = size * (0.15 + thick()); c.strokeText(l.s, 0, 2); c.fillStyle = c.strokeStyle = '#ece4bd'; c.lineWidth = size * (0.03 + thick()); c.fillText(l.s, 0, 0); c.strokeText(l.s, 0, 0);
  const n = Math.round(l.x * 7 + l.y); for (let i = 0; i < 9; i++) { const a = size * (dice(i, n) * 0.7 - 0.05), b = -size * dice(i, n + 1) * 0.62; stroke(c, [[a, b, 0.4], [a + 6, b - 5, 1.7], [a + 13, b - 9, 0.4]], 'rgba(74,72,96,.6)', 0.6, i); } c.fillStyle = 'rgba(236,228,189,.7)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(size * dice(i, n + 3) * 0.7, size * (0.1 + 0.6 * dice(i, n + 4) ** 2), 0.8 + 1.8 * dice(i, n + 5), 0, 7); c.fill(); } c.restore();
}
/** With a finger through the fog on a cold window: the night shows through, and what was wiped off collects at the lower end and runs. */
function wipe(c: CanvasRenderingContext2D, l: Letter, x: number, y: number, size: number): void {
  c.save(); c.translate(x + l.x, y + l.y); c.rotate(l.r); c.scale(l.k, l.k); c.font = `${size}px ${face('hand')}`; c.lineJoin = c.lineCap = 'round'; const fat = size * (0.035 + thick()); c.strokeStyle = 'rgba(246,249,255,.6)'; c.lineWidth = fat + size * 0.08; c.strokeText(l.s, 0, 1.5); c.globalCompositeOperation = 'destination-out'; c.strokeStyle = c.fillStyle = '#000'; c.lineWidth = fat; c.fillText(l.s, 0, 0); c.strokeText(l.s, 0, 0);
  c.globalCompositeOperation = 'source-over'; c.strokeStyle = c.fillStyle = 'rgba(26,18,60,.9)'; c.fillText(l.s, 0, 0); c.strokeText(l.s, 0, 0); const n = Math.round(l.x * 3 + l.y); if (dice(n, 2) > 0.8 && /[\p{L}]/u.test(l.s)) { const a = size * 0.24, d = size * (0.3 + 0.5 * dice(n, 3)); stroke(c, [[a, 0, 2], [a + 1, d * 0.6, 4], [a, d, 6]], 'rgba(26,18,60,.75)', 0.4, n); stroke(c, [[a, d - 3, 5], [a, d + 5, 7]], 'rgba(240,245,255,.9)', 0.3, n); } c.restore();
}
/** With a pencil or a pen, on paper. Lying on the table, a page looks lower than it is: `tall` letters stay easy to read there. */
function ink(c: CanvasRenderingContext2D, l: Letter, x: number, y: number, size: number, color: string, tall = 1): void {
  c.save(); c.translate(x + l.x, y + l.y); c.rotate(l.r); c.scale(l.k, l.k * tall); c.font = `${size}px ${face('hand')}`; c.lineJoin = 'round'; c.fillStyle = c.strokeStyle = color; c.fillText(l.s, 0, 0); c.lineWidth = size * (0.012 + thick()); c.strokeText(l.s, 0, 0); c.restore();
}

/** Your own handwriting, with the pencil she has lent you. */
function yours(c: CanvasRenderingContext2D, l: Letter, x: number, y: number, size: number): void { c.save(); c.translate(x + l.x, y + l.y); c.rotate(l.r); c.scale(l.k, l.k); c.font = `${size}px ${face('body')}`; c.fillStyle = 'rgba(62,54,92,.92)'; c.fillText(l.s, 0, 0); c.fillStyle = 'rgba(62,54,92,.5)'; c.fillText(l.s, 1.2, 0.8); c.restore(); }

type Pen = (c: CanvasRenderingContext2D, l: Letter, x: number, y: number, size: number) => void;
/** What each thing is: how big its picture is, how much room for letters it has, how it is made, what writes on it, and where it lies (the middle, on the table). */
interface Kind { size: (l: Laid) => [number, number]; room: (seed: number, mirrored: boolean) => Room; paint: (c: CanvasRenderingContext2D, w: number, h: number, seed: number) => void; pen: Pen; at: [number, number, number]; /** Where the text begins, when it does not stand in the middle. */ from?: [number, number] }
/** The panes in the picture of the window (world.ts, GLASS), its two upright bars, and the rows above and below the one that lies across. The moon needs the upper half for itself, as long as there are not too many words. */
export const PANES = { w: 562, h: 640 } as const; const BARS = [[136, 160], [349, 373]] as const, RULE = 78;
const across = (mirrored: boolean) => (n: number, size: number): P2[] => { const low = Math.min(n, size * 3.1 < 300 ? 3 : 2), up = n - low, x = (v: number): number => (mirrored ? PANES.w - v : v); return [...Array.from({ length: up }, (_, i): P2 => [x(261), 292 - (up - 1 - i) * size * 1.02 - size * 0.2]), ...Array.from({ length: low }, (_, i): P2 => [x(281), 344 + size * 0.46 + (270 - low * size * 1.02) * 0.4 + i * size * 1.02])]; };
const pane = (sizes: readonly number[]) => (seed: number, mirrored: boolean): Room => ({ wide: 474, high: 560, sizes, gap: 1.02, seed, rows: across(mirrored), bars: BARS.map(([a, b]) => (mirrored ? [PANES.w - b, PANES.w - a] : [a, b])), clear: (y) => { const a = 14, b = y < 318 ? 508 : 548; /* the cupboard covers a corner */ return mirrored ? [PANES.w - b, PANES.w - a] : [a, b]; } });
/** The bill, in stage pixels: how big, where its first row begins, how much of it can be written on. Number four has its number in her hand and the rest in yours. */
const BILL = { w: 520, h: 484, x: 40, wide: 440, size: 43, gap: 5, yours: 48 } as const;
/** Where the first row stands on it, and how much of the paper can be written on: the roll itself lies across the top of the strip. */
const ROOF = { bill: { y: 52, high: 392 }, roll: { y: 96, high: 344 } } as const;
const KIND: Record<Spot, Kind> = {
  table: { size: (l) => [Math.max(l.w, 470) + 230, Math.max(l.h, 150) + 84], room: (seed) => ({ wide: 860, high: 262, sizes: [190, 150, 124, 108, 94, 82, 72, 64, 58], gap: 0.98, seed }), paint: film, pen: plough, at: [1010, 172, -0.012] },
  book: { size: () => [1200, 396], room: (seed) => ({ wide: 1040, high: 84, sizes: spaceless(getLang()) ? [62, 57, 52, 47, 43] /* a Chinese sign fills its whole square: any bigger, and two rows touch */ : [78, 72, 66, 60, 54, 48, 43], gap: 1.05, left: true, seed, shake: 0.6 }), paint: (c, w, h) => book(c, w, h, RULE), pen: (...a) => ink(...a, '#2a1240', 1.24), at: [960, 206, 0.012], from: [112, 72] },
  square: { size: () => [700, 470], room: (seed) => ({ wide: 570, high: 350, sizes: [96, 84, 74, 66, 58, 50], gap: 1.04, left: true, seed, shake: 0.8 }), paint: square, pen: (...a) => ink(...a, '#2a1240'), at: [960, 190, -0.05] },
  glass: { size: () => [PANES.w * 1.5, PANES.h * 1.5], room: pane([92, 84, 78, 72, 66, 60, 54]), paint: () => {}, pen: dab, at: [0, 0, 0] },
  fog: { size: () => [PANES.w * 1.5, PANES.h * 1.5], room: pane([86, 80, 74, 68, 62, 56, 50]), paint: () => {}, pen: wipe, at: [0, 0, 0] },
  bill: { size: () => [BILL.w * 1.5, BILL.h * 1.5], room: (seed) => ({ wide: BILL.wide, high: 1e4, sizes: [BILL.size], gap: 1.06, left: true, seed, shake: 0.8 }), paint: bill, pen: (...a) => ink(...a, '#2a1240'), at: [304, 616, -0.03] },
  roll: { size: () => [BILL.w * 1.5, BILL.h * 1.5], room: (seed) => ({ wide: BILL.wide, high: 1e4, sizes: [BILL.size], gap: 1.06, left: true, seed, shake: 0.9 }), paint: roll, pen: (...a) => ink(...a, '#2a1240'), at: [306, 616, 0.02] },
  note: { size: () => [500 * 1.5, 440 * 1.5], room: (seed) => ({ wide: 292, high: 226, sizes: [64, 58, 52, 47, 43], gap: 1.02, seed, shake: 0.8 }), paint: door, pen: (...a) => ink(...a, '#2a1240'), at: [312, 630, -0.02] },
};
/** A line on its thing. In the notebook one ruled line is enough for most of them. A longer one takes two, as big as they get, instead of shrinking. */
const fit = (on: Spot, text: string, seed: number, mirrored: boolean): Laid => { const r = KIND[on].room(seed, mirrored), l = lay(text, r); return on === 'book' && l.h > r.high ? lay(text, { ...r, high: 140 }) : l; };
const upright = (on: Spot): boolean => on === 'glass' || on === 'fog', grows = (on: Spot): boolean => on === 'bill' || on === 'roll', held = (on: Spot): boolean => grows(on) || on === 'note';
/** Three places, and in each of them one thing at a time: the table, the window, the air beside her. */
const place3 = (on: Spot): number => (upright(on) ? 1 : held(on) ? 2 : 0);
/** The words in quotation marks. They are the ones that somebody has written down somewhere. */
export const quoted = (s: string): string => /["“”«»「『]([^"“”«»「」『』]+)["“”«»」』]/.exec(s)?.[1] ?? '';

type Rule = NonNullable<Kept['lines']>[number];
interface Slate { on: Spot; /** On the bill and the roll: how many lines are older than this one, whether you write it, and how many of your letters are there already. */ upto?: number; you?: boolean; auto?: number; c: HTMLCanvasElement; tex: Tex; mesh: Mesh; say: () => string; laid: Laid; above: readonly T[]; mirrored: boolean; seed: number; /** Where the text starts on the picture. */ x: number; y: number; shown: number; alpha: number; to: number; /** Where its middle lies on the table, how it is turned, how big it is. */ px: number; py: number; r: number; k: number; /** How far a hand has wiped over it, in its own pixels. */ clean?: number; /** Nobody wipes this. */ stays?: T; /** It comes to light when the hand has gone over it. */ under?: boolean; /** A drawing instead of words. */ art?: Doodle }
/** Where an older line goes when a new one needs the middle: beside her arms, left and right. */
const OLD = [{ px: 1716, py: 176, r: 0.12 }, { px: 226, py: 262, r: -0.11 }, { px: 1694, py: 338, r: -0.06 }, { px: 268, py: 420, r: 0.08 }] as const;
const NONE: Laid = { list: [], size: 60, w: 0, h: 0 };
/** Nothing stands on it yet. */
const empty = (s: Slate): boolean => !s.laid.list.length && !s.art;
const still = (): string => '';

export class Slates {
  private list: Slate[] = []; private now: Slate | null = null; private line: Typed | null = null; private seed = 3; private breath: HTMLCanvasElement | null = null;
  /** The end of the last letter on the stage, while she is writing: her finger is there. `up`: just now she looks at you, and not at it. */ nib: { x: number; y: number; up?: boolean } | null = null;
  constructor(private g: Gfx) { onLang(() => { for (const s of this.list) this.again(s); }); }
  /** What stands on the bill, or on the roll, tonight. */ rules: Rule[] = [];
  /** Something to write on lies in the middle of the table. */
  get open(): boolean { return this.list.some((s) => s.to === 1 && !place3(s.on) && !s.stays); }
  /** The line on the page belongs to a thing in the room just now. */ get taken(): Spot | null { return this.line ? (this.now?.on ?? null) : null; }
  /** There is something to read on the window. */
  get window(): boolean { return this.list.some((s) => s.to > 0 && upright(s.on)); }

  /** An empty patch of dust, a clean page, a square of paper. `above`: lines that stand there already. */
  blank(on: Spot, above: readonly T[] = []): void { if (!this.list.some((s) => s.on === on && s.to === 1 && (grows(on) || empty(s)))) { this.aside(on); this.list.push(this.make(on, NONE, still, above)); } }
  /** From now on this line is written on something. Call it right after the line was put up. `say` is the text in the language of the moment. */
  write(on: Spot, line: Typed, say: () => string, o: { above?: readonly T[]; mirrored?: boolean; write?: T; v?: Record<string, string | number> } = {}): void {
    this.free(); if (grows(on)) { if (o.write) this.rules.push({ t: o.write, ...(o.v && /\{\w/.test(o.write.en) ? { v: o.v } : {}) }); const a = this.swap(on), s = this.make(on, page(line.text, KIND[on].room(this.seed, false), on), say, [], false, this.rules.length - 1); s.alpha = a; this.list.push(s); this.now = s; this.line = line; line.el.classList.add('slated'); return; }
    this.seed = (this.seed % 90) + 7; const k = KIND[on], laid = fit(on, line.text, this.seed, !!o.mirrored); let s = this.list.find((x) => x.on === on && x.to === 1 && empty(x) && x.c.width >= k.size(laid)[0]);
    if (s) { s.say = say; s.laid = laid; this.start(s); } else { this.aside(on); this.list.push((s = this.make(on, laid, say, o.above ?? [], !!o.mirrored))); } this.now = s; this.line = line; line.el.classList.add('slated'); if (o.mirrored) line.el.classList.add('slowly');
  }
  /** One small word in the dust, while somebody else is talking. */
  word(t: T): void { this.aside('table'); const say = (): string => tr(t), s = this.make('table', lay(say(), { wide: 420, high: 130, sizes: [84, 72, 62], seed: 23 }), say); s.auto = 0; this.list.push(s); }
  /** A drawing in the dust. The lamp goes onto the picture that is there already. */
  sketch(x: Sketch): void {
    let s = this.list.find((q) => q.art && q.to === 1); if (!s) { this.aside('table'); const [ground, c] = canvas(PATCH.w, PATCH.h); film(c, PATCH.w, PATCH.h, 17); s = this.make('table', { ...NONE, w: PATCH.w - 230, h: PATCH.h - 84 }, still); Object.assign(s, { px: 960, py: 176, art: new Doodle(ground) }); this.bend(s); this.list.push(s); } s.art!.add(x);
  }
  /** The line is over, she has to finish her drawing. */
  hurry(): void { for (const s of this.list) s.art?.hurry(); }
  /** Something that is there at once, and that nobody wipes away: the word she missed. */
  leave(text: T, wiping = false): void { this.list = this.list.filter((x) => { if (x.stays) this.g.free(x.tex); return !x.stays; }); const say = (): string => quoted(tr(text)), laid = lay(say(), { wide: 420, high: 130, sizes: [118, 100, 86, 74, 62], seed: 41 }); if (!laid.list.length) return; const s = this.make('table', laid, say); Object.assign(s, { px: 1800, py: 214, r: 0.07, k: 0.8, stays: text, ...(wiping ? { under: true, to: 0 } : {}) }); this.bend(s); this.fill(s); this.list.push(s); }
  /** A paper is held up beside her. */ get beside(): boolean { return this.list.some((s) => held(s.on) && s.to === 1); }
  /** Her inner voice and the printed rules stand at the same place: the paper goes down for them. */
  lower(): void { for (const s of this.list) if (held(s.on) && s.to) this.away(s.on); }
  up(on: Spot): boolean { return this.list.some((s) => s.on === on && s.to === 1); }
  get left(): T | null { return this.list.find((s) => s.stays)?.stays ?? null; }
  /** The word that nobody wiped away makes room: in the evening it lies at least this far to the right, where the narrator's box does not cover half of it, and in the endings it is gone (null), because other things stand on that side of the table. The next night puts it back. */
  budge(x: number | null): void { for (const s of this.list) if (s.stays) { if (x === null) s.to = 0; else if (s.px < x) { s.px = x; this.bend(s); } } }
  /** What lay in the middle makes room. Dust with words in it goes to the side of the table, an empty patch is used up. */
  aside(on?: Spot): void { let i = 0; for (const o of [...this.list].reverse()) { if (o.stays || o.clean !== undefined) continue; if (o.on !== 'table') { if (!on || o.on === on || place3(on) === place3(o.on)) o.to = 0; continue; } const p = OLD[i]; if (!p || empty(o)) { o.to = 0; continue; } i++; o.art?.finish(); if (o.px === p.px && o.py === p.py) continue; Object.assign(o, p, { k: Math.min(0.6, 470 / o.c.width), alpha: 0, to: 0.66 }); this.bend(o); } if (!on || this.now?.to !== 1) this.free(); }
  /** One kind of thing is taken away. */
  away(on: Spot): void { for (const s of this.list) if (s.on === on && !s.stays) s.to = 0; if (this.now?.on === on) this.free(); }

  /** Number four is yours. null = it is still blank, a text = you write it, sign by sign. `twice` = she underlines what was written last. */
  four(t: T | null): void { const R = this.rules, i = R.length - 1; if (t && R[i] && !R[i].t) R[i] = { t, you: true }; else R.push(t ? { t, you: true } : { t: null }); this.renew(!!t); }
  twice(): void { const r = this.rules.at(-1); if (r) r.twice = true; this.renew(false); }
  /** The bill once more, with what stands on it now. */
  private renew(typed: boolean): void { const a = this.swap('bill'); this.free(); const n = this.rules.length, r = this.rules[n - 1], s = typed && r.t ? this.make('bill', this.mine(r.t), () => tr(r.t!), [], false, n - 1, true) : this.make('bill', NONE, still, [], false, n); s.alpha = a; this.list.push(s); }
  /** The same paper with something new on it: it does not go away and come back, it only twitches. */
  private swap(on: Spot): number { const o = this.list.find((s) => s.on === on && s.to === 1); this.aside(on); if (!o) return 0; this.list = this.list.filter((s) => s !== o); this.g.free(o.tex); return Math.min(o.alpha, 0.95); }
  private mine(t: T): Laid { const l = lay(tr(t), { ...KIND.bill.room(this.seed, false), wide: BILL.wide - BILL.yours, font: 'body', shake: 0.5, sizes: [BILL.size - 5] }); for (const q of l.list) q.x += BILL.yours; return l; }
  /** The older rules, from the top. When there is no room left for the newest one, the paper is pulled up, and the first rules disappear behind its fold. */
  private older(s: Slate): void {
    let y = 0; const c = s.c.getContext('2d')!, G = BILL.gap, T = ROOF[s.on as keyof typeof ROOF], rows = this.rules.slice(0, s.upto).map((r, i) => { const l = r.you ? this.mine(r.t!) : page(r.t ? tr(r.t, r.v) : '4.', KIND.bill.room(9 + i * 5, false), s.on), q = { r, l, y }; y += l.h + G; return q; }), up = Math.max(0, y + s.laid.h - T.high); s.x = BILL.x; s.y = T.y + y - up; c.save(); c.scale(1.5, 1.5);
    const four = (at: number): void => { for (const q of page('4.', KIND.bill.room(29, false)).list) ink(c, q, BILL.x, at, BILL.size, '#2a1240'); };
    for (const { r, l, y: y0 } of rows) { const at = T.y + y0 - up, row = l.size * 1.06; /* whole rows only: no row loses its head under the fold */ for (const q of l.list) if (at + (Math.round(q.y / row - 0.76) + 0.76) * row > T.y + row * 0.6) (r.you ? yours : (KIND.bill.pen as typeof yours))(c, q, BILL.x, at, l.size); if (r.you) four(at); else if (!r.t) stroke(c, [[BILL.x + 52, at + row * 0.8, 2], [BILL.x + 200, at + row * 0.83, 3], [BILL.x + 410, at + row * 0.78, 1.6]], '#2a1240', 0.8, 5); if (r.twice) for (const d of [0, 9]) stroke(c, [[BILL.x + 46, at + l.h + 1 + d, 2.4], [BILL.x + 46 + l.w * 0.5, at + l.h - 2 + d, 5], [BILL.x + 58 + l.w, at + l.h + 2 + d, 2]], '#d9558f', 0.9, 6 + d); }
    if (s.you) four(s.y); c.restore();
  }
  private make(on: Spot, laid: Laid, say: () => string, above: readonly T[] = [], mirrored = false, upto?: number, you?: boolean): Slate {
    const K = KIND[on], [w, h] = K.size(laid), [c, x] = canvas(w, h), [px, py, r] = K.at; const s: Slate = { on, c, tex: this.g.tex(c), mesh: new Mesh(w, h, 10, 6), say, laid, above, mirrored, seed: this.seed, x: 0, y: 0, shown: 0, alpha: 0, to: 1, px, py, r, k: 1, ...(grows(on) ? { upto: upto ?? this.rules.length, you, ...(you ? { auto: 0 } : {}) } : {}) }; this.start(s); K.paint(x, w, h, this.seed); if (grows(on)) this.older(s); if (on === 'fog') this.mist(s); this.write0(s); this.bend(s); this.g.update(s.tex, c); return s;
  }
  private start(s: Slate): void { const f = KIND[s.on].from; if (held(s.on)) { s.x = (s.c.width / 1.5 - s.laid.w) / 2 + 8; s.y = (s.c.height / 1.5 - s.laid.h) / 2 + 16; return; } s.x = f ? f[0] : upright(s.on) ? 0 : (s.c.width - s.laid.w) / 2; s.y = f ? f[1] + s.above.length * RULE : upright(s.on) ? 0 : (s.c.height - s.laid.h) / 2; }
  /** The older lines on a page. */
  private write0(s: Slate): void { const c = s.c.getContext('2d')!, K = KIND[s.on]; s.above.forEach((t, i) => { const l = lay(tr(t), K.room(s.seed + 3 + i, false)); for (const q of l.list) ink(c, q, s.x, K.from![1] + i * RULE, l.size, 'rgba(74,58,104,.78)', 1.24); }); }
  /** The fog is an old drawing: her breath on the window, from the ending in which she says good night there. */
  private mist(s: Slate): void { const put = (b: HTMLCanvasElement): void => { const c = s.c.getContext('2d')!; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'destination-over'; c.globalAlpha = 0.9; const top = Math.min(...s.laid.list.map((l) => l.y), 420) * 1.5 - 150; c.drawImage(b, -0.09 * s.c.width, top, 1.18 * s.c.width, 1.03 * s.c.height - top); c.restore(); this.g.update(s.tex, s.c); }; if (this.breath) put(this.breath); else void Promise.all([import('./ending/bed.ts'), import('./ending/stage.ts'), import('../ui/scrap.ts')]).then(([b, st, sc]) => st.bake(sc.data(b.breath()), b.FGW, b.FGH)).then((b) => { this.breath = b; if (this.list.includes(s)) { const n = s.shown; put(b); s.c.getContext('2d')!.globalCompositeOperation = 'source-over'; s.shown = 0; this.letters(s, n); this.g.update(s.tex, s.c); } }).catch(() => {}); }
  /** The same line in another language: somebody has opened the options. */
  private again(s: Slate): void { if (s.art) return; const o = { px: s.px, py: s.py, r: s.r, k: s.k, alpha: s.alpha, to: s.to, stays: s.stays, clean: s.clean }, K = KIND[s.on], text = s.say(), laid = grows(s.on) ? (s.you ? this.mine(this.rules[s.upto!].t!) : text ? page(text, K.room(s.seed, false), s.on) : NONE) : !text ? NONE : s.stays ? lay(text, { wide: 420, high: 130, sizes: [118, 100, 86, 74, 62], seed: 41 }) : fit(s.on, text, s.seed, s.mirrored), n = this.make(s.on, laid, s.say, s.above, s.mirrored, s.upto, s.you); this.g.free(s.tex); Object.assign(s, n, o); this.bend(s); this.fill(s); }
  private fill(s: Slate): void { this.letters(s, s.laid.list.length); this.g.update(s.tex, s.c); }
  private letters(s: Slate, n: number): void { const c = s.c.getContext('2d')!, z = place3(s.on) ? 1.5 : 1, pen = s.you ? yours : KIND[s.on].pen; c.save(); c.scale(z, z); for (; s.shown < n; s.shown++) pen(c, s.laid.list[s.shown], s.x, s.y, s.laid.size); c.restore(); }
  private bend(s: Slate): void { if (place3(s.on)) return; const { width: w, height: h } = s.c; s.mesh.deform((x, y, q) => { [q.x, q.y] = this.at(s, x - w / 2, y - h / 2); }); }
  private at(s: Slate, u: number, v: number): P2 { const a = Math.cos(s.r) * s.k, b = Math.sin(s.r) * s.k; return lie(s.px + u * a - v * b, s.py + u * b + v * a); }
  /** The line on the page is an ordinary one again. */
  free(): void { this.line?.el.classList.remove('slated', 'slowly', 'read'); this.line = this.now = this.nib = null; }
  clear(): void { this.free(); for (const s of this.list) this.g.free(s.tex); this.list = []; this.rules = []; }

  /** A hand wipes over the table, from one place on it to another. True when there was something. */
  rub(from: number, to: number, wide = 250): boolean {
    let any = false; for (const s of this.list) { if (s.under && Math.max(from, to) > s.px - 160) { s.under = false; s.to = 1; } if (s.on !== 'table' || s.stays || !s.to) continue; const w = s.c.width, h = s.c.height, a = (Math.min(from, to) - wide / 2 - s.px) / s.k + w / 2, b = (Math.max(from, to) + wide / 2 - s.px) / s.k + w / 2; if (b < 0 || a > w) continue; any = true; if (s.art) { s.art.finish(); s.art = undefined; } if (this.now === s) this.free(); s.clean = (s.clean ?? 0) + 1; const c = s.c.getContext('2d')!; c.globalCompositeOperation = 'destination-out'; const n = Math.ceil(h / 34); for (let i = 0; i <= n; i++) stroke(c, [[a, i * 34 + 6 * Math.sin(i + a), 30], [b, i * 34 + 6 * Math.sin(i + b), 36]], `rgba(0,0,0,${i % 3 === 1 ? 0.55 : 0.86})`, 3, i + s.clean); c.globalCompositeOperation = 'source-over'; this.g.update(s.tex, s.c); }
    return any;
  }
  /** After the hand has gone, what is left of the wiped ones fades. */
  rubbed(): void { for (const s of this.list) if (s.under) { s.under = false; s.to = 1; } else if (s.on === 'table' && !s.stays) s.to = 0; if (this.now && !this.now.to) this.free(); }

  /** `view` is the camera for the table, `room` the one for the window. */
  update(dt: number, view: Mat, room: Mat): void {
    for (const s of this.list) s.alpha = damp(s.alpha, s.to, held(s.on) ? 0.11 : s.to === 1 ? 0.07 : s.clean ? 0.5 : 0.22, dt); this.list = this.list.filter((s) => { if (s.to || s.under || s.alpha > 0.01) return true; this.g.free(s.tex); return false; });
    for (const s of this.list) if (s.auto !== undefined && s.shown < s.laid.list.length) { s.auto += dt * (s.on === 'table' ? 5 : 26); const n = Math.min(s.laid.list.length, Math.floor(s.auto)); if (n > s.shown) { this.letters(s, n); this.g.update(s.tex, s.c); } }
    for (const s of this.list) if (s.art?.step(dt)) { s.art.paint(s.c.getContext('2d')!); this.g.update(s.tex, s.c); }
    const s = this.now, l = this.line; if (s && l && l.on && l.text !== s.say()) this.free(); if (!this.now || !s || !l || !l.on) { this.nib = this.alone(view); return; } const n = l.typing ? l.el.querySelectorAll('.c.in').length : s.laid.list.length;
    if (n > s.shown) { this.letters(s, Math.min(n, s.laid.list.length)); this.g.update(s.tex, s.c); } if (s.mirrored && !l.typing) l.el.classList.add('read');
    const e = s.laid.list[Math.max(0, s.shown - 1)], up = upright(s.on), hang = held(s.on), spot = (x: number, y: number): P2 => (hang ? apply(this.stands(s, this.near), x * 1.5, y * 1.5) : up ? apply(room, s.mirrored ? PANES.w - x : x, y) : apply(view, ...this.at(s, x - s.c.width / 2, y - s.c.height / 2))) as P2; if (!e) return;
    if (!s.mirrored) { const [x, y] = spot(s.x + e.x + s.laid.size * 0.72, s.y + e.y - s.laid.size * 0.5); l.el.style.setProperty('--mx', `${Math.round(x - l.el.offsetLeft)}px`); l.el.style.setProperty('--my', `${Math.round(y - l.el.offsetTop)}px`); }
    if (l.typing && !up && !hang) { const j = 0.5 + 0.5 * Math.sin(performance.now() / 38), [nx, ny] = spot(s.x + e.x + s.laid.size * (0.18 + 0.2 * j), s.y + e.y - s.laid.size * (0.1 + 0.3 * (1 - j))); this.nib = { x: nx, y: ny }; } else this.nib = null;
  }
  /** Her finger, when it writes or draws and no line of hers is up. */
  private alone(view: Mat): Slates['nib'] {
    for (const s of this.list) { if (s.to !== 1 || s.on !== 'table') continue; const on = (x: number, y: number): P2 => apply(view, ...this.at(s, x - s.c.width / 2, y - s.c.height / 2)) as P2, q = s.art?.tip; if (q) { const [x, y] = on(q.x, q.y); return { x, y, up: q.up }; } if (s.auto !== undefined && s.shown < s.laid.list.length) { const e = s.laid.list[Math.max(0, s.shown - 1)], j = 0.5 + 0.5 * Math.sin(performance.now() / 60), [x, y] = on(s.x + e.x + s.laid.size * 0.3, s.y + e.y - s.laid.size * (0.1 + 0.3 * j)); return { x, y }; } } return null;
  }
  /** Everything that lies flat on the table. `view` is the camera for the table, `tint` its light. */
  table(view: Mat, tint: RGB, alpha: number, lit: number): void {
    // Moth dust shines a little on its own, so it can be read when the power is gone.
    const glow = tint.map((v, i) => Math.max(v, lerp([0.62, 0.66, 0.74][i], v, clamp(lit * 1.6)))) as RGB; for (const s of this.list) if (!place3(s.on) && s.alpha > 0.01) this.g.mesh(s.tex, s.mesh, view, { tint: s.on === 'table' ? glow : tint, alpha: s.alpha * alpha });
  }
  /** Where a paper stands that is held up beside her. It comes up from behind the table, and goes down there again. */
  private near: Mat = [1, 0, 0, 1, 0, 0]; private stands(s: Slate, view: Mat): Mat { const d = 1 - s.alpha; return mul(view, place(s.px - 26 * d, s.py + 540 * d, s.r - 0.09 * d, 1 / 1.5, 1 / 1.5, s.c.width / 2, s.c.height / 2)); }
  /** The papers beside her. */
  air(view: Mat, tint: RGB): void { this.near = view; for (const s of this.list) if (held(s.on) && s.alpha > 0.01) this.g.sprite(s.tex, this.stands(s, view), { tint }); }
  /** What stands on the window, between the sky and the bars. `room` has its zero in the upper left corner of the panes. */
  glass(room: Mat, day: number): void { for (const s of this.list) if (upright(s.on) && s.alpha > 0.01) this.g.sprite(s.tex, mul(room, s.mirrored ? [-1 / 1.5, 0, 0, 1 / 1.5, PANES.w, 0] : place(0, 0, 0, 1 / 1.5, 1 / 1.5)), { tint: s.on === 'fog' ? [lerp(0.56, 0.86, day), lerp(0.6, 0.86, day), lerp(0.86, 0.96, day)] : [0.86, 0.86, 0.84], alpha: s.alpha * (s.on === 'fog' ? 0.9 : 1) }); }
}
