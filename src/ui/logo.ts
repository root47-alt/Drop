import type { P2, P3 } from '../art/brush.ts';
import { GLYPHS } from './logo_glyphs.ts';
import { area, blob, clip, dice, drift, hatch, ink, line, poly, ring, spot, uid, wob } from './scrawl.ts';

/**
 * The name of the game, drawn. The letters start from the outlines of the title font and are then cut again by hand:
 * stretched, thorned, overlapped, inked, shaded away from the bulb. The O of BLACKOUT is the bulb.
 */
export interface LogoOpt { /** Width in pixels. */ width?: number; /** The bulb burns. */ lit?: boolean }

type Pts = P2[];
interface Letter { ch: string; x: number; y: number; /** Height of a capital. */ h: number; /** Width of 1000 font units. */ w: number; r?: number; lean?: number; seed?: number; /** Font units added all around. */ fat?: number }
/** Height of a capital in font units. */
const cap = (ch: string): number => (ch[0] === 'g' ? 622 : 740);

/** Cuts a letter out of paper: finer points, thorns on the corners, edges that breathe. Font units, y still grows upward. */
function cut(ch: string, seed: number, rough: number, fat = 0): Pts[] {
  return GLYPHS[ch][1].map((c, ci) => {
    const p: Pts = []; for (let i = 0; i < c.length; i += 2) p.push([c[i], c[i + 1]]); const n = p.length; let turn = 0; for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; turn += (b[0] - a[0]) * (b[1] + a[1]); } const cw = turn > 0 ? 1 : -1;
    const q: Pts = p.map((b, i) => {
      const a = p[(i + n - 1) % n], d = p[(i + 1) % n]; let ux = b[0] - a[0], uy = b[1] - a[1], vx = d[0] - b[0], vy = d[1] - b[1]; const lu = Math.hypot(ux, uy) || 1, lv = Math.hypot(vx, vy) || 1; ux /= lu; uy /= lu; vx /= lv; vy /= lv; const bend = -(ux * vy - uy * vx) * cw, sharp = ux * vx + uy * vy;
      // Outer corners grow a small thorn.
      if (bend > 0.45 && sharp < 0.75 && Math.min(lu, lv) > 9) { const k = (8 + 20 * dice(i, seed + ci)) * rough; let x = ux - vx, y = uy - vy; const l = Math.hypot(x, y) || 1; return [b[0] + (x / l) * k, b[1] + (y / l) * k]; } return b;
    });
    const out: Pts = []; let run = 0; for (let i = 0; i < n; i++) { const a = q[i], b = q[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, m = Math.max(1, Math.round(l / 34)), nx = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l; for (let k = 0; k < m; k++) { const t = k / m, e = k ? 1 : 0.4, d = (drift((run + l * t) / 120, seed + ci) * 7 + drift((run + l * t) / 37, seed + ci + 9) * 3) * rough * e; out.push([a[0] + (b[0] - a[0]) * t + nx * d, a[1] + (b[1] - a[1]) * t + ny * d]); } run += l; }
    if (!fat) return out; const k = out.length; return out.map((b, i) => { const a = out[(i + k - 1) % k], d = out[(i + 1) % k], x = d[0] - a[0], y = d[1] - a[1], l = Math.hypot(x, y) || 1; return [b[0] - (y / l) * fat, b[1] + (x / l) * fat] as P2; });
  });
}
/** Puts a letter on its place. Returns its outlines in the units of the logo. */
function set(l: Letter, rough = 1): Pts[] { const s = l.seed ?? 1, c = Math.cos(l.r ?? 0), k = Math.sin(l.r ?? 0), C = cap(l.ch), ky = l.h / C, kx = l.w / 1000, w = GLYPHS[l.ch][0]; return cut(l.ch, s, rough, l.fat).map((p) => p.map(([x, y]) => { const X = (x - w / 2) * kx + (l.lean ?? 0) * (y - C / 2) * ky, Y = -(y - C / 2) * ky; return [l.x + X * c - Y * k, l.y + X * k + Y * c] as P2; })); }
const D = (c: Pts[]): string => c.map((p) => poly(p)).join('');
const wide = (ch: string, w: number): number => (GLYPHS[ch][0] * w) / 1000;
/** Sets a word from the left edge. `tight` pulls the letters together, `dance` moves them off the line. */
function word(text: string, x: number, mid: number, h: number, w: number, o: { tight?: number; dance?: [number, number, number, number][]; seed?: number; font?: 'g' | 'r'; fat?: number } = {}): Letter[] {
  let at0 = x; return [...text].map((c, i) => { const ch = (o.font ?? 'g') + c; const [dy, r, kh, kw] = o.dance?.[i] ?? [0, 0, 1, 1], ww = w * kw, a = wide(ch, ww); const l: Letter = { ch, x: at0 + a / 2, y: mid + dy, h: h * kh, w: ww, r, seed: (o.seed ?? 1) + i * 3, fat: o.fat }; at0 += a + (o.tight ?? 0); return l; });
}

// ---------------------------------------------------------------- colours, with the light on and off
interface Ink { paper: string; shade: string; glow: string; back: string; small: string; smallShade: string; wing: string; wingShade: string; feather: string; line: string }
const LIT: Ink = { paper: '#fff6e4', shade: '#ffb3cf', glow: '#ffe08f', back: '#ff3d8b', small: '#ff3d8b', smallShade: '#b81f63', wing: '#dfe5c8', wingShade: '#b9c79a', feather: '#ff5c9f', line: '#07050b' };
const DARK: Ink = { paper: '#5a4a86', shade: '#33235c', glow: '#5a4a86', back: '#24124a', small: '#4a3478', smallShade: '#2b1b52', wing: '#3d3462', wingShade: '#2a2148', feather: '#4b2a66', line: '#040208' };

/** Ink around everything, a heavier edge below, flat colour, one flat shade on the side that looks away from the light. */
function letters(list: Letter[], c: Ink, o: { line: number; fill: string; shade: string; to?: P2; drop?: [number, number]; lit: boolean; rough?: number }): { back: string; front: string; ink: string } {
  const S = list.map((l) => ({ l, d: D(set(l, o.rough ?? 1)) })); const all = S.map((s) => s.d).join(''); const [dx, dy] = o.drop ?? [10, 13];
  const back = `<path d="${all}" fill="${c.back}" stroke="${c.back}" stroke-width="${o.line * 0.95}" stroke-linejoin="miter" stroke-miterlimit="3" transform="translate(${dx} ${dy})"/>`;
  const edge = `<path d="${all}" fill="${c.line}" stroke="${c.line}" stroke-width="${o.line}" stroke-linejoin="miter" stroke-miterlimit="3.2"/><path d="${all}" fill="${c.line}" stroke="${c.line}" stroke-width="${o.line * 0.62}" stroke-linejoin="round" transform="translate(${o.line * 0.16} ${o.line * 0.24})"/>`;
  let front = ''; for (const { l, d } of S) {
    const s = l.seed ?? 1, w = wide(l.ch, l.w), away = o.to ? Math.sign(l.x - o.to[0]) || 1 : 1, near = o.to ? Math.max(0, 1 - Math.hypot(l.x - o.to[0], l.y - o.to[1]) / (l.h * 1.9)) : 0; const x0 = l.x - w / 2 - 20;
    let inner = `<path d="${d}" fill="${o.fill}" transform="translate(${-away * l.h * 0.028} ${-l.h * 0.04})"/>`;
    // The light of the bulb lies on the letters next to it.
    if (o.lit && near > 0.05) inner += `<path d="${blob(Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * 6.283, k = l.h * (0.62 + 0.06 * wob(i, s)); return [o.to![0] + Math.cos(a) * k, o.to![1] + Math.sin(a) * k] as P2; }))}" fill="${c.glow}"/>`;
    // Shade rises from the feet as hatching.
    inner += hatch(x0, l.y + l.h * 0.26, w, l.h * 0.3, o.shade, { gap: l.h * 0.055, width: l.h * 0.026, lean: 0.35, seed: s });
    // Nicks, as in a woodcut.
    for (let i = 0; i < 4; i++) { const yy = l.y - l.h * 0.42 + l.h * 0.8 * dice(i, s + 3), xx = l.x - w * 0.5 + w * dice(i, s + 5), k = l.h * (0.05 + 0.1 * dice(i, s + 6)); inner += line([[xx, yy, 0.6], [xx + k * 0.4, yy + k * 0.1, l.h * 0.012], [xx + k, yy - k * 0.1, 0.5]], c.line, s + i); }
    front += `<path d="${d}" fill="${o.shade}"/>` + clip(d, inner);
  } return { back, front, ink: edge };
}

// ---------------------------------------------------------------- the bulb
/** Glass, socket and what is inside. (x, y) is the middle of the round part, r its radius. */
function bulb(x: number, y: number, r: number, lit: boolean, seed = 1): { back: string; front: string } {
  const p = (a: number, b: number): P2 => [x + a * r, y + b * r]; const glass: P2[] = [p(-0.36, -1.16), p(-0.5, -0.86), p(-0.9, -0.44), p(-1.04, 0.08), p(-0.82, 0.62), p(-0.34, 0.98), p(0.2, 1.02), p(0.72, 0.74), p(1.03, 0.2), p(0.98, -0.34), p(0.62, -0.8), p(0.42, -1.16)];
  const d = blob(glass), L = '#07050b', w = r * 0.13; const P3s = (q: [number, number, number][]): P3[] => q.map(([a, b, t]) => [...p(a, b), t * w] as unknown as P3);
  let inner = ''; if (lit) {
    inner += `<path d="${d}" fill="#ffc94f"/>` + area([p(-0.7, -0.2), p(-0.3, -0.72), p(0.36, -0.66), p(0.76, -0.1), p(0.62, 0.5), p(0.06, 0.76), p(-0.54, 0.5)], '#ffe79a') + area([p(-0.36, -0.18), p(0.02, -0.44), p(0.4, -0.12), p(0.34, 0.32), p(-0.04, 0.44), p(-0.36, 0.22)], '#fffbe6');
    inner += area([p(0.98, -0.3), p(1.06, 0.3), p(0.5, 0.95), p(-0.3, 1.04), p(-0.72, 0.76), p(-0.1, 0.84), p(0.5, 0.62), p(0.84, 0.16)], '#f39a2b');
    inner += line(P3s([[-0.2, -1.1, 0.5], [-0.26, -0.3, 0.55], [-0.42, 0.06, 0.6], [-0.2, 0.18, 0.6], [-0.1, -0.2, 0.55], [0.02, 0.2, 0.6], [0.14, -0.2, 0.55], [0.24, 0.18, 0.6], [0.44, 0.02, 0.6], [0.28, -0.34, 0.55], [0.22, -1.1, 0.5]]), '#d9551e', seed);
  } else {
    inner += `<path d="${d}" fill="#150d2b"/>` + area([p(0.98, -0.3), p(1.06, 0.3), p(0.5, 0.95), p(-0.3, 1.04), p(-0.72, 0.76), p(-0.1, 0.84), p(0.5, 0.62), p(0.84, 0.16)], '#2b1d55'); inner += line(P3s([[-0.2, -1.1, 0.4], [-0.24, -0.6, 0.4], [-0.32, -0.42, 0.3]]), '#4d3d80', seed) + line(P3s([[0.22, -1.1, 0.4], [0.26, -0.7, 0.4], [0.18, -0.5, 0.3]]), '#4d3d80', seed);
    for (const s of [-1, 1]) { const [ex, ey] = p(s * 0.36, 0.08); inner += spot(ex, ey, r * 0.235, '#ff4fa0', seed + s, 1.06) + spot(ex, ey, r * 0.12, '#ffd3e6', seed + s + 3) + ring(ex, ey, r * 0.17, r * 0.045, '#8a1450', seed + s, 5.4) ; }
  }
  inner += line(P3s([[-0.74, 0.22, 0.4], [-0.7, -0.14, 1.1], [-0.46, -0.46, 0.4]]), lit ? '#ffffff' : '#7d6cb0', seed + 2) + line(P3s([[-0.66, 0.42, 0.4], [-0.6, 0.52, 0.8], [-0.5, 0.62, 0.3]]), lit ? '#ffffff' : '#7d6cb0', seed + 3);
  const cap: P2[] = [p(-0.43, -1.72), p(0.45, -1.74), p(0.5, -1.1), p(-0.44, -1.08)]; let sock = `<path d="${poly(cap)}" fill="${L}" stroke="${L}" stroke-width="${w * 1.7}" stroke-linejoin="round"/>` + area(cap, lit ? '#8d7fb8' : '#3a2d61', false) + area([p(0.16, -1.73), p(0.45, -1.74), p(0.5, -1.1), p(0.2, -1.1)], lit ? '#5b4a8c' : '#241943', false);
  for (const [i, b] of [-1.58, -1.4, -1.22].entries()) sock += line(P3s([[-0.5, b + 0.02, 0.6], [0, b + 0.06, 0.95], [0.53, b - 0.02, 0.6]]), L, seed + i); const top: P2[] = [p(-0.24, -1.9), p(0.26, -1.92), p(0.32, -1.7), p(-0.3, -1.7)]; sock += `<path d="${poly(top)}" fill="${L}" stroke="${L}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const front = `<path d="${d}" fill="${L}" stroke="${L}" stroke-width="${w * 2}" stroke-linejoin="round"/><path d="${d}" fill="${L}" stroke="${L}" stroke-width="${w * 1.5}" transform="translate(${w * 0.35} ${w * 0.5})"/>` + clip(d, inner) + sock;
  let back = ''; if (lit) { const id = uid(); back = `<radialGradient id="${id}"><stop offset=".3" stop-color="#ffb845" stop-opacity=".75"/><stop offset=".62" stop-color="#ff7a5c" stop-opacity=".28"/><stop offset="1" stop-color="#ff3d8b" stop-opacity="0"/></radialGradient><circle cx="${x}" cy="${y}" r="${r * 2.5}" fill="url(#${id})"/>`; }
  return { back, front };
}
const rays = (x: number, y: number, r: number, list: readonly (readonly [number, number, number])[], seed = 1): string => list.map(([a, r0, len], i) => { const c = Math.cos(a), s = Math.sin(a); return line([[x + c * r * r0, y + s * r * r0, r * 0.03], [x + c * r * (r0 + len * 0.5), y + s * r * (r0 + len * 0.5), r * 0.085], [x + c * r * (r0 + len), y + s * r * (r0 + len), r * 0.02]], '#ffc861', seed + i); }).join('');

// ---------------------------------------------------------------- wings and feathers
/** One pair of wings on one side. `f` mirrors them. Root at (x, y), k = size. */
function wing(x: number, y: number, k: number, r: number, f: number, c: Ink, seed = 1, tail = true): string {
  const up: P2[] = [[-4, 10], [18, -22], [58, -56], [108, -80], [150, -86], [166, -78], [160, -56], [150, -30], [128, -4], [92, 14], [46, 20]], low: P2[] = [[-4, 8], [40, 14], [78, 20], [100, 38], [98, 62], [84, 80], [92, 104], [108, 128], [124, 142], [118, 152], [98, 146], [78, 124], [62, 96], [38, 80], [14, 54]];
  const L = c.line, du = blob(up), dl = blob(low), e = (d: string, w: number): string => `<path d="${d}" fill="${L}" stroke="${L}" stroke-width="${w}" stroke-linejoin="round"/>`; const s = (q: P3[], col = L, z = 0): string => line(q, col, seed + z, 0.6);
  const lower = e(dl, 9) + clip(dl, `<path d="${dl}" fill="${c.wing}"/>` + area([[60, 90], [84, 78], [130, 140], [118, 160], [90, 150]], c.wingShade) + area([[78, 14], [106, 34], [98, 66], [84, 60], [90, 38]], c.feather) + s([[4, 22, 1], [36, 44, 2.6], [72, 88, 1]]) + s([[10, 16, 1], [48, 30, 2.2], [86, 56, 0.8]], L, 1) + s([[86, 96, 1], [100, 122, 2.4], [116, 142, 0.8]], L, 2));
  const upper = e(du, 9) + clip(du, `<path d="${du}" fill="${c.wing}"/>` + area([[-6, 14], [40, 4], [96, -2], [134, -16], [150, -8], [110, 24], [40, 28]], c.wingShade) + area([[10, -20], [58, -62], [110, -88], [168, -92], [172, -76], [150, -76], [108, -70], [62, -46], [22, -12]], c.feather) + s([[-2, 6, 1.4], [50, -14, 3], [132, -34, 0.8]]) + s([[4, 2, 1], [52, -28, 2.4], [124, -58, 0.8]], L, 1) + s([[10, 10, 1], [60, 2, 2], [118, -10, 0.7]], L, 2) + spot(98, -36, 15, L, seed) + spot(98, -36, 10.5, c.feather, seed + 1) + spot(94, -39, 5.5, c.paper, seed + 2) + s([[156, -46, 0.8], [142, -42, 3.4], [134, -38, 0.6]], L, 3) + s([[148, -26, 0.8], [134, -26, 3], [128, -22, 0.6]], L, 4));
  return `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k * f} ${k})">${tail ? lower : ''}${upper}</g>`;
}
/** A feathered antenna that grows from (x, y): `lean` in degrees from straight up, `curl` how far it bends over. */
function feather(x: number, y: number, len: number, lean: number, curl: number, c: Ink, seed = 1, fat = 0.2): string {
  const n = 13, stem: P2[] = [], dir: number[] = []; let px = x, py = y; for (let i = 0; i <= n; i++) { const t = i / n, a = (lean + curl * t ** 1.4) * 0.01745; stem.push([px, py]); dir.push(a); px += (Math.sin(a) * len) / n; py -= (Math.cos(a) * len) / n; }
  const A: P2[] = [], B: P2[] = []; let ribs = ''; for (let i = 2; i <= n; i++) { const t = i / n, w = len * fat * Math.sin(Math.PI * Math.min(1, 0.16 + t * 0.84)) ** 0.8 * (0.86 + 0.2 * dice(i, seed)), a = dir[i], cx = Math.cos(a), sx = Math.sin(a), [X, Y] = stem[i]; const tip = (q: number, back: number): P2 => [X + cx * w * q + sx * w * back, Y + sx * w * q - cx * w * back]; A.push(tip(-1, 0.75)); B.push(tip(1, 0.75)); if (i < n) { A.push(tip(-0.62, 0.42)); B.push(tip(0.62, 0.42)); }
    ribs += line([[X, Y, len * 0.012], [...tip(-0.52, 0.2), len * 0.02], [...tip(-0.96, 0.7), 0.5]], c.line, seed + i) + line([[X, Y, len * 0.012], [...tip(0.52, 0.2), len * 0.02], [...tip(0.96, 0.7), 0.5]], c.line, seed + i + 20); }
  const d = poly([stem[1], ...A, stem[n], ...B.reverse()]); const S = stem.map(([a, b], i) => [a, b, len * (0.055 - 0.034 * (i / n))] as P3); return `<path d="${d}" fill="${c.line}" stroke="${c.line}" stroke-width="${len * 0.05}" stroke-linejoin="round"/>` + `<path d="${d}" fill="${c.feather}"/>` + ribs + line(S, c.line, seed);
}
function splat(list: readonly (readonly [number, number, number])[], c: string, seed = 1): string { return list.map(([x, y, r], i) => spot(x, y, r, c, seed + i) + (dice(i, seed) > 0.4 ? spot(x + r * (1.5 + dice(i, seed + 2)), y + r * wob(i, seed + 3), r * 0.35, c, seed + i + 4) : '')).join(''); }

// ---------------------------------------------------------------- the whole thing
/** Size of the drawing and where the bulb hangs in it, for everything that is attached to the logo. */
export const LOGO = { w: 1200, h: 590, bulb: [806, 392, 112] as [number, number, number] };
const wire = (x: number, y: number, c: Ink): string => `<path d="${ink([[x, -20, 9], [x - 6, y * 0.3, 7], [x + 2, y * 0.65, 8], [x, y, 10]], 3)}" fill="${c.line}"/>`;
const drip = (x: number, y: number, h: number, c: string, seed: number): string => line([[x, y - 12, 9], [x + 1, y + h * 0.6, 4.5], [x, y + h, 7]], c, seed, 0.3) + spot(x, y + h, 5.4, c, seed);
export function logo(o: LogoOpt = {}): string {
  const lit = o.lit ?? true, c = lit ? LIT : DARK, B = LOGO.bulb, W = o.width ?? LOGO.w, f = { font: 'r' as const, fat: 15 };
  // Thorny capitals that jostle each other. The L sweeps under its neighbours.
  const big = [...word('BLACK', 30, 362, 250, 202, { ...f, tight: -6, seed: 3, dance: [[-8, -0.035, 1.18, 1.1], [6, 0.01, 1.02, 1.06], [-4, -0.02, 1.05, 1], [6, 0.025, 0.96, 0.98], [0, -0.015, 1.07, 1]] }), ...word('UT', 894, 360, 250, 202, { ...f, tight: -10, seed: 23, dance: [[4, 0.015, 0.97, 0.94], [-12, 0.035, 1.17, 1.14]] })];
  const small = [...word('MOTH', 96, 146, 122, 118, { ...f, tight: 0, seed: 41, dance: [[0, -0.035, 1.1, 1.02], [4, 0.03, 0.95, 1], [-2, -0.02, 1.02, 1], [3, 0.02, 1, 1]] }), ...word('GIRL', 476, 140, 122, 118, { ...f, tight: 0, seed: 57, dance: [[2, 0.02, 1.05, 1], [-2, -0.03, 1, 1], [4, 0.02, 1, 1], [-2, -0.02, 1.04, 1]] })];
  const L = letters(big, c, { line: 26, fill: c.paper, shade: c.shade, to: [B[0], B[1]], drop: [12, 16], lit, rough: 0.7 }), S = letters(small, { ...c, back: c.line }, { line: 18, fill: c.small, shade: c.smallShade, drop: [4, 8], lit: false, rough: 0.7 }), b = bulb(...B, lit, 2);
  const g = (cls: string, x: string): string => `<g class="${cls}">${x}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LOGO.w} ${LOGO.h}" width="${W}" height="${Math.round((W * LOGO.h) / LOGO.w)}" overflow="visible">` + g('lg-wire', wire(B[0], 190, c)) + g('lg-wing-l', wing(768, 262, 1.95, 14, -1, c, 5, false)) + g('lg-wing-r', wing(852, 268, 2.12, -14, 1, c, 2, false)) + g('lg-ant', feather(124, 96, 122, -30, -62, c, 3) + feather(214, 90, 112, 24, 58, c, 9)) + g('lg-glow', b.back)
    + splat([[40, 520, 8], [430, 556, 6], [640, 548, 9], [1150, 90, 8], [1120, 520, 7], [36, 214, 6], [700, 34, 5]], c.back, 3) + splat([[60, 548, 5], [560, 566, 6], [1096, 556, 6], [20, 470, 6]], c.line, 9) + L.back + S.back + S.ink + S.front + drip(74, 500, 30, c.line, 4) + drip(1082, 512, 38, c.line, 6) + drip(520, 492, 26, c.line, 8) + L.ink + L.front + g('lg-bulb', b.front) + '</svg>';
}
