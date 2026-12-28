import { curve, type P2, type P3 } from '../art/brush.ts';
import { LETTERS, type Lock } from './logo_letters.ts';
import { area, at, blob, clip, dice, drift, ink, line, poly, rim, spot, wob } from './scrawl.ts';

/**
 * The name of the game, drawn: a moth whose body is the bulb. The bulb is the O of BLACKOUT, its filament is a smile, and the spots on the wings are her eyes.
 * So the whole thing is a face, and when the light goes out only the eyes and the smile stay on.
 */
export interface LogoOpt {
  /** Width in pixels. */ width?: number;
  /** The bulb burns. */ lit?: boolean;
  /** The wire it hangs on. */ wire?: boolean;
}
/** Size of the drawing and where the bulb hangs in it, for everything that is attached to the logo. */
export const LOGO = {
  w: 1360,
  h: 600,
  bulb: [716, 340, 98] as [number, number, number],
  /** The cord comes out from behind the wing here. */ cord: [1172, 316] as P2,
};
const [BX, BY, BR] = LOGO.bulb;

// ---------------------------------------------------------------- colours, with the light on and off
interface Pal {
  paper: string;
  shade: string;
  wing: string;
  deep: string;
  high: string;
  rim: string;
  feather: string;
  line: string;
  white: string;
  iris: string;
  swirl: string;
  shine: string;
  glass: [string, string, string, string];
  wire: string;
  lip: string;
  metal: [string, string];
}
const LIT: Pal = {
  paper: '#fff6e4',
  shade: '#ffb3cf',
  wing: '#ff3d8b',
  deep: '#b01e63',
  high: '#ff7fb2',
  rim: '#4d0f3f',
  feather: '#ff5c9f',
  line: '#07050b',
  white: '#fff6e4',
  iris: '#ff3d8b',
  swirl: '#7a0f45',
  shine: '#ffffff',
  glass: ['#ffc94f', '#ffe596', '#fffbe6', '#f39a2b'],
  wire: '#c8481b',
  lip: '#d9155a',
  metal: ['#8d7fb8', '#5b4a8c'],
};
const DARK: Pal = {
  paper: '#5b4b92',
  shade: '#382968',
  wing: '#2b1c54',
  deep: '#1b1040',
  high: '#35266a',
  rim: '#120a2a',
  feather: '#3b2b6d',
  line: '#040208',
  white: '#ffd3e6',
  iris: '#ff3d8b',
  swirl: '#8a1450',
  shine: '#ffffff',
  glass: ['#150d2b', '#1a1136', '#1d1239', '#4a1450'],
  wire: '#3a2b68',
  lip: '#ff3d8b',
  metal: ['#3a2d61', '#241943'],
};

// ---------------------------------------------------------------- strokes
/** Outline of one brush stroke. `cut` takes that much away from the side that looks to (x, y): what is left over is the shade. */
function lock(p: Lock, seed: number, n = 5, cut: P2 = [0, 0]): string {
  const s = curve(p, n),
    m = s.length,
    L: number[][] = [],
    R: number[][] = [];
  for (let i = 0; i < m; i++) {
    const a = s[Math.max(0, i - 1)],
      b = s[Math.min(m - 1, i + 1)],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
      dx = (b[0] - a[0]) / l,
      dy = (b[1] - a[1]) / l,
      w = Math.max(0.2, s[i][2]) / 2,
      j = 0.2 * Math.min(1.6, 0.35 + w * 0.16),
      q = -dy * cut[0] + dx * cut[1];
    let u = w + drift((i * 3.8) / n, seed) * j - Math.max(0, q),
      v = w + drift((i * 3.8) / n, seed + 31) * j - Math.max(0, -q);
    if (u + v < 0) {
      if (q > 0) u = -v;
      else v = -u;
    }
    L.push([s[i][0] - dy * u, s[i][1] + dx * u]);
    R.push([s[i][0] + dy * v, s[i][1] - dx * v]);
  }
  return poly([...L, ...R.reverse()]);
}
/** The same stroke with `g` more on every side. A pointed end stays pointed, it only reaches further. */
function grow(p: Lock, g: number, reach = 1.5): Lock {
  const n = p.length,
    q = p.map(([x, y, w]) => [x, y, w + 2 * g]) as Lock;
  const on = (a: Lock[number], b: Lock[number]): Lock[number] => {
    const l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1;
    return [a[0] + ((a[0] - b[0]) / l) * g * reach, a[1] + ((a[1] - b[1]) / l) * g * reach, 0];
  };
  if (p[n - 1][2] < 2) {
    q[n - 1] = [p[n - 1][0], p[n - 1][1], g * 1.25];
    q.push(on(p[n - 1], p[n - 2]));
  }
  if (p[0][2] < 2) {
    q[0] = [p[0][0], p[0][1], g * 1.25];
    q.unshift(on(p[0], p[1]));
  }
  return q;
}
/** A hair inside a stroke: from t0 to t1 of its length, drifting from one side (-1..1) to the other. */
function hair(p: Lock, t0: number, t1: number, s0: number, s1: number, w: number): Lock {
  const c = curve(p, 8),
    m = c.length,
    out: Lock = [];
  for (let i = 0; i <= 8; i++) {
    const u = i / 8,
      f = (t0 + (t1 - t0) * u) * (m - 1),
      k = Math.min(m - 2, Math.floor(f)),
      a = c[k],
      b = c[k + 1],
      r = f - k,
      l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
      d = ((s0 + (s1 - s0) * u) * (a[2] + (b[2] - a[2]) * r)) / 2;
    out.push([
      a[0] + (b[0] - a[0]) * r + ((b[1] - a[1]) / l) * d,
      a[1] + (b[1] - a[1]) * r - ((b[0] - a[0]) / l) * d,
      w * Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.1)),
    ]);
  }
  return out;
}
// ---------------------------------------------------------------- letters
type Put = readonly [ch: string, x: number, y: number, size: number, turn?: number];
/** Black around everything and heavier below, flat colour, one flat shade on the side that looks away from the bulb, two hairs in every lock. */
function word(list: readonly Put[], c: Pal, edge: number, fine = 7): string {
  let back = '',
    front = '';
  list.forEach(([ch, x, y, k, r = 0], n) => {
    const cs = Math.cos(r),
      sn = Math.sin(r),
      away = x + 40 * k < BX ? -1 : 1;
    const S = LETTERS[ch].map(
      (s) =>
        s.map(([a, b, w]) => {
          const X = a * k,
            Y = (b - 70) * k;
          return [x + X * cs - Y * sn, y + X * sn + Y * cs, w * k * 1.2];
        }) as Lock,
    );
    S.forEach((s, i) => {
      const id = n * 7 + i,
        W = Math.max(...s.map((q) => q[2])),
        t = W * 0.18;
      back += lock(
        grow(s, edge * 1.16).map(([a, b, w]) => [a + edge * 0.12, b + edge * 0.3, w]),
        id,
        fine - 2,
      );
      front +=
        at(lock(grow(s, edge * 0.17, 0.6), id, fine), c.line) +
        at(lock(s, id, fine), c.shade) +
        at(lock(s, id, fine, [away * t, t * 0.7]), c.paper);
      if (W > 15 * k)
        front += at(
          lock(hair(s, 0.09, 0.34, -0.1, 0.25, 2.5 * k), i, 1) +
            lock(hair(s, 0.985, 0.76, 0.15, -0.3, 2.5 * k), i, 1),
          c.line,
        );
    });
  });
  return at(back, c.line) + front;
}
const BIG: readonly Put[] = [
    ['B', 60, 322, 1.6, -0.03],
    ['L', 182, 326, 1.46],
    ['A', 288, 320, 1.46],
    ['C', 404, 322, 1.46],
  ],
  K: readonly Put[] = [['K', 514, 320, 1.46]],
  END: readonly Put[] = [
    ['U', 858, 322, 1.46],
    ['T', 1004, 318, 1.52],
  ];
const SMALL: readonly Put[] = [
  ['M', 330, 140, 0.78, -0.03],
  ['O', 422, 136, 0.78],
  ['T', 494, 138, 0.78],
  ['H', 570, 136, 0.78],
  ['G', 788, 136, 0.78],
  ['I', 860, 136, 0.78],
  ['R', 894, 138, 0.78],
  ['L', 970, 134, 0.78, 0.02],
];

// ---------------------------------------------------------------- wings
/** Points are written for the right wing. The left one is its mirror image, a little longer. */
const side =
  (f: number) =>
  (p: readonly number[]): P2 =>
    f > 0 ? [BX + p[0], p[1]] : [BX - p[0] * 1.1, p[1] + 5];
const UPPER = [
    [30, 340],
    [33, 256],
    [83, 174],
    [175, 104],
    [285, 56],
    [405, 22],
    [530, 5],
    [588, 17],
    [592, 48],
    [560, 102],
    [528, 162],
    [514, 228],
    [503, 298],
    [456, 346],
    [325, 368],
    [175, 374],
  ],
  LOWER = [
    [30, 340],
    [165, 340],
    [305, 356],
    [395, 386],
    [417, 428],
    [395, 470],
    [345, 500],
    [275, 512],
    [195, 500],
    [105, 466],
    [35, 424],
  ];
const TAIL: Lock = [
  [225, 480, 34],
  [305, 512, 34],
  [388, 547, 25],
  [468, 566, 18],
  [532, 551, 12],
  [550, 520, 6],
  [532, 504, 0],
];
function wing(f: number, c: Pal): string {
  const m = side(f),
    M = (q: readonly (readonly number[])[]): P2[] => q.map(m),
    s = f > 0 ? 5 : 3,
    up = M(UPPER),
    low = M(LOWER),
    dl = blob(low),
    du = blob(up),
    x = f > 0 ? 0.25 : -0.25;
  const vein = (q: number[][], w: number, i: number): string => {
    const p = curve(q, 5);
    return line(
      p.map((r, j) => {
        const t = j / (p.length - 1);
        return [...m(r), w * (t < 0.12 ? 0.5 + t * 4 : 1.04 - t)] as unknown as P3;
      }),
      c.line,
      s + i,
      0.3,
    );
  };
  const tail = TAIL.map(([a, b, w]) => [...m([a, b]), w]) as unknown as Lock;
  let o =
    at(lock(grow(tail, 9), s), c.line) +
    at(lock(tail, s), c.deep) +
    at(lock(tail, s, 5, [0, 9]), c.wing) +
    at(lock(hair(tail, 0.2, 0.86, 0.1, 0.1, 3), s, 2), c.line);
  o +=
    at(dl, c.deep) +
    clip(
      dl,
      area(
        M([
          [295, 480],
          [365, 470],
          [405, 430],
          [391, 396],
          [355, 380],
          [435, 370],
          [435, 480],
          [335, 530],
          [255, 530],
        ]),
        c.wing,
      ) +
        vein(
          [
            [35, 380],
            [165, 400],
            [275, 440],
            [335, 500],
          ],
          7,
          1,
        ) +
        vein(
          [
            [55, 360],
            [205, 372],
            [315, 392],
            [399, 424],
          ],
          7,
          2,
        ),
    ) +
    rim(low, 10, x, 0.9, s, c.line);
  // The brush ran dry on the way out: that is the shade under the words.
  let dry = '';
  for (let i = 0; i < 26; i++) {
    const t = i / 25,
      y = 190 + 170 * t,
      a = 95 + 40 * dice(i, s),
      l = 130 + 250 * dice(i, s + 3) * (0.5 + 0.5 * t);
    dry += ink(
      [
        [...m([a, y]), 10],
        [...m([a + l * 0.55, y - 24 * (1 - t) - 8]), 8 + 5 * dice(i, s + 5)],
        [...m([a + l, y - 60 * (1 - t) - 14]), 0],
      ] as unknown as P3[],
      s + i,
      0.4,
    );
  }
  const front = curve(
    M([
      [33, 262],
      [83, 184],
      [177, 114],
      [287, 66],
      [407, 33],
      [530, 16],
      [590, 30],
    ]),
    6,
  );
  o +=
    at(du, c.wing) +
    clip(
      du,
      area(
        M([
          [30, 380],
          [30, 230],
          [95, 170],
          [195, 150],
          [255, 220],
          [235, 300],
          [195, 390],
        ]),
        c.deep,
      ) +
        at(dry, c.deep) +
        area(
          M([
            [615, 0],
            [605, 60],
            [548, 162],
            [534, 300],
            [456, 366],
            [395, 374],
            [463, 312],
            [484, 228],
            [496, 150],
            [534, 80],
          ]),
          c.deep,
        ) +
        area(
          M([
            [315, 92],
            [415, 62],
            [455, 74],
            [425, 112],
            [335, 128],
            [255, 146],
          ]),
          c.high,
        ) +
        vein(
          [
            [35, 320],
            [175, 206],
            [335, 126],
            [540, 62],
          ],
          8,
          3,
        ) +
        vein(
          [
            [37, 330],
            [205, 258],
            [365, 214],
            [512, 188],
          ],
          8,
          4,
        ) +
        vein(
          [
            [39, 338],
            [205, 312],
            [365, 290],
            [497, 276],
          ],
          8,
          5,
        ) +
        line(
          front.map(
            (q, i) =>
              [q[0], q[1], 23 * (0.45 + 0.7 * Math.sin(Math.PI * (i / front.length) * 0.86 + 0.24))] as P3,
          ),
          c.rim,
          s,
          0.2,
        ) +
        [
          [574, 80, 528, 94],
          [546, 138, 498, 142],
          [528, 196, 478, 192],
          [520, 254, 470, 244],
          [498, 314, 454, 290],
        ]
          .map(([a, b, p, q], i) =>
            line(
              [
                [...m([a, b]), 13],
                [...m([(a + p) / 2, (b + q) / 2 + 2]), 6],
                [...m([p, q]), 0],
              ] as unknown as P3[],
              c.line,
              s + i,
            ),
          )
          .join(''),
    ) +
    rim(up, 11, x, 0.9, s + 1, c.line);
  return o;
}
const EYE = { x: 494, y: 110, r: 50 };
/** Her eye in three layers, so that it can look around and blink: what is behind the iris, the iris, the lid. */
function eye(f: number, c: Pal): { white: string; iris: string; lid: string; shut: string } {
  const [x, y] = side(f)([EYE.x, EYE.y]),
    r = EYE.r,
    s = f > 0 ? 6 : 2,
    p = (a: number, b: number): P2 => [x + a * r * f, y + b * r];
  const lash = (list: number[][]): string =>
    list
      .map(([a, b, d, e], i) =>
        line(
          [
            [...p(a, b), r * 0.26],
            [...p((a + d) / 2 + 0.04, (b + e) / 2 + 0.05), r * 0.15],
            [...p(d, e), 0],
          ] as unknown as P3[],
          c.line,
          s + i,
          0.2,
        ),
      )
      .join('');
  const turn: P3[] = Array.from({ length: 26 }, (_, i) => {
    const t = i / 25,
      a = t * 13 * f + 0.6,
      k = r * (0.04 + 0.6 * t);
    return [x + Math.cos(a) * k, y + Math.sin(a) * k * 1.04, r * (0.13 - 0.1 * Math.abs(t - 0.45))];
  });
  const flick = lash([
    [0.92, -0.5, 1.62, -0.78],
    [1.06, -0.24, 1.72, -0.3],
    [1.1, 0.04, 1.6, 0.16],
  ]);
  return {
    white: spot(x, y, r * 1.2, c.line, s, 1.02) + spot(x, y, r * 1.02, c.white, s + 1, 1),
    iris:
      spot(x, y, r * 0.8, c.line, s + 2, 1.04) +
      spot(x, y, r * 0.71, c.iris, s + 3, 1.04) +
      line(turn, c.swirl, s, 0.3) +
      spot(x - r * 0.28, y - r * 0.2, r * 0.18, c.shine, s + 4) +
      spot(x + r * 0.3, y + r * 0.42, r * 0.09, c.shine, s + 5),
    lid:
      area(
        [
          p(-1.24, 0.1),
          p(-1.22, -0.5),
          p(-0.8, -1.06),
          p(-0.1, -1.32),
          p(0.66, -1.14),
          p(1.18, -0.62),
          p(1.3, -0.08),
          p(1.02, -0.2),
          p(0.62, -0.54),
          p(0, -0.68),
          p(-0.6, -0.52),
          p(-0.98, -0.12),
        ],
        c.line,
      ) + flick,
    shut:
      spot(x, y, r * 1.2, c.line, s, 1.02) +
      spot(x, y - r * 0.08, r * 1.02, c.wing, s + 1, 0.98) +
      line(
        [
          [...p(-1.1, 0.02), r * 0.12],
          [...p(-0.6, 0.36), r * 0.3],
          [...p(0.1, 0.48), r * 0.36],
          [...p(0.74, 0.28), r * 0.34],
          [...p(1.18, -0.06), r * 0.2],
        ] as unknown as P3[],
        c.line,
        s,
        0.2,
      ) +
      lash([
        [0.5, 0.42, 0.78, 0.96],
        [0.84, 0.24, 1.34, 0.62],
        [1.08, 0.02, 1.66, 0.14],
      ]),
  };
}
/** A feathered antenna along a line: narrow barbs, close together. */
function feather(p: readonly P2[], c: Pal, seed: number, fat: number): string {
  const s = curve(p, 8),
    n = s.length,
    N = 21;
  let back = '',
    front = '';
  for (const f of [-1, 1])
    for (let i = N; i >= 1; i--) {
      const t = i / (N + 0.4),
        k = Math.min(n - 1, Math.floor(t * (n - 1))),
        a = s[Math.max(0, k - 1)],
        b = s[Math.min(n - 1, k + 1)],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
        ux = (b[0] - a[0]) / l,
        uy = (b[1] - a[1]) / l,
        w = fat * Math.sin(Math.PI * (0.1 + 0.84 * t)) ** 0.75 * (0.86 + 0.28 * dice(i, seed + f)),
        [X, Y] = s[k];
      const q: Lock = [
        [X, Y, 5],
        [X + (-uy * f * 0.5 + ux * 0.16) * w, Y + (ux * f * 0.5 + uy * 0.16) * w, 7.4],
        [X + (-uy * f + ux * 0.62) * w, Y + (ux * f + uy * 0.62) * w, 0],
      ];
      back += lock(grow(q, 5), i, 2);
      front +=
        at(lock(grow(q, 1.1), i, 2), c.line) + at(lock(q, i, 2), f > 0 === ux > 0 ? c.deep : c.feather);
    }
  const stem = s.map(([x, y], i) => [x, y, 6.5 - 5 * (i / n)]) as Lock;
  return at(back + lock(grow(stem, 5), seed, 1), c.line) + front + at(lock(stem, seed, 1), c.line);
}

// ---------------------------------------------------------------- the bulb
const g1 = (a: number, b: number): P2 => [BX + a * BR, BY + b * BR];
const GLASS: P2[] = [
  g1(-0.4, -1.14),
  g1(-0.5, -0.88),
  g1(-0.86, -0.5),
  g1(-1.04, 0.04),
  g1(-0.86, 0.6),
  g1(-0.36, 0.98),
  g1(0.22, 1.02),
  g1(0.76, 0.72),
  g1(1.04, 0.14),
  g1(0.92, -0.42),
  g1(0.54, -0.86),
  g1(0.44, -1.14),
];
function bulb(c: Pal, lit: boolean): string {
  const d = blob(GLASS),
    A = (q: number[][]): P2[] => q.map(([a, b]) => g1(a, b)),
    T = (q: number[][]): P3[] => q.map(([a, b, w]) => [...g1(a, b), w * BR * 0.1] as unknown as P3),
    [base, warm, hot, low] = c.glass,
    L = c.line;
  let i =
    area(
      A([
        [-0.72, -0.24],
        [-0.34, -0.7],
        [0.3, -0.68],
        [0.74, -0.16],
        [0.66, 0.42],
        [0.12, 0.74],
        [-0.5, 0.52],
      ]),
      warm,
    ) +
    area(
      A([
        [-0.5, -0.02],
        [-0.2, -0.38],
        [0.24, -0.36],
        [0.5, 0.02],
        [0.34, 0.38],
        [-0.06, 0.5],
        [-0.42, 0.3],
      ]),
      hot,
    ) +
    area(
      A([
        [1, -0.3],
        [1.1, 0.3],
        [0.5, 1],
        [-0.3, 1.08],
        [-0.78, 0.76],
        [-0.14, 0.86],
        [0.48, 0.64],
        [0.84, 0.16],
      ]),
      low,
    );
  for (let k = 0; k < 4; k++) {
    const r = 0.94 - k * 0.075,
      a = 0.02 + k * 0.1,
      b = 1.5 - k * 0.2;
    i += line(
      T(
        Array.from({ length: 6 }, (_, j) => {
          const t = a + ((b - a) * j) / 5;
          return [Math.cos(t) * r, Math.sin(t) * r, 0.36 * Math.sin((Math.PI * (j + 0.4)) / 5.8)];
        }),
      ),
      c.wire,
      k + 2,
    );
  }
  // Two wires come down and hold a smile.
  i +=
    line(
      T([
        [-0.2, -1.2, 0.8],
        [-0.23, -0.72, 0.62],
        [-0.42, -0.32, 0.5],
        [-0.58, 0.04, 0.9],
      ]),
      c.wire,
      2,
    ) +
    line(
      T([
        [0.22, -1.2, 0.8],
        [0.25, -0.72, 0.62],
        [0.45, -0.34, 0.5],
        [0.6, -0.04, 0.9],
      ]),
      c.wire,
      3,
    );
  i +=
    at(
      blob(
        A([
          [-0.66, -0.02],
          [-0.3, 0.14],
          [0.02, 0.18],
          [0.36, 0.1],
          [0.68, -0.11],
          [0.52, 0.3],
          [0.1, 0.52],
          [-0.36, 0.42],
        ]),
      ),
      c.lip,
    ) +
    at(
      blob(
        A([
          [-0.48, 0.12],
          [-0.1, 0.25],
          [0.3, 0.21],
          [0.54, 0.05],
          [0.38, 0.29],
          [0.06, 0.39],
          [-0.29, 0.33],
        ]),
      ),
      L,
    ) +
    area(
      A([
        [-0.27, 0.2],
        [-0.1, 0.24],
        [-0.15, 0.37],
      ]),
      '#fff',
      false,
    ) +
    area(
      A([
        [0.2, 0.22],
        [0.37, 0.16],
        [0.31, 0.33],
      ]),
      '#fff',
      false,
    );
  const wet = lit ? '#fff' : '#5a4a8c';
  i +=
    line(
      T([
        [-0.76, 0.2, 0.3],
        [-0.74, -0.16, 1.1],
        [-0.5, -0.5, 0.3],
      ]),
      wet,
      2,
    ) +
    line(
      T([
        [-0.68, 0.42, 0.2],
        [-0.62, 0.54, 0.8],
        [-0.52, 0.64, 0.2],
      ]),
      wet,
      3,
    );
  const cap = A([
      [-0.45, -1.72],
      [0.02, -1.78],
      [0.47, -1.74],
      [0.51, -1.42],
      [0.49, -1.1],
      [0, -1.05],
      [-0.47, -1.08],
      [-0.5, -1.4],
    ]),
    dc = poly(cap);
  let s =
    at(dc, L, `stroke="${L}" stroke-width="22" stroke-linejoin="round"`) +
    at(dc, c.metal[0]) +
    clip(
      dc,
      area(
        A([
          [0.14, -1.9],
          [0.6, -1.9],
          [0.62, -1],
          [0.2, -1],
          [0.1, -1.4],
        ]),
        c.metal[1],
      ) +
        area(
          A([
            [-0.36, -1.9],
            [-0.22, -1.9],
            [-0.26, -1],
            [-0.38, -1],
          ]),
          lit ? '#c3b8df' : c.metal[0],
        ),
    );
  for (const [k, b] of [-1.62, -1.43, -1.24].entries())
    s += line(
      T([
        [-0.58, b + 0.03, 0.5],
        [-0.1, b + 0.08, 1.3],
        [0.3, b + 0.03, 1.1],
        [0.6, b - 0.03, 0.5],
      ]),
      L,
      k + 4,
    );
  s += at(
    blob(
      A([
        [-0.26, -1.98],
        [0.02, -2.03],
        [0.28, -1.99],
        [0.4, -1.72],
        [0, -1.68],
        [-0.38, -1.7],
      ]),
    ),
    L,
  );
  return (
    at(d, L, `stroke="${L}" stroke-width="17" stroke-linejoin="round"`) +
    rim(GLASS, 17, 0.5, 0.85, 4, L) +
    at(d, base) +
    clip(d, i) +
    s
  );
}
/** Warm light on the wings around the glass, in two flat steps. It never leaves the wings. */
function light(): string {
  const spill = (k: number, seed: number): string =>
    blob(
      Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * 6.283,
          r = BR * k * (1 + 0.1 * wob(i, seed));
        return [BX + Math.cos(a) * r * 1.12, BY - 4 + Math.sin(a) * r] as P2;
      }),
      4,
    );
  const M = [1, -1].map((f) => [UPPER, LOWER].map((q) => blob(q.map(side(f)), 4)).join('')).join('');
  return clip(M, at(spill(1.95, 3), '#ff3d8b') + at(spill(1.42, 7), '#ff7a5c'));
}

// ---------------------------------------------------------------- the whole thing
export interface Layers {
  wire: string;
  left: string;
  right: string;
  irisL: string;
  irisR: string;
  lidL: string;
  lidR: string;
  shutL: string;
  shutR: string;
  glow: string;
  antenna: string;
  words: string;
  bulb: string;
}
/** Everything that can move is a drawing of its own. All of them share one box, see `sheet`. */
export function layers(lit = true): Layers {
  const c = lit ? LIT : DARK,
    l = eye(-1, c),
    r = eye(1, c);
  const ghost = (f: number): string => {
    if (lit) return '';
    const [x, y] = side(f)([EYE.x, EYE.y]);
    return (
      spot(x, y, EYE.r * 1.95, '#ff3d8b', 3).replace('/>', ' opacity=".14"/>') +
      spot(x, y, EYE.r * 1.52, '#ff3d8b', 5).replace('/>', ' opacity=".26"/>')
    );
  };
  return {
    wire: at(
      ink(
        [
          [BX, -60, 10],
          [BX - 5, 20, 7],
          [BX + 3, 90, 8],
          [BX, 160, 11],
        ],
        3,
      ),
      c.line,
    ),
    left: wing(-1, c) + ghost(-1) + l.white,
    right: wing(1, c) + ghost(1) + r.white,
    irisL: l.iris,
    irisR: r.iris,
    lidL: l.lid,
    lidR: r.lid,
    shutL: l.shut,
    shutR: r.shut,
    glow: lit ? light() : '',
    antenna:
      feather(
        [
          [707, 128],
          [695, 84],
          [657, 48],
          [599, 26],
          [537, 30],
          [511, 50],
        ],
        c,
        3,
        30,
      ) +
      feather(
        [
          [727, 128],
          [741, 82],
          [781, 46],
          [843, 24],
          [903, 30],
          [929, 50],
        ],
        c,
        8,
        30,
      ),
    words: word(SMALL, c, 8.5, 5) + word([...BIG, ...END], c, 11.5),
    bulb: bulb(c, lit) + word(K, c, 11.5),
  };
}
export const sheet = (inner: string, width = LOGO.w): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LOGO.w} ${LOGO.h}" width="${width}" height="${Math.round((width * LOGO.h) / LOGO.w)}" overflow="visible">${inner}</svg>`;
/** The logo as one picture. */
export function logo(o: LogoOpt = {}): string {
  const l = layers(o.lit ?? true);
  return sheet(
    (o.wire === false ? '' : l.wire) +
      l.left +
      l.irisL +
      l.lidL +
      l.right +
      l.irisR +
      l.lidR +
      l.glow +
      l.antenna +
      l.words +
      l.bulb,
    o.width,
  );
}

/**
 * The same thing for the title screen as separate drawings on top of each other: the wings beat, the eyes look around and blink, and nothing but the moving piece is painted again.
 * menu.css moves them. The irises follow --ex and --ey.
 */
export function sign(width: number, lit: boolean): string {
  const l = layers(lit),
    k = width / LOGO.w;
  const part = (cls: string, inner: string, x = 0, y = 0, w = LOGO.w, h = LOGO.h): string =>
    `<svg xmlns="http://www.w3.org/2000/svg" class="${cls}" viewBox="${x} ${y} ${w} ${h}" style="left:${(x * k).toFixed(1)}px;top:${(y * k).toFixed(1)}px" width="${(w * k).toFixed(1)}" height="${(h * k).toFixed(1)}" overflow="visible">${inner}</svg>`;
  const flap = (f: number, w: string, iris: string, lid: string, shut: string): string => {
    const [x, y] = side(f)([EYE.x, EYE.y]),
      b = EYE.r * 2;
    const box = (cls: string, q: string): string =>
      part(cls, q, Math.round(x - b), Math.round(y - b), b * 2, b * 2);
    return `<div class="lg-flap ${f < 0 ? 'l' : 'r'}">${f < 0 ? part('', w, 0, 0, BX) : part('', w, BX, 0, LOGO.w - BX)}${box('lg-iris', iris)}${box('', lid)}${box('lg-shut', shut)}</div>`;
  };
  return (
    part('', l.wire) +
    flap(-1, l.left, l.irisL, l.lidL, l.shutL) +
    flap(1, l.right, l.irisR, l.lidR, l.shutR) +
    (l.glow ? part('lg-glow', l.glow) : '') +
    part('lg-ant', l.antenna, 480, 0, 480, 180) +
    part('', l.words + l.bulb)
  );
}
