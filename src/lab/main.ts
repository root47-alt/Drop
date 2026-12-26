import { Brush, P } from '../engine/ink';
import { drawLumi, defaultLumi, type LumiPose } from '../art/lumi';
import { drawRoom, drawTable } from '../art/room';

const q = new URLSearchParams(location.search);
const canvas = document.getElementById('c') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;
const b = new Brush(ctx);
b.boil = Number(q.get('boil') ?? 1);
b.boilAmp = 0.5;
ctx.fillStyle = q.get('bg') ?? '#3a2145';
ctx.fillRect(0, 0, 1920, 1080);

const art = q.get('art') ?? 'lumi';
const pose: LumiPose = { ...defaultLumi };
for (const k of Object.keys(pose) as (keyof LumiPose)[]) if (q.has(k)) (pose as any)[k] = isNaN(Number(q.get(k))) ? q.get(k) : Number(q.get(k));
const lit = Number(q.get('lit') ?? 10);

if (art === 'scene') {
  drawRoom(b, lit);
  b.at(960, 398, () => drawLumi(b, pose), 0, 1.06);
  drawTable(b);
  const v = ctx.createRadialGradient(960, 470, 460, 960, 520, 1220); const k = 0.35 + (10 - lit) * 0.06;
  v.addColorStop(0, 'rgba(12,3,16,0)'); v.addColorStop(0.6, `rgba(12,3,16,${k * 0.6})`); v.addColorStop(1, `rgba(8,1,10,${Math.min(0.97, k + 0.35)})`);
  ctx.fillStyle = v; ctx.fillRect(0, 0, 1920, 1080);
} else {
  b.at(Number(q.get('x') ?? 960), Number(q.get('y') ?? 440), () => drawLumi(b, pose), 0, Number(q.get('s') ?? 1.3));
}
(window as any).__ready = true;
