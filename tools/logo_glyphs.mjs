// Reads the outlines of the letters the logo is built from out of the title font (woff2, Open Font License) and writes them as plain numbers.
// node tools/logo_glyphs.mjs   ->  src/ui/logo_glyphs.ts     The logo itself is drawn by code from these: src/ui/logo.ts
import { readFileSync, writeFileSync } from 'node:fs';
import { brotliDecompressSync } from 'node:zlib';

const TAGS = 'cmap head hhea hmtx maxp name OS/2 post cvt_ fpgm glyf loca prep CFF_ VORG EBDT EBLC gasp hdmx kern LTSH PCLT VDMX vhea vmtx BASE GDEF GPOS GSUB EBSC JSTF MATH CBDT CBLC COLR CPAL SVG_ sbix acnt avar bdat bloc bsln cvar fdsc feat fmtx fvar gvar hsty just lcar mort morx opbd prop trak Zapf Silf Glat Gloc Feat Sill'.split(' ');
class Bytes {
  constructor(b, at = 0) { this.b = b; this.at = at; }
  u8() { return this.b[this.at++]; } u16() { const v = this.b.readUInt16BE(this.at); this.at += 2; return v; } i16() { const v = this.b.readInt16BE(this.at); this.at += 2; return v; } u32() { const v = this.b.readUInt32BE(this.at); this.at += 4; return v; }
  base128() { let v = 0; for (let i = 0; i < 5; i++) { const c = this.u8(); v = v * 128 + (c & 127); if (!(c & 128)) return v; } throw new Error('base128'); }
  short() { const c = this.u8(); return c === 253 ? this.u16() : c === 255 ? this.u8() + 253 : c === 254 ? this.u8() + 506 : c; }
}
/** Unpacks a woff2 file into its tables. The glyph table stays in the woff2 form and is read by `outline`. */
export function open(file) {
  const raw = readFileSync(file), h = new Bytes(raw, 12), n = h.u16(); h.at = 20; const packed = h.u32(); h.at = 48; const dir = [];
  for (let i = 0; i < n; i++) { const f = h.u8(), k = f & 63, tag = k === 63 ? raw.toString('latin1', h.at, (h.at += 4)) : TAGS[k].replace('_', ' '), v = f >> 6, size = h.base128(); const turned = tag === 'glyf' || tag === 'loca' ? v === 0 : v !== 0; dir.push({ tag, size: turned ? h.base128() : size }); }
  const all = brotliDecompressSync(raw.subarray(h.at, h.at + packed)); const t = {}; let at = 0; for (const d of dir) { t[d.tag] = all.subarray(at, at + d.size); at += d.size; } return t;
}
function glyphOf(t, code) {
  const c = t.cmap, n = c.readUInt16BE(2); for (let i = 0; i < n; i++) {
    const o = c.readUInt32BE(8 + i * 8); if (c.readUInt16BE(o) !== 4) continue; const s = c.readUInt16BE(o + 6) / 2;
    for (let k = 0; k < s; k++) { const end = c.readUInt16BE(o + 14 + k * 2); if (code > end) continue; const start = c.readUInt16BE(o + 16 + s * 2 + k * 2); if (code < start) return 0; const d = c.readInt16BE(o + 16 + s * 4 + k * 2), ro = o + 16 + s * 6 + k * 2, r = c.readUInt16BE(ro); return r ? (c.readUInt16BE(ro + r + (code - start) * 2) + d) & 65535 : (code + d) & 65535; }
  } return 0;
}
/** All simple glyphs as contours of [x, y, on the curve]. */
export function glyphs(t) {
  const b = new Bytes(t.glyf, 4), n = b.u16(); b.at = 8; const size = Array.from({ length: 7 }, () => b.u32()); let at = b.at; const S = size.map((s) => { const x = new Bytes(t.glyf, at); at += s; return x; }); const [contours, points, flags, data] = S; const out = [];
  for (let i = 0; i < n; i++) {
    const nc = contours.i16(); if (nc <= 0) { out.push(null); if (nc < 0) { /* put together from others: not needed for A to Z */ } continue; } const per = Array.from({ length: nc }, () => points.short()); let x = 0, y = 0; const g = [];
    for (const k of per) { const c = []; for (let j = 0; j < k; j++) {
      let f = flags.u8(); const on = !(f >> 7); f &= 127; const sg = (q, v) => (q & 1 ? v : -v); let dx = 0, dy = 0;
      if (f < 10) dy = sg(f, ((f & 14) << 7) + data.u8()); else if (f < 20) dx = sg(f, (((f - 10) & 14) << 7) + data.u8()); else if (f < 84) { const q = f - 20, r = data.u8(); dx = sg(f, 1 + (q & 48) + (r >> 4)); dy = sg(f >> 1, 1 + ((q & 12) << 2) + (r & 15)); }
      else if (f < 120) { const q = f - 84; dx = sg(f, 1 + (Math.floor(q / 12) << 8) + data.u8()); dy = sg(f >> 1, 1 + (((q % 12) >> 2) << 8) + data.u8()); } else if (f < 124) { const p = data.u8(), q = data.u8(); dx = sg(f, (p << 4) + (q >> 4)); dy = sg(f >> 1, ((q & 15) << 8) + data.u8()); } else { dx = sg(f, data.u16()); dy = sg(f >> 1, data.u16()); }
      x += dx; y += dy; c.push([x, y, on]); } g.push(c); }
    const ins = data.short(); S[6].at += ins; out.push(g);
  } return out;
}
export const advance = (t, id) => { const n = t.hhea.readUInt16BE(34); return t.hmtx.readUInt16BE(Math.min(id, n - 1) * 4); };
/** Contour with implied points written out, as straight pieces: `step` is how fine the curves are cut. */
export function flat(c, step = 22) {
  const p = []; c.forEach((a, i) => { p.push(a); const b = c[(i + 1) % c.length]; if (!a[2] && !b[2]) p.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, true]); }); const s = p.findIndex((q) => q[2]); const r = [...p.slice(s), ...p.slice(0, s)]; const out = [];
  for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length]; if (!a[2]) continue; out.push([a[0], a[1]]); if (!b[2]) { const d = r[(i + 2) % r.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(d[0] - b[0], d[1] - b[1]), n = Math.max(2, Math.round(l / step)); for (let k = 1; k < n; k++) { const t = k / n; out.push([(1 - t) ** 2 * a[0] + 2 * t * (1 - t) * b[0] + t * t * d[0], (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * b[1] + t * t * d[1]]); } } }
  return out.map(([x, y]) => [Math.round(x), Math.round(y)]);
}

if (process.argv[1]?.endsWith('logo_glyphs.mjs')) {
  const F = 'node_modules/@fontsource/', SETS = [['g', F + 'grenze-gotisch/files/grenze-gotisch-latin-800-normal.woff2', 'MGBothirlackuU'], ['r', F + 'new-rocker/files/new-rocker-latin-400-normal.woff2', 'MOTHGIRLBACKU']]; const rows = [];
  for (const [k, file, letters] of SETS) { const t = open(file), g = glyphs(t), upm = t.head.readUInt16BE(18), q = 1000 / upm; for (const ch of letters) { const id = glyphOf(t, ch.codePointAt(0)); rows.push(`  ${k}${ch}: [${Math.round(advance(t, id) * q)}, ${JSON.stringify(g[id].map((c) => flat(c, 22 / q).flat().map((v) => Math.round(v * q))))}],`); } }
  const out = 'src/ui/logo_glyphs.ts'; writeFileSync(out, `/** Letters for the logo as straight pieces: [advance, outlines as x, y, x, y ...], y grows upward, 1000 units to the em. From Grenze Gotisch (g) and New Rocker (r), both Open Font License. Written by tools/logo_glyphs.mjs, do not edit. */\nexport const GLYPHS: Record<string, readonly [number, readonly (readonly number[])[]]> = {\n${rows.join('\n')}\n};\n`); console.log('wrote', out, rows.length, 'letters');
}
