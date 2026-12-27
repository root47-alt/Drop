import { h } from '../engine/dom.ts';
import { clamp } from '../engine/ease.ts';
import { apply, invert } from '../engine/gfx.ts';
import type { Pt } from '../engine/stage.ts';
import type { Game } from '../game.ts';
import type { Drawn } from '../game/run.ts';
import { S } from '../ui/strings.ts';
import { paperShape } from '../ui/ink.ts';

/** Ready-made mouths, for a controller or for shy people. Face units around (566, 456). */
export const PRESETS: Drawn[] = [
  [[[534, 446, 3], [548, 456, 4], [566, 460, 4.4], [586, 455, 4], [602, 443, 2.6]]],
  [[[532, 448, 3], [546, 458, 4], [562, 452, 3], [566, 446, 2]], [[566, 446, 2], [572, 453, 3], [588, 458, 4], [604, 446, 2.6]]],
  [[[548, 458, 3], [556, 450, 3.6], [566, 448, 3.6], [577, 451, 3.6], [582, 460, 3.6], [574, 468, 3.6], [562, 469, 3.4], [551, 465, 3], [548, 457, 3]]],
  [[[536, 456, 3], [544, 449, 3.4], [552, 459, 3.4], [561, 449, 3.4], [570, 459, 3.4], [579, 449, 3.4], [588, 459, 3.4], [598, 450, 2.6]]],
  [[[532, 444, 3], [566, 448, 3.6], [602, 440, 3]], [[532, 444, 3], [542, 462, 4], [566, 472, 4.4], [592, 461, 4], [602, 440, 3]], [[552, 450, 2], [553, 460, 2]], [[580, 449, 2], [580, 459, 2]]],
  [[[546, 464, 3], [556, 456, 4], [568, 454, 4], [580, 458, 4], [588, 466, 3]]],
];
const svg = (w: number, hh: number, s: string): string => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${hh}'>${s}</svg>`)}")`;
/** The face the lipstick may touch. */
const BOX = { x0: 508, x1: 626, y0: 428, y1: 490 };
/** The line of her jaw. Nothing is painted below it: a mouth on her collar is no mouth. */
const jaw = (x: number): number => Math.min(BOX.y1, 489 - (x < 566 ? 0.007 : 0.0083) * (x - 566) ** 2);
const LIPSTICK = 420;

/** The player draws her mouth, straight on her face. The line is kept: she wears it, and the album shows it later. */
export async function drawMouth(g: Game): Promise<void> {
  const r = g.run!, w = g.world, L = w.lumi; g.ui.hush(); L.sit('sit'); L.pose({ mouth: 'none', eyes: 'calm', ant: 'calm', wings: 'calm' }); L.drawn = null; L.smear = 0; L.mouthAlpha = 1; L.gaze = { x: 0, y: 0.35 };
  const strokes: Drawn = []; let left = LIPSTICK, cur: [number, number, number][] | null = null, preset = -1, last: Pt = { x: 0, y: 0 }, done!: () => void; const ready = new Promise<void>((ok) => { done = ok; });
  w.look(6, -26, 3.1); L.still = true; L.breathe = 0.2; g.snd.sfx('lipstick'); await g.wait(900);
  const show = () => { L.drawn = strokes.length ? strokes : null; L.mouth(strokes.length ? 'smile' : 'none'); L.redraw(); ok.classList.toggle('blank', !strokes.length); bar.style.width = `${40 + clamp(left / LIPSTICK) * 380}px`; };
  const face = (p: Pt): [number, number] => { const o = { x: 0, y: 0 }; const m = invert(L.matrix(w.lumiCam)); const q = apply(m, p.x, p.y); L.warp(q[0], q[1], o); return [q[0] * 2 - o.x, q[1] * 2 - o.y]; };
  const wipe = () => { strokes.length = 0; left = LIPSTICK; preset = -1; g.snd.sfx('card_place', { rate: 0.7 }); L.shut(); show(); }; const finish = () => { if (!strokes.length) return; g.snd.sfx('ui_ok'); done(); };
  const pick = (d: number) => { preset = (preset + d + PRESETS.length) % PRESETS.length; strokes.length = 0; strokes.push(...PRESETS[preset].map((s) => s.map((p) => [...p] as [number, number, number]))); left = 0; g.snd.sfx('lipstick', { vol: 0.6 }); show(); };
  const button = (t: Parameters<Game['tr']>[0], f: () => void, cls = '') => { const b = h(`button.choice${cls}`, { onclick: f }, g.tr(t)); return b; };
  const bar = h('i'), ok = button(S.done, finish, '.blank'), no = button(S.wipe, wipe), a = button('◀', () => pick(-1), '.arrow'), b = button('▶', () => pick(1), '.arrow'); const tube = h('div.lips', null, bar); tube.style.backgroundImage = svg(560, 46, `<path d='M6 8 L62 4 L64 42 L8 40Z' fill='#17101f' stroke='#07050b' stroke-width='6' stroke-linejoin='round'/><path d='M62 9 L122 8 L121 39 L63 38Z' fill='#ffc861' stroke='#07050b' stroke-width='6' stroke-linejoin='round'/><path d='M14 14 L52 11' stroke='#57407f' stroke-width='4' stroke-linecap='round'/>`); bar.style.backgroundImage = svg(420, 46, `<path d='M-8 11 C120 7 260 12 372 9 C398 9 414 26 412 37 C300 40 130 36 -8 38Z' fill='#17101a' stroke='#07050b' stroke-width='6' stroke-linejoin='round'/><path d='M10 18 C120 14 240 19 356 16' stroke='#8f7f9c' stroke-width='4' fill='none' stroke-linecap='round'/>`); const box = h('div.lipbar', null, tube, h('div.row', null, a, no, ok, b)); g.ui.layer.append(box); for (const x of [ok, no, a, b]) x.style.backgroundImage = paperShape(x.offsetWidth, x.offsetHeight, x.offsetWidth % 7);
  g.ui.put('paper', g.input.mode === 'keys' ? S.drawKeys : S.drawHere); show();
  const add = (p: Pt) => { if (!cur || left <= 0) return; let [x, y] = face(p); x = clamp(x, BOX.x0, BOX.x1); y = clamp(y, BOX.y0, jaw(x)); const [px, py] = cur[cur.length - 1]; const d = Math.hypot(x - px, y - py); if (d < 2.2) return; left -= d; const v = clamp(d / 14); cur.push([x, y, 4.6 - 2 * v]); if (cur.length % 5 === 0) g.snd.sfx('lipstick', { vol: 0.14, rate: 1.1 + Math.random() * 0.3 }); L.gaze = { x: clamp((x - 566) / 60, -1, 1) * 0.6, y: 0.7 }; if (L.blush < 0.6) L.blush += 0.02; show(); };
  const off = g.listen({ down: (p) => { if (preset >= 0) wipe(); if (left <= 0) return true; const [x, y] = face(p); if (x < BOX.x0 - 14 || x > BOX.x1 + 14 || y < BOX.y0 - 14 || y > BOX.y1 + 14) return true; const X = clamp(x, BOX.x0, BOX.x1); cur = [[X, clamp(y, BOX.y0, jaw(X)), 3]]; strokes.push(cur); last = p; show(); return true; }, move: (p) => { if (!cur) return true; const n = Math.max(1, Math.ceil(Math.hypot(p.x - last.x, p.y - last.y) / 12)); for (let i = 1; i <= n; i++) add({ x: last.x + ((p.x - last.x) * i) / n, y: last.y + ((p.y - last.y) * i) / n }); last = p; return true; }, up: () => { if (cur) { if (cur.length < 2) { const [x, y] = cur[0]; cur.push([x + 1.5, y + 0.5, 4]); show(); } else cur[cur.length - 1][2] = 1.6; } cur = null; return true; }, key: (k) => { if (k === 'left' || k === 'right') pick(k === 'left' ? -1 : 1); else if (k === 'ok') finish(); else if (k === 'back') wipe(); else return false; return true; } });
  if (g.robot) { pick(1 + Math.floor(Math.random() * 5)); await g.wait(60); finish(); } await ready; off(); box.remove(); g.ui.hush();
  const keep = strokes.filter((s) => s.length > 1).map((s) => thin(s)); if (r.night === 7) r.mouth7 = keep; else r.mouth3 = keep; g.data.mouths = [...g.data.mouths.slice(-23), keep]; g.unlock('artist'); L.drawn = keep; L.still = false; L.breathe = 1; L.blush = 0; L.gaze = null; w.look(0, 0, 1); g.snd.hum('happy'); g.store(); await g.wait(700);
}
/** Fewer points for the save file. */
function thin(s: [number, number, number][]): [number, number, number][] { return s.filter((_, i) => i === 0 || i === s.length - 1 || i % 2 === 0).map(([x, y, q]) => [Math.round(x * 10) / 10, Math.round(y * 10) / 10, Math.round(q * 10) / 10]); }

const ROWS: Record<string, string[]> = { en: ['ABCDEFGHI', 'JKLMNOPQR', 'STUVWXYZ'], es: ['ABCDEFGHI', 'JKLMNÑOPQ', 'RSTUVWXYZ'] };
/** She asks for your name. Works with a thumb, a mouse, a keyboard and a controller. */
export function letters(g: Game): Promise<string> {
  if (g.robot) return Promise.resolve('ROBIN');
  return new Promise((done) => {
    let name = '', r = 0, c = 0; const rows = ROWS[g.data.settings.lang] ?? ROWS.en; const out = h('div.name', null, '_'); const keys: HTMLButtonElement[][] = []; const show = () => { out.textContent = name || '_'; ok.classList.toggle('blank', !name); };
    const type = (x: string) => { if (name.length >= 12) { g.snd.sfx('ui_deny'); return; } name += x; g.snd.sfx('scratch', { vol: 0.5 }); show(); }, del = () => { name = name.slice(0, -1); g.snd.sfx('ui_move'); show(); }, end = () => { if (!name) { g.snd.sfx('ui_deny'); return; } off(); removeEventListener('keydown', typed, true); box.remove(); g.snd.sfx('ui_ok'); done(name.trim().toLowerCase().replace(/(^| )\p{L}/gu, (x) => x.toUpperCase())); };
    const key = (t: string, f: () => void, cls = '') => h(`button.key${cls}`, { onclick: f }, t) as HTMLButtonElement; const grid = rows.map((row) => { const k = [...row].map((x) => key(x, () => type(x))); keys.push(k); return h('div.krow', null, ...k); }); const bk = key('←', del, '.wide'), ok = key(g.tr(S.done), end, '.wide'); keys.push([bk, ok]);
    const box = h('div.letters', null, out, ...grid, h('div.krow', null, bk, ok)); g.ui.layer.append(box); for (const k of keys.flat()) k.style.backgroundImage = paperShape(k.offsetWidth, k.offsetHeight, k.textContent!.charCodeAt(0) % 9); const mark = () => keys.flat().forEach((k) => k.classList.toggle('sel', k === keys[r][c]));
    // Whoever types on a real keyboard ends with Enter: after a letter the choice lies on the last key. Behind the menu nothing is typed, and a game that was left through the menu takes its ear away.
    let real = false; const typed = (e: KeyboardEvent) => { if (!box.isConnected) { removeEventListener('keydown', typed, true); return; } if (g.paused) return; if (e.key.startsWith('Arrow')) real = false; if (/^\p{L}$/u.test(e.key) || (e.key === ' ' && real && /\p{L}$/u.test(name))) type(e.key.toUpperCase()); else if (e.key === 'Backspace') del(); else return; real = true; r = keys.length - 1; c = keys[r].length - 1; mark(); e.preventDefault(); e.stopPropagation(); }; addEventListener('keydown', typed, true);
    const off = g.listen({ key: (k) => { if (k === 'ok') { keys[r][c].click(); return true; } if (k === 'back') { del(); return true; } if (k === 'up' || k === 'down') { const n = clamp(r + (k === 'up' ? -1 : 1), 0, keys.length - 1); c = Math.round((c / Math.max(1, keys[r].length - 1)) * (keys[n].length - 1)); r = n; } else if (k === 'left' || k === 'right') c = clamp(c + (k === 'left' ? -1 : 1), 0, keys[r].length - 1); else return false; g.snd.sfx('ui_move'); mark(); return true; } }); if (g.input.mode === 'keys') mark(); show();
  });
}
