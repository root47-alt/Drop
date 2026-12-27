import { bitmap } from './load.ts';

/** The mug with her name on it. The painting has only a heart: the word is lettered here, in the language of the game. */
const made = new Map<string, Promise<HTMLCanvasElement>>();
export function mug(word: string): Promise<HTMLCanvasElement> { let m = made.get(word); if (!m) made.set(word, m = letter(word)); return m; }
async function letter(word: string): Promise<HTMLCanvasElement> {
  const b = await bitmap('props/mug.webp'), c = document.createElement('canvas'), k = c.getContext('2d')!; c.width = b.width; c.height = b.height; k.drawImage(b, 0, 0); await document.fonts.load('80px "Londrina Solid"', word).catch(() => {});
  // The handle is on the right, so the middle of the front lies a little left of the middle of the picture. Letters sit on a shallow bow, because the mug is round.
  const w = b.width, mid = w * 0.4, room = w * 0.62; let size = w * 0.3; const font = (): void => { k.font = `${size}px "Londrina Solid", "Noto Sans SC", "Noto Sans JP", sans-serif`; }; font(); size = Math.min(size, (size * room) / k.measureText(word).width); font(); k.textAlign = 'center'; k.textBaseline = 'middle'; k.lineJoin = 'round';
  const all = k.measureText(word).width; let x = -all / 2; for (const ch of word) { const q = k.measureText(ch).width, u = (x + q / 2) / (all / 2 || 1); k.save(); k.translate(mid + x + q / 2, b.height * 0.55 + size * 0.1 * (1 - u * u)); k.rotate(-u * 0.07); k.lineWidth = size * 0.2; k.strokeStyle = '#fff3dc'; k.strokeText(ch, 0, 0); k.restore(); x += q; }
  x = -all / 2; for (const ch of word) { const q = k.measureText(ch).width, u = (x + q / 2) / (all / 2 || 1); k.save(); k.translate(mid + x + q / 2, b.height * 0.55 + size * 0.1 * (1 - u * u)); k.rotate(-u * 0.07); k.fillStyle = '#0c0812'; k.fillText(ch, 0, 0); k.restore(); x += q; }
  return c;
}
