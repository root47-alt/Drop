import { h } from '../engine/dom.ts';
import { clamp, lerp, smooth } from '../engine/ease.ts';
import type { Game } from '../game.ts';
import { photo } from '../scenes/photo.ts';

/** The painting is a square of S pixels. Where the bowl of the spoon is in it, and how big the picture of her is that it bends. */
const S = 810, BOWL = { x: 419, y: 438, rx: 272, ry: 332 }, N = 640;
/**
 * What a spoon shows: her, the way she looks just now, with the mouth that she wears, smeared or drawn by you.
 * It is hollow, so she hangs in it upside down. On its back she is the right way up. When the moon fills the window, it fills the spoon as well.
 */
export function reflection(g: Game, back = false): HTMLCanvasElement {
  const L = g.world.lumi, p = L.lastPose, eyes = p.eyes && !['closed', 'away'].includes(p.eyes) ? p.eyes : 'calm', moon = g.world.bigMoon, { x, y, rx, ry } = BOWL;
  const her = photo(g, { pose: { eyes, mouth: p.mouth ?? 'smile', ant: p.ant ?? 'calm', wings: moon ? 'fold' : 'open' }, drawn: L.drawn, smear: L.smear, wear: L.wear, curtain: L.curtain, colour: L.colour, hands: 'none', bare: true, zoom: moon ? 0.66 : 0.98, y: moon ? 228 : 82 }, N, N), c = her.getContext('2d')!;
  if (moon) { const R = N * 0.43; c.globalCompositeOperation = 'destination-over'; c.drawImage(moon, N * 0.5 - R, N * 0.42 - R, R * 2, R * 2); c.fillStyle = '#2c2452'; c.fillRect(0, 0, N, N); }
  const el = h('canvas.ci-lips') as HTMLCanvasElement, to = el.getContext('2d')!; el.width = el.height = S;
  const s = c.getImageData(0, 0, N, N).data, out = to.createImageData(rx * 2, ry * 2), d = out.data, k = (N / 2 / ry) * (back ? 1 : -1);
  for (let j = 0; j < ry * 2; j++) for (let i = 0; i < rx * 2; i++) {
    const r = ((i - rx) / rx) ** 2 + ((j - ry) / ry) ** 2; if (r >= 1) continue;
    // Big in the middle, small toward the rim: that is what makes it a spoon.
    const q = k * (0.6 + 0.46 * r), u = clamp(N / 2 + (i - rx) * q, 0, N - 1.01), v = clamp(N / 2 + (j - ry) * q, 0, N - 1.01), a = u | 0, b = v | 0, fu = u - a, fv = v - b, o = (b * N + a) * 4, z = (j * rx * 2 + i) * 4;
    for (let n = 0; n < 4; n++) { const e = o + n; d[z + n] = (s[e] * (1 - fu) + s[e + 4] * fu) * (1 - fv) + (s[e + N * 4] * (1 - fu) + s[e + N * 4 + 4] * fu) * fv; }
    // Metal takes a little of every color.
    const gray = d[z] * 0.3 + d[z + 1] * 0.59 + d[z + 2] * 0.11; for (let n = 0; n < 3; n++) d[z + n] = lerp(d[z + n], gray, 0.22) * 0.95; d[z + 3] *= 1 - smooth(0.7, 0.99, r);
  }
  to.putImageData(out, x - rx, y - ry); return el;
}
