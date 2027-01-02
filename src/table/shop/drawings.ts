/** Things on the counter that are drawn in ink instead of painted: the spare fuse, a grain of dust, and the drawer of the till. */
import type { P2 } from '../../art/brush.ts';
import { lerp } from '../../engine/ease.ts';
import { at, blob, edges, INK, kissed, poly, rim, spot, svg, uri } from '../../ui/scrawl.ts';
import { filled, points, stroke } from '../ink.ts';

const TIN = '#c3bfd6';
const DARK_TIN = '#7d769c';
/** Like the painted till in the light of the lamps. */
const WOOD = '#6e543a';
const DARK_WOOD = '#43321f';
const LIGHT_WOOD = '#b08c5f';
/** Like the dust in your jar. A whole heap of it is darker. */
const DUST = '#d3edb4';
const LIGHT_DUST = '#f4ffe0';
const HEAP = '#a9c884';

/** A glass tube with a thin wire between two caps of tin. It lies aslant: standing upright it would be a spool of thread. */
export function spareFuse(): string {
  const glass = points('31,30 69,30 69,120 31,120');
  const wire = stroke(points('50,30 50,52 43,62 57,74 43,86 50,96 50,120'), 4.6, '#ff6a1f', 3);
  const light = stroke(points('39,46 38,76 39,102'), 5, '#ffffff', 2);
  const body = at(poly(glass), '#a9e4ff', 'opacity=".72"') + wire + light + edges(glass, 4.5, 3, 1);
  return svg(
    100,
    150,
    `<g transform="translate(50 75) rotate(27) scale(.88) translate(-50 -75)">${body}${cap(2, 38)}${cap(112, 148)}</g>`,
  );
}

/** A glass bell on a wooden foot. Under it hangs a kiss of hers. */
export function glassBell(): string {
  const dome = points('20,150 22,96 34,50 54,24 76,16 98,24 118,50 130,96 132,150');
  const foot = points('8,146 76,140 144,146 140,166 76,172 12,166');
  const kiss = `<g transform="translate(37 62) rotate(-7) scale(.39)">${kissed('#17101f', 5)}</g>`;
  const shine =
    stroke(points('40,58 32,90 31,124'), 7, '#ffffff', 2) + stroke(points('110,44 119,66'), 5, '#ffffff', 4);
  const glass = at(blob(dome), '#f3d9ff', 'opacity=".5"') + kiss + shine + rim(dome, 4.5);
  return svg(152, 176, spot(76, 11, 9, WOOD) + glass + at(blob(foot), WOOD) + rim(foot, 4.5));
}

/** A tin cap of the fuse, between two heights. It is hardly wider than the glass. */
function cap(top: number, bottom: number): string {
  const shape = points(`26,${top + 2} 74,${top} 75,${bottom} 25,${bottom}`);
  const shade = points(`57,${top + 2} 74,${top + 1} 75,${bottom} 57,${bottom}`);
  const light = stroke(points(`34,${top + 7} 34,${bottom - 7}`), 6, '#ffffff', 2);
  return filled(shape, TIN) + filled(shade, DARK_TIN) + light + edges(shape, 5, 4, 1);
}

/** A grain of the dust from her wings: a star with four points. This one is a background picture. */
export function grainOfDust(): string {
  const star = points('30,3 37,23 57,30 37,37 30,57 23,37 3,30 23,23');
  return uri(60, 60, filled(star, DUST) + spot(30, 30, 7, LIGHT_DUST) + edges(star, 4, 3, 1));
}

/** The front of the drawer in the painted till, in stage pixels, clockwise from the top left. */
const FRONT = points('1558,737 1698,764 1697,845 1559,812');
/** How far it can be pulled out. */
const PULLED: P2 = [-104, 20];

/** The drawer over the painted one: 0 is shut, 1 is open. */
export function drawer(open: number): string {
  const front = FRONT.map(([x, y]): P2 => [x + PULLED[0] * open, y + PULLED[1] * open]);
  const inside = [FRONT[0], FRONT[1], front[1], front[0]];
  const side = [FRONT[1], FRONT[2], front[2], front[1]];
  return svg(1920, 1080, drawInside(inside, open) + drawSide(side) + drawFront(front));
}

/** A dark hole with a heap of dust in it: the dust of a whole street. */
function drawInside(corners: P2[], open: number): string {
  const [backLeft, backRight, frontRight, frontLeft] = corners;
  const lift = 26 * open;
  const on = (along: number, deep: number, high: number): P2 => {
    const [x, y] = inFrame([backLeft, backRight, frontRight, frontLeft], along, 1 - deep);
    return [x, y - high * lift];
  };
  const heap = [on(0.06, 0, 0), on(0.2, 0.3, 0.4), on(0.45, 0.4, 1), on(0.72, 0.3, 0.6), on(0.94, 0, 0)];
  const light = stroke([on(0.3, 0.25, 0.55), on(0.44, 0.3, 0.85), on(0.56, 0.25, 0.75)], 7 * open, DUST);
  return filled(corners, '#1a0f22') + edges(corners, 5, 2, 2) + at(blob(heap), HEAP) + light + rim(heap, 4);
}

const drawSide = (corners: P2[]): string => filled(corners, DARK_WOOD) + edges(corners, 5, 3, 2);

/** The same as on the painting: a frame, and a dark slot for your fingers. */
function drawFront(corners: P2[]): string {
  const on = (x: number, y: number): P2 => inFrame(corners, x, y);
  const shade = [on(0, 0.8), on(1, 0.8), on(1, 1), on(0, 1)];
  const frame = [on(0.1, 0.18), on(0.9, 0.18), on(0.9, 0.78), on(0.1, 0.78)];
  const slot = [on(0.28, 0.4), on(0.72, 0.4), on(0.72, 0.6), on(0.28, 0.6)];
  return [
    filled(corners, WOOD),
    filled(shade, DARK_WOOD),
    stroke([on(0.02, 0.05), on(0.5, 0.05), on(0.97, 0.05)], 5, LIGHT_WOOD),
    edges(frame, 3, 5, 2),
    filled(slot, INK),
    stroke([on(0.3, 0.6), on(0.5, 0.6), on(0.72, 0.6)], 4, LIGHT_WOOD),
    edges(corners, 6, 4, 3),
  ].join('');
}

/** A place on something with four corners, clockwise from the top left. Both numbers go from 0 to 1. */
function inFrame([topLeft, topRight, bottomRight, bottomLeft]: P2[], x: number, y: number): P2 {
  return between(between(topLeft, topRight, x), between(bottomLeft, bottomRight, x), y);
}

const between = (a: P2, b: P2, t: number): P2 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
