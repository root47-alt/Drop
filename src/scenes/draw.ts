import { h } from '../engine/dom.ts';
import { clamp } from '../engine/ease.ts';
import { apply, invert } from '../engine/gfx.ts';
import type { Lang } from '../engine/i18n.ts';
import type { Key } from '../engine/input.ts';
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
/** So many mouths fit into the album, the oldest one leaves first. */
export const MOUTHS = 24;

/** A mouth to choose from: the player's own ones first, then the ready-made ones. */
interface Try { s: Drawn; left: number }
const copy = (d: Drawn): Drawn => d.map((s) => s.map((p) => [...p] as [number, number, number]));

/** The player draws her mouth, straight on her face. The line is kept: she wears it, and the album shows it later. */
export async function drawMouth(g: Game): Promise<void> {
  const r = g.run!, w = g.world, L = w.lumi; g.ui.hush(); L.sit('sit'); L.pose({ mouth: 'none', eyes: 'closed', ant: 'calm', wings: 'calm' }); L.drawn = null; L.smear = 0; L.mouthAlpha = 1; L.gaze = { x: 0, y: 0.35 };
  const tries: Try[] = [{ s: [], left: LIPSTICK }, ...PRESETS.map((s) => ({ s: copy(s), left: LIPSTICK * 0.5 }))]; let own = 1, at = 0, now = tries[0];
  let cur: [number, number, number][] | null = null, down = false, last: Pt = { x: 0, y: 0 }, done!: () => void; const ready = new Promise<void>((ok) => { done = ok; });
  w.look(6, -26, 3.1); L.still = true; L.breathe = 0.2; g.snd.sfx('lipstick'); await g.wait(900);
  const show = () => { const any = now.s.length > 0; L.drawn = any ? now.s : null; L.mouth(any ? 'smile' : 'none'); L.redraw(); ok.classList.toggle('blank', !any); no.classList.toggle('blank', !any); bar.style.width = `${40 + clamp(now.left / LIPSTICK) * 380}px`; };
  const face = (p: Pt): [number, number] => { const o = { x: 0, y: 0 }; const m = invert(L.matrix(w.lumiCam)); const q = apply(m, p.x, p.y); L.warp(q[0], q[1], o); return [q[0] * 2 - o.x, q[1] * 2 - o.y]; };
  const go = (i: number) => { at = (i + tries.length) % tries.length; now = tries[at]; cur = null; };
  /** An empty page of one's own. */ const blank = () => { if (!tries[0].s.length) { go(0); return; } tries.splice(own, 0, { s: [], left: LIPSTICK }); go(own++); };
  const wipe = () => { if (at >= own) blank(); now.s = []; now.left = LIPSTICK; cur = null; g.snd.sfx('card_place', { rate: 0.7 }); show(); }; const finish = () => { if (!now.s.length) return; g.snd.sfx('ui_ok'); done(); };
  /** The arrows go round all mouths. A mouth of one's own is one of them, so that nothing is lost by looking. */
  const pick = (d: number) => { let i = at; do i = (i + d + tries.length) % tries.length; while (!tries[i].s.length); go(i); g.snd.sfx('lipstick', { vol: 0.6 }); show(); };
  /** Who paints on a ready-made mouth paints on a copy of it. */
  const mine = () => { if (at < own) return; const c = { s: copy(now.s), left: now.left }; if (!tries[0].s.length) { tries[0] = c; go(0); } else { tries.splice(own, 0, c); go(own++); } };
  const button = (t: Parameters<Game['tr']>[0], f: () => void, cls = '') => { const b = h(`button.choice${cls}`, { onclick: f }, g.tr(t)); return b; };
  const bar = h('i'), ok = button(S.done, finish, '.blank'), no = button(S.wipe, wipe, '.blank'), a = button('◀', () => pick(-1), '.arrow'), b = button('▶', () => pick(1), '.arrow'); const tube = h('div.lips', null, bar); tube.style.backgroundImage = svg(560, 46, `<path d='M6 8 L62 4 L64 42 L8 40Z' fill='#17101f' stroke='#07050b' stroke-width='6' stroke-linejoin='round'/><path d='M62 9 L122 8 L121 39 L63 38Z' fill='#ffc861' stroke='#07050b' stroke-width='6' stroke-linejoin='round'/><path d='M14 14 L52 11' stroke='#57407f' stroke-width='4' stroke-linecap='round'/>`); bar.style.backgroundImage = svg(420, 46, `<path d='M-8 11 C120 7 260 12 372 9 C398 9 414 26 412 37 C300 40 130 36 -8 38Z' fill='#17101a' stroke='#07050b' stroke-width='6' stroke-linejoin='round'/><path d='M10 18 C120 14 240 19 356 16' stroke='#8f7f9c' stroke-width='4' fill='none' stroke-linecap='round'/>`); const box = h('div.lipbar', null, tube, h('div.row', null, a, no, ok, b)); g.ui.layer.append(box); for (const x of [ok, no, a, b]) x.style.backgroundImage = paperShape(x.offsetWidth, x.offsetHeight, x.offsetWidth % 7);
  g.ui.put('paper', g.input.mode === 'keys' ? S.drawKeys : S.drawHere); show();
  // She has promised to keep her eyes shut. Whenever the lipstick rests for a while, one of them checks.
  let rest = 0, wait = 1.5; const peek = (dt: number) => { rest = down ? 0 : rest + dt; if (rest > wait + 1.1) { rest = 0; wait = 4 + Math.random() * 4; } L.peek = down ? 0 : clamp(L.peek + (rest > wait ? dt * 9 : -dt * 7)); }; g.ticks.add(peek);
  const near = (x: number, y: number) => x > BOX.x0 - 14 && x < BOX.x1 + 14 && y > BOX.y0 - 14 && y < BOX.y1 + 14;
  const add = (p: Pt) => {
    let [x, y] = face(p); if (!cur && !near(x, y)) return; const out = !near(x, y); x = clamp(x, BOX.x0, BOX.x1); y = clamp(y, BOX.y0, jaw(x)); if (now.left <= 0) return;
    // A line that begins on her cheek starts to show where the lipstick may paint.
    if (!cur) { mine(); cur = [[x, y, 3]]; now.s.push(cur); show(); return; } if (out) { lift(); return; }
    const [px, py] = cur[cur.length - 1]; const d = Math.hypot(x - px, y - py); if (d < 2.2) return; now.left -= d; const v = clamp(d / 14); cur.push([x, y, 4.6 - 2 * v]); if (cur.length % 5 === 0) g.snd.sfx('lipstick', { vol: 0.14, rate: 1.1 + Math.random() * 0.3 }); L.gaze = { x: clamp((x - 566) / 60, -1, 1) * 0.6, y: 0.7 }; if (L.blush < 0.6) L.blush += 0.02; show();
  };
  const lift = () => { if (cur) { if (cur.length < 2) { const [x, y] = cur[0]; cur.push([x + 1.5, y + 0.5, 4]); show(); } else cur[cur.length - 1][2] = 1.6; } cur = null; };
  const off = g.listen({ down: (p) => { down = true; L.peek = 0; last = p; add(p); return true; }, move: (p) => { if (!down) return true; const n = Math.max(1, Math.ceil(Math.hypot(p.x - last.x, p.y - last.y) / 12)); for (let i = 1; i <= n; i++) add({ x: last.x + ((p.x - last.x) * i) / n, y: last.y + ((p.y - last.y) * i) / n }); last = p; return true; }, up: () => { lift(); down = false; return true; }, key: (k) => { if (k === 'left' || k === 'right') pick(k === 'left' ? -1 : 1); else if (k === 'ok') finish(); else if (k === 'back') wipe(); else return false; return true; } });
  if (g.robot) { pick(1); go(2 + Math.floor(Math.random() * 4)); show(); await g.wait(60); finish(); } await ready; off(); g.ticks.delete(peek); L.peek = 0; box.remove(); g.ui.hush();
  const keep = now.s.filter((s) => s.length > 1).map((s) => thin(s)); if (r.night === 7) r.mouth7 = keep; else r.mouth3 = keep; g.data.mouths = [...g.data.mouths.slice(1 - MOUTHS), keep]; g.unlock('artist'); L.drawn = keep; L.still = false; L.breathe = 1; L.blush = 0; L.gaze = null; w.look(0, 0, 1); g.snd.hum('happy'); g.store(); await g.wait(700);
}
/** Fewer points for the save file. */
function thin(s: [number, number, number][]): [number, number, number][] { return s.filter((_, i) => i === 0 || i === s.length - 1 || i % 2 === 0).map(([x, y, q]) => [Math.round(x * 10) / 10, Math.round(y * 10) / 10, Math.round(q * 10) / 10]); }

/** What stands on the keys. A space is a hole: the Japanese table has some, and every reader of Japanese knows where. */
export const ROWS: Record<Lang, string[]> = {
  en: ['ABCDEFGHI', 'JKLMNOPQR', 'STUVWXYZ'], es: ['ABCDEFGHI', 'JKLMNÑOPQ', 'RSTUVWXYZ'], pt: ['ABCDEFGHI', 'JKLMNOPQR', 'STUVWXYZ', 'ÁÂÃÇÉÊÍÓÔÕÚ'], zh: ['ABCDEFGHI', 'JKLMNOPQR', 'STUVWXYZ'],
  ja: ['アカサタナハマヤラワァャー', 'イキシチニヒミ リ ィュ゛', 'ウクスツヌフムユルヲゥョ゜', 'エケセテネヘメ レ ェッ・', 'オコソトノホモヨロンォ  '],
};
/** The two marks change the sign before them: カ ゛ is ガ, ハ ゜ is パ, and once more takes the mark off again. Null if there is no such sign. */
export function marks(name: string, mark: '゛' | '゜'): string | null { const l = name.slice(-1), base = l.normalize('NFD')[0] ?? '', x = (base + (mark === '゛' ? '\u3099' : '\u309a')).normalize('NFC'); return !base || x.length > 1 || x > 'ヴ' ? null : name.slice(0, -1) + (x === l ? base : x); }
const MOST = 12, signs = (s: string): string[] => [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(s)].map((x) => x.segment);
/** The player's name on Steam as it is, but no longer than the line on her page. Signs that nobody can see are left out. */
export const steamName = (s: string | null | undefined): string => signs((s ?? '').replace(/[\p{Cc}\p{Co}\u200e\u200f\u202a-\u202e\u2066-\u2069]/gu, '').replace(/\s+/g, ' ').trim()).slice(0, MOST).join('').trim();
/** She asks for your name. Works with a thumb, a mouse, a keyboard and a controller. */
export function letters(g: Game): Promise<string> {
  if (g.robot) return Promise.resolve('ROBIN');
  return new Promise((done) => {
    let name = '', r = 0, c = 0, whole = false; /* the name from Steam, which keeps its capitals and its small letters */ const rows = ROWS[g.data.settings.lang], own = steamName(window.shell?.name), out = h('div.name', null, '_'), keys: (HTMLButtonElement | null)[][] = []; const show = () => { out.textContent = name || '_'; if (!name) whole = false; ok.classList.toggle('blank', !name); }, no = () => g.snd.sfx('ui_deny');
    const type = (x: string) => { if (x === '゛' || x === '゜') { const y = marks(name, x); if (y === null) { no(); return; } name = y; } else if (signs(name).length >= MOST) { no(); return; } else name += x; g.snd.sfx('scratch', { vol: 0.5 }); show(); }, del = () => { name = signs(name).slice(0, -1).join(''); g.snd.sfx('ui_move'); show(); }, end = () => { name = name.trim(); if (!name) { no(); return; } off(); removeEventListener('keydown', typed, true); box.remove(); g.snd.sfx('ui_ok'); done(whole ? name : name.toLowerCase().replace(/(^| )\p{L}/gu, (x) => x.toUpperCase())); };
    const key = (t: string, f: () => void, cls = '') => h(`button.key${cls}`, { onclick: f }, t) as HTMLButtonElement; const grid = rows.map((row) => { const k = [...row].map((x, i) => (x === ' ' ? null : key(x, () => type(x), `${i > 9 && rows.length > 4 ? '.side' : ''}${/[゛゜]/.test(x) ? '.mark' : ''}`))); keys.push(k); return h('div.krow', null, ...k.map((b) => b ?? h('i.key'))); });
    const bk = key('←', del, '.wide'), ok = key(g.tr(S.done), end, '.wide'), mine = own ? key(own, () => { name = own; whole = true; g.snd.sfx('scratch', { vol: 0.5 }); show(); }, '.own') : null, last = mine ? [bk, mine, ok] : [bk, ok]; keys.push(last);
    const box = h(`div.letters${rows.length > 3 ? '.tall' : ''}`, null, out, ...grid, h('div.krow', null, ...last)); g.ui.layer.append(box); for (const k of keys.flat()) if (k) k.style.backgroundImage = paperShape(k.offsetWidth, k.offsetHeight, k.textContent!.charCodeAt(0) % 9, k.classList.contains('side') ? '#e6dcff' : k === mine ? '#ffd9e6' : undefined); const mark = () => keys.flat().forEach((k) => k?.classList.toggle('sel', k === keys[r][c]));
    // Whoever types on a real keyboard ends with Enter: after a letter the choice lies on the last key. Behind the menu nothing is typed, and a game that was left through the menu takes its ear away.
    let real = false; const typed = (e: KeyboardEvent) => { if (!box.isConnected) { removeEventListener('keydown', typed, true); return; } if (g.paused) return; if (e.ctrlKey || e.metaKey || e.isComposing) return; if (e.key.startsWith('Arrow')) real = false; if (/^\p{L}$/u.test(e.key) || (e.key === ' ' && real && /\p{L}$/u.test(name))) type(e.key.toUpperCase()); else if (e.key === 'Backspace') del(); else return; real = true; r = keys.length - 1; c = keys[r].length - 1; mark(); e.preventDefault(); e.stopPropagation(); }; addEventListener('keydown', typed, true);
    // Up and down keep the place if the row is as long, and the direction if it is not. A hole is stepped over.
    const near = (row: (HTMLButtonElement | null)[], at: number): number => row.reduce((b, k, i) => (k && (b < 0 || Math.abs(i - at) < Math.abs(b - at)) ? i : b), -1), walk = (k: Key): void => { if (k === 'up' || k === 'down') { const n = clamp(r + (k === 'up' ? -1 : 1), 0, keys.length - 1); c = near(keys[n], keys[n].length === keys[r].length ? c : (c / Math.max(1, keys[r].length - 1)) * (keys[n].length - 1)); r = n; } else { const d = k === 'left' ? -1 : 1; let i = c + d; while (keys[r][i] === null) i += d; if (keys[r][i]) c = i; } g.snd.sfx('ui_move'); mark(); };
    const off = g.listen({ key: (k) => { if (k === 'ok') keys[r][c]?.click(); else if (k === 'back') del(); else if (k === 'up' || k === 'down' || k === 'left' || k === 'right') walk(k); else return false; return true; } }); if (g.input.mode === 'keys') mark(); show();
  });
}
