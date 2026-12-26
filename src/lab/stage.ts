/** Puts Lumi in her room without the game around her. lab.html?eyes=sly&mouth=grin&ant=up&wings=open&body=lean&hands=cards&lit=1&s=1.22&t=2 */
import { Lumi, MID } from '../art/lumi.ts';
import { loadRig, texture } from '../art/load.ts';
import { Gfx, place, type RGB } from '../engine/gfx.ts';
import { H, Stage, W } from '../engine/stage.ts';
import type { Pose } from '../content/types.ts';
const q = new URLSearchParams(location.search), num = (k: string, d: number) => Number(q.get(k) ?? d);
const stage = new Stage(document.body), g = new Gfx(stage.canvas); const { rig, tex } = await loadRig(g); const lumi = new Lumi(g, rig, tex);
const room = q.get('room') ? await texture(g, q.get('room')!) : null;
lumi.pose({ eyes: q.get('eyes') ?? 'calm', mouth: q.get('mouth') ?? 'smile', ant: q.get('ant') ?? 'calm', wings: q.get('wings') ?? 'calm', body: q.get('body') ?? 'sit' } as Pose); lumi.hands = (q.get('hands') ?? 'none') as Lumi['hands']; lumi.snap(); lumi.blush = num('blush', 0); lumi.wet = num('wet', 0);
if (q.has('gx')) lumi.gaze = { x: num('gx', 0), y: num('gy', 0) }; if (q.has('tilt')) lumi.tilt(num('tilt', 0)); lumi.talk = num('talk', 0); lumi.spread = num('spread', 90); lumi.wear = num('wear', 0);
const lit = num('lit', 1), pink: RGB = [1, 0.3, 0.62]; lumi.light = { lit, tint: [1, 1, 1], rims: [{ x: -7, y: -6, color: pink, k: 0.95 }, { x: 7, y: -6, color: pink, k: 0.95 }], shade: [0.05, 0.02, 0.09] };
const s = num('s', 1.25), cam = place(W / 2, num('y', 0), 0, s, s, MID.x, 0); const step = 1 / 60;
const frame = () => {
  g.time += step; lumi.update(step); g.begin([0.22, 0.13, 0.36]); if (room) { const k = Math.max(W / room.w, H / room.h); g.sprite(room, place(W / 2, H / 2, 0, k, k, room.w / 2, room.h / 2), { tint: [0.25 + 0.75 * lit, 0.25 + 0.75 * lit, 0.35 + 0.65 * lit] }); }
  lumi.draw(cam); lumi.front(cam); g.end();
};
for (let i = 0; i < num('t', 1) * 60; i++) { g.time += step; lumi.update(step); } if (q.has('live')) { const loop = () => { frame(); requestAnimationFrame(loop); }; loop(); } else { frame(); frame(); }
(window as unknown as { __ready: boolean }).__ready = true;
