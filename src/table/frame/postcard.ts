/**
 * What all that light is enough for (rules/ranks.ts), as a little picture postcard. It comes with the card of the night
 * from which on you light up something bigger. Every place is the same night with more light in it.
 */
import type { P2, P3 } from '../../art/places.ts';
import { RANKS, type Rank } from '../../rules/ranks.ts';
import { area, blob, clip, dice, edges, line, poly, rim, ring, spot, uri, wob } from '../../ui/scrawl.ts';

export const POSTCARD = { w: 320, h: 240 };
/** The white border around the picture. */
const BORDER = 15;

const INK = '#07050b';
const PAPER = '#fff3dc';
const SKY = '#241546';
const WALL = '#43297c';
const FAR_WALL = '#331f62';
const DARK = '#150c2b';
const LIGHT = '#ffc861';
const BRIGHT = '#fff2c2';
const PINK = '#ff3d8b';
const HAIR = '#cfd6a8';

/** The picture of a rank, for `background-image`. */
export function postcardOf(rank: Rank): string {
  const { w, h } = POSTCARD;
  const sheet = box(4, 4, w - 8, h - 8, 3);
  const frame = box(BORDER, BORDER, w - 2 * BORDER, h - 2 * BORDER, 5);
  const view = fill(SKY) + PLACES[RANKS.indexOf(rank)]();
  return uri(
    w,
    h,
    area(sheet, PAPER, false) + clip(poly(frame), view) + edges(frame, 5, 2, 3) + edges(sheet, 6, 9, 4),
  );
}

/** In the order of the ranks: from your room to the sun. */
const PLACES: readonly (() => string)[] = [
  room,
  hallway,
  wholeFloor,
  wholeBuilding,
  street,
  city,
  country,
  moon,
  sun,
];

// ------------------------------------------------------------------ the house

/** One window in a dark wall, and somebody behind it with two feathers on her head. */
function room(): string {
  const glass = box(98, 42, 124, 142, 4);
  return (
    fill(FAR_WALL) +
    bricks() +
    spot(160, 114, 128, WALL, 3) +
    area(glass, LIGHT, false) +
    clip(poly(glass), spot(160, 76, 42, BRIGHT, 5) + feathers(160, 184)) +
    bars(glass, 9) +
    edges(glass, 9, 4, 5) +
    edges([...box(84, 186, 152, 15, 7)], 6, 8, 3)
  );
}

/** Your door stands open a little, and that is enough. */
function hallway(): string {
  const floor = 176;
  return (
    fill(FAR_WALL) +
    area(box(-10, floor, 340, 80, 2), DARK, false) +
    area(
      [
        [118, floor],
        [178, floor],
        [300, 240],
        [70, 240],
      ],
      LIGHT,
      false,
    ) +
    door(20, floor, false) +
    door(244, floor, false) +
    area(box(112, 46, 68, 130, 6), BRIGHT, false) +
    area(
      [
        [180, 46],
        [214, 30],
        [214, 196],
        [180, floor],
      ],
      WALL,
      false,
    ) +
    edges(
      [
        [180, 46],
        [214, 30],
        [214, 196],
        [180, floor],
      ],
      6,
      3,
    ) +
    spot(206, 118, 5, LIGHT, 2) +
    edges(box(112, 46, 68, 130, 6), 7, 5) +
    line(stroke([-10, floor], [110, floor + 1]), INK, 3) +
    line(stroke([216, floor + 1], [330, floor]), INK, 5)
  );
}

function wholeFloor(): string {
  return (
    fill(FAR_WALL) + windows({ x: 26, y: 26, columns: 5, rows: 4, isLit: (row) => row === 1 }) + ledges()
  );
}

function wholeBuilding(): string {
  return (
    stars(6) +
    house(8, 96, 74, DARK) +
    house(246, 74, 80, DARK) +
    spot(160, 130, 118, WALL, 4) +
    house(96, 24, 130, FAR_WALL) +
    windows({ x: 110, y: 40, columns: 4, rows: 5, w: 20, h: 24, gapX: 27, gapY: 36 })
  );
}

// ------------------------------------------------------------------ outside

/** Both sides of it run towards the same point. */
function street(): string {
  const far: P2 = [160, 96];
  const side = (left: boolean): string => {
    const at = (x: number, y: number): P2 => [left ? x : 320 - x, y];
    const wall: P2[] = [at(-8, -6), at(118, 70), at(118, 126), at(-8, 250)];
    const lights = [0.12, 0.42, 0.68].flatMap((t) => [0.24, 0.56].map((down) => paneOf(at, t, down)));
    return area(wall, FAR_WALL, false) + lights.join('') + edges(wall, 7, left ? 3 : 6);
  };
  return (
    stars(5) +
    spot(far[0], far[1] + 14, 62, WALL, 3) +
    spot(far[0], far[1] + 28, 30, LIGHT, 7) +
    spot(far[0], far[1] + 30, 17, BRIGHT, 5) +
    area(
      [
        [118, 126],
        [202, 126],
        [330, 250],
        [-10, 250],
      ],
      LIGHT,
      false,
    ) +
    area(
      [
        [150, 126],
        [170, 126],
        [214, 250],
        [106, 250],
      ],
      BRIGHT,
      false,
    ) +
    side(true) +
    side(false)
  );
}

/** A window in the wall of the street: it gets smaller the further away it is. */
function paneOf(at: (x: number, y: number) => P2, t: number, down: number): string {
  const edge = (along: number, k: number): P2 => {
    const top = -6 + 76 * along;
    const bottom = 250 - 124 * along;
    return at(-8 + 126 * along, top + (bottom - top) * k);
  };
  const pane = [edge(t, down), edge(t + 0.16, down), edge(t + 0.16, down + 0.2), edge(t, down + 0.2)];
  return area(pane, LIGHT, false) + edges(pane, 4, 2, 2);
}

function city(): string {
  const towers: [x: number, top: number, width: number][] = [
    [6, 104, 48],
    [60, 66, 44],
    [110, 92, 40],
    [156, 40, 50],
    [212, 84, 42],
    [260, 58, 54],
  ];
  return (
    spot(160, 190, 190, WALL, 5, 0.8) +
    beam(74, 66, -34) +
    beam(182, 40, 30) +
    beam(284, 58, 8) +
    towers
      .map(([x, top, width], nth) => {
        const columns = Math.floor((width - 8) / 12);
        return (
          house(x, top, width, DARK) +
          windows({ x: x + 7, y: top + 12, columns, rows: 9, w: 7, h: 9, gapX: 12, gapY: 16, seed: nth })
        );
      })
      .join('')
  );
}

/** From so high up that the earth bends. Every dot is a town, and most of them lie close together. */
function country(): string {
  const earth: P2[] = [
    [-60, 150],
    [30, 84],
    [160, 62],
    [290, 84],
    [380, 150],
    [380, 320],
    [-60, 320],
  ];
  const land: P2[] = [
    [36, 130],
    [88, 96],
    [150, 92],
    [204, 84],
    [262, 104],
    [292, 150],
    [256, 190],
    [204, 186],
    [170, 214],
    [112, 206],
    [84, 176],
    [44, 168],
  ];
  const cities: P2[] = [
    [106, 128],
    [214, 124],
    [158, 172],
    [256, 160],
  ];
  const towns = cities.flatMap(([x, y], city) =>
    Array.from({ length: 13 }, (_, nth) => {
      const angle = nth * 2.4;
      const far = 9 + 8.4 * Math.sqrt(nth) * (1 + 0.5 * dice(nth, city));
      return spot(
        x + Math.cos(angle) * far,
        y + Math.sin(angle) * far * 0.7,
        1.6 + 2 * dice(nth, city + 5),
        LIGHT,
        nth,
      );
    }),
  );
  return (
    stars(12) +
    area(earth, DARK) +
    clip(blob(earth), area(land, WALL) + rim(land, 5, 0.4, 0.8, 2) + towns.join('')) +
    cities
      .map(([x, y], nth) => spot(x, y, 12 - nth, LIGHT, nth) + spot(x, y, 7 - nth, BRIGHT, nth + 2))
      .join('') +
    rim(earth, 6, 0, -0.8, 4, BRIGHT)
  );
}

/** Nobody has ever seen it from down here. There is a bus stop. */
function moon(): string {
  const ground: P2[] = [
    [-50, 160],
    [60, 112],
    [170, 104],
    [280, 124],
    [370, 176],
    [370, 320],
    [-50, 320],
  ];
  const crater = (x: number, y: number, size: number, seed: number): string =>
    spot(x, y, size, BRIGHT, seed, 0.4) +
    spot(x + size * 0.03, y + size * 0.05, size * 0.84, '#9a6a2c', seed + 1, 0.34) +
    spot(x + size * 0.1, y + size * 0.14, size * 0.7, '#d79f45', seed + 2, 0.22);
  return (
    stars(14) +
    area(ground, LIGHT) +
    area(
      [
        [40, 128],
        [170, 110],
        [262, 126],
        [180, 150],
        [70, 156],
      ],
      BRIGHT,
    ) +
    crater(78, 176, 40, 2) +
    crater(178, 206, 30, 5) +
    crater(272, 190, 34, 8) +
    rim(ground, 7, 0, -0.6, 3) +
    line(stroke([206, 150], [208, 56], 6), INK, 2) +
    area(box(184, 32, 46, 40, 4), PINK, false) +
    edges(box(184, 32, 46, 40, 4), 6, 3, 3) +
    nine(207, 52)
  );
}

/** It has to wear sunglasses. */
function sun(): string {
  const middle: P2 = [160, 128];
  const rays = Array.from({ length: 13 }, (_, nth) => {
    const angle = (nth / 13) * Math.PI * 2 + 0.2;
    const reach = (far: number, turn = 0): P2 => [
      middle[0] + Math.cos(angle + turn) * far,
      middle[1] + Math.sin(angle + turn) * far,
    ];
    return area([reach(84, -0.13), reach(132 + 22 * wob(nth, 3)), reach(84, 0.13)], LIGHT, false);
  });
  const lens = (x: number): P2[] => [
    [x - 33, 102],
    [x + 31, 100],
    [x + 26, 132],
    [x - 2, 142],
    [x - 27, 130],
  ];
  return (
    fill('#b3124f') +
    spot(middle[0], middle[1], 150, '#e0473c', 2) +
    rays.join('') +
    spot(middle[0], middle[1], 78, LIGHT, 4) +
    spot(middle[0] - 8, middle[1] - 10, 58, BRIGHT, 6) +
    ring(middle[0], middle[1], 79, 7, INK, 4) +
    [122, 196]
      .map((x) => area(lens(x), INK) + line(stroke([x - 14, 112], [x + 2, 110], 5), PAPER, 2))
      .join('') +
    line(stroke([92, 104], [228, 102], 8), INK, 3) +
    line(
      [
        [132, 166, 4],
        [158, 176, 7],
        [186, 162, 4],
      ],
      INK,
      5,
    )
  );
}

// ------------------------------------------------------------------ what they are made of

const fill = (colour: string): string => area(box(-10, -10, 340, 260, 1), colour, false);

/** Four corners, and none of them where a machine would put it. */
function box(x: number, y: number, w: number, h: number, seed: number): P2[] {
  const most = Math.min(2.4, Math.min(w, h) * 0.12);
  const off = (nth: number): number => wob(nth, seed) * most;
  return [
    [x + off(0), y + off(1)],
    [x + w + off(2), y + off(3)],
    [x + w + off(4), y + h + off(5)],
    [x + off(6), y + h + off(7)],
  ];
}

const stroke = (from: P2, to: P2, width = 6): P3[] => [
  [...from, width * 0.8],
  [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2 + 1, width],
  [...to, width * 0.7],
];

function house(x: number, top: number, width: number, wall: string): string {
  const corners = box(x, top, width, 260, x);
  return area(corners, wall, false) + edges(corners, 6, x + 2, 3);
}

interface Rows {
  x: number;
  y: number;
  columns: number;
  rows: number;
  w?: number;
  h?: number;
  gapX?: number;
  gapY?: number;
  seed?: number;
  isLit?: (row: number) => boolean;
}

function windows({
  x,
  y,
  columns,
  rows,
  w = 38,
  h = 36,
  gapX = 56,
  gapY = 54,
  seed = 1,
  isLit = () => true,
}: Rows): string {
  const panes: string[] = [];
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const pane = box(x + column * gapX, y + row * gapY, w, h, seed + row * 7 + column);
      const isLarge = w > 15;
      panes.push(area(pane, isLit(row) ? LIGHT : DARK, false));
      if (isLarge && isLit(row))
        panes.push(
          area(box(x + column * gapX + 4, y + row * gapY + 4, w * 0.4, h * 0.4, row), BRIGHT, false),
        );
      if (isLarge) panes.push(edges(pane, 5, row + column, 2));
    }
  }
  return panes.join('');
}

/** Between two floors runs a ledge. */
const ledges = (): string =>
  [70, 124, 178].map((y, nth) => line(stroke([-10, y], [330, y + 2], 5), INK, nth + 2)).join('');

const bricks = (): string =>
  Array.from({ length: 12 }, (_, nth) => {
    const x = 20 + ((nth * 83) % 270);
    const y = 26 + nth * 16;
    return line(stroke([x, y], [x + 26, y + 1], 3), DARK, nth);
  }).join('');

function bars([[left, top], [right], [, bottom]]: readonly P2[], width: number): string {
  const x = (left + right) / 2;
  const y = top + (bottom - top) * 0.42;
  return (
    line(stroke([x, top], [x + 1, bottom], width), INK, 2) +
    line(stroke([left, y], [right, y + 1], width), INK, 3)
  );
}

function door(x: number, floor: number, isOpen: boolean): string {
  const corners = box(x, 50, 58, floor - 50, x);
  return area(corners, isOpen ? LIGHT : WALL, false) + edges(corners, 6, x) + spot(x + 46, 118, 4, INK, 1);
}

/** The top of her head behind the window sill: pale hair, and two feathers that are toothed on both sides. */
function feathers(x: number, y: number): string {
  const feather = (side: 1 | -1): string => {
    const along = (t: number, aside: number): P2 => [
      x + side * (14 + 30 * t + 30 * aside),
      y - 30 - 58 * t + 18 * aside,
    ];
    const teeth = (edge: 1 | -1): P2[] =>
      [0, 1, 2, 3, 4].flatMap((nth): P2[] => [
        along(nth / 5, edge * 0.12),
        along((nth + 0.75) / 5, edge * (0.42 - 0.05 * nth)),
      ]);
    return (
      area([...teeth(1), along(1.08, 0), ...teeth(-1).reverse()], PINK, false) +
      line(
        [
          [...along(-0.1, 0), 3],
          [...along(0.5, -0.03), 3],
          [...along(1, 0), 2],
        ],
        INK,
        4,
      )
    );
  };
  const hair: P2[] = [
    [x - 44, y + 10],
    [x - 38, y - 20],
    [x - 14, y - 38],
    [x + 16, y - 37],
    [x + 40, y - 18],
    [x + 45, y + 10],
  ];
  return feather(-1) + feather(1) + area(hair, HAIR) + rim(hair, 7, 0.2, -0.6, 3);
}

/** A ray of light from the top of a tower. */
const beam = (x: number, y: number, lean: number): string =>
  area(
    [
      [x - 3, y],
      [x + 3, y],
      [x + lean + 22, -20],
      [x + lean - 22, -20],
    ],
    LIGHT,
    false,
  );

const stars = (count: number): string =>
  Array.from({ length: count }, (_, nth) =>
    spot(22 + 276 * dice(nth, 7), 22 + 80 * dice(nth, 3), nth % 3 ? 1.8 : 3.2, BRIGHT, nth),
  ).join('');

/** The number of the bus. */
const nine = (x: number, y: number): string =>
  ring(x, y - 5, 7, 5, PAPER, 2) +
  line(
    [
      [x + 7, y - 4, 4],
      [x + 6, y + 6, 4],
      [x - 1, y + 13, 3],
    ],
    PAPER,
    3,
  );
