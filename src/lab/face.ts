/**
 * Every pair of eyes and every mouth on her real head: lab-face.html?talk=0.5&blink=0.5&gx=1&only=sly,wide&mouths=grin,pout
 * More switches: gy, pupil, blush, seed, dark (only her eyes shine), k (size), cols (so many in a row).
 */
import { FACE_BOX, MOODS, drawEyes, drawMouth, type EyeName } from '../art/face.ts';
import { bitmap, loadLips } from '../art/load.ts';
import type { MouthShape } from '../content/types.ts';

const MOUTHS = 'smile,grin,open,smirk,smirk,wobble,smile,laugh,pout,wobble,flat,smile,dizzy,kiss';

const query = new URLSearchParams(location.search);
const number = (name: string, usual: number): number => Number(query.get(name) ?? usual);
const list = (name: string, usual: string): string[] => (query.get(name) ?? usual).split(',');

const eyes = list('only', Object.keys(MOODS).join()) as EyeName[];
const mouths = list('mouths', MOUTHS) as MouthShape[];
const isDark = query.has('dark');
const columns = number('cols', 4);
const size = number('k', 1.5);
const width = FACE_BOX.w * size;
const height = FACE_BOX.h * size;

const canvas = document.getElementById('c') as HTMLCanvasElement;
canvas.width = columns * width;
canvas.height = Math.ceil(eyes.length / columns) * height;
canvas.style.width = `${canvas.width}px`;
canvas.style.height = `${canvas.height}px`;
const pen = canvas.getContext('2d')!;
pen.fillStyle = '#2a1644';
pen.fillRect(0, 0, canvas.width, canvas.height);

const [head] = await Promise.all([bitmap('lumi/body.webp'), loadLips()]);
eyes.forEach((name, i) => {
  const mouth = mouths[i % mouths.length];
  const x = (i % columns) * width;
  const y = Math.floor(i / columns) * height;
  pen.save();
  pen.translate(x, y);
  pen.beginPath();
  pen.rect(0, 0, width - 4, height - 4);
  pen.clip();
  pen.scale(size, size);
  pen.translate(-FACE_BOX.x, -FACE_BOX.y);
  drawHer(name, mouth);
  pen.restore();
  pen.fillStyle = '#a00';
  pen.font = '20px sans-serif';
  pen.fillText(`${name} / ${mouth}`, x + 10, y + 22);
});
Object.assign(window, { __ready: true });

function drawHer(name: EyeName, mouth: MouthShape): void {
  if (!isDark) pen.drawImage(head, 15.25, 40, 1100, 856);
  const isBlushing = name === 'fluster' || name === 'laugh';
  drawEyes(pen, {
    eyes: name,
    blink: number('blink', 0),
    gx: number('gx', 0),
    gy: number('gy', 0),
    pupil: number('pupil', 1),
    blush: number('blush', isBlushing ? 1 : 0),
    glow: isDark ? 1 : 0,
    seed: number('seed', 1),
  });
  if (!isDark) drawMouth(pen, { shape: mouth, talk: number('talk', 0), seed: number('seed', 1) });
}
