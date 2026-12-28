import { PICTURE_IDS, type PictureId } from '../rules/pictures.ts';
import type { Gfx, Tex } from '../engine/gfx.ts';
import type { Part } from '../game/talk.ts';
import { INK, shape, stroke, type P2, type P3 } from './brush.ts';
import { STAMP, bulbCanvas, iconCanvas } from './icons.ts';
import { lips } from './face.ts';
import { bitmap, loadLips } from './load.ts';
import type { BulbId } from '../content/types.ts';

/** What can be on the front of a card. */
export type CardFace = PictureId | 'blackout';

/** Card pictures: the paper is drawn here, the little paintings on it come from public/art/cards. */
export const CW = 176, CH = 254; const K = 2;
/** Empty dots around a card. Without them the edge of a turned card would show steps. */
const AROUND = 8;
export interface CardArt { back: Tex; face: Record<CardFace, Tex>; /** A white card, a little larger than the others: the edge around the one you look at. */ edge: Tex; stamp: Record<Part, Tex>; bulbOn: Record<BulbId, Tex>; bulbOff: Tex; glow: Tex; dot: Tex; star: Tex; kiss: Tex; kissOff: Tex; bow: Tex; mask: Tex; finger: Tex | null; /** Her open hand from above, for pats on the head. */ palm: Tex | null; urls: Record<CardFace, string> }

const cv = (w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] => { const e = document.createElement('canvas'); e.width = w; e.height = h; return [e, e.getContext('2d')!]; };
/** Slightly crooked card outline with round corners. */
function outline(m: number, r: number, j: number): P2[] {
  const w = CW, h = CH, p: P2[] = []; const arc = (x: number, y: number, a: number) => { for (let i = 0; i <= 4; i++) { const t = a + (i / 4) * (Math.PI / 2); p.push([x + Math.cos(t) * r, y + Math.sin(t) * r]); } };
  arc(w - m - r, m + r, -Math.PI / 2); arc(w - m - r, h - m - r, 0); arc(m + r, h - m - r, Math.PI / 2); arc(m + r, m + r, Math.PI); return p.map(([x, y], i) => [x + Math.sin(i * 2.7) * j, y + Math.cos(i * 1.9) * j]);
}
const loop = (p: P2[], w: number): P3[] => [...p, p[0], p[1]].map(([x, y], i) => [x, y, w * (0.8 + 0.4 * Math.abs(Math.sin(i * 0.8)))]);
function base(paper: string): [HTMLCanvasElement, CanvasRenderingContext2D] { const [e, c] = cv(CW * K, CH * K); c.scale(K, K); shape(c, outline(5, 15, 0.8), paper, false); return [e, c]; }

function face(img: ImageBitmap | null, name: string): HTMLCanvasElement {
  const [e, c] = base('#fff4e0'); c.save(); c.globalAlpha = 0.5; stroke(c, loop(outline(13, 9, 0.6), 1.6), '#d9a3b8', 0.5, 4); c.restore();
  if (img) { const fit = (x: number, y: number, w: number, h: number) => { const k = Math.min(w / img.width, h / img.height); c.drawImage(img, x - (img.width * k) / 2, y - (img.height * k) / 2, img.width * k, img.height * k); }; fit(CW / 2, CH / 2, 142, 186); }
  else { c.fillStyle = INK; c.font = '22px sans-serif'; c.textAlign = 'center'; c.fillText(name, CW / 2, CH / 2); }
  stroke(c, loop(outline(5, 15, 0.8), 6), INK, 0.7, 2); return e;
}
function blackout(img: ImageBitmap | null): HTMLCanvasElement {
  const [e, c] = base('#120a24'); if (img) { c.save(); c.beginPath(); outline(9, 12, 0.4).forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.clip(); const k = Math.max(CW / img.width, CH / img.height); c.drawImage(img, (CW - img.width * k) / 2, (CH - img.height * k) / 2, img.width * k, img.height * k); c.restore(); }
  else { c.beginPath(); c.arc(CW / 2, 84, 40, 0, 7); c.fillStyle = '#fff6cf'; c.fill(); for (const x of [64, 112]) { c.beginPath(); c.arc(x, 176, 9, 0, 7); c.fillStyle = '#ff4fa0'; c.fill(); } }
  stroke(c, loop(outline(5, 15, 0.8), 7), INK, 0.7, 2); stroke(c, loop(outline(11, 11, 0.5), 2.2), '#ff3d8b', 0.6, 5); return e;
}
function back(img: ImageBitmap | null): HTMLCanvasElement {
  const [e, c] = base('#2a1650'); if (img) { c.save(); c.beginPath(); outline(9, 12, 0.4).forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.clip(); const k = Math.max(CW / img.width, CH / img.height); c.drawImage(img, (CW - img.width * k) / 2, (CH - img.height * k) / 2, img.width * k, img.height * k); c.restore(); }
  else {
    const P = '#ff5c9f', W = '#e8dcff'; stroke(c, loop(outline(15, 9, 0.5), 3), P, 0.6, 5); const cx = CW / 2, cy = CH / 2;
    for (const [r, w] of [[52, 2.4], [45, 1.2]]) stroke(c, Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * 6.283; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, w] as P3; }), P, 0.5, 7);
    for (const s of [-1, 1]) { shape(c, [[cx + s * 3, cy - 6], [cx + s * 18, cy - 30], [cx + s * 38, cy - 26], [cx + s * 36, cy - 4], [cx + s * 16, cy + 6]], W); shape(c, [[cx + s * 4, cy + 4], [cx + s * 26, cy + 8], [cx + s * 24, cy + 26], [cx + s * 12, cy + 34], [cx + s * 8, cy + 18]], W); c.beginPath(); c.arc(cx + s * 24, cy - 15, 5, 0, 7); c.fillStyle = '#2a1650'; c.fill(); stroke(c, [[cx + s * 2, cy - 16, 2], [cx + s * 8, cy - 34, 2], [cx + s * 20, cy - 40, 1]], W, 0.3, 2); }
    shape(c, [[cx - 4, cy - 16], [cx + 4, cy - 16], [cx + 5, cy + 8], [cx, cy + 28], [cx - 5, cy + 8]], '#ff5c9f');
    for (const s of [-1, 1]) for (const q of [-1, 1]) { c.save(); c.translate(cx + s * 58, cy + q * 98); c.scale(s, q); stroke(c, [[0, 0, 3], [-14, -2, 2.4], [-20, -14, 1.6], [-10, -18, 1.2]], P, 0.4, 3); stroke(c, [[0, 0, 3], [-2, -14, 2.4], [-14, -20, 1.4]], P, 0.4, 4); c.restore(); }
    c.save(); c.globalAlpha = 0.35; for (let i = 0; i < 9; i++) { const y = 34 + i * 23; stroke(c, [[24, y, 0.6], [34 + (i % 3) * 4, y + 3, 2.2], [44, y - 2, 0.6]], '#8f6fe0', 0.6, i); stroke(c, [[CW - 24, y + 6, 0.6], [CW - 34 - (i % 2) * 5, y + 3, 2.2], [CW - 46, y + 8, 0.6]], '#8f6fe0', 0.6, i + 20); } c.restore();
  }
  stroke(c, loop(outline(5, 15, 0.8), 6.5), INK, 0.7, 2); return e;
}
/** The same picture in a slightly larger, empty frame. Its middle stays where it was. */
function framed(card: HTMLCanvasElement): HTMLCanvasElement {
  const [canvas, ctx] = cv(card.width + 2 * AROUND, card.height + 2 * AROUND);
  ctx.drawImage(card, AROUND, AROUND);
  return canvas;
}
/** So far the edge around a chosen card reaches over it. */
const EDGE = 6;
function edge(): HTMLCanvasElement {
  const [canvas, ctx] = cv((CW + 2 * EDGE) * K, (CH + 2 * EDGE) * K);
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.roundRect(0, 0, canvas.width, canvas.height, 21 * K);
  ctx.fill();
  return canvas;
}
function radial(size: number, stops: [number, string][]): HTMLCanvasElement { const [e, c] = cv(size, size); const g = c.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2); for (const [o, k] of stops) g.addColorStop(o, k); c.fillStyle = g; c.fillRect(0, 0, size, size); return e; }
/** The print of her lipstick on glass: her own mouth, pressed on and lifted off again. */
export function kiss(col = ''): HTMLCanvasElement { const [e, c] = cv(128, 128); c.translate(64, 60); c.rotate(-0.16); lips(c, 'half', 0, -6, 1.9, 2); c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 9; i++) { const x = -44 + i * 11 + 3 * Math.sin(i * 5.3); stroke(c, [[x, -22, 0.3], [x + Math.sin(i * 2.1) * 3, -2, 0.9], [x + Math.sin(i * 1.3) * 4, 26, 0.3]], '#000', 0.6, i); } if (col) { c.globalCompositeOperation = 'source-in'; c.fillStyle = col; c.fillRect(-90, -90, 180, 180); } return e; }

export async function loadCards(g: Gfx): Promise<CardArt> {
  const get = (n: string) => bitmap(`cards/${n}.webp`).catch(() => null); await loadLips(); const [bk, bl, fg, pm, ...pics] = await Promise.all([get('back'), get('blackout'), get('finger'), get('palm'), ...PICTURE_IDS.map(get)]);
  const faces = { blackout: blackout(bl) } as Record<CardFace, HTMLCanvasElement>; PICTURE_IDS.forEach((s, i) => { faces[s] = face(pics[i], s); }); const tex = (c: HTMLCanvasElement) => g.tex(c, true);
  const map = <A extends string>(k: readonly A[], f: (a: A) => HTMLCanvasElement) => Object.fromEntries(k.map((a) => [a, tex(f(a))])) as Record<A, Tex>; const kinds: BulbId[] = ['warm', 'rose', 'mint', 'violet', 'night', 'gold', 'moon'];
  return {
    back: tex(framed(back(bk))), edge: tex(framed(edge())), face: Object.fromEntries(Object.entries(faces).map(([k, c]) => [k, tex(framed(c))])) as Record<CardFace, Tex>, stamp: map(['mouth', 'eyes', 'antennae', 'wings'] as const, (p) => iconCanvas(p, 132, STAMP[p])), bulbOn: map(kinds, (b) => bulbCanvas(b, true, 220)), bulbOff: tex(bulbCanvas('warm', false, 220)),
    glow: tex(radial(256, [[0, 'rgba(255,255,255,1)'], [0.18, 'rgba(255,255,255,.55)'], [0.45, 'rgba(255,255,255,.16)'], [1, 'rgba(255,255,255,0)']])), dot: tex(radial(64, [[0, 'rgba(255,255,255,1)'], [0.35, 'rgba(255,255,255,.8)'], [1, 'rgba(255,255,255,0)']])), star: tex(iconCanvas('dust', 96)), kiss: tex(kiss()), kissOff: tex(kiss('#c65a92')), bow: tex(iconCanvas('bow', 128)), mask: tex(iconCanvas('mask', 128)), finger: fg ? g.tex(fg, true) : null, palm: pm ? g.tex(pm, true) : null,
    urls: Object.fromEntries(Object.entries(faces).map(([k, c]) => [k, `url(${c.toDataURL()})`])) as Record<CardFace, string>,
  };
}
