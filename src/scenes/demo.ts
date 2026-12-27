import '../ui/menu.css';
import './demo.css';
import { demo } from '../content/demo.ts';
import type { Pose } from '../content/types.ts';
import { INK, shape, stroke, type P3 } from '../art/brush.ts';
import { drawMouth } from '../art/face.ts';
import { clear, h } from '../engine/dom.ts';
import { damp, inOutQuad, lerp } from '../engine/ease.ts';
import { mul, place, type Gfx, type Mat, type Tex } from '../engine/gfx.ts';
import type { Game } from '../game.ts';
import { newRun, type Drawn } from '../game/run.ts';
import { hurry } from '../ui/corners.ts';
import { keeper } from '../ui/keep.ts';
import { logo } from '../ui/logo.ts';
import { face, thick, whole } from '../ui/loud.ts';
import { Nav } from '../ui/nav.ts';
import { ask, btn, note, svg } from '../ui/parts.ts';
import { M } from '../ui/strings_menu.ts';
import { PRESETS } from './draw.ts';
import { breath } from './ending/bed.ts';
import { bake } from './ending/stage.ts';
import { data } from '../ui/scrap.ts';
import { dress } from './night.ts';
import { toBlack } from './play.ts';
import { title } from './title.ts';
import { week } from './week.ts';

/**
 * The last minute of the free demo. She has flown home, it rains, and the mouth that the player has drawn for her is a print on the window.
 * Then two eyes open in the dark behind the glass, exactly above it: for one minute the print is her mouth. It smiles, whatever the eyes do.
 */
const W = 1920, H = 1080;
/** How near we are: her face is this many times as big as her drawing. The print is at (LIPS.x, LIPS.y), her eyes come to stand above it. */
const K = 3.7, LIPS = { x: 960, y: 700 };
/** Where her mouth is in her drawing, and where it ends up when she is outside (BODY.gone in lumi.ts: a little lower and smaller). */
const OWN = { x: 566, y: 456 }, OUT = { y: 896 + 40 + (OWN.y - 896) * 0.96, k: K / 0.96 };
const cv = (w: number, hh: number): [HTMLCanvasElement, CanvasRenderingContext2D] => { const e = document.createElement('canvas'); e.width = w; e.height = hh; return [e, e.getContext('2d')!]; };
const dice = (i: number, s: number): number => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------------------------------------------------------------- what the picture is made of
/** The city in the rain: a sky that is never quite dark, roofs, and other people's lamps. Somebody is always awake. */
function city(): HTMLCanvasElement {
  const w = 1300, hh = 660, [e, c] = cv(w, hh), f = c.createLinearGradient(0, 0, 0, hh); f.addColorStop(0, '#0f0b2b'); f.addColorStop(0.55, '#1d1348'); f.addColorStop(1, '#2b1a55'); c.fillStyle = f; c.fillRect(0, 0, w, hh);
  for (let i = 0; i < 9; i++) { const y = 40 + 46 * i + 20 * dice(i, 1), x = -80 + 1000 * dice(i, 2), l = 340 + 420 * dice(i, 3); stroke(c, [[x, y, 1], [x + l * 0.3, y - 8, 22 + 20 * dice(i, 4)], [x + l * 0.7, y + 5, 18], [x + l, y, 1]], i % 2 ? 'rgba(20,14,56,.7)' : 'rgba(58,38,110,.35)', 3, i); }
  for (const [y, col, n, s] of [[404, '#120c33', 9, 3], [476, '#0b0722', 7, 8]] as const) { const p: [number, number][] = [[-20, hh + 20]]; for (let i = 0, x = -20; i <= n; i++) { const b = (w + 40) / n, t = y - 96 * dice(i, s), cap = dice(i, s + 2); p.push([x, t]); if (cap > 0.6) p.push([x + b * 0.5, t - 44], [x + b, t]); else if (cap > 0.3) p.push([x + b * 0.62, t], [x + b * 0.62, t - 40], [x + b * 0.76, t - 40], [x + b * 0.76, t], [x + b, t]); else p.push([x + b, t]); x += b; } p.push([w + 20, hh + 20]); shape(c, p, col, false); }
  // We look at the window and not at the town, so its lamps are only round patches of light.
  for (let i = 0; i < 22; i++) { const x = 40 + ((i * 263) % (w - 80)), y = 330 + ((i * 149) % 290), q = 13 + 30 * dice(i, 6) ** 1.6, col = i % 6 === 1 ? '255,96,160' : i % 6 === 4 ? '150,130,255' : i % 3 ? '255,190,86' : '255,226,160', a = 0.16 + 0.34 * dice(i, 7); c.fillStyle = `rgba(${col},${a.toFixed(2)})`; c.beginPath(); c.arc(x, y, q, 0, 7); c.fill(); c.strokeStyle = `rgba(${col},${(a * 0.9).toFixed(2)})`; c.lineWidth = 2.4; c.stroke(); }
  c.globalAlpha = 1; return e;
}
/** Rain, near and far, as somebody with a brush would draw it. */
function streaks(seed: number, n: number, long: number, wide: number): HTMLCanvasElement { const [e, c] = cv(960, 540); for (let i = 0; i < n; i++) { const x = 960 * dice(i, seed), y = 540 * dice(i, seed + 1) - long * 0.5, l = long * (0.5 + 0.8 * dice(i, seed + 2)); for (const d of [0, 540, -540]) stroke(c, [[x, y + d, 0.3], [x - l * 0.05, y + l * 0.5 + d, wide * (0.6 + 0.8 * dice(i, seed + 3))], [x - l * 0.1, y + l + d, 0.3]], '#fff', 0.4, i); } return e; }
/** Drops that hang on the window. Each one has a dark side and a little light in it. */
function drops(): HTMLCanvasElement {
  const [e, c] = cv(2600, 1080); for (let i = 0; i < 190; i++) { const x = 2600 * dice(i, 3), y = 1080 * dice(i, 4) ** 0.8, r = 2.4 + 8.5 * dice(i, 5) ** 3; c.fillStyle = 'rgba(12,8,34,.6)'; c.beginPath(); c.ellipse(x, y + r * 0.22, r, r * 1.22, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(150,146,220,.55)'; c.beginPath(); c.ellipse(x, y, r * 0.84, r * 1.04, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(34,24,78,.85)'; c.beginPath(); c.ellipse(x + r * 0.1, y - r * 0.2, r * 0.62, r * 0.74, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(240,240,255,.9)'; c.beginPath(); c.arc(x - r * 0.3, y - r * 0.44, Math.max(0.8, r * 0.2), 0, 7); c.fill(); } return e;
}
/** One upright bar of the window, near enough to see the paint on it. */
function bar(): HTMLCanvasElement {
  const [e, c] = cv(150, 1180); c.fillStyle = '#07050b'; c.beginPath(); c.moveTo(16, 0); c.lineTo(134, 0); c.lineTo(138, 1180); c.lineTo(12, 1180); c.fill(); shape(c, [[30, -10], [120, -10], [122, 1190], [28, 1190]], '#4a2a66', false); shape(c, [[30, -10], [58, -10], [55, 1190], [28, 1190]], '#6f3f86', false); shape(c, [[100, -10], [120, -10], [122, 1190], [103, 1190]], '#2f1a4c', false);
  for (let i = 0; i < 15; i++) { const x = 40 + 74 * dice(i, 1), y = 1180 * dice(i, 2), l = 50 + 190 * dice(i, 3); stroke(c, [[x, y, 0.5], [x + 2, y + l * 0.5, 2.6], [x + 1, y + l, 0.4]], i % 3 ? 'rgba(24,12,44,.8)' : 'rgba(160,98,170,.7)', 0.8, i); } const wave = (x: number, s: number, t: number): P3[] => Array.from({ length: 11 }, (_, i) => [x + 3 * (dice(i, s) - 0.5), -10 + i * 122, t * (0.7 + 0.7 * dice(i, s + 1))] as P3); stroke(c, wave(28, 2, 9), INK, 1, 2); stroke(c, wave(122, 5, 11), INK, 1, 5); stroke(c, wave(57, 8, 4), INK, 0.8, 8); return e;
}
/** The drawn mouth as a print, shut, half open and open: when she speaks, the print does it. */
const PX = 1.7; const RW = 300, RH = 190;
const lipsOf = (g: Gfx, d: Drawn): Tex[] => [0, 0.4, 0.8].map((talk) => { const k = K * PX, [e, c] = cv(RW * k, RH * k); c.setTransform(k, 0, 0, k, (RW / 2 - OWN.x) * k, (RH / 2 - OWN.y) * k); drawMouth(c, { shape: 'smile', talk, drawn: d, seed: 2 }); return g.tex(e, true); });

/** The window from so near that nothing else is in the picture. */
class Pane {
  /** The camera: everything slides over when the sheet comes. */ readonly cam = { x: 0, y: 0, z: 1 }; private at = { x: 0, y: 0, z: 1 }; /** 0..1: the print, the fog around it. */ mist = 1; private t = 0; private runs = Array.from({ length: 11 }, (_, i) => ({ x: 120 + ((i * 397) % 2300), y: -200 * i, v: 0, wait: i * 0.9, lane: i }));
  private tex: { city: Tex; far: Tex; near: Tex; drops: Tex; bar: Tex; fog: Tex; lips: Tex[]; dot: Tex }; private bob = 0;
  constructor(private g: Game, own: Drawn, fog: HTMLCanvasElement) {
    const x = g.gfx; this.tex = { city: x.tex(city(), true), far: x.tex(streaks(3, 90, 90, 1.7), true), near: x.tex(streaks(9, 34, 190, 3), true), drops: x.tex(drops(), true), bar: x.tex(bar(), true), fog: x.tex(fog, true), lips: lipsOf(x, own), dot: g.world.art.dot };
  }
  free(): void { const x = this.g.gfx, t = this.tex; for (const q of [t.city, t.far, t.near, t.drops, t.bar, t.fog, ...t.lips]) x.free(q); }
  snap(): void { this.at = { ...this.cam }; }
  step = (dt: number): void => {
    this.t += dt; const a = this.at, c = this.cam; a.x = damp(a.x, c.x, 0.32, dt); a.y = damp(a.y, c.y, 0.32, dt); a.z = damp(a.z, c.z, 0.5, dt); this.bob = damp(this.bob, this.g.world.lumi.talkLevel, 0.05, dt);
    for (const r of this.runs) { if ((r.wait -= dt) > 0) { r.v = damp(r.v, 6, 0.1, dt); } else r.v = damp(r.v, 260 + 160 * dice(r.lane, 1), 0.3, dt); if (Math.random() < dt * 0.5) r.wait = 0.3 + Math.random() * 1.4; r.y += r.v * dt; if (r.y > H + 160) { r.y = -40; r.x = 60 + Math.random() * 2400; r.wait = Math.random() * 3; } }
  };
  /** From the stage as it is drawn here to the picture. `far` = 0 on the glass, 1 at the horizon. */
  private view(far = 0): Mat { const a = this.at, k = lerp(a.z, 1, far); return place(W / 2 - a.x * (1 - 0.72 * far), H / 2 - a.y * (1 - 0.72 * far), 0, k, k, W / 2, H / 2); }
  /** Where a point of the drawing of her face is, before the camera. */
  get her(): Mat { return place(LIPS.x, LIPS.y, 0, OUT.k, OUT.k, OWN.x, OUT.y); }
  draw = (): void => {
    const g = this.g.gfx, T = this.tex, t = this.t, v = this.view(), L = this.g.world.lumi, back = this.view(0.8); g.sprite(T.city, mul(back, place(W / 2, H / 2, 0, 1.75, 1.75, 650, 330)));
    const fall = (q: Tex, m: Mat, speed: number, alpha: number): void => { const y = (t * speed) % H; for (const dx of [-W, 0, W]) for (const dy of [-H, 0]) g.sprite(q, mul(m, place(dx, y + dy, 0, 2, 2)), { alpha, tint: [0.62, 0.62, 0.95], blend: 'add' }); }; fall(T.far, back, 1150, 0.34);
    // Her light comes from the glass that is between us: a cold edge and nothing else.
    const keep = L.light; L.light = { lit: 0.02, tint: [0.5, 0.5, 0.8], shade: [0.026, 0.02, 0.075], rims: [{ x: -3, y: -5, color: [0.55, 0.56, 0.98], k: 0.42 }, { x: 4, y: -3, color: [0.9, 0.36, 0.72], k: 0.24 }] }; L.draw(mul(this.view(0.02), this.her)); L.light = keep;
    fall(T.near, v, 1700, 0.3); g.sprite(T.drops, mul(v, place(-340, 0)), { alpha: 0.75 });
    for (const r of this.runs) { g.sprite(T.dot, mul(v, place(r.x - 340 + 5 * Math.sin(r.y * 0.03 + r.lane), r.y - 60, 0, 0.09, 1.5, 32, 32)), { tint: [0.44, 0.42, 0.78], alpha: 0.3 }); g.sprite(T.dot, mul(v, place(r.x - 340 + 5 * Math.sin(r.y * 0.03 + r.lane), r.y, 0, 0.24, 0.34, 32, 32)), { tint: [0.74, 0.74, 1], alpha: 0.8 }); }
    if (this.mist > 0.01) {
      // Her breath comes and goes. Two flat tones, the outer one hardly there.
      const air = Math.sin(t * 1.5), puff = (wide: number, high: number, dy: number, turn: number, tint: [number, number, number], alpha: number): void => g.sprite(T.fog, mul(v, place(LIPS.x + 4, LIPS.y + dy, turn, wide / T.fog.w, high / T.fog.h, T.fog.w / 2, T.fog.h / 2)), { tint, alpha: alpha * this.mist });
      puff(1290 + 26 * air, 640 + 12 * air, 74, 3.19, [0.5, 0.5, 0.8], 0.3 + 0.05 * air); puff(1010 + 12 * air, 452 + 7 * air, 62, 0.02, [0.7, 0.71, 0.97], 0.74);
      const pose = L.talkLevel < 0.22 ? 0 : L.talkLevel < 0.58 ? 1 : 2, q = T.lips[pose], z = 1 / PX; g.sprite(q, mul(v, place(LIPS.x, LIPS.y, 0, z * (1 + 0.02 * this.bob), z * (1 + 0.05 * this.bob), q.w / 2, q.h / 2)), { alpha: this.mist });
    }
    for (const x of [-20, W + 20]) g.sprite(T.bar, mul(v, place(x, H / 2, 0, 1.12, 1.12, 75, 590)), { tint: [0.62, 0.62, 0.9] });
    g.post.bloom = 0.62; g.post.saturation = 1;
  };
}

// ---------------------------------------------------------------- the scene
/** Her eyes for what lies under the pointer. The smile below them does not change. */
const LOOK: Record<string, Pose> = { store: { eyes: 'wide', ant: 'up' }, save: { eyes: 'sly', ant: 'calm' }, again: { eyes: 'happy', ant: 'up' }, menu: { eyes: 'away', ant: 'droop' } };

export async function demoEnd(g: Game): Promise<void> {
  const w = g.world, L = w.lumi, r = g.run!, own = r.mouth3 ?? g.data.mouths.at(-1) ?? PRESETS[1]; if (!w.black) await toBlack(g, 360); g.ui.hush(); clear(g.ui.hud); clear(g.ui.top); g.spot = ''; g.snd.music(null, undefined, 1.2); g.snd.ambience('rain', undefined, 3); const quick = g.first('demo.end') ? null : hurry(g);
  const fog = await bake(data(breath()), 720, 600, 2), P = new Pane(g, own, fog), far = g.gfx.tex(fog, true), kiss = lipsOf(g.gfx, own)[0]; g.ticks.add(P.step);
  // Your room, from your bed. The lamps are out. There is something on the window.
  dress(g); w.clearCards(); w.showBulbs = 0; w.showTable = 0; w.dusk = 0.16; w.outside = true; w.peek = false; w.rain = 1; w.black = true; for (let i = 0; i < 80; i++) w.update(0.05); w.look(-26, -250, 1.5, true); w.look(-34, -300, 2.05);
  w.onGlass = (room) => { const x = g.gfx, k = 172 / 420; x.sprite(far, mul(room, place(256, 226, 0.02, 230 / far.w, 128 / far.h, far.w / 2, far.h / 2)), { tint: [0.4, 0.42, 0.7], alpha: 0.8 }); x.sprite(kiss, mul(room, place(254, 222, 0, k / PX, k / PX, kiss.w / 2, kiss.h / 2))); };
  await g.wait(700); w.black = false; await g.dir.tween(1800, (k) => { g.gfx.post.fade = 1 - k; }, inOutQuad); await g.wait(500); await g.ui.line('tell', demo.smile); g.ui.hush();
  // Two knocks, and we are at the window.
  g.snd.sfx('tap', { vol: 0.8 }); await g.wait(210); g.snd.sfx('tap', { vol: 0.9, rate: 0.94 }); g.gfx.post.fade = 1; await g.wait(130); w.onGlass = null; w.shot = P.draw; L.drawn = null; L.pose({ body: 'gone', eyes: 'closed', mouth: 'none', ant: 'calm', wings: 'fold' }); L.show = 1; L.snap(); L.still = false; P.cam.z = 1.05; P.snap(); P.cam.z = 1; g.gfx.post.fade = 0; g.ui.root.classList.add('at-pane');
  await g.wait(1500); L.pose({ body: 'gone', eyes: 'wide', ant: 'up' }); L.show = 1; g.snd.sfx('reveal', { vol: 0.35 }); await g.wait(1700); L.shut(); await g.wait(500);
  g.snd.hum('sly'); await g.ui.line('speech', demo.list); g.ui.hush(); L.pose({ body: 'gone', eyes: 'calm', ant: 'left' }); L.show = 1; await g.wait(500); g.snd.sfx('pencil', { vol: 0.4 }); await g.ui.line('writing', r.flags.ruleTomorrow ? demo.four : demo.late); g.ui.hush();
  L.pose({ body: 'gone', eyes: 'closed', ant: 'droop' }); await g.wait(620); L.show = 0; g.snd.sfx('wing_flap', { vol: 0.3 }); await g.wait(1100); g.snd.hum('sing_dark', { vol: 0.5 }); await g.wait(2300); await g.ui.line('tell', demo.lean); g.ui.hush();
  quick?.(); await card(g, P); g.ticks.delete(P.step); g.ui.root.classList.remove('at-pane'); w.shot = null; P.free(); g.gfx.free(far); g.gfx.free(kiss);
}
/** The sheet beside her: what else there is, and where. Resolves when the scene is over. */
async function card(g: Game, P: Pane): Promise<void> {
  const w = g.world, L = w.lumi; let out!: (f: () => void) => void; const left = new Promise<() => void>((x) => { out = x; }); P.cam.x = 430; g.snd.sfx('poster', { vol: 0.6 }); g.playMusic('title', 4);
  const keep = btn(g.tr(M.save), () => run(), { seed: 5, icon: 'heart', cls: 'big' }), run = keeper(g, 'moth-girl-window.png', () => shoot(g, P), (t, sub) => { const x = btn(g.tr(t), () => {}, { seed: 5, icon: 'heart', cls: 'big', ...(sub ? { sub: g.tr(sub) } : {}) }); keep.replaceChildren(...x.childNodes); keep.className = x.className; });
  const rows: [string, HTMLElement][] = [['store', btn(g.tr(demo.store), () => { g.snd.sfx('ui_ok'); if (window.shell) window.shell.openStore(); else window.open('https://store.steampowered.com/', '_blank', 'noopener'); }, { seed: 2, icon: 'moth', cls: 'big', go: 'store', fill: '#ff3d8b', edge: INK })], ['save', keep], ['again', btn(g.tr(demo.again), () => void again(), { seed: 7, icon: 'cards', cls: 'big' })], ['menu', btn(g.tr(demo.menu), () => { g.snd.sfx('ui_ok'); out(() => g.flow(title)); }, { seed: 8, icon: 'arrow', cls: 'big', go: 'menu' })]];
  const again = async (): Promise<void> => { g.snd.sfx('ui_ok'); if (!(await ask(g, g.tr(M.over, { n: g.run!.night }), g.tr(M.overYes), g.tr(M.overNo), { sub: g.tr(M.overSub) }))) return; out(() => { g.run = newRun(Date.now() % 2 ** 31); g.run.why = g.data.nights[1]?.why ?? g.run.why; g.flow((x) => week(x)); }); };
  const text = h('p.more', null, ...whole(g.tr(demo.more))), root = h('div.demo-card', null, h('div.sign', { html: logo({ width: 600, lit: true, wire: false }) }), text, h('div.ways', null, ...rows.map(([, b]) => b))); g.ui.layer.append(root); note(text, { seed: 5, fill: '#fff6e4', drop: 12, line: 6 });
  for (const [, b] of rows) { const wide = b.offsetWidth; if (wide > 620) b.style.zoom = String(620 / wide); }
  root.animate([{ transform: 'translateX(900px) rotate(4deg)' }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.2,1.1,.4,1)' }); await g.wait(900);
  // She has to know what you will press.
  let was = ''; const pose = (k: string): void => { if (k === was) return; was = k; L.pose({ body: 'gone', ...(LOOK[k] ?? LOOK.store) }); L.show = 1; }; pose('store'); L.gaze = { x: 0.8, y: 0.2 };
  for (const [k, b] of rows) b.addEventListener('pick', () => pose(k)); const nav = new Nav(g, root, { first: () => rows[0][1] }); g.spot = 'demo'; const go = await left; g.spot = ''; nav.end(); L.pose({ body: 'gone', eyes: 'closed' }); await g.dir.tween(420, (k) => { g.gfx.post.fade = k; }); root.remove(); go();
}
/** The picture to keep: only the window, the eyes above the player's own smile, one line in her hand and the name of the game. */
async function shoot(g: Game, P: Pane): Promise<Blob | null> {
  const L = g.world.lumi, cam = { ...P.cam }, [e, c] = cv(W, H); P.cam.x = 0; P.snap(); L.pose({ body: 'gone', eyes: 'happy', ant: 'up' }); L.show = 1; L.snap(); g.step(0.016); g.world.draw(); c.drawImage(g.stage.canvas, 0, 0, W, H); Object.assign(P.cam, cam); P.snap();
  const im = new Image(); im.src = `data:image/svg+xml,${encodeURIComponent(svg(470, 210, `<g transform="scale(${470 / 1360})">${logo({ lit: true, wire: false })}</g>`))}`; await im.decode(); c.drawImage(im, W - 520, H - 250, 470, 210);
  const said = g.tr(M.mouthPic), pen = `62px ${face('hand')}`; try { await document.fonts.load(pen, said); } catch { /* the default hand will do */ } c.translate(70, H - 76); c.rotate(-0.02); c.font = pen; c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 16; c.strokeText(said, 0, 0, 1250); c.fillStyle = c.strokeStyle = '#f3f8dc'; c.lineWidth = 62 * thick(); if (c.lineWidth && thick()) c.strokeText(said, 0, 0, 1250); c.fillText(said, 0, 0, 1250);
  return new Promise((r) => e.toBlob(r, 'image/png'));
}
