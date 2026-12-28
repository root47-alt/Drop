import type { Drawn } from '../art/drawnmouth.ts';
import { h } from '../engine/dom.ts';
import { clamp } from '../engine/ease.ts';
import { apply, invert } from '../engine/gfx.ts';
import { onLang, type Lang } from '../engine/i18n.ts';
import type { Key } from '../engine/input.ts';
import type { Pt } from '../engine/stage.ts';
import type { Game } from '../game.ts';
import { paperShape } from '../ui/ink.ts';
import { Nav } from '../ui/nav.ts';
import { cap, note } from '../ui/parts.ts';
import { S } from '../ui/strings.ts';
import { M } from '../ui/strings_menu.ts';
import { stick } from './ending/lipstick.ts';
import '../ui/menu.css';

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
  const r = g.run, w = g.world, L = w.lumi; g.ui.hush(); L.sit('sit'); L.pose({ mouth: 'none', eyes: 'closed', ant: 'calm', wings: 'calm' }); L.drawn = null; L.smear = 0; L.mouthAlpha = 1; L.gaze = { x: 0, y: 0.35 };
  const tries: Try[] = [{ s: [], left: LIPSTICK }, ...PRESETS.map((s) => ({ s: copy(s), left: LIPSTICK * 0.5 }))]; let own = 1, at = 0, now = tries[0];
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
  const bar = h('i'), ok = button(S.done, finish, '.blank', cap('ok')), no = button(S.wipe, wipe, '.blank', cap('del')), a = button('◀', () => pick(-1), '.arrow'), b = button('▶', () => pick(1), '.arrow'); const tube = h('div.lips', null, bar); tube.style.backgroundImage = svg(560, 46, `<path d='M6 8 L62 4 L64 42 L8 40Z' fill='#17101f' stroke='#07050b' stroke-width='6' stroke-linejoin='round'/><path d='M62 9 L122 8 L121 39 L63 38Z' fill='#ffc861' stroke='#07050b' stroke-width='6' stroke-linejoin='round'/><path d='M14 14 L52 11' stroke='#57407f' stroke-width='4' stroke-linecap='round'/>`); bar.style.backgroundImage = svg(420, 46, `<path d='M-8 11 C120 7 260 12 372 9 C398 9 414 26 412 37 C300 40 130 36 -8 38Z' fill='#17101a' stroke='#07050b' stroke-width='6' stroke-linejoin='round'/><path d='M10 18 C120 14 240 19 356 16' stroke='#8f7f9c' stroke-width='4' fill='none' stroke-linecap='round'/>`); const box = h('div.lipbar.paint', null, tube, h('div.row', null, a, no, ok, b)); g.ui.layer.append(box); const cut = new ResizeObserver(() => { /* the names of the keys come and go */ for (const x of [ok, no, a, b]) x.style.backgroundImage = paperShape(x.offsetWidth, x.offsetHeight, x.offsetWidth % 7); }); for (const x of [ok, no]) cut.observe(x);
  // With a mouse the lipstick is the pointer, and below its tip lies a dab as thick as the line will be. It comes out where it can paint.
  const dab = h('i'), pen = h('div.tm-lipstick', null, dab, h('span', { html: stick() })); g.ui.layer.append(pen); const point = (p: Pt | null): void => { const on = !!p && g.input.mode === 'mouse' && now.left > 0 && near(...face(p)); pen.classList.toggle('on', on); document.documentElement.classList.toggle('painting', on); if (!on) return; const l = L.at(w.lumiCam, 566, 456), q = L.at(w.lumiCam, 576, 456), d = (Math.hypot(q[0] - l[0], q[1] - l[1]) / 10) * 6; pen.style.transform = `translate(${p!.x}px, ${p!.y}px)`; dab.style.cssText = `width:${d}px;height:${d}px;margin:${-d / 2}px`; };
  // Left and right go through the mouths. One of the buttons is always marked, and Enter presses it.
  let with_ = ''; const words = (): void => { if (with_ === g.input.mode) return; with_ = g.input.mode; g.ui.put('paper', with_ === 'keys' ? M.mouthKeys : M.mouthHere); if (with_ === 'keys') { point(null); if (!now.s.length) pick(1); nav?.focus(ok, true); } };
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
  if (g.robot) { pick(1); go(2 + Math.floor(Math.random() * 4)); show(); await g.wait(60); finish(); } await ready; off(); tongue(); nav.end(); cut.disconnect(); point(null); pen.remove(); g.ticks.delete(peek); L.peek = 0; box.remove(); g.ui.hush(); if (at < own) g.tally('drew');
  const keep = now.s.filter((s) => s.length > 1).map((s) => thin(s)); if (r?.night === 7) r.mouth7 = keep; else if (r) r.mouth3 = keep; g.data.mouths = [...g.data.mouths.slice(1 - MOUTHS), keep]; L.drawn = keep; L.still = false; L.breathe = 1; L.blush = 0; L.gaze = null; w.sitBack(); g.snd.hum('happy'); g.store(); await g.wait(400); if (!g.robot) await souvenir(g, keep); await g.wait(300);
}
/** Somebody takes a picture of it, and it goes where it can be found again: into the album. */
async function souvenir(g: Game, m: Drawn): Promise<void> {
  const { poster } = await import('./album.ts'), dir = g.dir, pic = await poster(g, m, g.data.mouths.length); if (g.dir !== dir) return; const e = h('div.tm-souvenir', null, pic), lay = g.ui.layer; let on = false; const off = g.listen({ down: () => (on = true), key: (k) => k === 'ok' && (on = true) });
  g.snd.sfx('t_photo'); lay.append(h('div.tm-snap', { onanimationend: (x: Event) => (x.target as HTMLElement).remove() }), e); e.animate([{ transform: 'translate(300px, -820px) rotate(24deg)' }, {}], { duration: 420, easing: 'cubic-bezier(.2,1.25,.4,1)' }); for (let t = 0; t < 26 && !on; t++) await g.wait(100); off(); // 2.6 seconds to look at it, or until you have seen enough
  // The album is behind the button in the corner.
  g.snd.sfx('card_take'); const tag = h('div.nook.l', null, h('span', null, g.tr(M.inAlbum))); await g.dir.tween(520, (k) => { e.style.transform = `translate(${-k * 1464}px, ${-k * 398}px) rotate(${4 - k * 24}deg) scale(${1 - 0.9 * k})`; }, (k) => k * k * (3 - 2 * k)); e.remove(); lay.append(tag); note(tag, { seed: 6, drop: 5, line: 4, bow: 0.6 }); tag.classList.add('on', 'now'); g.snd.sfx('page', { vol: 0.6 }); g.ui.root.querySelector('.corner.menu')?.animate([{ transform: 'scale(1.35) rotate(-10deg)' }, {}], { duration: 300, easing: 'cubic-bezier(.2,1.7,.4,1)' }); void g.wait(2600).then(() => tag.remove());
}

/** Did somebody take a ready-made mouth as it was? What she writes is always true, so she does not write that you drew it. */
export const ready = (m: Drawn): boolean => PRESETS.some((p) => JSON.stringify(p.map(thin)) === JSON.stringify(m));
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
export function letters(g: Game, from = { name: '', whole: false }): Promise<string> {
  if (g.robot) return Promise.resolve('ROBIN');
  return new Promise((done) => {
    let { name, whole } = from /* whole: the name from Steam, which keeps its capitals and its small letters */, r = 0, c = 0; const rows = ROWS[g.data.settings.lang], own = steamName(window.shell?.name), out = h('div.name', null, '_'), keys: (HTMLButtonElement | null)[][] = []; const show = () => { out.textContent = name || '_'; if (!name) whole = false; ok.classList.toggle('blank', !name); }, no = () => g.snd.sfx('ui_deny');
    const type = (x: string) => { if (x === '゛' || x === '゜') { const y = marks(name, x); if (y === null) { no(); return; } name = y; } else if (signs(name).length >= MOST) { no(); return; } else name += x; g.snd.sfx('scratch', { vol: 0.5 }); show(); }, del = () => { name = signs(name).slice(0, -1).join(''); g.snd.sfx('ui_move'); show(); }, end = () => { name = name.trim(); if (!name) { no(); return; } leave(); g.snd.sfx('ui_ok'); done(whole ? name : name.toLowerCase().replace(/(^| )\p{L}/gu, (x) => x.toUpperCase())); };
    const key = (t: string, f: () => void, cls = '') => h(`button.key${cls}`, { onclick: f }, t) as HTMLButtonElement; const grid = rows.map((row) => { const k = [...row].map((x, i) => (x === ' ' ? null : key(x, () => type(x), `${i > 9 && rows.length > 4 ? '.side' : ''}${/[゛゜]/.test(x) ? '.mark' : ''}`))); keys.push(k); return h('div.krow', null, ...k.map((b) => b ?? h('i.key'))); });
    const bk = key('←', del, '.wide'), ok = key(g.tr(S.done), end, '.wide'), mine = own ? key(own, () => { name = own; whole = true; g.snd.sfx('scratch', { vol: 0.5 }); show(); }, '.own') : null, last = mine ? [bk, mine, ok] : [bk, ok]; keys.push(last);
    const box = h(`div.letters${rows.length > 3 ? '.tall' : ''}`, null, out, ...grid, h('div.krow', null, ...last)); g.ui.layer.append(box); for (const k of keys.flat()) if (k) k.style.backgroundImage = paperShape(k.offsetWidth, k.offsetHeight, k.textContent!.charCodeAt(0) % 9, k.classList.contains('side') ? '#e6dcff' : k === mine ? '#ffd9e6' : undefined); const mark = () => keys.flat().forEach((k) => k?.classList.toggle('sel', k === keys[r][c]));
    // Whoever types on a real keyboard ends with Enter: after a letter the choice lies on the last key. Behind the menu nothing is typed, and a game that was left through the menu takes its ear away.
    let real = false; const typed = (e: KeyboardEvent) => { if (!box.isConnected) { removeEventListener('keydown', typed, true); return; } if (g.paused) return; if (e.ctrlKey || e.metaKey || e.isComposing) return; if (e.key.startsWith('Arrow')) real = false; if (/^\p{L}$/u.test(e.key) || (e.key === ' ' && real && /\p{L}$/u.test(name))) type(e.key.toUpperCase()); else if (e.key === 'Backspace') del(); else return; real = true; r = keys.length - 1; c = keys[r].length - 1; mark(); e.preventDefault(); e.stopPropagation(); }; addEventListener('keydown', typed, true);
    // Up and down keep the place if the row is as long, and the direction if it is not. A hole is stepped over.
    const near = (row: (HTMLButtonElement | null)[], at: number): number => row.reduce((b, k, i) => (k && (b < 0 || Math.abs(i - at) < Math.abs(b - at)) ? i : b), -1), walk = (k: Key): void => { if (k === 'up' || k === 'down') { const n = clamp(r + (k === 'up' ? -1 : 1), 0, keys.length - 1); c = near(keys[n], keys[n].length === keys[r].length ? c : (c / Math.max(1, keys[r].length - 1)) * (keys[n].length - 1)); r = n; } else { const d = k === 'left' ? -1 : 1; let i = c + d; while (keys[r][i] === null) i += d; if (keys[r][i]) c = i; } g.snd.sfx('ui_move'); mark(); };
    const off = g.listen({ key: (k) => { if (k === 'ok') keys[r][c]?.click(); else if (k === 'back') del(); else if (k === 'up' || k === 'down' || k === 'left' || k === 'right') walk(k); else return false; return true; } }); if (g.input.mode === 'keys') mark(); show();
    // Every language has its own letters. The table is laid again as soon as the menu is closed, with what you have typed so far.
    const again = (): void => { g.ticks.delete(again); if (box.isConnected) { leave(); void letters(g, { name, whole }).then(done); } }, tongue = onLang(() => { if (box.isConnected) g.ticks.add(again); else tongue(); }), leave = (): void => { off(); tongue(); removeEventListener('keydown', typed, true); box.remove(); };
  });
}
