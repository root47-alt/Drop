/** Things on the counter that are drawn in ink instead of painted: the spare fuse, and the drawer of the till. */
import type { P2 } from '../../art/brush.ts';
import { lerp } from '../../engine/ease.ts';
import { at, blob, edges, poly, rim, spot, svg } from '../../ui/scrawl.ts';
import { filled, points, stroke } from '../ink.ts';

const BRASS = '#c79a4e';
const DARK_BRASS = '#86602f';
const LIGHT_BRASS = '#f0cd84';
/** The till is of darker wood than anything else on the counter. */
const WOOD = '#96703f';
const DARK_WOOD = '#5f4427';

/** A glass tube with a thin wire between two caps. It stands on the counter. */
export function spareFuse(): string {
  const glass = points('24,34 76,32 78,118 22,120');
  const wire = stroke(points('50,38 44,62 56,82 49,114'), 3.4, '#ff8a2b', 3);
  const light = stroke(points('33,46 32,76 34,104'), 6, '#ffffff', 2);
  const body = at(poly(glass), '#ffe9b0', 'opacity=".6"') + wire + light + edges(glass, 4, 3, 2);
  return svg(100, 150, body + cap(8, 40) + cap(112, 144));
}

/** A brass cap of the fuse, between two heights. */
function cap(top: number, bottom: number): string {
  const shape = points(
    `18,${top + 4} 50,${top} 82,${top + 4} 83,${bottom - 3} 50,${bottom} 17,${bottom - 3}`,
  );
  const shade = points(`62,${top + 2} 82,${top + 5} 82,${bottom - 4} 60,${bottom - 1}`);
  const light = stroke(points(`28,${top + 8} 27,${bottom - 9}`), 6, LIGHT_BRASS, 2);
  return at(blob(shape), BRASS) + filled(shade, DARK_BRASS) + light + rim(shape, 4.5);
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

/** Dark felt, and the dust of a whole street. */
function drawInside(corners: P2[], open: number): string {
  const [backLeft, backRight, frontRight, frontLeft] = corners;
  const heaps = [0.18, 0.4, 0.6, 0.82].map((along, i) => {
    const [x, y] = between(between(frontLeft, frontRight, along), between(backLeft, backRight, along), 0.3);
    return spot(x, y, (i % 2 ? 15 : 10) * open, i % 2 ? '#ffc861' : '#ffe2a0', i, 0.55);
  });
  return filled(corners, '#1a0f22') + heaps.join('') + edges(corners, 5, 2, 2);
}

const drawSide = (corners: P2[]): string => filled(corners, DARK_WOOD) + edges(corners, 5, 3, 2);

function drawFront(corners: P2[]): string {
  const [topLeft, topRight, bottomRight, bottomLeft] = corners;
  const shade = [
    between(topLeft, bottomLeft, 0.72),
    between(topRight, bottomRight, 0.72),
    bottomRight,
    bottomLeft,
  ];
  const left = between(topLeft, bottomLeft, 0.45);
  const right = between(topRight, bottomRight, 0.45);
  const [x, y] = between(left, right, 0.5);
  const handle = stroke([between(left, right, 0.28), [x, y + 13], between(left, right, 0.72)], 11);
  return filled(corners, WOOD) + filled(shade, DARK_WOOD) + edges(corners, 6, 4, 3) + handle;
}

const between = (a: P2, b: P2, t: number): P2 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
