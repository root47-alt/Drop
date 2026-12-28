import { Lumi, MID } from '../art/lumi.ts';
import type { Strokes } from '../art/drawnmouth.ts';
import type { Pose } from '../content/types.ts';
import { defaultPost, place, type RGB, type Tex } from '../engine/gfx.ts';
import { H, W } from '../engine/stage.ts';
import type { Game } from '../game.ts';

export interface PhotoOpt {
  pose?: Pose; /** A mouth the player drew. */ drawn?: Strokes | null; /** How far the rain has moved it. */ smear?: number; /** 0 whole wings, 4 almost none. */ wear?: number; curtain?: boolean; /** How green she is, 0..1. */ colour?: number; costume?: Lumi['costume'];
  /** 1 shows her from the waist up with wings, 1.9 only her face. */ zoom?: number; /** Moves the picture, in stage pixels. */ x?: number; y?: number; tilt?: number;
  /** 0 dark with shining eyes, 1 lit. */ lit?: number; /** Colour behind her, or the picture of the room. */ back?: RGB | 'night' | 'noon'; hands?: Lumi['hands']; /** What she holds, with the gesture `hold` or `dangle`. */ held?: Lumi['held']; /** 1: so full of light that there are spirals in her eyes. */ dizzy?: number;
  /** Only her, cut out, without anything behind her. */ bare?: boolean;
  /** She sits at the table, and her arms rest on it. */ table?: boolean;
}
let twin: Lumi | null = null;
/** Takes a picture of the puppet without disturbing the one on stage. For profile pictures, the album and pictures to save. */
export function photo(g: Game, o: PhotoOpt = {}, w = 480, h = 480): HTMLCanvasElement {
  const f = g.gfx, L = (twin ??= new Lumi(f, g.world.lumi.rig, g.world.lumi.tex)), keep = f.post, lit = o.lit ?? 1; f.post = { ...defaultPost(), ...(o.bare ? { vignette: 0, grain: 0, bloom: 0, paper: 0 } : { vignette: 0.28, grain: 0.03, bloom: 0.35 }) };
  L.still = true; L.drawn = o.drawn ?? null; L.smear = o.smear ?? 0; L.curtain = !!o.curtain; L.colour = o.colour ?? 0.5; L.wear = o.wear ?? 0; L.costume = o.costume ?? null; L.hands = o.hands ?? 'arms'; L.held = o.held ?? null; Object.assign(L.gestures, g.world.lumi.gestures); L.dizzy = o.dizzy ?? 0; L.gaze = { x: 0, y: 0 }; L.light = { lit, tint: lit > 0.5 ? [1, 0.98, 0.98] : [0.5, 0.5, 0.8], shade: [0.045, 0.02, 0.1], rims: [{ x: -7, y: -6, color: [1, 0.3, 0.62], k: 0.3 + 0.6 * lit }, { x: 7, y: -6, color: [1, 0.3, 0.62], k: 0.3 + 0.6 * lit }] };
  L.pose({ body: 'sit', eyes: 'calm', mouth: 'smile', ant: 'calm', wings: 'calm', ...o.pose }); for (let i = 0; i < 40; i++) L.update(0.05); L.snap(); L.update(0.001); L.redraw();
  const z = 1.12 * (o.zoom ?? 1), cam = place(W / 2 + (o.x ?? 0), H / 2 + (o.y ?? 0), o.tilt ?? 0, z, z, MID.x, MID.y + 90 / (o.zoom ?? 1)); const b = o.bare ? ([0, 0, 0] as RGB) : o.back ?? [0.13, 0.07, 0.24]; f.begin(typeof b === 'string' ? [0, 0, 0] : b);
  if (typeof b === 'string') { const t: Tex = g.world.tex[b], s = Math.max(W / t.w, H / t.h) * 1.1; f.sprite(t, place(W / 2, H / 2, 0, s, s, t.w / 2, t.h / 2), { tint: b === 'noon' ? [1, 1, 1] : [0.62, 0.55, 0.68] }); } else if (!o.bare) { const t = g.world.art.glow; f.sprite(t, place(W / 2, H * 0.42, 0, 1500 / t.w, 1500 / t.h, t.w / 2, t.h / 2), { tint: [1, 0.32, 0.6], alpha: 0.42 * lit, blend: 'add' }); }
  const shoot = (): HTMLCanvasElement => { L.draw(cam); L.front(cam); if (o.table) { g.world.tableInPhoto(cam, lit > 0.5 ? [0.94, 0.9, 0.95] : [0.4, 0.36, 0.6]); L.onTable(cam); } L.dangling(cam); f.end(); const c = document.createElement('canvas'); c.width = w; c.height = h; const k = f.canvas.width / W, sw = Math.min(W, (H * w) / h), sh = Math.min(H, (W * h) / w); c.getContext('2d', { willReadFrequently: !!o.bare })!.drawImage(f.canvas, ((W - sw) / 2) * k, ((H - sh) / 2) * k, sw * k, sh * k, 0, 0, w, h); return c; }, c = shoot();
  // Taken once on black and once on white: what differs between the two is not her.
  if (o.bare) { f.begin([1, 1, 1]); const x = c.getContext('2d')!, p = x.getImageData(0, 0, w, h), a = p.data, z = shoot().getContext('2d')!.getImageData(0, 0, w, h).data; for (let i = 0; i < a.length; i += 4) { const v = 255 - Math.max(0, z[i] - a[i], z[i + 1] - a[i + 1], z[i + 2] - a[i + 2]); a[i + 3] = v < 6 ? 0 : v; if (v > 5 && v < 250) for (let j = 0; j < 3; j++) a[i + j] = Math.min(255, (a[i + j] * 255) / v); } x.putImageData(p, 0, 0); }
  f.post = keep; g.world.draw(); return c;
}
