/**
 * Lumi alone, without the game around her: lab.html?eyes=sly&mouth=grin&ant=up&wings=open&body=lean&hands=heart
 * More switches: lit, blush, tilt, talk (0 to 1), gx, gy (where she looks, -1 to 1), s (size), y (moves her down), room (a picture behind her),
 * t (so many seconds have passed), live (she keeps moving).
 */
import { loadGestures, loadRig, texture } from '../art/load.ts';
import { Lumi, MID, type Hands } from '../art/lumi.ts';
import type { Pose } from '../content/types.ts';
import { Gfx, place, type RGB } from '../engine/gfx.ts';
import { H, Stage, W } from '../engine/stage.ts';

const STEP = 1 / 60;
const PINK: RGB = [1, 0.3, 0.62];

const query = new URLSearchParams(location.search);
const word = (name: string, usual: string): string => query.get(name) ?? usual;
const number = (name: string, usual: number): number => Number(query.get(name) ?? usual);

const stage = new Stage(document.body);
const gfx = new Gfx(stage.canvas);
const { rig, tex } = await loadRig(gfx);
const room = query.has('room') ? await texture(gfx, word('room', '')) : null;
const lumi = new Lumi(gfx, rig, tex);
await loadGestures(gfx, lumi);

const lit = number('lit', 1);
lumi.light = {
  lit,
  tint: [1, 1, 1],
  shade: [0.05, 0.02, 0.09],
  rims: [
    { x: -7, y: -6, color: PINK, k: 0.95 },
    { x: 7, y: -6, color: PINK, k: 0.95 },
  ],
};
lumi.pose({
  eyes: word('eyes', 'calm'),
  mouth: word('mouth', 'smile'),
  ant: word('ant', 'calm'),
  wings: word('wings', 'calm'),
  body: word('body', 'sit'),
} as Pose);
lumi.hands = word('hands', 'none') as Hands;
lumi.blush = number('blush', 0);
lumi.talk = number('talk', 0);
lumi.tilt(number('tilt', 0));
if (query.has('gx')) lumi.gaze = { x: number('gx', 0), y: number('gy', 0) };
lumi.snap();

const size = number('s', 1.25);
const camera = place(W / 2, number('y', 0), 0, size, size, MID.x, 0);

function move(): void {
  gfx.time += STEP;
  lumi.update(STEP);
}

function draw(): void {
  gfx.begin([0.22, 0.13, 0.36]);
  if (room) {
    const cover = Math.max(W / room.w, H / room.h);
    const dimmed: RGB = [0.25 + 0.75 * lit, 0.25 + 0.75 * lit, 0.35 + 0.65 * lit];
    gfx.sprite(room, place(W / 2, H / 2, 0, cover, cover, room.w / 2, room.h / 2), { tint: dimmed });
  }
  if (lumi.hands === 'cards') lumi.armsAtCards(camera, true);
  lumi.draw(camera);
  if (lumi.hands === 'cards') lumi.armsAtCards(camera, false);
  gfx.end();
}

for (let i = 0; i < number('t', 1) * 60; i++) move();
draw();
if (query.has('live')) {
  const loop = (): void => {
    move();
    draw();
    requestAnimationFrame(loop);
  };
  loop();
}
Object.assign(window, { __ready: true });
