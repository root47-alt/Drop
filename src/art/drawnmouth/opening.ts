/**
 * She talks, and the mouth that somebody has drawn for her opens and shows an inside. A smile or a ring is pulled apart,
 * like a rubber band. A cat's mouth or a wavy line would drown in such a band: it stays as it is, and a jaw hangs below it.
 */
import { smudge, type P2, type P3 } from '../brush.ts';
import { columns, depthIn, edgesAt, gapsIn, lowestBetween, rubberBand } from './band.ts';
import { eachPoint, reach, thinLines, type Strokes } from './strokes.ts';

type Pen = CanvasRenderingContext2D;

const INSIDE = '#4a0a24';
const TONGUE = { fill: '#e0557f', edge: '#8e1f49' };
const TEETH = '#f6f1f4';
/** A short straight line so deep inside of the mouth is the gap between two teeth. */
const GAP = { deep: 5, narrow: 0.25, straight: 0.85 };

/** A line is wavy if it leaves so much of the band empty, above it as well as below it: units of her drawing, and parts of its height. */
const WAVY = { units: 3, part: 0.35 };
/** The jaw hangs from the lowest place on the left to the lowest one on the right. So deep, in parts of the way between them. */
const JAW = { left: [0, 0.3], right: [0.7, 1], deep: 0.85, deepest: 34, width: 3.6 } as const;

/** Paints what lies behind the lines, and gives back where the lines are now. `open`: 0 to 1. */
export function openWide(pen: Pen, shut: Strokes, open: number, color: string, seed: number): Strokes {
  if (isWavy(shut)) {
    hangJaw(pen, shut, open, color, seed);
    return shut;
  }
  const apart = pulledApart(shut, open);
  paintInside(pen, apart, open, color);
  return apart;
}

export function isWavy(drawn: Strokes): boolean {
  const { above, below } = gapsIn(thinLines(drawn));
  return Math.min(above, below) > Math.max(WAVY.units, WAVY.part * reach(drawn, 1).size);
}

// ------------------------------------------------------------------ pulled apart
/** The jaw goes down: the lower a line lies, the further it goes, and most of all in the middle. */
function pulledApart(drawn: Strokes, open: number): Strokes {
  const across = reach(drawn, 0);
  const down = reach(drawn, 1);
  const width = Math.max(8, across.size);
  const left = across.middle - across.size / 2;
  const top = down.middle - down.size / 2;
  /** A single thin line has no height that could stretch, so it opens further. */
  const jaw = 9 * Math.max(0.35, 1.5 - down.size / 24);
  return eachPoint(drawn, ([x, y, thick]) => {
    const middle = Math.sin(Math.PI * Math.min(1, Math.max(0, (x - left) / width)));
    const low = (y - top) / Math.max(6, down.size);
    const drop = 0.42 * (y - top) + jaw * middle * (0.35 + 0.65 * low) - 2;
    return [x - (x - across.middle) * 0.1 * open, y + open * drop, thick];
  });
}

/** Between the lines is everything that a rubber band around the drawing would hold. */
function paintInside(pen: Pen, strokes: Strokes, open: number, color: string): void {
  const band = rubberBand(thinLines(strokes).flat());
  if (band.length < 3) return;
  const { size, middle } = reach(strokes, 0);
  const isGrin = strokes.some((points) => isGapInTeeth(points, band, size));
  pen.save();
  outline(pen, band);
  pen.fillStyle = isGrin ? TEETH : INSIDE;
  pen.fill();
  pen.lineWidth = 2.6;
  pen.lineJoin = 'round';
  pen.strokeStyle = color;
  pen.stroke();
  pen.clip();
  if (!isGrin) paintTongue(pen, { middle, size, bottom: Math.max(...band.map(([, y]) => y)) }, open);
  pen.restore();
}

function isGapInTeeth(points: readonly P3[], band: readonly P2[], wideMouth: number): boolean {
  const [across, down] = [reach([points], 0), reach([points], 1)];
  if (across.size > wideMouth * GAP.narrow || depthIn(band, [across.middle, down.middle]) < GAP.deep)
    return false;
  const steps = points.slice(1).map(([x, y], nth) => Math.hypot(x - points[nth][0], y - points[nth][1]));
  const length = steps.reduce((sum, step) => sum + step, 0);
  const [from, to] = [points[0], points[points.length - 1]];
  return Math.hypot(to[0] - from[0], to[1] - from[1]) > length * GAP.straight;
}

// ------------------------------------------------------------------ a jaw below a wavy line
function hangJaw(pen: Pen, strokes: Strokes, open: number, color: string, seed: number): void {
  const lines = thinLines(strokes);
  const from = lowestBetween(lines, ...JAW.left);
  const to = lowestBetween(lines, ...JAW.right);
  const size = to[0] - from[0];
  const deep = open * Math.min(JAW.deepest, size * JAW.deep);
  const below = (part: number): P2 => [
    from[0] + size * part,
    from[1] + (to[1] - from[1]) * part + deep * Math.sin(Math.PI * part) ** 0.6,
  ];
  const jaw = Array.from({ length: 13 }, (_, nth) => below(nth / 12));
  const line = columns(lines)
    .filter((x) => x > from[0] && x < to[0])
    .map((x): P2 => [x, edgesAt(lines, x)?.low ?? from[1]]);
  pen.save();
  outline(pen, [from, ...line, to, ...jaw.toReversed()]);
  pen.fillStyle = INSIDE;
  pen.fill();
  pen.clip();
  paintTongue(pen, { middle: from[0] + size / 2, size: size * 1.3, bottom: below(0.5)[1] }, open);
  pen.restore();
  smudge(
    pen,
    jaw.map(([x, y]): P3 => [x, y, JAW.width]),
    color,
    seed,
  );
}

// ------------------------------------------------------------------ both
function outline(pen: Pen, places: readonly P2[]): void {
  pen.beginPath();
  for (const [x, y] of places) pen.lineTo(x, y);
  pen.closePath();
}

interface Place {
  middle: number;
  size: number;
  bottom: number;
}

function paintTongue(pen: Pen, { middle, size, bottom }: Place, open: number): void {
  pen.beginPath();
  pen.ellipse(middle + 2, bottom + 3 - 4 * open, size * 0.27, 10 * open, 0.05, 0, 7);
  pen.fillStyle = TONGUE.fill;
  pen.fill();
  pen.lineWidth = 1.2;
  pen.strokeStyle = TONGUE.edge;
  pen.stroke();
}
