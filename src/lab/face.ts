import { EYES, FACE_BOX, drawEyes, drawMouth, type EyeName } from '../art/face.ts';
import type { MouthShape } from '../content/types.ts';
const c = (document.getElementById('c') as HTMLCanvasElement).getContext('2d')!; c.fillStyle = '#fff'; c.fillRect(0, 0, 1920, 1200);
const mouths: MouthShape[] = ['smile', 'laugh', 'open', 'smirk', 'smile', 'wobble', 'pout', 'grin', 'pout', 'flat', 'grin', 'smile'];
const names = Object.keys(EYES) as EyeName[]; const cols = 4, k = 1.55;
names.forEach((n, i) => {
  c.save(); c.translate((i % cols) * 480 + 10, Math.floor(i / cols) * 340 + 20); c.fillStyle = '#e5e9d1'; c.fillRect(0, 0, 460, 320); c.beginPath(); c.ellipse(230, 150, 185, 165, 0, 0, 7); c.fillStyle = '#fff'; c.fill();
  c.scale(k, k); c.translate(-FACE_BOX.x, -FACE_BOX.y);
  drawEyes(c, { eyes: EYES[n], blink: 0, gx: n === 'half' ? -0.9 : 0, gy: 0, pupil: 1, blush: n === 'fluster' || n === 'laugh' ? 1 : 0, wet: n === 'sad' ? 1 : 0, glow: 0, seed: 1 });
  drawMouth(c, { shape: mouths[i], talk: n === 'cross' ? 0 : 0, seed: 1 }); c.restore(); c.fillStyle = '#a00'; c.font = '20px sans-serif'; c.fillText(`${n} / ${mouths[i]}`, (i % cols) * 480 + 20, Math.floor(i / cols) * 340 + 42);
});
(window as unknown as { __ready: boolean }).__ready = true;
