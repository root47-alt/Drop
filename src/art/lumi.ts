import { Brush, P, mirrorX, hash, type Pt } from '../engine/ink';

export const C = {
  ink: '#1f1022',
  skin: '#ffece6', skinShade: '#f3b4bf', blush: '#ff6f98',
  hair: '#c6f4df', hairShade: '#83d2bd', hairDeep: '#3f8f86', hairLight: '#fcfffd',
  pink: '#ff4f97', pinkShade: '#c4206b', pinkLight: '#ffb1d0',
  black: '#2b1c33', blackShade: '#180e1e', blackLight: '#4d3860', thread: '#b79cc4',
  vest: '#5a2352', vestShade: '#3a1238', vestLight: '#8d3d7c',
  fluff: '#fffaf5', fluffShade: '#dcc3dc',
  ant: '#fff0cc', antShade: '#e9bd96',
  wing: '#7fd6bd', wingShade: '#3f9584', wingLight: '#dafff1', gold: '#ffd27a', goldShade: '#d9914a',
  mouth: '#7a1440', tongue: '#ff7ca4',
};

export interface LumiPose {
  open: number; look: number; lookY: number; mouth: string; brow: number; browTilt: number;
  ant: number; blush: number; tilt: number; cards: number; hover: number; glints: number; wing: number;
}
export const defaultLumi: LumiPose = {
  open: 0.86, look: 0, lookY: 0, mouth: 'smirk', brow: 0, browTilt: 0, ant: 0, blush: 1, tilt: 0.07, cards: 5, hover: -1, glints: 3, wing: 0,
};

const side = (s: 1 | -1, q: string): Pt[] => (s === 1 ? P(q) : mirrorX(P(q)));

interface LockOpts { fill?: string; shade?: string; light?: string | null; tip?: string | null; tipAt?: number; line?: number; root?: number; peak?: number; shadeSide?: 1 | -1; }
/** A tapered lock of hair along a centre line. */
export function lock(b: Brush, center: Pt[] | string, w: number, o: LockOpts = {}) {
  const f = b.flat(center, false);
  const p = f.p, n = p.length / 2;
  const root = o.root ?? 0.55, peak = o.peak ?? 0.32;
  const wid = (t: number) => (t < peak ? root + (1 - root) * Math.sin((t / peak) * Math.PI / 2) : Math.pow(Math.max(0, 1 - Math.pow((t - peak) / (1 - peak), 1.7)), 0.9)) * w * 0.5;
  const N = Math.max(6, Math.round(n / 5));
  const L: Pt[] = [], R: Pt[] = [], M: Pt[] = [];
  for (let k = 0; k <= N; k++) {
    const t = k / N, i = Math.min(n - 1, Math.round(t * (n - 1)));
    const a = Math.max(0, i - 2), c = Math.min(n - 1, i + 2);
    const dx = p[c * 2] - p[a * 2], dy = p[c * 2 + 1] - p[a * 2 + 1], l = Math.hypot(dx, dy) || 1;
    const x = p[i * 2], y = p[i * 2 + 1], ww = wid(t);
    if (k === N) { L.push({ x, y, c: true }); break; }
    L.push({ x: x + (dy / l) * ww, y: y - (dx / l) * ww, c: k === 0 }); R.push({ x: x - (dy / l) * ww, y: y + (dx / l) * ww, c: k === 0 }); M.push({ x: x + (dy / l) * ww * 0.12, y: y - (dx / l) * ww * 0.12 });
  }
  const s = o.shadeSide ?? 1;
  b.shape([...L, ...R.slice().reverse()], {
    fill: o.fill ?? C.hair, line: o.line ?? 4, inside: () => {
      const half = s === 1 ? R : L.slice(0, -1);
      b.fill([...M, L[L.length - 1], ...half.slice().reverse()], o.shade ?? C.hairShade);
      if (o.tip) {
        const ti = Math.round((o.tipAt ?? 0.72) * (n - 1)); const x = p[ti * 2], y = p[ti * 2 + 1]; const e = n - 1;
        const dx = p[e * 2] - x, dy = p[e * 2 + 1] - y, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
        const q = (u: number, v: number, c = false): Pt => ({ x: x + ux * u - uy * v, y: y + uy * u + ux * v, c });
        b.fill([q(0, -w, true), q(14, -w * 0.4), q(-6, -w * 0.05), q(16, w * 0.35), q(2, w, true), q(l * 1.6, w * 1.6, true), q(l * 1.6, -w * 1.6, true)], o.tip);
      }
      if (o.light) { const k = Math.floor(N * 0.3); const a = L[k], c = L[k + 1] ?? a, d = L[k + 2] ?? c; b.stroke([a, c, d].map((z, i) => ({ x: z.x + (M[k + i] ? (M[k + i].x - z.x) * 0.45 : 0), y: z.y + (M[k + i] ? (M[k + i].y - z.y) * 0.45 : 0) })), { w: w * 0.2, a: 0.4, b: 0.2, color: o.light }); }
    },
  });
}

function wings(b: Brush, p: LumiPose) {
  for (const s of [-1, 1] as const) b.at(s * 60, 236, () => {
    const m = (q: string) => side(s, q);
    const spot = (x: number, y: number, r: number) => { b.ellipse(s * x, y, r, r * 0.86, C.ink); b.ellipse(s * x, y, r * 0.82, r * 0.7, C.pink); b.ellipse(s * (x - 2), y - 2, r * 0.52, r * 0.42, '#fff3c0'); b.ellipse(s * (x - 5), y - 3, r * 0.2, r * 0.24, C.ink); };
    b.shape(m('0,10! 90,0 190,20 262,76 286,150 262,222 280,300 344,372 372,452 350,506 306,504 292,440 250,368 180,300 90,220 20,130!'), {
      fill: C.wing, inside: () => { b.fill(m('0,50! 100,70 196,130 226,214 250,300 316,390 344,520 260,520 190,360 60,240!'), C.wingShade); spot(208, 96, 25); b.stroke(m('268,110 276,150 262,196'), { w: 6, a: 0.3, b: 0, color: C.wingLight }); },
    });
    b.shape(m('0,0! 40,-120 140,-226 262,-296 392,-330! 404,-262 380,-172 338,-94 346,-22! 256,18 130,40 20,40!'), {
      fill: C.wing, inside: () => {
        b.fill(m('0,24! 140,-30 270,-96 392,-214 420,-20 320,30 0,60!'), C.wingShade);
        spot(262, -148, 28);
        b.stroke(m('-4,0 40,-122 140,-228 262,-298 400,-334'), { w: 30, a: 0.8, b: 0.5, color: C.pink });
        b.stroke(m('372,-286 380,-226 362,-160'), { w: 7, a: 0.3, b: 0, color: C.wingLight });
      },
    });
    b.stroke(m('26,4 130,-56 230,-104 316,-122'), { w: 3, a: 0.6, b: 0 }); b.stroke(m('30,18 140,-6 240,-20 320,-34'), { w: 3, a: 0.6, b: 0 });
  }, s * (0.04 - p.wing * 0.22));
}

function backHair(b: Brush) {
  const tip = C.pink;
  // far layer
  b.shape(P('0,-186! 84,-174 142,-126 168,-50 172,50 184,150 206,250 214,360 200,470 160,560! -160,560! -204,470 -216,360 -206,250 -186,150 -172,50 -168,-50 -142,-126 -84,-174'), {
    fill: C.hairShade, inside: () => { b.fill('-150,-60! 150,-60! 160,120 180,300 160,470 120,600! -120,600! -160,470 -180,300 -160,120', C.hairDeep); b.fill('-260,440! -190,424 -120,470 -40,440 40,470 120,440 200,470 260,430! 260,640! -260,640!', C.pinkShade); },
  });
  const L: [string, number, 1 | -1][] = [
    ['112,-120 168,-20 190,110 226,230 240,340 300,436', 70, 1], ['-112,-120 -170,-20 -192,110 -230,226 -240,340 -304,426', 70, -1],
    ['110,-70 164,60 186,190 204,300 196,410 236,520', 62, 1], ['-110,-70 -166,60 -188,190 -208,304 -198,414 -240,526', 62, -1],
    ['100,-20 146,110 160,260 152,390 182,500 160,590', 58, 1], ['-100,-20 -146,110 -160,260 -154,390 -186,500 -160,590', 58, -1],
  ];
  for (const [c, w, sh] of L) lock(b, c, w, { tip, tipAt: 0.7, shadeSide: sh === 1 ? -1 : 1 });
}

function antennae(b: Brush, p: LumiPose) {
  for (const s of [-1, 1] as const) {
    const lift = p.ant + (s === 1 ? 0.15 : 0);
    b.at(s * 40, -168, () => {
      const sp = (t: number): [number, number] => [s * t * 214, -Math.sin(t * 2.0) * (118 + lift * 60) + t * t * (74 - lift * 90)];
      const N = 15;
      const barbs = (len: number, w: number, col: string, col2: string) => {
        for (let i = 1; i <= N; i++) {
          const t = i / N; const [x, y] = sp(t), [x2, y2] = sp(t + 0.02); const l = Math.hypot(x2 - x, y2 - y), tx = (x2 - x) / l, ty = (y2 - y) / l, nx = -ty, ny = tx;
          const h = len * Math.pow(Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.12)), 0.7);
          for (const q of [1, -1]) b.stroke([{ x, y }, { x: x + nx * h * 0.55 * q + tx * 6, y: y + ny * h * 0.55 * q + ty * 6 }, { x: x + nx * h * q + tx * 22, y: y + ny * h * q + ty * 22 }], { w, a: 1, b: 0.75, color: q * s > 0 ? col2 : col });
        }
      };
      barbs(37, 17, C.ink, C.ink); barbs(35, 10.5, C.ant, C.antShade);
      const c = Array.from({ length: 9 }, (_, i) => { const [x, y] = sp((i / 8) * 1.06); return { x, y }; });
      b.stroke(c, { w: 12, a: 1, b: 0.3 }); b.stroke(c, { w: 5, a: 1, b: 0.3, color: '#fff7e2' });
    });
  }
}

function eye(b: Brush, s: 1 | -1, p: LumiPose) {
  b.at(s * 51, 6, () => {
    const o = p.open, L = (y: number) => 13 + (y - 13) * o;
    if (o < 0.12) { b.stroke('-32,10 -10,22 14,22 40,8', { w: 7.5, a: 0.5, b: 0.6 }); b.stroke('34,12 48,16', { w: 4, a: 1, b: 0 }); return; }
    // eyeshadow
    b.fill(`-28,${L(-12)}! -20,${L(-32)} 4,${L(-44)} 34,${L(-30)} 52,${L(-2)}! 34,${L(-14)} 8,${L(-26)}`, 'rgba(236,72,140,.34)');
    const white = `-32,11! -25,${L(-12)} -7,${L(-29)} 15,${L(-29)} 31,${L(-13)} 37,${L(7)}! 29,${L(22)} 10,${L(31)} -12,${L(30)} -27,${L(21)}`;
    const ix = 1 + p.look * 11 * s, iy = 1 + p.lookY * 7;
    b.clip(white, () => {
      b.ellipse(0, 0, 80, 80, '#fff'); b.fill(`-60,-80! 60,-80! 60,${L(-6)} 8,${L(-16)} -60,${L(2)}!`, '#dcc0de');
      b.ellipse(ix, iy, 25.5, 32, C.ink); b.ellipse(ix, iy + 0.5, 22.6, 29.2, C.pink);
      b.fill(`${ix - 28},${iy - 44}! ${ix + 28},${iy - 44}! ${ix + 25},${iy - 3} ${ix},${iy + 5} ${ix - 25},${iy - 3}`, '#8f1457');
      b.fill(`${ix - 15},${iy + 13} ${ix},${iy + 19} ${ix + 15},${iy + 13} ${ix + 9},${iy + 25} ${ix},${iy + 28} ${ix - 9},${iy + 25}`, '#ffa9cd');
      b.ellipse(ix, iy + 1, 7.4, 11, C.ink);
      // crescent-moon catchlight plus string-light sparks
      const g = Math.round(p.glints);
      if (g > 0) { b.ctx.save(); b.ctx.beginPath(); b.ctx.arc(ix - 8, iy - 12, 8.6, 0, 7); b.ctx.fillStyle = '#fff'; b.ctx.fill(); b.ctx.restore(); }
      if (g > 1) b.ellipse(ix + 9, iy + 12, 4.2, 5, '#fff'); if (g > 2) b.ellipse(ix + 10.5, iy - 11, 2.7, 3.3, '#ffe3f0');
    });
    b.fill(`-35,13! -29,${L(-15)} -9,${L(-36)} 17,${L(-37)} 37,${L(-21)} 50,${L(-4)} 66,${L(2)}! 52,${L(8)} 45,${L(8)}! 56,${L(18)}! 42,${L(15)} 36,${L(10)}! 30,${L(-8)} 14,${L(-23)} -7,${L(-23)} -23,${L(-7)}`, C.ink);
    b.stroke(`38,${L(9)} 30,${L(23)} 13,${L(32)}`, { w: 3.6, a: 1, b: 0 });
    b.stroke(`31,${L(23)} 38,${L(30)}`, { w: 3, a: 1, b: 0 });
    b.stroke(`-22,${L(-34)} 4,${L(-47)} 36,${L(-33)}`, { w: 2.6, a: 0.2, b: 0, color: '#a33c68' });
  }, 0, s, 1);
}

function mouthShape(b: Brush, kind: string) {
  const y = 83, lip = '#b8245f';
  switch (kind) {
    case 'smirk': b.stroke(`-20,${y + 1} -6,${y + 5} 10,${y + 2} 25,${y - 8}`, { w: 4.2, a: 0.4, b: 0.5 }); b.stroke(`25,${y - 11} 28,${y - 7} 26,${y - 3}`, { w: 2.8, a: 0.5, b: 0.2 }); b.shape(`8,${y + 1.6}! 16,${y - 1}! 13.4,${y + 9.5}!`, { fill: '#fff', line: 2.2 }); b.stroke(`-5,${y + 13} 2,${y + 14.5} 9,${y + 13}`, { w: 3, a: 0.4, b: 0.3, color: '#e58aa2' }); break;
    case 'smile': b.stroke(`-22,${y - 4} -10,${y + 5} 8,${y + 5} 22,${y - 5}`, { w: 4.2, a: 0.5, b: 0.5 }); b.stroke(`-5,${y + 13} 2,${y + 14.5} 9,${y + 13}`, { w: 3, a: 0.4, b: 0.3, color: '#e58aa2' }); break;
    case 'open': b.shape(`-24,${y - 7}! -8,${y - 3} 8,${y - 3} 25,${y - 8}! 20,${y + 12} 2,${y + 22} -17,${y + 12}`, { fill: C.mouth, line: 3.6, inside: () => { b.ellipse(2, y + 22, 15, 9, C.tongue); b.fill(`11,${y - 6}! 20,${y - 8}! 16,${y + 5}!`, '#fff'); b.fill(`-19,${y - 7}! -11,${y - 5}! -14,${y + 4}!`, '#fff'); } }); break;
    case 'pout': b.stroke(`-11,${y + 3} 0,${y - 4} 12,${y + 3}`, { w: 4.2, a: 0.5, b: 0.5, color: lip }); break;
    case 'o': b.shape(Brush.oval(1, y + 2, 7, 9), { fill: C.mouth, line: 3.4 }); break;
  }
}

function head(b: Brush, p: LumiPose) {
  // earrings
  for (const s of [-1, 1] as const) b.at(s * 101, 66, () => { b.stroke('0,-14 0,6', { w: 3, a: 1, b: 1 }); b.shape(side(s, '-3,6! 12,14 12,32 -3,42! 3,32 3,16'), { fill: C.gold, line: 3 }); });
  b.shape(P('0,-150 72,-140 100,-76 103,-18 99,26 86,66 62,100 32,124 10,134 0,135 -10,134 -32,124 -62,100 -86,66 -99,26 -103,-18 -100,-76 -72,-140'), {
    fill: C.skin, inside: () => {
      b.fill('-120,-160! 120,-160! 120,-34 88,-30 66,-52 40,-40 10,-58 -14,-40 -40,-54 -68,-34 -92,-44 -120,-26!', C.skinShade);
      b.fill('120,-10! 95,26 80,64 54,96 22,122 0,140! 120,160!', C.skinShade);
      if (p.blush > 0) for (const s of [-1, 1]) b.ellipse(s * 66, 50, 19, 9.5, 'rgba(255,110,155,.38)');
    },
  });
  if (p.blush > 0) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) b.stroke(`${s * 66 + (i - 1) * 9 + 2.5},45 ${s * 66 + (i - 1) * 9 - 2.5},55`, { w: 2.8, a: 0.8, b: 0.3, color: C.blush });
  b.stroke('1,48 6,54 1,57', { w: 2.8, a: 0.3, b: 0.4, color: '#b4607c' });
  b.ellipse(82, 36, 2.5, 2.5, C.ink);
  mouthShape(b, p.mouth);

  // crown
  b.shape(P('0,-188! 78,-176 134,-130 158,-60 158,10 140,40! 128,-20 100,-76 40,-104 -40,-104 -100,-76 -128,-20 -142,40! -158,10 -158,-60 -134,-130 -78,-176'), {
    fill: C.hair, inside: () => {
      b.fill('-170,-40! -120,-96 -40,-124 40,-124 120,-96 170,-40! 170,80! -170,80!', C.hairShade);
      b.fill('-128,-86 -108,-122 -74,-146! -66,-132 -84,-124! -58,-130 -50,-120! -84,-104 -112,-74!', C.hairLight); b.fill('34,-152! 78,-138 108,-108! 96,-104 84,-114! 80,-102 62,-116! 54,-128 40,-136!', C.hairLight);
    },
  });
  // fringe swept from an off-centre parting
  const F: [string, number, 1 | -1][] = [
    ['-24,-178 -112,-138 -138,-60 -134,24 -120,86 -140,142', 50, 1], ['8,-180 104,-140 134,-62 132,26 116,86 138,146', 50, -1],
    ['-20,-178 -88,-134 -112,-66 -108,-10 -92,34', 42, 1], ['6,-180 78,-138 106,-70 106,-8 90,38', 42, -1],
    ['-18,-178 -70,-128 -86,-72 -74,-30 -50,-10', 44, 1], ['4,-180 58,-130 82,-74 74,-30 52,-8', 44, -1],
    ['-14,-180 -40,-132 -46,-82 -34,-40 -10,-14', 44, 1], ['-2,-180 26,-134 40,-86 34,-44 18,-16', 44, -1],
    ['-10,-182 -4,-134 -2,-88 -12,-48 -8,-2', 30, -1],
  ];
  for (const [c, w, sh] of F) lock(b, c, w, { shadeSide: sh, light: null, root: 0.4, peak: 0.4 });
  b.stroke('-9,-186 -8,-170 -6,-150', { w: 4, a: 0.8, b: 0 });
  // moon pin
  b.at(-96, -104, () => { b.shape('-16,-20! 8,-18 20,4 6,24 -14,24! 2,12 4,-6', { fill: C.gold, line: 3.4, inside: () => b.fill('6,-30! 40,-30! 40,40! -10,30! 12,10', C.goldShade) }); b.shape('-20,0! -14,-3 -11,-9! -8,-3 -2,0! -8,3 -11,9! -14,3', { fill: '#fff', line: 2.4 }); }, -0.35);

  eye(b, -1, p); eye(b, 1, p);
  for (const s of [-1, 1] as const) { const t = p.browTilt * 10, d = p.brow * 9 + (s === 1 ? -4 : 0); b.stroke(side(s, `26,${-50 - t + d} 50,${-61 - t * 0.2 + d} 80,${-49 + t * 0.6 + d}`), { w: 5.4, a: s === 1 ? 0.9 : 0.1, b: s === 1 ? 0.1 : 0.9, color: '#2a6f66' }); }
}

function outfit(b: Brush) {
  const m = side;
  b.shape(P('-27,100! 27,100! 29,150 40,190! -40,190! -29,150'), { fill: C.skin, inside: () => b.fill('-40,90! 40,90! 34,146 0,162 -34,142', C.skinShade) });
  // torso: blouse and laced waistcoat
  b.shape(P('0,170! 60,176 118,196 150,226 140,300 118,370 100,430 112,500 140,600! -140,600! -112,500 -100,430 -118,370 -140,300 -150,226 -118,196 -60,176'), {
    fill: C.black, inside: () => { b.fill('160,200! 110,260 96,340 78,430 92,520 120,620! 200,620!', C.blackShade); b.fill('-120,230! -96,250 -92,330 -106,350 -130,300!', C.blackLight); },
  });
  b.shape(P('-108,338! -60,322 0,350! 60,322 108,338! 100,430 114,520 130,600! -130,600! -114,520 -100,430'), {
    fill: C.vest, inside: () => { b.fill('150,320! 74,340 62,430 78,520 90,620! 160,620!', C.vestShade); b.fill('-92,350 -76,344 -72,430 -84,520 -98,520 -90,430', C.vestLight); },
  });
  for (let i = 0; i < 5; i++) { const y = 384 + i * 38; b.stroke(`-22,${y} 22,${y + 24}`, { w: 4, a: 1, b: 1, color: C.pinkLight }); b.stroke(`22,${y} -22,${y + 24}`, { w: 4, a: 1, b: 1, color: C.pinkLight }); }
  b.stroke('-26,352 -24,470 -30,600', { w: 3.4, a: 0.8, b: 0.8 }); b.stroke('26,352 24,470 30,600', { w: 3.4, a: 0.8, b: 0.8 });
  // puffed sleeves
  for (const s of [1, -1] as const) {
    b.shape(m(s, '96,196! 150,184 206,206 238,258 240,322 214,366 176,372 146,344 128,290 108,240'), { fill: C.black, inside: () => { b.fill(m(s, '120,320! 180,340 230,290 246,220! 290,260! 260,400! 130,400!'), C.blackShade); b.fill(m(s, '140,206 176,204 208,232 204,250 170,232'), C.blackLight); } });
    b.stroke(m(s, '150,336 158,300 176,276'), { w: 3.6, a: 1, b: 0 }); b.stroke(m(s, '182,364 190,326 206,300'), { w: 3.6, a: 1, b: 0 });
    for (const [x, y] of [[196, 256], [172, 236], [212, 290]]) { b.stroke(m(s, `${x},${y - 8} ${x},${y + 9}`), { w: 2.6, a: 0.8, b: 0.8, color: C.thread }); b.stroke(m(s, `${x - 6},${y - 2} ${x + 6},${y - 2}`), { w: 2.6, a: 0.8, b: 0.8, color: C.thread }); }
  }
}

function stole(b: Brush) {
  // fluffy moth ruff, open at the front, with a high collar and ribbon over it
  const tuft = (cx: number, cy: number, r: number, rot: number, sh: boolean) => b.at(cx, cy, () => b.shape('-0.9,-0.5 -0.2,-0.95 0.7,-0.6 1.1,0.1 0.7,0.5 0.95,1.15! 0.3,0.8 0,1.3! -0.35,0.8 -0.9,1.05! -0.95,0.3'.split(' ').map((q) => { const c = q.endsWith('!'); const [x, y] = q.replace('!', '').split(',').map(Number); return { x: x * r, y: y * r, c }; }), { fill: C.fluff, line: 3.8, inside: () => { if (sh) b.fill([{ x: r * 1.4, y: -r }, { x: r * 1.4, y: r * 1.5 }, { x: -r * 1.2, y: r * 1.5 }, { x: -r * 0.4, y: r * 0.6 }, { x: r * 0.5, y: r * 0.2 }], C.fluffShade); } }), rot);
  for (const s of [-1, 1] as const) for (const [x, y, r, a] of [[166, 206, 34, -0.9], [146, 240, 36, -0.55], [122, 194, 34, -0.7], [104, 252, 37, -0.35], [84, 206, 34, -0.4], [60, 262, 37, -0.2], [46, 218, 33, -0.2]] as const) tuft(s * x, y, r, s * a, true);
  tuft(0, 262, 36, 0, true);
}

function ribbon(b: Brush) {
  // high collar
  b.shape(P('-40,150! -14,160 14,160 40,150! 48,196! 20,208 -20,208 -48,196!'), { fill: C.black, inside: () => b.fill('10,140! 60,140! 60,220! 4,220!', C.blackShade) });
  b.stroke('-36,162 0,172 36,162', { w: 2.6, a: 0.8, b: 0.8, color: C.thread });
  for (const s of [1, -1] as const) {
    b.shape(side(s, '6,224! 34,262 44,310 70,338! 38,336 18,324! 10,280'), { fill: C.pinkShade });
    b.shape(side(s, '6,214! 40,176 84,170 100,196 96,232 78,256 40,244!'), { fill: C.pink, inside: () => { b.fill(side(s, '6,220! 60,214 104,190! 110,270! 40,270!'), C.pinkShade); b.fill(side(s, '46,190 74,182 80,194 52,202'), C.pinkLight); } });
    b.stroke(side(s, '12,216 36,210 58,206'), { w: 3.6, a: 1, b: 0 });
  }
  b.shape('-17,198 0,194 17,198 20,216 14,232 0,236 -14,232 -20,216', { fill: C.gold, inside: () => { b.fill('4,190! 30,190! 30,240! -6,240! 10,216', C.goldShade); } });
  b.shape('-5,204! 5,206 8,215 3,225 -6,226! 0,220 1,212', { fill: '#fff8e0', line: 2.4 });
}

export function cardBack(b: Brush, w: number, h: number, hot = false) {
  const x = w / 2, y = h / 2, r = 10;
  const rr = (i: number): Pt[] => P(`${-x + i + r},${-y + i} ${x - i - r},${-y + i} ${x - i},${-y + i + r} ${x - i},${y - i - r} ${x - i - r},${y - i} ${-x + i + r},${y - i} ${-x + i},${y - i - r} ${-x + i},${-y + i + r}`);
  b.shape(rr(0), {
    fill: hot ? '#fff' : '#ffe3ef', line: 4, k: 0.2, inside: () => {
      b.fill(rr(7), '#7a2a78', 0.2); b.ctx.save(); b.ctx.beginPath(); b.ctx.rect(-x + 8, -y + 8, w - 16, h - 16); b.ctx.clip();
      for (let i = -6; i < 9; i++) b.fill(`${-x + i * 22},${-y}! ${-x + i * 22 + 9},${-y}! ${-x + i * 22 + 9 + h * 0.5},${y}! ${-x + i * 22 + h * 0.5},${y}!`, '#8f3a8c');
      b.ctx.restore();
      b.ellipse(0, -2, 24, 24, '#ffd9ea'); b.ellipse(8, -8, 19, 19, '#7a2a78');
      for (const s of [1, -1] as const) { b.fill(side(s, '0,4! 14,-8 24,-6 22,6 10,12!'), C.pink); b.fill(side(s, '0,6! 12,12 14,26 4,20!'), C.pinkLight); }
    },
  });
}

function handsAndCards(b: Brush, p: LumiPose) {
  const n = p.cards;
  for (let i = 0; i < n; i++) {
    const u = n === 1 ? 0 : (i / (n - 1)) * 2 - 1, a = u * Math.min(0.46, 0.115 * n), R = 262 + (p.hover === i ? 30 : 0);
    b.at(Math.sin(a) * R, 650 - Math.cos(a) * R, () => cardBack(b, 92, 134, p.hover === i), a);
  }
  for (const s of [-1, 1] as const) {
    // slim fingers over the card backs
    for (const [x, y, r, len] of [[22, 444, -0.74, 27], [42, 452, -0.62, 29], [62, 466, -0.5, 27], [80, 484, -0.38, 23]] as const) b.at(s * x, y, () => {
      b.shape(P(`-8,14 -8.5,-6 -7,${-len + 6} 0,${-len - 3} 7,${-len + 6} 8.5,-6 8,14`), { fill: C.skin, line: 3.3, inside: () => b.fill(`2,${-len - 8}! 20,${-len - 8}! 20,30! 3,30!`, C.skinShade) });
      b.shape(P(`-4.6,${-len + 7} -4.6,${-len - 3} 0,${-len - 9} 4.6,${-len - 3} 4.6,${-len + 7} 0,${-len + 10}`), { fill: C.pink, line: 2.2 });
    }, s * r);
    // forearm and frilled cuff
    b.shape(side(s, '88,470! 110,440 150,420 188,370! 232,372 238,430 206,500 160,548 118,560!'), { fill: C.black, inside: () => { b.fill(side(s, '100,520! 160,500 214,440 240,380! 280,400! 240,600! 100,600!'), C.blackShade); b.fill(side(s, '136,446 170,424 196,392 202,406 176,440 146,460'), C.blackLight); } });
    b.shape(side(s, '66,494 70,470 86,452! 92,440 108,434! 118,428 130,436! 142,452 140,480 134,506! 130,522 116,530! 106,540 94,532! 78,526'), { fill: C.fluff, line: 3.8, inside: () => b.fill(side(s, '76,540! 100,500 146,450! 170,560! 80,570!'), C.fluffShade) });
    b.stroke(side(s, '92,464 100,484 96,508'), { w: 3, a: 0.8, b: 0 }); b.stroke(side(s, '112,452 120,476 116,502'), { w: 3, a: 0.8, b: 0 });
  }
}

export function drawLumi(b: Brush, p: LumiPose) {
  b.line = 4.2; b.ink = C.ink;
  wings(b, p);
  b.at(0, 130, () => b.at(0, -130, () => backHair(b)), p.tilt * 0.45);
  outfit(b);
  stole(b);
  ribbon(b);
  // long front locks over the stole, roots hidden under the fringe
  lock(b, '96,-60 128,40 142,150 128,240 158,330 146,430', 50, { tip: C.pink, tipAt: 0.74, shadeSide: -1 });
  lock(b, '-96,-60 -132,40 -146,150 -134,236 -164,326 -152,424', 50, { tip: C.pink, tipAt: 0.74, shadeSide: 1 });
  b.at(0, 150, () => b.at(0, -150, () => { head(b, p); antennae(b, p); }), p.tilt);
  handsAndCards(b, p);
}
