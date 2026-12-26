import { Brush, P, mirrorX, type Pt } from '../engine/ink';

export const BULBS = ['#ffd36b', '#ff6fae', '#8ff0cf', '#b9a8ff'];

export function bulbSpots(): { x: number; y: number }[] {
  const r: { x: number; y: number }[] = [];
  const swag = (x0: number, x1: number, y0: number, sag: number, n: number) => { for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; r.push({ x: x0 + (x1 - x0) * t, y: y0 + Math.sin(Math.PI * t) * sag }); } };
  swag(250, 960, 34, 84, 5); swag(960, 1670, 34, 84, 5);
  return r;
}

export function drawRoom(b: Brush, lit: number) {
  const { ctx } = b;
  ctx.fillStyle = '#1b0f22'; ctx.fillRect(0, 0, 1920, 1080);
  for (let i = 0; i < 25; i++) { ctx.fillStyle = 'rgba(120,60,130,.10)'; ctx.fillRect(i * 80, 0, 36, 1080); }
  // glowing shelves
  for (const s of [-1, 1]) {
    const X = s === -1 ? 60 : 1520, W = 340;
    ctx.save(); ctx.shadowColor = '#ff3d9b'; ctx.shadowBlur = 70; ctx.fillStyle = '#ff7fc0'; ctx.fillRect(X, 150, W, 720); ctx.restore();
    const g = ctx.createLinearGradient(0, 150, 0, 870); g.addColorStop(0, '#ffb7dc'); g.addColorStop(1, '#b22a86'); ctx.fillStyle = g; ctx.fillRect(X, 150, W, 720);
    for (let r = 0; r < 4; r++) {
      const y = 150 + (r + 1) * 180;
      for (let j = 0; j < 9; j++) {
        const hh = 74 + ((r * 37 + j * 23 + (s + 1) * 11) % 62), ww = 30; const x = X + 14 + j * 35;
        b.shape([{ x, y: y - hh, c: true }, { x: x + ww, y: y - hh + ((j * 7) % 5), c: true }, { x: x + ww, y, c: true }, { x, y, c: true }], { fill: ['#5b2a7a', '#8a2f86', '#3d2464', '#b8407f', '#46306f'][(r * 2 + j) % 5], line: 3, ink: '#170a1a' });
        ctx.fillStyle = 'rgba(255,190,230,.35)'; ctx.fillRect(x + 8, y - hh + 16, ww - 16, 5);
      }
      ctx.fillStyle = '#170a1a'; ctx.fillRect(X - 14, y, W + 28, 20); ctx.fillStyle = '#3a1f41'; ctx.fillRect(X - 14, y, W + 28, 5);
    }
    ctx.fillStyle = '#170a1a'; ctx.fillRect(X - 18, 132, 18, 760); ctx.fillRect(X + W, 132, 18, 760); ctx.fillRect(X - 18, 126, W + 36, 22);
  }
  // round window with the moon as a halo
  const cx = 960, cy = 400, R = 400;
  ctx.save(); ctx.shadowColor = '#ff5fb0'; ctx.shadowBlur = 60; ctx.beginPath(); ctx.arc(cx, cy, R + 26, 0, 7); ctx.fillStyle = '#2b1533'; ctx.fill(); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.clip();
  const sky = ctx.createLinearGradient(0, 0, 0, 820); sky.addColorStop(0, '#2a1559'); sky.addColorStop(0.6, '#6d2a8c'); sky.addColorStop(1, '#ff5fa8'); ctx.fillStyle = sky; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
  for (let i = 0; i < 46; i++) { const x = cx - R + ((i * 197) % (R * 2)), y = ((i * 131) % 460); ctx.fillStyle = i % 5 ? '#ffe6ff' : '#ffd36b'; ctx.fillRect(x, y, i % 4 ? 3 : 5, i % 4 ? 3 : 5); }
  b.ellipse(cx, cy - 24, 286, 286, 'rgba(255,220,240,.22)'); b.ellipse(cx, cy - 24, 256, 256, '#fff1d6'); b.ellipse(cx - 90, cy - 110, 40, 34, '#f8d9c4'); b.ellipse(cx + 130, cy + 30, 52, 44, '#f8d9c4'); b.ellipse(cx + 70, cy - 170, 24, 20, '#f8d9c4');
  for (let i = 0; i < 16; i++) { const x = cx - R + i * 52, h = 60 + ((i * 53) % 110); ctx.fillStyle = '#241036'; ctx.fillRect(x, cy + R - h, 48, h); for (let k = 0; k < 4; k++) if ((i * 7 + k * 3) % 5 === 0) { ctx.fillStyle = '#ffd36b'; ctx.fillRect(x + 10 + (k % 2) * 18, cy + R - h + 14 + k * 20, 9, 11); } }
  ctx.restore();
  ctx.lineWidth = 24; ctx.strokeStyle = '#170a1a'; ctx.beginPath(); ctx.arc(cx, cy, R + 12, 0, 7); ctx.stroke(); ctx.lineWidth = 7; ctx.strokeStyle = '#5a3066'; ctx.beginPath(); ctx.arc(cx, cy, R + 17, 0, 7); ctx.stroke();
  // curtains
  for (const s of [-1, 1] as const) {
    const m = (q: string): Pt[] => (s === 1 ? P(q) : mirrorX(P(q), 960));
    b.shape(m('1270,-20! 1500,-20! 1512,300 1490,560 1530,930! 1440,930 1400,700 1330,520 1300,300 1290,120'), { fill: '#7c1f58', line: 6, ink: '#170a1a', inside: () => { b.fill(m('1400,-30! 1520,-30! 1540,960! 1450,960! 1430,500'), '#4d1240'); b.fill(m('1296,-20! 1330,-20! 1340,300 1390,560 1370,560 1318,330'), '#b33277'); } });
    b.stroke(m('1360,-10 1372,260 1424,560 1470,900'), { w: 6, a: 1, b: 0.3, color: '#170a1a' });
    b.stroke(m('1440,-10 1450,260 1460,560 1500,900'), { w: 5, a: 1, b: 0.3, color: '#170a1a' });
  }
  // string lights = health bar
  const sp = bulbSpots();
  b.stroke(P('230,20 430,96 605,118 780,96 960,26'), { w: 6, a: 1, b: 1, color: '#120716' }); b.stroke(P('960,26 1140,96 1315,118 1490,96 1690,20'), { w: 6, a: 1, b: 1, color: '#120716' });
  sp.forEach((q, i) => {
    const on = i < lit; const col = BULBS[i % 4];
    if (on) { const g = ctx.createRadialGradient(q.x, q.y + 34, 4, q.x, q.y + 34, 110); g.addColorStop(0, col + 'cc'); g.addColorStop(0.35, col + '44'); g.addColorStop(1, col + '00'); ctx.fillStyle = g; ctx.fillRect(q.x - 110, q.y - 80, 220, 230); }
    b.at(q.x, q.y, () => {
      b.shape('-13,0! 13,0! 13,18! -13,18!', { fill: '#4b3557', line: 3.4, ink: '#120716' });
      if (on) b.shape('-11,18! 11,18! 23,38 19,60 0,70 -19,60 -23,38', { fill: col, line: 4, ink: '#120716', inside: () => { b.ellipse(-7, 38, 6, 10, '#fff'); b.fill('6,20! 30,20! 30,80! 0,74 12,54', 'rgba(120,20,90,.22)'); } });
      else { b.shape('-11,18! 11,18! 16,30! 7,26! 2,36! -5,25! -14,32!', { fill: '#6a5a78', line: 3.4, ink: '#120716' }); }
    }, (i % 2 ? 1 : -1) * 0.08);
  });
}

export function drawTable(b: Brush) {
  b.shape('250,905! 1670,905! 1930,1100! -10,1100!', { fill: '#3b1f3a', line: 8, ink: '#120716', inside: () => { b.fill('250,905! 1670,905! 1690,922! 230,922!', '#7a3f66'); b.fill('560,930! 1360,930! 1480,1100! 440,1100!', '#28122c'); } });
}
