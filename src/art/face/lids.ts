/** The opening of an eye: where its edges are, and what the lid does to them when it comes down. */
import { along, distance, type P2 } from '../places.ts';
import type { Shift } from './ink.ts';

/** 0 is her right eye, left in the picture. 1 is the other one. */
export type Side = 0 | 1;

/** The opening of a painted eye in numbers. */
export interface Lids {
  side: Side;
  /** Its first and its last whole x. */
  left: number;
  right: number;
  /** How high its upper and its lower edge are at every whole x between them. */
  upper: readonly number[];
  lower: readonly number[];
  /** Once around it, in short steps. */
  outline: readonly P2[];
}

/** A lid that moves less than this does not move. */
const STILL = 0.004;
/** The outline of the opening goes in steps of this length, so that it can bend. */
const STEP = 1.5;
/** The upper edge of the white lies so far under the lashes. */
const UNDER_THE_LASHES = 1.6;

// ---------------------------------------------------------------- the edges
const known = new Map<readonly number[], Lids>();

/** `open` is the outline in faceink.ts: x and y take turns, in tenths of a unit. */
export function lidsOf(open: readonly number[], side: Side): Lids {
  const lids = known.get(open) ?? measure(open, side);
  known.set(open, lids);
  return lids;
}

export const upperEdge = ({ left, upper }: Lids, x: number): number => between(upper, x - left);
export const lowerEdge = ({ left, lower }: Lids, x: number): number => between(lower, x - left);

/** The value at a place of a list that may lie between two of its entries. */
function between(values: readonly number[], place: number): number {
  const last = values.length - 1;
  const inside = Math.max(0, Math.min(last, place));
  const i = Math.floor(inside);
  return values[i] + (values[Math.min(last, i + 1)] - values[i]) * (inside - i);
}

function measure(open: readonly number[], side: Side): Lids {
  const corners: P2[] = [];
  for (let i = 0; i < open.length; i += 2) corners.push([open[i] / 10, open[i + 1] / 10]);
  const left = Math.ceil(Math.min(...corners.map(([x]) => x)));
  const right = Math.floor(Math.max(...corners.map(([x]) => x)));
  const upper: number[] = [];
  const lower: number[] = [];
  for (let x = left; x <= right; x++) {
    const heights = crossings(corners, x);
    upper.push(Math.min(...heights));
    lower.push(Math.max(...heights));
  }
  const lids = { side, left, right, upper, lower };
  return { ...lids, outline: pointedAtTheNose(corners, { ...lids, outline: [] }) };
}

/** How high the outline is wherever it passes this x. */
function crossings(corners: readonly P2[], x: number): number[] {
  const heights: number[] = [];
  corners.forEach(([fromX, fromY], i) => {
    const [toX, toY] = corners[(i + 1) % corners.length];
    if (x < Math.min(fromX, toX) || x > Math.max(fromX, toX)) return;
    heights.push(fromX === toX ? fromY : fromY + ((toY - fromY) * (x - fromX)) / (toX - fromX));
  });
  return heights;
}

/** Toward the nose no line closes the eye. There its white runs out in a point under the lashes: on a dark face one would see a cut edge. */
function pointedAtTheNose(corners: readonly P2[], lids: Lids): P2[] {
  const { side, left, right } = lids;
  const nose = side ? left : right;
  const reach = (right - left) * 0.24;
  const outline: P2[] = [];
  corners.forEach((from, i) => {
    const to = corners[(i + 1) % corners.length];
    const steps = Math.max(1, Math.ceil(distance(from, to) / STEP));
    for (let step = 0; step < steps; step++) {
      const [x, y] = along(from, to, step / steps);
      const near = Math.min(1, Math.max(0, 1 - Math.abs(x - nose) / reach));
      const upper = upperEdge(lids, x);
      outline.push([x, y > upper ? upper + (y - upper) * Math.sqrt(1 - near ** 2) : y]);
    }
  });
  return outline;
}

// ---------------------------------------------------------------- a blink
/** Where the lines of the upper lid go when the eye is so far shut, 0 to 1. Nothing when it is open. */
export function comingDown(lids: Lids, shut: number): Shift | undefined {
  if (shut <= STILL) return undefined;
  // The opening ends in a point at the nose, but the lashes go on: there they come down with the last piece of the lid.
  const { side, left, right } = lids;
  const rim = (right - left) * 0.13;
  const lastPiece = side ? left + rim : right - rim;
  const wayOfTheLastPiece = (lowerEdge(lids, lastPiece) - upperEdge(lids, lastPiece)) * shut;
  return (x, y) => {
    const isBeyond = side ? x < lastPiece : x > lastPiece;
    if (isBeyond) {
      const far = Math.min(1, Math.abs(x - lastPiece) / 14);
      return y + wayOfTheLastPiece * (1 - 0.35 * shut * far);
    }
    const upper = upperEdge(lids, x);
    const lower = lowerEdge(lids, x);
    if (y <= upper) return y + (lower - upper) * shut;
    if (y < lower) return lower - (lower - y) * (1 - shut);
    return y;
  };
}

/** The outline of the opening at this moment of a blink. */
export function openingNow(lids: Lids, blink: Shift | undefined): P2[] {
  return lids.outline.map(([x, y]) => {
    const lower = lowerEdge(lids, x);
    const under = y - upperEdge(lids, x) < lower - y ? UNDER_THE_LASHES : 0;
    if (!blink) return [x, y - under];
    // Never below the lower lid: on a dark face one would see it.
    return [x, Math.min(blink(x, y), Math.max(y, lower)) - under];
  });
}

/** Where the fold above the eye goes: it comes down together with the lid, far in the middle and little at the corners. */
export function foldComingDown(lids: Lids | null, shut: number): Shift | undefined {
  if (shut <= STILL) return undefined;
  if (!lids) return (_, y) => y + 7 * shut;
  const { left, right, upper, lower } = lids;
  const most = Math.max(...lower.map((y, i) => y - upper[i]));
  return (x, y) => {
    const fromTheMiddle = Math.min(1, Math.abs((2 * x - left - right) / (right - left)));
    return y + most * (1 - 0.85 * fromTheMiddle ** 2) * shut;
  };
}
