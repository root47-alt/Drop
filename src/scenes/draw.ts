import type { Drawn } from '../art/drawnmouth.ts';
import { READY_MADE, thinned } from '../art/readymouths.ts';
import { DRAWING } from '../content/drawing.ts';
import { h } from '../engine/dom.ts';
import { clamp } from '../engine/ease.ts';
import { apply, invert } from '../engine/gfx.ts';
import { onLang } from '../engine/i18n.ts';
import type { Pt } from '../engine/stage.ts';
import type { Game } from '../game.ts';
import { paperShape } from '../ui/ink.ts';
import { Nav } from '../ui/nav.ts';
import { cap } from '../ui/parts.ts';
import { showSouvenir } from './souvenir.ts';
import '../ui/menu.css';

const svg = (w: number, hh: number, s: string): string => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${hh}'>${s}</svg>`)}")`;
/** The face the lipstick may touch. */
const BOX = { x0: 508, x1: 626, y0: 428, y1: 490 };
/** The line of her jaw. Nothing is painted below it: a mouth on her collar is no mouth. */
const jaw = (x: number): number => Math.min(BOX.y1, 489 - (x < 566 ? 0.007 : 0.0083) * (x - 566) ** 2);
const LIPSTICK = 420;
/** So many mouths fit into the collection, the oldest one leaves first. */
const MOUTHS = 24;

/** A mouth to choose from: the player's own ones first, then the ready-made ones. */
interface Try { s: Drawn; left: number }
const copy = (d: Drawn): Drawn => d.map((s) => s.map((p) => [...p] as [number, number, number]));

/** The player draws her mouth, straight on her face. The line is kept: she wears it, and it hangs in the collection afterwards. */
export async function drawMouth(g: Game): Promise<void> {
  const w = g.world, L = w.lumi; g.ui.hush(); L.sit('sit'); L.pose({ mouth: 'none', eyes: 'closed', ant: 'calm', wings: 'calm' }); L.drawn = null; L.smear = 0; L.mouthAlpha = 1; L.gaze = { x: 0, y: 0.35 };
  const tries: Try[] = [{ s: [], left: LIPSTICK }, ...READY_MADE.map((s) => ({ s: copy(s), left: LIPSTICK * 0.5 }))]; let own = 1, at = 0, now = tries[0];
  let cur: [number, number, number][] | null = null, down = false, last: Pt = { x: 0, y: 0 }, done!: () => void; const ready = new Promise<void>((ok) => { done = ok; });
  w.look(6, -26, 3.1); L.still = true; L.breathe = 0.2; g.snd.sfx('lipstick'); await g.wait(900);
  const show = () => { const any = now.s.length > 0; if (!any && (nav?.el === ok || nav?.el === no)) nav.focus(b, true); L.drawn = any ? now.s : null; L.pose({ mouth: any ? 'smile' : 'none' }); /* the pose is what her reflection in the spoon looks at */ L.redraw(); ok.classList.toggle('blank', !any); if (any && nav?.el && (nav.el === a || nav.el === b)) nav.focus(ok, true); no.classList.toggle('blank', !any); bar.style.width = `${40 + clamp(now.left / LIPSTICK) * 380}px`; };
  const face = (p: Pt): [number, number] => { const o = { x: 0, y: 0 }; const m = invert(L.matrix(w.lumiCam)); const q = apply(m, p.x, p.y); L.warp(q[0], q[1], o); return [q[0] * 2 - o.x, q[1] * 2 - o.y]; };
  const go = (i: number) => { at = (i + tries.length) % tries.length; now = tries[at]; cur = null; };
  /** An empty page of one's own. */ const blank = () => { if (!tries[0].s.length) { go(0); return; } tries.splice(own, 0, { s: [], left: LIPSTICK }); go(own++); };
  const wipe = () => { if (at >= own) blank(); now.s = []; now.left = LIPSTICK; cur = null; g.snd.sfx('card_place', { rate: 0.7 }); show(); }; const finish = () => { if (!now.s.length) return; g.snd.sfx('ui_ok'); done(); };
  /** The arrows go round all mouths. A mouth of one's own is one of them, so that nothing is lost by looking. */
  const pick = (d: number) => { let i = at; do i = (i + d + tries.length) % tries.length; while (!tries[i].s.length); go(i); g.snd.sfx('lipstick', { vol: 0.6 }); show(); };
  /** Who paints on a ready-made mouth paints on a copy of it. */
  const mine = () => { if (at < own) return; const c = { s: copy(now.s), left: now.left }; if (!tries[0].s.length) { tries[0] = c; go(0); } else { tries.splice(own, 0, c); go(own++); } };
  let nav: Nav | null = null; const says: (() => void)[] = [], tongue = onLang(() => { if (box.isConnected) for (const f of says) f(); else tongue(); }); const button = (t: Parameters<Game['tr']>[0], f: () => void, cls = '', key: HTMLElement | null = null) => { const s = h('span'), write = (): void => { s.textContent = g.tr(t); }; write(); says.push(write); return h(`button.choice${cls}`, { onclick: f }, s, key); };
  const bar = h('i'), ok = button(DRAWING.done, finish, '.blank', cap('ok')), no = button(DRAWING.wipeItOff, wipe, '.blank', cap('del')), a = button('◀', () => pick(-1), '.arrow'), b = button('▶', () => pick(1), '.arrow'); const tube = h('div.lips', null, bar); tube.style.backgroundImage = svg(560, 46, `<path d='M6 8 L62 4 L64 42 L8 40Z' fill='#17101f' stroke='#07050b' stroke-width='6' stroke-linejoin='round'/><path d='M62 9 L122 8 L121 39 L63 38Z' fill='#ffc861' stroke='#07050b' stroke-width='6' stroke-linejoin='round'/><path d='M14 14 L52 11' stroke='#57407f' stroke-width='4' stroke-linecap='round'/>`); bar.style.backgroundImage = svg(420, 46, `<path d='M-8 11 C120 7 260 12 372 9 C398 9 414 26 412 37 C300 40 130 36 -8 38Z' fill='#17101a' stroke='#07050b' stroke-width='6' stroke-linejoin='round'/><path d='M10 18 C120 14 240 19 356 16' stroke='#8f7f9c' stroke-width='4' fill='none' stroke-linecap='round'/>`); const box = h('div.lipbar.paint', null, tube, h('div.row', null, a, no, ok, b)); g.ui.layer.append(box); const cut = new ResizeObserver(() => { /* the names of the keys come and go */ for (const x of [ok, no, a, b]) x.style.backgroundImage = paperShape(x.offsetWidth, x.offsetHeight, x.offsetWidth % 7); }); for (const x of [ok, no]) cut.observe(x);
  // With a mouse the lipstick is the pointer, and below its tip lies a dab as thick as the line will be. It comes out where it can paint.
  const dab = h('i'), pen = h('div.tm-lipstick', null, dab, h('img', { src: 'art/props/lipstick_pointer.webp', alt: '' })); g.ui.layer.append(pen); const point = (p: Pt | null): void => { const on = !!p && g.input.mode === 'mouse' && now.left > 0 && near(...face(p)); pen.classList.toggle('on', on); document.documentElement.classList.toggle('painting', on); if (!on) return; const l = L.at(w.lumiCam, 566, 456), q = L.at(w.lumiCam, 576, 456), d = (Math.hypot(q[0] - l[0], q[1] - l[1]) / 10) * 6; pen.style.transform = `translate(${p!.x}px, ${p!.y}px)`; dab.style.cssText = `width:${d}px;height:${d}px;margin:${-d / 2}px`; };
  // Left and right go through the mouths. One of the buttons is always marked, and Enter presses it.
  let with_ = ''; const words = (): void => { if (with_ === g.input.mode) return; with_ = g.input.mode; g.ui.put('paper', with_ === 'keys' ? DRAWING.chooseIt : DRAWING.drawIt); if (with_ === 'keys') { point(null); if (!now.s.length) pick(1); nav?.focus(ok, true); } };
  nav = new Nav(g, box, { first: () => (now.s.length ? ok : b), back: wipe, key: (k) => { if (k === 'left' || k === 'right') { const e = k === 'left' ? a : b; e.animate([{ transform: 'scale(.86)' }, {}], { duration: 160, easing: 'cubic-bezier(.2,1.7,.4,1)' }); pick(k === 'left' ? -1 : 1); return true; } if (k !== 'up' && k !== 'down') return false; if (now.s.length) nav!.focus(nav!.el === ok ? no : ok); return true; } }); words(); show();
  // She has promised to keep her eyes shut. Whenever the lipstick rests for a while, one of them checks.
  let rest = 0, wait = 1.5; const peek = (dt: number) => { rest = down ? 0 : rest + dt; if (rest > wait + 1.1) { rest = 0; wait = 4 + Math.random() * 4; } L.peek = down ? 0 : clamp(L.peek + (rest > wait ? dt * 9 : -dt * 7)); words(); }; g.ticks.add(peek);
  const near = (x: number, y: number) => x > BOX.x0 - 14 && x < BOX.x1 + 14 && y > BOX.y0 - 14 && y < BOX.y1 + 14;
  const add = (p: Pt) => {
    let [x, y] = face(p); if (!cur && !near(x, y)) return; const out = !near(x, y); x = clamp(x, BOX.x0, BOX.x1); y = clamp(y, BOX.y0, jaw(x)); if (now.left <= 0) return;
    // A line that begins on her cheek starts to show where the lipstick may paint.
    if (!cur) { mine(); cur = [[x, y, 3]]; now.s.push(cur); show(); return; } if (out) { lift(); return; }
    const [px, py] = cur[cur.length - 1]; const d = Math.hypot(x - px, y - py); if (d < 2.2) return; now.left -= d; const v = clamp(d / 14); cur.push([x, y, 4.6 - 2 * v]); if (cur.length % 5 === 0) g.snd.sfx('lipstick', { vol: 0.14, rate: 1.1 + Math.random() * 0.3 }); L.gaze = { x: clamp((x - 566) / 60, -1, 1) * 0.6, y: 0.7 }; if (L.blush < 0.6) L.blush += 0.02; show();
  };
  const lift = () => { if (cur) { if (cur.length < 2) { const [x, y] = cur[0]; cur.push([x + 1.5, y + 0.5, 4]); show(); } else cur[cur.length - 1][2] = 1.6; } cur = null; };
  const off = g.listen({ down: (p) => { down = true; L.peek = 0; last = p; add(p); return true; }, move: (p) => { point(p); if (!down) return true; const n = Math.max(1, Math.ceil(Math.hypot(p.x - last.x, p.y - last.y) / 12)); for (let i = 1; i <= n; i++) add({ x: last.x + ((p.x - last.x) * i) / n, y: last.y + ((p.y - last.y) * i) / n }); last = p; return true; }, up: () => { lift(); down = false; return true; } });
  await ready; off(); tongue(); nav.end(); cut.disconnect(); point(null); pen.remove(); g.ticks.delete(peek); L.peek = 0; box.remove(); g.ui.hush();
  const keep = thinned(now.s.filter((s) => s.length > 1)); g.data.mouths = [...g.data.mouths.slice(1 - MOUTHS), keep]; L.drawn = keep; L.still = false; L.breathe = 1; L.blush = 0; L.gaze = null; w.sitBack(); g.snd.hum('happy'); g.store(); await g.wait(400); await showSouvenir(g, keep); await g.wait(300);
}
