import { curve, type P2, type P3 } from '../art/brush.ts';

/**
 * The same hand as art/brush.ts, but for the interface: every function returns SVG text, so it stays sharp at every size.
 * Nothing here is a box. Sides bow, corners overshoot, brushes run dry, paper tears.
 */
const h1 = (n: number): number => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
/** Repeatable chance, 0..1. */
export const dice = (i: number, s: number): number => h1(i * 1.7 + s * 13.13);
export const wob = (i: number, s: number): number => dice(i, s) * 2 - 1;
/** Slow wobble: one bend for every whole step of x. */
export const drift = (x: number, s: number): number => {
  const i = Math.floor(x),
    f = x - i,
    u = f * f * (3 - 2 * f);
  return wob(i, s) * (1 - u) + wob(i + 1, s) * u;
};
const n1 = (v: number): string => String(Math.round(v * 10) / 10);
let ids = 0;
/** Clip paths need a name that is used only once in the whole page. */
export const uid = (): string => `s${(++ids).toString(36)}`;
/** Shows `inner` only inside the shape `d`. */
export const clip = (d: string, inner: string): string => {
  const id = uid();
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;
};

export const INK = '#07050b',
  CREAM = '#fff6e4',
  PAPER = '#fff3dc',
  PINK = '#ff3d8b',
  LIP = '#d9155a';

// ---------------------------------------------------------------- lines and areas
/** Written as steps from point to point: half as long as places. The steps are taken between rounded places, so that nothing drifts. */
export const poly = (p: readonly (readonly number[])[]): string => {
  let x = 0,
    y = 0,
    s = '';
  p.forEach((q, i) => {
    const a = Math.round(q[0] * 10),
      b = Math.round(q[1] * 10);
    s += (i ? (i > 1 ? ' ' : 'l') : 'M') + (a - x) / 10 + ' ' + (b - y) / 10;
    x = a;
    y = b;
  });
  return s + 'Z';
};
/** The same as one soft curve. Every place pulls the line towards itself, so that no edge is left at any size. As short as straight lines: `t` guesses the pull from the step before. It is told again now and then, so that rounding does not add up. */
export function flow(p: readonly (readonly number[])[]): string {
  const m = p.length,
    at = (i: number): readonly number[] => p[i % m];
  let x = Math.round(5 * (at(0)[0] + at(1)[0])),
    y = Math.round(5 * (at(0)[1] + at(1)[1])),
    s = `M${x / 10} ${y / 10}`;
  for (let i = 1; i <= m; i++) {
    const a = at(i),
      b = at(i + 1),
      u = Math.round(5 * (a[0] + b[0])),
      v = Math.round(5 * (a[1] + b[1])),
      full = i % 10 === 1;
    s +=
      (full
        ? `q${(Math.round(a[0] * 10) - x) / 10} ${(Math.round(a[1] * 10) - y) / 10} `
        : i % 10 === 2
          ? 't'
          : ' ') +
      (u - x) / 10 +
      ' ' +
      (v - y) / 10;
    x = u;
    y = v;
  }
  return s + 'Z';
}
/** Soft closed shape through a few points. */
export const blob = (p: readonly P2[], n = 7): string => flow(curve(p, n, true));
/** One brush stroke through (x, y, width): swells, tapers, and its edges are not quite parallel. */
export function ink(p: readonly P3[], seed = 1, rough = 0.45, n = 0, bends = 0): string {
  // Short strokes need fewer places: the curve between them is soft anyway, and a drawing has hundreds of them.
  if (!n) {
    let l = 0;
    for (let i = 1; i < p.length; i++) l += Math.abs(p[i][0] - p[i - 1][0]) + Math.abs(p[i][1] - p[i - 1][1]);
    n = Math.max(3, Math.min(8, Math.ceil(l / (p.length - 1) / 9)));
  }
  const s = curve(p, n),
    m = s.length,
    b0 = bends || 3.1 / n;
  if (m < 2) return '';
  const L: number[][] = [],
    R: number[][] = [];
  for (let i = 0; i < m; i++) {
    const a = s[Math.max(0, i - 1)],
      b = s[Math.min(m - 1, i + 1)];
    let dx = b[0] - a[0],
      dy = b[1] - a[1];
    const l = Math.hypot(dx, dy) || 1;
    dx /= l;
    dy /= l;
    const w = Math.max(0.2, s[i][2]) / 2,
      j = rough * Math.min(1.6, 0.35 + w * 0.16);
    const u = w + drift(i * b0, seed) * j,
      v = w + drift(i * b0, seed + 31) * j;
    L.push([s[i][0] - dy * u, s[i][1] + dx * u]);
    R.push([s[i][0] + dy * v, s[i][1] - dx * v]);
    if (i === 0 && w > 0.9) L.unshift([s[0][0] - dx * w * 0.8, s[0][1] - dy * w * 0.8]);
    if (i === m - 1 && w > 0.9) L.push([s[i][0] + dx * w * 0.8, s[i][1] + dy * w * 0.8]);
  }
  return flow([...L, ...R.reverse()]);
}
export const at = (d: string, fill: string, more = ''): string =>
  `<path d="${d}" fill="${fill}"${more ? ' ' + more : ''}/>`;
export const line = (p: readonly P3[], c = INK, seed = 1, rough = 0.45): string => at(ink(p, seed, rough), c);
export const area = (p: readonly P2[], c: string, soft = true): string => at(soft ? blob(p) : poly(p), c);
export const spot = (x: number, y: number, r: number, c: string, seed = 1, q = 1): string =>
  at(
    blob(
      Array.from({ length: 9 }, (_, i) => {
        const a = (i / 9) * 6.283,
          k = r * (1 + 0.09 * wob(i, seed));
        return [x + Math.cos(a) * k, y + Math.sin(a) * k * q] as P2;
      }),
      5,
    ),
    c,
  );
/** A circle drawn in one go, whose ends miss each other. */
export const ring = (
  x: number,
  y: number,
  r: number,
  w: number,
  c = INK,
  seed = 1,
  turn = 6.7,
  a0 = -0.9,
): string =>
  line(
    Array.from({ length: 15 }, (_, i) => {
      const t = i / 14,
        a = a0 + t * turn,
        k = r * (1 + 0.035 * wob(i, seed) + 0.05 * (t - 0.5));
      return [
        x + Math.cos(a) * k,
        y + Math.sin(a) * k,
        w * (0.45 + 0.75 * Math.sin(Math.PI * Math.min(1, t * 1.15 + 0.08))),
      ] as P3;
    }),
    c,
    seed,
  );
export const group = (inner: string, x: number, y: number): string =>
  `<g transform="translate(${n1(x)} ${n1(y)})">${inner}</g>`;
/** Parallel strokes, a little drunk. Used for shade. */
export function hatch(
  x: number,
  y: number,
  w: number,
  h: number,
  c = INK,
  o: { gap?: number; lean?: number; width?: number; seed?: number } = {},
): string {
  const g = o.gap ?? 13,
    s = o.seed ?? 1,
    l = o.lean ?? 0.5;
  let r = '';
  for (let i = 0, q = 0; q < w; i++, q += g * (0.8 + 0.4 * dice(i, s))) {
    const a = y + dice(i, s + 2) * h * 0.18,
      b = y + h * (0.72 + 0.28 * dice(i, s + 4));
    r += line(
      [
        [x + q + l * (y + h - a), a, 0.6],
        [x + q + l * (y + h - (a + b) / 2) + wob(i, s) * 2, (a + b) / 2, o.width ?? 3],
        [x + q + l * (y + h - b), b, 0.5],
      ],
      c,
      s + i,
    );
  }
  return r;
}
/** Somebody has kissed the paper. 200 x 130, with the fine creases that lipstick leaves. */
export function kissed(c = '#e8276a', seed = 3): string {
  const up: P2[] = [
      [8, 58],
      [34, 34],
      [66, 14],
      [88, 18],
      [100, 28],
      [114, 17],
      [138, 12],
      [168, 32],
      [192, 54],
      [150, 57],
      [102, 62],
      [52, 60],
    ],
    lo: P2[] = [
      [18, 70],
      [56, 72],
      [102, 74],
      [148, 69],
      [184, 64],
      [166, 92],
      [134, 114],
      [102, 120],
      [68, 114],
      [38, 96],
    ];
  const crease = (y0: number, y1: number, s: number): string =>
    Array.from({ length: 17 }, (_, i) => {
      const x = 22 + i * 9.8 + wob(i, s) * 3,
        k = 1 - Math.abs(x - 100) / 105,
        m = y0 + (y1 - y0) * dice(i, s + 2) * 0.4;
      return line(
        [
          [x, m, 0.5],
          [x + (x - 100) * 0.05, (y0 + y1) / 2, 3.2 * k + 0.6],
          [x + (x - 100) * 0.08 + wob(i, s + 4) * 2, y1 - (y1 - y0) * dice(i, s + 5) * 0.4, 0.5],
        ],
        '#fff6e4',
        i + s,
      );
    }).join('');
  return (
    at(blob(up), c) +
    at(blob(lo), c) +
    crease(14, 60, seed) +
    crease(72, 120, seed + 9) +
    line(
      [
        [60, 96, 0],
        [98, 103, 5],
        [140, 94, 0],
      ],
      '#ff8fb8',
      4,
    )
  );
}

/** The outline of a soft closed shape in one go, heavier on the side that looks to (dx, dy): that is what makes it ink and not a border. */
export function rim(p: readonly P2[], w: number, dx = 0.4, dy = 0.8, seed = 1, c = INK): string {
  const q = curve(p, 6, true),
    n = q.length,
    P = q.map((z, i) => {
      const a = q[(i + n - 1) % n],
        b = q[(i + 1) % n],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [z[0], z[1], w * (1 + 0.6 * (((b[1] - a[1]) / l) * dx - ((b[0] - a[0]) / l) * dy))] as P3;
    });
  return at(ink([...P, P[0]], seed, 0.2, 1, 0.5), c);
}

/** A solid thing the way she is drawn: one flat colour, light and shade as hard steps inside it, and an outline that swells on the side away from the lamp. */
export const solid = (p: P2[], fill: string, inner = '', w = 11, seed = 1): string => {
  const d = blob(p);
  return at(d, fill) + (inner ? clip(d, inner) : '') + rim(p, w, 0.5, 0.8, seed);
};

// ---------------------------------------------------------------- wrapping
export const svg = (w: number, h: number, inner: string, more = ''): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n1(w)} ${n1(h)}" width="${n1(w)}" height="${n1(h)}" ${more}>${inner}</svg>`;
/** The same for a background that is stretched with the element. */
export const uri = (w: number, h: number, inner: string): string =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n1(w)} ${n1(h)}" preserveAspectRatio="none">${inner}</svg>`)}")`;

/** The outline of something with corners: every side is its own stroke and shoots a little past the end. */
export const edges = (p: readonly P2[], w: number, seed: number, over = 6, c = INK): string =>
  p
    .map((a, i) => {
      const b = p[(i + 1) % p.length],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
        ux = (b[0] - a[0]) / l,
        uy = (b[1] - a[1]) / l,
        k = over * (0.3 + dice(i, seed));
      return line(
        [
          [a[0] - ux * k, a[1] - uy * k, w * 0.5],
          [
            (a[0] + b[0]) / 2 - uy * wob(i, seed) * 3,
            (a[1] + b[1]) / 2 + ux * wob(i, seed) * 3,
            w * (1.1 + 0.3 * wob(i, seed + 2)),
          ],
          [b[0] + ux * k, b[1] + uy * k, w * 0.4],
        ],
        c,
        seed + i,
        0.4,
      );
    })
    .join('');

// ---------------------------------------------------------------- paper
export interface Sheet {
  seed?: number;
  fill?: string;
  ink?: string;
  /** Sides that were torn instead of cut: any of t r b l. */ torn?: string;
  /** Distance of the ruled lines. */ ruled?: number;
  /** Holes of a ring binder on this side. */ holes?: 'l' | 't';
  /** Thickness of the outline. */ line?: number;
  /** How far the solid shadow falls. */ drop?: number;
  /** How crooked the sides are. */ bow?: number;
  /** A corner that somebody has eaten, and holes [x, y, size] in the middle of the page. She denies it. */ eaten?:
    'tl' | 'tr' | 'bl' | 'br';
  bites?: readonly [number, number, number][];
}
/** The four sides as points, clockwise from the top left corner. */
function sides(w: number, h: number, o: Sheet, m: number): P2[][] {
  const s = o.seed ?? 1,
    bow = o.bow ?? 1,
    torn = o.torn ?? '';
  const c = [
    [m, m],
    [w - m, m],
    [w - m, h - m],
    [m, h - m],
  ].map(([x, y], i) => [x + wob(i * 2 + 1, s) * 5 * bow, y + wob(i * 2 + 2, s) * 5 * bow]);
  return ['t', 'r', 'b', 'l'].map((k, i) => {
    const a = c[i],
      b = c[(i + 1) % 4],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      rip = torn.includes(k),
      n = Math.max(3, Math.round(l / (rip ? 11 : 34))),
      nx = (b[1] - a[1]) / l,
      ny = -(b[0] - a[0]) / l;
    const p: P2[] = [];
    for (let j = 0; j <= n; j++) {
      const t = j / n,
        end = Math.min(1, Math.min(t, 1 - t) * 8);
      let d = (drift((t * l) / 210, s + i * 7) * 4.2 + drift((t * l) / 46, s + i * 7 + 3) * 1.5) * bow;
      if (rip)
        d +=
          (drift((t * l) / 74, s + i + 40) * 8 +
            drift((t * l) / 21, s + i + 50) * 4.5 +
            wob(j, s + i + 60) * 2.2) *
            end -
          3;
      p.push([a[0] + (b[0] - a[0]) * t + nx * d, a[1] + (b[1] - a[1]) * t + ny * d]);
    }
    return p;
  });
}
/** A piece of paper that somebody has cut, torn and used before. The drawing fills a box of w x h. */
export function paper(w: number, h: number, o: Sheet = {}): string {
  const s = o.seed ?? 1,
    m = 16,
    fill = o.fill ?? CREAM,
    c = o.ink ?? INK,
    lw = o.line ?? 5,
    drop = o.drop ?? 9,
    torn = o.torn ?? '';
  const S = sides(w, h, o, m);
  const gone = o.eaten ? { tl: 0, tr: 1, br: 2, bl: 3 }[o.eaten] : -1;
  let crumb: P3[] = [];
  if (gone >= 0) {
    // Three or four bites, each one a hollow with a sharp point left between it and the next.
    const k = Math.min(150, h * 0.3),
      C = S[gone][0],
      q = (gone + 3) % 4,
      far = (z: P2): boolean => Math.hypot(z[0] - C[0], z[1] - C[1]) > k * (0.82 + 0.2 * dice(2, s));
    S[q] = S[q].filter(far);
    S[gone] = S[gone].filter(far);
    const A = S[q][S[q].length - 1],
      B = S[gone][0],
      n = 4,
      P = Array.from({ length: n + 1 }, (_, j) => {
        const t = j / n,
          z = j && j < n ? 0.2 + 0.12 * wob(j, s + 3) : 0;
        return [
          A[0] + (B[0] - A[0]) * t + (C[0] - (A[0] + B[0]) / 2) * z,
          A[1] + (B[1] - A[1]) * t + (C[1] - (A[1] + B[1]) / 2) * z,
        ] as P2;
      });
    for (let j = 0; j < n; j++) {
      const [a, b] = [P[j], P[j + 1]],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        mx = (a[0] + b[0]) / 2,
        my = (a[1] + b[1]) / 2,
        vx = mx - C[0],
        vy = my - C[1],
        v = Math.hypot(vx, vy) || 1;
      for (let i = j ? 1 : 0; i <= 7; i++) {
        const t = i / 7,
          dip = Math.sin(Math.PI * t) ** 0.7 * l * (0.36 + 0.1 * dice(j, s));
        crumb.push([
          a[0] + (b[0] - a[0]) * t + (vx / v) * dip,
          a[1] + (b[1] - a[1]) * t + (vy / v) * dip,
          lw * (0.35 + 0.75 * Math.sin(Math.PI * t)),
        ]);
      }
    }
    S[q] = [...S[q], ...crumb.map(([x, y]) => [x, y] as P2)];
  }
  const d = poly(S.flatMap((p) => p.slice(0, -1)));
  let r = '';
  r +=
    `<path d="${d}" fill="${c}" transform="translate(${n1(drop * 0.72)} ${n1(drop)})"/>` +
    hatch(w * 0.32, h - m - 3, w * 0.5, drop + 9, c, { gap: 17, width: 3.4, seed: s, lean: 0.9 });
  if (torn) r += `<path d="${d}" fill="#d8ccd9" transform="translate(2.5 3.5)"/>`;
  r += at(d, fill);
  const marks: string[] = [];
  if (o.ruled)
    for (let y = m + o.ruled * 1.5, i = 0; y < h - m - 14; y += o.ruled, i++)
      marks.push(
        line(
          [
            [m + 12, y + wob(i, s) * 2, 1.6],
            [w * 0.5, y + wob(i, s + 1) * 3, 2.4],
            [w - m - 12, y + wob(i, s + 2) * 2, 1.4],
          ],
          '#b9add6',
          s + i,
          0.3,
        ),
      );
  if (marks.length) r += clip(d, marks.join(''));
  if (o.holes) {
    const L = o.holes === 'l' ? h : w,
      n = Math.max(2, Math.round(L / 150));
    for (let i = 0; i < n; i++) {
      const p = L * ((i + 0.5) / n) + wob(i, s) * 4,
        x = o.holes === 'l' ? m + 27 : p,
        y = o.holes === 'l' ? p : m + 27;
      if (
        o.eaten &&
        Math.hypot(x - (o.eaten.includes('r') ? w : 0), y - (o.eaten.includes('b') ? h : 0)) < 190
      )
        continue;
      r += spot(x, y, 11, c, s + i) + ring(x + 1, y + 1, 12.5, 2.4, '#b9add6', s + i);
    }
  }
  // Every side is its own stroke and shoots a little past the corner, the way a hand draws a box.
  S.forEach((p, i) => {
    if (gone >= 0 && i === (gone + 3) % 4) p = p.slice(0, p.length - crumb.length + 1);
    const rip = torn.includes('trbl'[i]),
      a = p[0],
      b = p[p.length - 1],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
      ux = (b[0] - a[0]) / l,
      uy = (b[1] - a[1]) / l,
      ws = lw * (i === 1 || i === 2 ? 1.3 : 0.85);
    const pts = rip ? p.filter((_, j) => j % 2 === 0 || j === p.length - 1) : p;
    const q: P3[] = pts.map((z, j) => {
      const t = j / (pts.length - 1);
      return [
        z[0],
        z[1],
        ws *
          (rip
            ? 0.45 + 0.35 * dice(j, s + i)
            : 0.62 + 0.42 * Math.sin(Math.PI * t) + 0.22 * wob(j, s + i + 20)),
      ];
    });
    if (!rip && gone !== i)
      q.unshift([a[0] - ux * (3 + 7 * dice(i, s + 9)), a[1] - uy * (3 + 7 * dice(i, s + 9)), 1.2]);
    if (!rip && gone !== (i + 1) % 4)
      q.push([b[0] + ux * (3 + 7 * dice(i, s + 8)), b[1] + uy * (3 + 7 * dice(i, s + 8)), 1]);
    r += line(q, c, s + i, 0.5);
  });
  if (crumb.length) r += line(crumb, c, s + 5, 0.5);
  for (const [i, [x, y, k]] of (o.bites ?? []).entries()) r += bite(x, y, k, s + i * 7);
  return r;
}
/** A hole that a moth has eaten: hollow after hollow, all the way round. */
function bite(x: number, y: number, r: number, seed: number): string {
  const n = 3 + Math.round(dice(1, seed) * 2),
    P: P3[] = [],
    at0 = (j: number): number => ((j + 0.34 * wob(j % n, seed + 4)) / n) * 6.283 + seed,
    far = (j: number): number => r * (0.5 + 0.62 * dice(j % n, seed)),
    tilt = wob(3, seed),
    long = 1 + 0.35 * dice(4, seed);
  for (let j = 0; j < n; j++) {
    const a0 = at0(j),
      a1 = j === n - 1 ? at0(0) + 6.283 : at0(j + 1),
      k0 = far(j),
      k1 = far(j + 1);
    for (let i = 0; i < 7; i++) {
      const t = i / 7,
        a = a0 + (a1 - a0) * t,
        q = (k0 + (k1 - k0) * t) * (1 + (0.3 + (0.18 * (a1 - a0)) / 1.6) * Math.sin(Math.PI * t) ** 0.8),
        u = Math.cos(a) * q * long,
        v = Math.sin(a) * q * 0.86;
      P.push([
        x + u * Math.cos(tilt) - v * Math.sin(tilt),
        y + u * Math.sin(tilt) + v * Math.cos(tilt),
        1.6 + 0.1 * r * Math.max(0, -Math.sin(a + 0.5)) + 1.6 * Math.sin(Math.PI * t),
      ]);
    }
  }
  return at(poly(P), '#150b26') + line([...P, P[0]], INK, seed, 0.3);
}

// ---------------------------------------------------------------- brush
export interface Swash {
  seed?: number;
  fill?: string;
  /** A second, thinner stroke that peeks out below. */ edge?: string;
  /** How many hairs split off at the end. */ dry?: number;
  /** How far back the brush runs dry, 1 = a lot. Behind words: less. */ run?: number;
  /** How long the hairs at the end are, 1 = normal. Where the next paper is near: less. */ hair?: number;
}
/** One loaded brush pulled from left to right until it runs dry. */
export function swash(w: number, h: number, o: Swash = {}): string {
  const s = o.seed ?? 1,
    fill = o.fill ?? INK,
    m = h * 0.09,
    n = Math.max(8, Math.round(w / 46)),
    k = o.dry ?? 11,
    far = o.run ?? 1,
    end = h * (o.hair ?? 1),
    T: P2[] = [],
    B: P2[] = [];
  const x0 = h * 0.12,
    x1 = w - end * 0.42;
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      x = x0 + (x1 - x0) * t,
      lift = Math.sin(t * Math.PI) * h * 0.05 * (dice(3, s) > 0.5 ? 1 : -0.7);
    T.push([x, m - lift + drift(t * 5, s) * h * 0.05 + (t < 0.05 ? h * 0.07 : 0)]);
    B.push([x, h - m - lift + drift(t * 5, s + 5) * h * 0.055 - t * h * 0.03]);
  }
  const a = T[n][1],
    b = B[n][1],
    R: P2[] = [];
  for (let i = 0; i <= k; i++) {
    const t = i / k,
      y = a + (b - a) * t,
      len = end * (0.1 + 0.32 * dice(i, s + 11) * Math.sin(Math.PI * (0.12 + 0.76 * t)) ** 0.5);
    R.push([x1 + len, y - ((b - a) / k) * 0.16], [x1 + len * 0.94, y + ((b - a) / k) * 0.12]);
    if (i < k) R.push([x1 - h * (0.02 + 0.34 * far * dice(i, s + 13)), y + ((b - a) / k) * 0.5]);
  }
  const L: P2[] = [
    [x0 - h * 0.05, b - (b - a) * 0.1],
    [x0 - h * 0.11, a + (b - a) * 0.7],
    [x0 - h * 0.05, a + (b - a) * 0.52],
    [x0 - h * 0.12, a + (b - a) * 0.34],
    [x0 - h * 0.04, a + (b - a) * 0.12],
  ].map(([x, y], i) => [x + wob(i, s + 17) * h * 0.03, y] as P2);
  const body = poly([...curve(T, 4), ...R, ...curve([...B].reverse(), 4), ...L]);
  let holes = '';
  for (let i = 0; i < 7; i++) {
    const y = a + (b - a) * (0.12 + 0.76 * dice(i, s + 21)),
      l = h * (0.5 + 1.3 * dice(i, s + 23)) * far,
      x = x1 - l - h * 0.25 * far * dice(i, s + 25),
      t = h * (0.008 + 0.016 * dice(i, s + 27));
    holes += poly([
      [x, y],
      [x + l * 0.4, y - t],
      [x + l, y - t * 0.6],
      [x + l * 1.05, y + t],
      [x + l * 0.5, y + t * 1.3],
    ]);
  }
  let hairs = '';
  for (let i = 0; i < 6; i++) {
    const y = a + (b - a) * dice(i, s + 31),
      x = x1 + end * (0.14 + 0.3 * dice(i, s + 33));
    hairs += line(
      [
        [x, y, 2.6 * dice(i, s) + 1],
        [x + end * (0.1 + 0.26 * dice(i, s + 35)), y + wob(i, s) * 4, 0.6],
      ],
      fill,
      s + i,
    );
  }
  return (
    (o.edge ? `<g transform="translate(${n1(h * 0.045)} ${n1(h * 0.075)})">${at(body, o.edge)}</g>` : '') +
    at(body + holes, fill, 'fill-rule="evenodd"') +
    hairs
  );
}

// ---------------------------------------------------------------- things that hold paper
/** A strip of sticky tape with teeth on both ends. */
export function tape(w: number, h: number, seed = 1): string {
  const n = 5,
    L: P2[] = [],
    R: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const y = 4 + ((h - 8) * i) / n;
    L.push([4 + (i % 2 ? 0 : 7) + wob(i, seed), y]);
    R.push([w - 4 - (i % 2 ? 7 : 0) + wob(i, seed + 2), y]);
  }
  return (
    at(poly([[6, 3 + wob(1, seed) * 2], ...R, ...L.reverse()]), 'rgba(255,208,118,.9)') +
    line(
      [
        [w * 0.1, h * 0.3, 1],
        [w * 0.4, h * 0.26, 3],
        [w * 0.7, h * 0.34, 1],
      ],
      'rgba(255,255,255,.55)',
      seed,
    ) +
    line(
      [
        [8, 4, 1.4],
        [w / 2, 3 + wob(3, seed) * 2, 2.6],
        [w - 8, 4, 1.4],
      ],
      INK,
      seed,
    ) +
    line(
      [
        [8, h - 4, 1.8],
        [w / 2, h - 3 + wob(4, seed) * 2, 3.4],
        [w - 8, h - 4, 1.6],
      ],
      INK,
      seed + 3,
    )
  );
}
/** A wooden clothes peg, 60 x 110. */
export function peg(seed = 1): string {
  const k = wob(1, seed) * 2;
  return (
    at(
      poly([
        [17, 6],
        [29, 5],
        [30, 104],
        [21 + k, 106],
        [15, 62],
      ]),
      '#e8b878',
    ) +
    at(
      poly([
        [32, 5],
        [45, 7],
        [46, 60],
        [40 + k, 105],
        [31, 104],
      ]),
      '#c98f52',
    ) +
    line(
      [
        [17, 5, 3],
        [14, 60, 4],
        [21, 107, 3],
      ],
      INK,
      seed,
    ) +
    line(
      [
        [46, 6, 4],
        [47, 60, 5],
        [40, 107, 3],
      ],
      INK,
      seed + 1,
    ) +
    line(
      [
        [17, 5, 3],
        [30, 3, 3],
        [46, 6, 3],
      ],
      INK,
      seed + 2,
    ) +
    line(
      [
        [30.5, 6, 2.4],
        [30, 60, 3.4],
        [30, 106, 2.4],
      ],
      INK,
      seed + 3,
    ) +
    line(
      [
        [8, 47, 2],
        [30, 42, 7],
        [54, 48, 2],
      ],
      '#8d84ab',
      seed + 4,
    ) +
    line(
      [
        [8, 52, 2],
        [30, 49, 4],
        [54, 53, 2],
      ],
      INK,
      seed + 5,
    ) +
    line(
      [
        [8, 43, 2],
        [30, 37, 4],
        [54, 43, 2],
      ],
      INK,
      seed + 6,
    )
  );
}

// ---------------------------------------------------------------- doodles, each in a box of 100 x 100
export type Doodle =
  | 'moth'
  | 'bulb'
  | 'star'
  | 'moon'
  | 'heart'
  | 'spiral'
  | 'arrow'
  | 'toast'
  | 'lips'
  | 'eye'
  | 'bus'
  | 'cards'
  | 'cross'
  | 'tick';
export function doodle(k: Doodle, c = INK, w = 4, seed = 1): string {
  const l = (p: P3[], s = 0): string =>
    line(
      p.map(([x, y, z]) => [x, y, z * w] as P3),
      c,
      seed + s,
      0.5,
    );
  switch (k) {
    case 'moth':
      return (
        l([
          [50, 40, 0.9],
          [36, 22, 1],
          [12, 14, 1.1],
          [8, 34, 1.2],
          [22, 52, 1.1],
          [47, 54, 0.8],
        ]) +
        l(
          [
            [52, 40, 0.9],
            [66, 22, 1],
            [90, 16, 1.1],
            [92, 36, 1.2],
            [78, 53, 1.1],
            [54, 54, 0.8],
          ],
          1,
        ) +
        l(
          [
            [46, 56, 0.8],
            [30, 58, 1],
            [22, 74, 1.1],
            [32, 92, 0.6],
          ],
          2,
        ) +
        l(
          [
            [54, 56, 0.8],
            [70, 58, 1],
            [80, 74, 1.1],
            [70, 92, 0.6],
          ],
          3,
        ) +
        l(
          [
            [50, 34, 1.4],
            [50, 52, 2.4],
            [51, 76, 0.8],
          ],
          4,
        ) +
        l(
          [
            [48, 34, 0.7],
            [42, 18, 0.7],
            [32, 6, 0.4],
          ],
          5,
        ) +
        l(
          [
            [52, 34, 0.7],
            [60, 18, 0.7],
            [70, 7, 0.4],
          ],
          6,
        ) +
        spot(26, 32, 5, c, seed) +
        spot(76, 33, 5, c, seed + 1)
      );
    case 'bulb':
      return (
        l([
          [38, 72, 1],
          [36, 60, 1],
          [22, 44, 1.1],
          [24, 22, 1.2],
          [44, 9, 1.2],
          [68, 14, 1.2],
          [78, 34, 1.2],
          [68, 56, 1.1],
          [62, 70, 1],
        ]) +
        l(
          [
            [36, 74, 1],
            [62, 72, 1.2],
          ],
          1,
        ) +
        l(
          [
            [38, 82, 1],
            [62, 80, 1.2],
          ],
          2,
        ) +
        l(
          [
            [42, 90, 0.9],
            [58, 89, 1.1],
          ],
          3,
        ) +
        l(
          [
            [42, 60, 0.6],
            [38, 42, 0.7],
            [48, 50, 0.6],
            [56, 40, 0.7],
            [56, 60, 0.6],
          ],
          4,
        )
      );
    case 'star':
      return l([
        [50, 8, 1],
        [60, 38, 1.2],
        [92, 42, 0.9],
        [66, 58, 1.2],
        [76, 90, 0.9],
        [50, 70, 1.2],
        [22, 88, 0.9],
        [34, 58, 1.2],
        [8, 40, 0.9],
        [40, 38, 1.2],
        [51, 7, 0.7],
      ]);
    case 'moon':
      return l([
        [64, 10, 0.6],
        [36, 18, 1.2],
        [18, 46, 1.5],
        [32, 78, 1.4],
        [66, 90, 0.7],
        [84, 82, 0.4],
        [54, 70, 1],
        [44, 44, 1.1],
        [64, 10, 0.5],
      ]);
    case 'heart':
      return l([
        [52, 88, 0.9],
        [18, 54, 1.2],
        [14, 28, 1.3],
        [32, 16, 1.2],
        [50, 34, 0.9],
        [66, 15, 1.2],
        [88, 28, 1.3],
        [82, 56, 1.2],
        [48, 90, 0.7],
      ]);
    case 'spiral': {
      const p: P3[] = [];
      for (let i = 0; i <= 22; i++) {
        const t = i / 22,
          a = t * 15;
        p.push([50 + Math.cos(a) * 42 * t, 50 + Math.sin(a) * 40 * t, 0.5 + 0.9 * Math.sin(t * 3)]);
      }
      return l(p);
    }
    case 'arrow':
      return (
        l([
          [8, 60, 0.6],
          [34, 38, 1.1],
          [62, 44, 1.2],
          [90, 52, 0.9],
        ]) +
        l(
          [
            [68, 28, 0.8],
            [91, 52, 1.2],
            [66, 74, 0.8],
          ],
          1,
        )
      );
    case 'toast':
      return (
        l([
          [24, 88, 1],
          [20, 48, 1.2],
          [10, 32, 1.1],
          [24, 14, 1.2],
          [50, 12, 1.1],
          [76, 14, 1.2],
          [90, 32, 1.1],
          [80, 48, 1.2],
          [78, 88, 1.1],
          [50, 90, 1],
          [22, 88, 0.8],
        ]) +
        spot(40, 44, 4, c, seed) +
        spot(60, 44, 4, c, seed + 1) +
        l(
          [
            [40, 60, 0.6],
            [50, 65, 0.9],
            [61, 59, 0.6],
          ],
          2,
        )
      );
    case 'lips':
      return (
        l([
          [6, 48, 0.6],
          [30, 30, 1.2],
          [50, 40, 0.9],
          [70, 30, 1.2],
          [94, 46, 0.6],
        ]) +
        l(
          [
            [6, 49, 0.6],
            [30, 68, 1.3],
            [54, 74, 1.4],
            [76, 64, 1.2],
            [94, 46, 0.6],
          ],
          1,
        ) +
        l(
          [
            [12, 49, 0.6],
            [50, 53, 1.1],
            [88, 47, 0.6],
          ],
          2,
        )
      );
    case 'eye':
      return (
        l([
          [6, 54, 0.6],
          [28, 30, 1.6],
          [54, 24, 1.9],
          [80, 34, 1.5],
          [96, 54, 0.6],
        ]) +
        l(
          [
            [14, 58, 0.5],
            [36, 76, 0.8],
            [66, 76, 0.8],
            [88, 58, 0.5],
          ],
          1,
        ) +
        ring(52, 51, 18, w * 1.2, c, seed) +
        spot(52, 51, 6, c, seed)
      );
    case 'bus':
      return (
        l([
          [8, 72, 1],
          [8, 26, 1.2],
          [20, 18, 1.1],
          [84, 18, 1.2],
          [92, 30, 1.1],
          [92, 72, 1.2],
          [8, 73, 1.1],
        ]) +
        l(
          [
            [10, 48, 0.8],
            [91, 47, 0.9],
          ],
          1,
        ) +
        l(
          [
            [36, 20, 0.7],
            [36, 47, 0.7],
          ],
          2,
        ) +
        l(
          [
            [62, 19, 0.7],
            [63, 47, 0.7],
          ],
          3,
        ) +
        ring(28, 76, 10, w, c, seed) +
        ring(72, 76, 10, w, c, seed + 1)
      );
    case 'cards':
      return (
        l([
          [18, 26, 1],
          [46, 14, 1.1],
          [64, 70, 1.2],
          [36, 82, 1.1],
          [17, 26, 0.9],
        ]) +
        l(
          [
            [52, 22, 0.9],
            [82, 28, 1.1],
            [74, 86, 1.2],
            [58, 83, 0.9],
          ],
          1,
        ) +
        spot(41, 48, 7, c, seed)
      );
    case 'cross':
      return (
        l([
          [14, 14, 0.8],
          [48, 52, 1.8],
          [88, 86, 0.9],
        ]) +
        l(
          [
            [86, 12, 0.8],
            [50, 50, 1.9],
            [12, 88, 0.8],
          ],
          1,
        )
      );
    case 'tick':
      return l([
        [10, 54, 0.9],
        [36, 84, 2],
        [58, 44, 1.6],
        [92, 10, 0.7],
      ]);
  }
}
