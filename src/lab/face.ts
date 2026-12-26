import { FACE_BOX, MOODS, drawEyes, drawMouth, lipstick, scribble, type EyeName } from '../art/face.ts';
import type { MouthShape } from '../content/types.ts';
/** Every pair of eyes and every mouth on her real head. ?talk=0..1 &blink=0..1 &gx= &gy= &dark=1 &only=name &k=scale */
const q = new URLSearchParams(location.search), num = (k: string, d: number) => Number(q.get(k) ?? d); const el = document.getElementById('c') as HTMLCanvasElement; const c = el.getContext('2d')!;
const eyes = (q.get('only')?.split(',') ?? Object.keys(MOODS)) as EyeName[], mouths: MouthShape[] = (q.get('mouths')?.split(',') as MouthShape[] | undefined) ?? ['smile', 'grin', 'open', 'smirk', 'smirk', 'wobble', 'smile', 'laugh', 'pout', 'wobble', 'flat', 'smile'];
const img = new Image(); img.src = 'art/lumi/body.webp'; await img.decode(); const sheet = new Image(); sheet.src = 'art/lumi/lips.webp'; await sheet.decode(); lipstick.sheet = sheet; const red = new Image(); red.src = 'art/lumi/blush.webp'; await red.decode(); scribble.sheet = red; const cols = num('cols', 4), k = num('k', 1.5), W = FACE_BOX.w * k, H = FACE_BOX.h * k; el.width = cols * W; el.height = Math.ceil(eyes.length / cols) * H; el.style.width = `${el.width}px`; el.style.height = `${el.height}px`; c.fillStyle = '#2a1644'; c.fillRect(0, 0, el.width, el.height);
eyes.forEach((n, i) => {
  c.save(); c.translate((i % cols) * W, Math.floor(i / cols) * H); c.beginPath(); c.rect(0, 0, W - 4, H - 4); c.clip(); c.scale(k, k); c.translate(-FACE_BOX.x, -FACE_BOX.y); if (!q.has('dark')) c.drawImage(img, 15.25, 40, 1100, 856);
  drawEyes(c, { eyes: n, blink: num('blink', 0), gx: num('gx', 0), gy: num('gy', 0), pupil: num('pupil', 1), blush: num('blush', n === 'fluster' || n === 'laugh' ? 1 : 0), wet: num('wet', n === 'sad' ? 1 : 0), glow: q.has('dark') ? 1 : 0, seed: num('seed', 1) });
  if (!q.has('dark')) drawMouth(c, { shape: mouths[i % mouths.length], talk: num('talk', 0), seed: num('seed', 1), color: q.get('lip') ? `#${q.get('lip')}` : undefined }); c.restore(); c.fillStyle = '#a00'; c.font = '20px sans-serif'; c.fillText(`${n} / ${mouths[i % mouths.length]}`, (i % cols) * W + 10, Math.floor(i / cols) * H + 22);
});
(window as unknown as { __ready: boolean }).__ready = true;
