import { stroke, type P2 } from '../art/brush.ts';
import { LIP } from '../art/face.ts';
import { BIG_LIP_PX, BIG_LIP_SHEET } from '../art/lipsheet.ts';
import { h } from '../engine/dom.ts';
import { paintDrawnMouth } from '../art/drawnmouth.ts';
import type { MouthShape, Near } from '../content/types.ts';
import type { Game } from '../game.ts';

/**
 * A panel out of a comic: her lips from very near. It comes with the lines she lies loudest, and with the kiss that puts out a bulb.
 * It never says anything about the cards, and in the dark it stays away: nobody can see her mouth there.
 */
type Name = keyof typeof BIG_LIP_SHEET;
/** Shut, half open, open. */
const POSES: Record<Near, readonly [Name, Name, Name]> = { smile: ['smile', 'half', 'open'], grin: ['grin', 'grin', 'shout'], laugh: ['open', 'shout', 'shout'], shout: ['half', 'shout', 'shout'], oh: ['oh', 'half', 'oh'], sulk: ['sulk', 'half', 'sulk'], kiss: ['kiss', 'kiss', 'kiss'] };
/** A drawn mouth bends with the same moods as on her face. */
const MOOD_OF: Record<Near, MouthShape> = { smile: 'smile', grin: 'grin', laugh: 'laugh', shout: 'open', oh: 'hey', sulk: 'pout', kiss: 'smile' };
const W = 960, H = 452, /** panel pixels per pixel of the study */ K = 1.98, /** and per unit of her drawing */ U = K / 0.36, MX = 480, MY = 214;
/**
 * A mouth the player drew stays a line here and never opens: without her face around it nobody knows what a dark hole in any shape is meant to be.
 * It is shown from a step further back, so that her nose is in the picture.
 */
const DRAWN = { x: 505, y: 236, zoom: 0.89, /** a little smaller than on her face, so that a deep one fits */ mouth: 0.86, /** how much taller it gets while she speaks */ speaks: 0.16 };
/** The sheet and the chin, loaded once. */
let art: Promise<[ImageBitmap, ImageBitmap]> | null = null; const get = async (n: string): Promise<ImageBitmap> => createImageBitmap(await (await fetch(`art/lumi/${n}.webp`)).blob());
export const warmClose = (): void => { art ??= Promise.all([get('lips_big'), get('chin')]); art.catch(() => { art = null; }); };
const QUAD: P2[] = [[44, 52], [W - 96, 12], [W - 26, H - 66], [92, H - 22]];

let open: { el: HTMLCanvasElement; off: () => void } | null = null;
/** Shows the panel, or takes it away with null. `kiss` puckers and lands by itself, all others move with her voice. */
export function closeUp(g: Game, near: Near | null): void {
  const old = open; open = null; if (old) { old.off(); const a = old.el.animate([{ transform: 'rotate(-2.6deg)', opacity: 1 }, { transform: 'rotate(-5deg) translate(-1050px, 60px)', opacity: 1 }], { duration: 190, easing: 'cubic-bezier(.6,0,.9,.4)', fill: 'forwards' }); a.onfinish = () => old.el.remove(); }
  const L = g.world.lumi; if (!near || g.world.lit < 0.3 || L.mouthAlpha < 0.5) return; warmClose(); const q = Math.min(2, Math.max(1, g.stage.scale * (devicePixelRatio || 1))), el = h('canvas.close-up') as HTMLCanvasElement; el.width = Math.round(W * q); el.height = Math.round(H * q); const c = el.getContext('2d')!; let lips: ImageBitmap | null = null, chin: ImageBitmap | null = null, age = 0, frame = -1;
  const draw = (): void => {
    const n = Math.floor(age * 11), s = n % 3; c.setTransform(q, 0, 0, q, 0, 0); c.clearRect(0, 0, W, H); const path = (d: number, dx = 0, dy = 0): void => { c.beginPath(); QUAD.forEach(([x, y], i) => { const X = x + dx + (i === 0 || i === 3 ? -d : d), Y = y + dy + (i < 2 ? -d : d); if (i) c.lineTo(X, Y); else c.moveTo(X, Y); }); c.closePath(); };
    path(13, 13, 15); c.fillStyle = '#ff3d8b'; c.fill(); path(11); c.fillStyle = '#fff6e4'; c.fill(); path(0); c.save(); c.clip(); c.fillStyle = '#fffffe'; c.fillRect(0, 0, W, H);
    const own = L.drawn?.length ? L.drawn : null, z = (1 + Math.min(1, age / 2.6) * 0.05) * (own ? DRAWN.zoom : 1); c.translate(own ? DRAWN.x : MX, own ? DRAWN.y : MY); c.scale(z, z); if (chin) c.drawImage(chin, -264 * K, (92 - 215) * K, 512 * K, 240 * K);
    for (const [x, y] of [[-396, -146], [322, -168]] as const) for (let i = 0; i < 6; i++) stroke(c, [[x + i * 20, y + 36 + ((i * 7 + s * 2) % 5), 2], [x + 8 + i * 20, y + 13, 5.5], [x + 20 + i * 20, y - 10 - ((i * 5) % 7), 1.5]], '#ff86b4', 0.5, i + s);
    const kiss = near === 'kiss', land = kiss ? Math.min(1, age / 0.34) : 1, puff = kiss ? (land < 1 ? 0.8 + 0.34 * land * land : 1.14 - 0.14 * Math.min(1, (age - 0.34) / 0.16)) : 1, t = L.talkLevel, pose = kiss ? 0 : t < 0.2 ? 0 : t < 0.56 ? 1 : 2; c.rotate(0.006 * (s - 1)); c.scale(puff * (1 + 0.004 * (s - 1)), puff * (kiss ? 1.04 : 1));
    if (own) { c.scale(U * DRAWN.mouth * (kiss ? 0.8 : 1), U * DRAWN.mouth * (1 + DRAWN.speaks * t)); c.translate(-566, -454); paintDrawnMouth(c, own, { shape: MOOD_OF[near], open: 0, color: LIP, seed: s }); }
    else if (lips) { const [sx, sy, sw, sh, ox, oy] = BIG_LIP_SHEET[POSES[near][pose]], u = U / BIG_LIP_PX; c.imageSmoothingQuality = 'high'; c.drawImage(lips, sx, sy, sw, sh, ox * U, oy * U, sw * u, sh * u); }
    c.restore(); QUAD.forEach(([x, y], i) => { const [X, Y] = QUAD[(i + 1) % 4], dx = X - x, dy = Y - y, l = Math.hypot(dx, dy); stroke(c, [[x - (dx / l) * 12, y - (dy / l) * 12, 3], [x + dx * 0.3, y + dy * 0.3 + (i % 2 ? 1.5 : -1.5), 12], [x + dx * 0.7, y + dy * 0.7, 9], [X + (dx / l) * 14, Y + (dy / l) * 14, 2]], '#07050b', 0.5, i + 2); });
  };
  const tick = (dt: number): void => { age += dt; const n = Math.floor(age * 11); if (n !== frame || (near === 'kiss' && age < 0.55)) { frame = n; draw(); } }; g.ticks.add(tick); const me = { el, off: () => g.ticks.delete(tick) }; open = me;
  void art?.then(([a, b]) => { lips = a; chin = b; if (open !== me) return; g.ui.hud.append(el); draw(); g.snd.sfx('page', { vol: 0.5, rate: 1.3 }); el.animate([{ transform: 'rotate(4deg) translate(-1100px, 40px)' }, { transform: 'rotate(-3.6deg) translate(26px, 0)', offset: 0.7 }, { transform: 'rotate(-2.6deg)' }], { duration: near === 'kiss' ? 190 : 260, easing: 'cubic-bezier(.1,.8,.3,1)' }); }, () => { closeUp(g, null); });
}
