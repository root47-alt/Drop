/** Hand-cut shapes for the interface: brush strokes, torn paper, blots. Drawn as SVG so they stay sharp at every size. */
const h1 = (n: number): number => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const wob = (i: number, s: number): number => h1(i * 1.7 + s * 13.13) * 2 - 1;
const uri = (svg: string): string => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
const pts = (p: number[][]): string => p.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('') + 'Z';

/** One fat stroke of a dry brush: clean on the left, split bristles on the right. */
export function brushShape(w: number, h: number, seed = 1, fill = '#07050b', edge = ''): string {
  const T: number[][] = [], B: number[][] = [], n = 26, m = Math.min(16, h * 0.08);
  for (let i = 0; i <= n; i++) { const x = m * 1.4 + (i / n) * (w - m * 3.2), arch = Math.sin((i / n) * Math.PI) * m * 0.6; T.push([x, m - arch + wob(i, seed) * m * 0.3 + (1 - i / n) * m * 0.5]); B.push([x, h - m + arch * 0.7 + wob(i, seed + 5) * m * 0.34 - (i / n) * m * 0.4]); }
  const R: number[][] = [], k = 7; for (let i = 1; i < k; i++) R.push([w - m * 1.8 + (i % 2 ? m * 1.5 * (0.6 + 0.4 * h1(i + seed)) : -m * 0.4), m + (i / k) * (h - 2 * m)]);
  const L: number[][] = []; for (let i = 1; i < 5; i++) L.push([m * (0.7 + 0.5 * wob(i, seed + 9)), h - m - (i / 5) * (h - 2 * m)]);
  const d = pts([...T, ...R, ...B.reverse(), ...L]); let hairs = '';
  for (let i = 0; i < 5; i++) { const y = m * 1.5 + h1(i + seed * 3) * (h - 3 * m); hairs += `<path d="M${w - m * 2} ${y}l${m * (1.3 + h1(i))} ${wob(i, seed) * 3}" stroke="${fill}" stroke-width="${1.5 + 2 * h1(i + 4)}" stroke-linecap="round"/>`; }
  return uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${edge ? `<path d="${d}" fill="${edge}" transform="translate(5 6)"/>` : ''}<path d="${d}" fill="${fill}"/>${hairs}</svg>`);
}
/** Watered ink behind white handwriting, one quick pull for every line of it. A row is [left, top, right, bottom]. */
export function washShape(w: number, h: number, rows: readonly (readonly number[])[], seed = 1): string {
  const d = rows.map(([l, t, r, b], i) => {
    const s = seed * 5 + i * 17, x0 = Math.max(2, l - 20 + wob(i, s) * 8), x1 = Math.min(w - 3, r + 20 + wob(i, s + 1) * 8), n = 12, k = 6, y0 = t - 3, y1 = b + 5, p: number[][] = [];
    for (let j = 0; j <= n; j++) p.push([x0 + 8 + (j / n) * (x1 - x0 - 26), y0 + wob(j, s + 2) * 3.2 + (1 - j / n) * 4]); for (let j = 1; j < k; j++) p.push([x1 - 20 * h1(j * 2.3 + s) * (j % 2 ? 0.45 : 1), y0 + ((j + 0.3 * wob(j, s + 6)) / k) * (y1 - y0)]);
    for (let j = n; j >= 0; j--) p.push([x0 + 8 + (j / n) * (x1 - x0 - 26), y1 + wob(j, s + 3) * 3.2 - (j / n) * 4]); for (let j = 1; j < 4; j++) p.push([x0 + 5 * wob(j, s + 4), y1 - (j / 4) * (y1 - y0)]); return pts(p);
  }).join('');
  return uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><path d="${d}" fill="#0a0615" opacity=".7"/></svg>`);
}
/** A strip of paper cut with blunt scissors. */
export function paperShape(w: number, h: number, seed = 1, fill = '#fff6e4', ink = '#0b0712', lines = false): string {
  const p: number[][] = []; const e = 9, j = (i: number, s: number) => wob(i, seed + s) * 2.6; const nx = Math.max(3, Math.round(w / 90)), ny = Math.max(2, Math.round(h / 90));
  for (let i = 0; i <= nx; i++) p.push([e + (i / nx) * (w - 2 * e) + (i && i < nx ? j(i, 1) * 3 : j(i, 1)), e + j(i, 2)]); for (let i = 1; i <= ny; i++) p.push([w - e + j(i, 3), e + (i / ny) * (h - 2 * e)]);
  for (let i = nx - 1; i >= 0; i--) p.push([e + (i / nx) * (w - 2 * e), h - e + j(i, 4)]); for (let i = ny - 1; i > 0; i--) p.push([e + j(i, 5), e + (i / ny) * (h - 2 * e)]);
  const d = pts(p); let r = ''; if (lines) for (let y = 86; y < h - 24; y += 62) r += `<path d="M${e + 14} ${y + wob(y, seed)}L${w - e - 14} ${y + wob(y, seed + 1)}" stroke="#b7a9d6" stroke-width="2" opacity=".55"/>`;
  return uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><path d="${d}" fill="${ink}" opacity=".55" transform="translate(6 9)"/><path d="${d}" fill="${fill}" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/>${r}</svg>`);
}
/** One square of toilet paper: torn along the perforation above and below, with a pattern pressed into it. */
export function tissueShape(w: number, h: number, seed = 1, fill = '#fffaf4', ink = '#0b0712'): string {
  const e = 10, n = Math.round(w / 15), p: number[][] = [], tooth = (i: number, s: number) => (i % 2 ? 5 : -2) + wob(i, seed + s) * 2.2; for (let i = 0; i <= n; i++) p.push([e + (i / n) * (w - 2 * e), e + tooth(i, 1)]); for (let i = 1; i < 4; i++) p.push([w - e + wob(i, seed + 3) * 3, e + (i / 4) * (h - 2 * e)]);
  for (let i = n; i >= 0; i--) p.push([e + (i / n) * (w - 2 * e), h - e - tooth(i, 2)]); for (let i = 3; i > 0; i--) p.push([e + wob(i, seed + 5) * 3, e + (i / 4) * (h - 2 * e)]);
  const d = pts(p); let r = ''; for (let y = 38; y < h - 20; y += 44) for (let x = 34 + ((y / 44) % 2 > 1 ? 24 : 0); x < w - 20; x += 48) r += `<path d="M${x} ${y - 7}q7 0 7 7q0 7 -7 7q-7 0 -7 -7q0 -7 7 -7" fill="none" stroke="#d9cfe6" stroke-width="2" opacity=".55"/>`;
  return uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><path d="${d}" fill="${ink}" opacity=".5" transform="translate(6 9)"/><path d="${d}" fill="${fill}" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/>${r}</svg>`);
}
/** A blot for round buttons and stamps. */
export function blotShape(s: number, seed = 1, fill = '#07050b', edge = '#ff3d8b'): string {
  const p: number[][] = [], c = s / 2, n = 28; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283, r = c * 0.86 + wob(i, seed) * c * 0.045 + (h1(i * 3 + seed) > 0.86 ? c * 0.07 : 0); p.push([c + Math.cos(a) * r, c + Math.sin(a) * r]); }
  const d = pts(p); return uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${s} ${s}"><path d="${d}" fill="${edge}" transform="translate(${s * 0.03} ${s * 0.04})"/><path d="${d}" fill="${fill}"/></svg>`);
}
