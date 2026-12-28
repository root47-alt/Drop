/** Hand-cut shapes for the interface: brush strokes, torn paper, blots. Each one is a CSS background, drawn as SVG so that it stays sharp at every size. */
import { chance, wob } from '../art/chance.ts';
import type { P2 } from '../art/places.ts';
import { INK, PINK } from './scrawl.ts';

const PAPER_INK = '#0b0712';
const FULL_CIRCLE = 6.283;

/** One fat stroke of a dry brush: clean on the left, split bristles on the right. */
export function brushShape(w: number, h: number, seed = 1): string {
  const margin = Math.min(16, h * 0.08);
  const inside = h - 2 * margin;
  const across = (i: number): number => margin * 1.4 + (i / 26) * (w - margin * 3.2);
  const arch = (i: number): number => Math.sin((i / 26) * Math.PI) * margin * 0.6;
  const upper = places(0, 26, (i) => [
    across(i),
    margin - arch(i) + wob(i, seed) * margin * 0.3 + (1 - i / 26) * margin * 0.5,
  ]);
  const bristles = places(1, 6, (i) => {
    const out = i % 2 ? margin * 1.5 * (0.6 + 0.4 * chance(i + seed)) : -margin * 0.4;
    return [w - margin * 1.8 + out, margin + (i / 7) * inside];
  });
  const lower = places(0, 26, (i) => [
    across(i),
    h - margin + arch(i) * 0.7 + wob(i, seed + 5) * margin * 0.34 - (i / 26) * margin * 0.4,
  ]);
  const begin = places(1, 4, (i) => [margin * (0.7 + 0.5 * wob(i, seed + 9)), h - margin - (i / 5) * inside]);
  const body = outline([...upper, ...bristles, ...lower.reverse(), ...begin]);
  return stretched(w, h, `<path d="${body}" fill="${INK}"/>${looseHairs(w, h, margin, seed)}`);
}

/** A few hairs touch the paper beyond the end of the stroke. */
function looseHairs(w: number, h: number, margin: number, seed: number): string {
  let hairs = '';
  for (let i = 0; i < 5; i++) {
    const y = margin * 1.5 + chance(i + seed * 3) * (h - 3 * margin);
    const hair = `M${w - margin * 2} ${y}l${margin * (1.3 + chance(i))} ${wob(i, seed) * 3}`;
    hairs += `<path d="${hair}" stroke="${INK}" stroke-width="${1.5 + 2 * chance(i + 4)}" stroke-linecap="round"/>`;
  }
  return hairs;
}

/** Watered ink behind white handwriting, one quick pull for every line of it. A row is [left, top, right, bottom]. */
export function washShape(w: number, h: number, rows: readonly (readonly number[])[], seed = 1): string {
  const pulls = rows.map((row, nth) => outline(washedRow(row, w, nth, seed * 5 + nth * 17)));
  return stretched(w, h, `<path d="${pulls.join('')}" fill="#0a0615" opacity=".7"/>`);
}

function washedRow([l, t, r, b]: readonly number[], w: number, nth: number, seed: number): P2[] {
  const left = Math.max(2, l - 20 + wob(nth, seed) * 8);
  const right = Math.min(w - 3, r + 20 + wob(nth, seed + 1) * 8);
  const [top, bottom] = [t - 3, b + 5];
  const across = (i: number): number => left + 8 + (i / 12) * (right - left - 26);
  const upper = places(0, 12, (i) => [across(i), top + wob(i, seed + 2) * 3.2 + (1 - i / 12) * 4]);
  const frayed = places(1, 5, (i) => [
    right - 20 * chance(i * 2.3 + seed) * (i % 2 ? 0.45 : 1),
    top + ((i + 0.3 * wob(i, seed + 6)) / 6) * (bottom - top),
  ]);
  const lower = places(0, 12, (i) => [across(i), bottom + wob(i, seed + 3) * 3.2 - (i / 12) * 4]);
  const begin = places(1, 3, (i) => [left + 5 * wob(i, seed + 4), bottom - (i / 4) * (bottom - top)]);
  return [...upper, ...frayed, ...lower.reverse(), ...begin];
}

/** A strip of paper cut with blunt scissors. */
export function paperShape(w: number, h: number, seed = 1, fill = '#fff6e4'): string {
  const margin = 9;
  const cutsAcross = Math.max(3, Math.round(w / 90));
  const cutsDown = Math.max(2, Math.round(h / 90));
  const across = (i: number): number => margin + (i / cutsAcross) * (w - 2 * margin);
  const down = (i: number): number => margin + (i / cutsDown) * (h - 2 * margin);
  const slip = (i: number, side: number): number => wob(i, seed + side) * 2.6;
  const top = places(0, cutsAcross, (i) => {
    const isCorner = i === 0 || i === cutsAcross;
    return [across(i) + slip(i, 1) * (isCorner ? 1 : 3), margin + slip(i, 2)];
  });
  const right = places(1, cutsDown, (i) => [w - margin + slip(i, 3), down(i)]);
  const bottom = places(0, cutsAcross - 1, (i) => [across(i), h - margin + slip(i, 4)]);
  const left = places(1, cutsDown - 1, (i) => [margin + slip(i, 5), down(i)]);
  const edge = outline([...top, ...right, ...bottom.reverse(), ...left.reverse()]);
  const shadow = `<path d="${edge}" fill="${PAPER_INK}" opacity=".55" transform="translate(6 9)"/>`;
  const sheet = `<path d="${edge}" fill="${fill}" stroke="${PAPER_INK}" stroke-width="4" stroke-linejoin="round"/>`;
  return stretched(w, h, shadow + sheet);
}

/** A blot for round buttons and stamps. It stays round in every element. */
export function blotShape(size: number, seed = 1): string {
  const middle = size / 2;
  const edge = outline(
    places(0, 27, (i) => {
      const angle = (i / 28) * FULL_CIRCLE;
      const splash = chance(i * 3 + seed) > 0.86 ? middle * 0.07 : 0;
      const far = middle * 0.86 + wob(i, seed) * middle * 0.045 + splash;
      return [middle + Math.cos(angle) * far, middle + Math.sin(angle) * far];
    }),
  );
  const below = `<path d="${edge}" fill="${PINK}" transform="translate(${size * 0.03} ${size * 0.04})"/>`;
  return uri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}">${below}<path d="${edge}" fill="${INK}"/></svg>`,
  );
}

// ---------------------------------------------------------------- the text of a picture
/** A place for every number from `first` to `last`. */
const places = (first: number, last: number, placeOf: (i: number) => P2): P2[] =>
  Array.from({ length: last - first + 1 }, (_, i) => placeOf(first + i));

const outline = (corners: readonly P2[]): string =>
  corners.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('') + 'Z';

/** It fills the element, whatever shape that has. */
const stretched = (w: number, h: number, inner: string): string =>
  uri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${inner}</svg>`,
  );

const uri = (svg: string): string => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
