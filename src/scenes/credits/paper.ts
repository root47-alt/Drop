/** The long paper of the electricity bill, drawn in one piece, as long as the words need it. */
import type { P2, P3 } from '../../art/brush.ts';
import { CREAM, INK, at, dice, drift, ink, line, poly, svg, wob } from '../../ui/scrawl.ts';

/** How wide it is. Its edges lie a little further in, and inside of them there is room for a shadow. */
export const PAPER_WIDTH = 900;
const LEFT = 24;
const RIGHT = PAPER_WIDTH - 30;
const TOP = 26;
const FULL_TURN = Math.PI * 2;

/** `holes`: the outlines of what has been eaten out of it. One can see the room through them. */
export function billPaper(height: number, holes: readonly P2[][]): string {
  const left = longSide(LEFT, 3, height);
  const right = longSide(RIGHT, 9, height);
  const top = tornEdge(left[0][0], right[0][0], TOP, -1, 4);
  const bottom = tornEdge(left.at(-1)![0], right.at(-1)![0], height - TOP, 1, 7);
  const outline =
    poly([...top, ...right, ...bottom.toReversed(), ...left.toReversed()]) +
    holes.map((hole) => poly(hole)).join('');
  return svg(
    PAPER_WIDTH,
    height,
    at(outline, INK, 'fill-rule="evenodd" transform="translate(13 17)" opacity=".8"') +
      at(outline, CREAM, 'fill-rule="evenodd"') +
      fibres(height) +
      curl(height) +
      inkLine(left, 6, 2) +
      inkLine(right, 9, 3) +
      inkLine(top, 4.5, 5) +
      inkLine(bottom, 5.5, 6) +
      holes.map((hole, nth) => inkLine([...hole, hole[0]], 5, 20 + nth)).join(''),
  );
}

/** Somebody has eaten a hole into it, with a moth's patience: hollow after hollow, all the way round. */
export function eatenHole(x: number, y: number, radius: number, seed: number): P2[] {
  const HOLLOWS = 6;
  const PLACES = 5;
  return Array.from({ length: HOLLOWS }, (_, nth) => {
    const towards = (nth / HOLLOWS) * FULL_TURN;
    const depth = radius * (0.56 + 0.1 * dice(nth, seed));
    return Array.from({ length: PLACES }, (_, place): P2 => {
      const angle = towards - 1.15 + place * 0.56;
      return [
        x + Math.cos(towards) * radius * 0.62 + Math.cos(angle) * depth,
        y + Math.sin(towards) * radius * 0.58 + Math.sin(angle) * depth,
      ];
    });
  }).flat();
}

/** The two long sides bend slowly. */
function longSide(x: number, seed: number, height: number): P2[] {
  const places = Math.round(height / 60);
  return Array.from({ length: places + 1 }, (_, nth): P2 => [
    x + drift((nth * 60) / 330, seed) * 8,
    TOP + ((height - 2 * TOP) * nth) / places,
  ]);
}

/** Teeth, where it was torn off the roll. `up`: -1 at the top, 1 at the bottom. */
function tornEdge(from: number, to: number, y: number, up: -1 | 1, seed: number): P2[] {
  const steps = Math.round((to - from) / 27) * 2;
  return Array.from({ length: steps + 1 }, (_, nth): P2 => {
    const isEnd = nth === 0 || nth === steps;
    const step = nth + (isEnd ? 0 : 0.42 * wob(nth, seed + 1));
    const tooth = nth % 2 ? up * (9 + 11 * dice(nth, seed + 2)) : 0;
    return [from + ((to - from) * step) / steps, y + tooth + wob(nth, seed) * 3];
  });
}

/** Cheap paper: one sees what it was made of. */
function fibres(height: number): string {
  return Array.from({ length: Math.ceil(height / 60) }, (_, nth) => {
    const x = 60 + dice(nth, 5) * (PAPER_WIDTH - 130);
    const y = 60 + dice(nth, 6) * (height - 120);
    const angle = dice(nth, 8) * 3;
    const length = 6 + dice(nth, 9) * 14;
    const along = (part: number, width: number): P3 => [
      x + Math.cos(angle) * length * part,
      y + Math.sin(angle) * length * part,
      width,
    ];
    return line([along(0, 0.8), along(0.5, 1.9), along(1, 0.6)], nth % 3 ? '#e9d8bd' : '#cdb8cf', nth);
  }).join('');
}

/** It comes off a roll and still wants to go back: along the right side it turns away from the light, here more and there less. */
function curl(height: number): string {
  let soft = '';
  let hard = '';
  for (let y = 48, nth = 0; y < height - 44; y += 8, nth++) {
    const bend = drift(y / 230, 21) + 0.35;
    const length = (14 + 34 * bend) * (0.65 + 0.6 * dice(nth, 22));
    const x = RIGHT - 1 + drift(y / 330, 9) * 8;
    if (bend > 0.06) {
      const end: P3 = [x - length, y + 3 * wob(nth, 23), 0.6];
      soft += ink([[x, y, 4], [x - length * 0.5, y + 1, 3], end], nth, 0.4, 3);
    }
    if (bend > 0.55 && dice(nth, 24) > 0.15) {
      const end: P3 = [x - Math.min(26, length * 0.6), y + 3 + 2 * wob(nth, 25), 0.5];
      hard += ink([[x, y + 3, 3], [x - length * 0.25, y + 3, 2.2], end], nth + 5, 0.4, 3);
    }
  }
  return at(soft, '#e2ccae') + at(hard, INK);
}

/** The pen follows an edge, now with more and now with less ink. */
const inkLine = (edge: readonly P2[], width: number, seed: number): string =>
  line(
    edge.map(([x, y], nth): P3 => [x, y, width * (0.7 + 0.5 * dice(nth, seed))]),
    INK,
    seed,
    0.4,
  );
