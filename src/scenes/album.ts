import '../ui/menu.css';
import type { Drawn } from '../art/drawnmouth.ts';
import type { Pose } from '../content/types.ts';
import { achievements, endings, nights, truths } from '../content/index.ts';
import type { Achievement, EndingId, Ending } from '../content/types.ts';
import { h } from '../engine/dom.ts';
import { getLang } from '../engine/i18n.ts';
import type { P3 } from '../art/brush.ts';
import { save } from '../engine/store.ts';
import { glue, weigh } from '../engine/words.ts';
import type { Game } from '../game.ts';
import { newRun, type Run } from '../game/run.ts';
import { cornerArt, house, lampArt, receipt, sagging, tabArt, windowArt } from '../ui/album_art.ts';
import { logo } from '../ui/logo.ts';
import { face, snug, thick, whole } from '../ui/loud.ts';
import { corner } from '../ui/corners.ts';
import { saver } from '../ui/keep.ts';
import { Nav } from '../ui/nav.ts';
import { btn, cap, doodlePic, lettering, paint, print, win } from '../ui/parts.ts';
import { BLUSH, CREAM, INK, PINK, WARM, at, dice, doodle, edges, hatch, line, paper, peg, poly, scribble, spot, svg, swash, tape, wob, type Doodle, type Sheet } from '../ui/scrawl.ts';
import { M } from '../ui/strings_menu.ts';
import { MOUTHS, ready } from './draw.ts';
import { rerun } from './ending.ts';
import { compose, fileOf } from './ending/poster.ts';
import { photo } from './photo.ts';
import { title } from './title.ts';
import { week } from './week.ts';

/**
 * Her scrapbook. Five pages with index tabs: what happened (endings on strings), what she said (truths), the mouths somebody drew for her,
 * the lamps (achievements) and the house with eight windows (nights). Opens over the title and resolves when it is closed.
 */
export type Tab = 'endings' | 'truths' | 'mouths' | 'feats' | 'nights';
interface Look { id: Tab; icon: Doodle; fill: string; ink: string; page: Sheet }
const TABS: readonly Look[] = [
  { id: 'endings', icon: 'heart', fill: '#d92f76', ink: CREAM, page: { fill: '#6d1b52', seed: 4 } }, { id: 'truths', icon: 'letter', fill: '#fff3dc', ink: INK, page: { fill: '#fff6e4', seed: 7, ruled: 51 } },
  { id: 'mouths', icon: 'lips', fill: BLUSH, ink: INK, page: { fill: '#ffb9d2', seed: 9 } }, { id: 'feats', icon: 'bulb', fill: WARM, ink: INK, page: { fill: '#2c1b5e', seed: 12 } }, { id: 'nights', icon: 'moon', fill: '#6a48b0', ink: CREAM, page: { fill: '#1b1040', seed: 15 } },
];
const W = 1640, H = 1036;
const copy = <A>(x: A): A => JSON.parse(JSON.stringify(x)) as A;
const art = (id: EndingId): string => new URL(`art/end/${id}.webp`, document.baseURI).href;
/** The page that was open last. */
let last: Tab = 'endings';

export function album(g: Game, at: Tab = last): Promise<void> {
  return new Promise((over) => {
    const root = h('div.tm.tm-album'), sheet = h('div.back'), leaf = h('div.leaf'), book = h('div.book', null, h('div.under0', { html: svg(W, H, paper(W, H, { seed: 31, fill: '#cfc2e2', drop: 14, line: 6 })) }), sheet, leaf), tabs = h('div.tabs'); let now: Tab | '' = '', turn = 0, open = true, from: HTMLElement | null = null, nav!: Nav;
    const close = (quiet = false): void => { if (!open) return; open = false; turn++; nav.end(); root.classList.add('out'); g.snd.sfx('page', { vol: 0.6, rate: 0.9 }); setTimeout(() => root.remove(), 260); if (!quiet) over(); };
    const page: Page = { g, leaf, rows: [], flip: () => false, get nav() { return nav; }, turn: () => { const mine = turn; return () => mine === turn; }, leave: () => close(true), again: (at) => { show(now as Tab, true); if (g.input.mode === 'keys') nav.focus(at(), true); } };
    const show = (id: Tab, same = false, go = false): void => {
      if (id === now && !same) return; const from = TABS.findIndex((t) => t.id === now), to = TABS.findIndex((t) => t.id === id), t = TABS[to]; now = last = id; turn++; tabs.querySelectorAll('.tab').forEach((e, i) => e.classList.toggle('yes', i === to));
      sheet.innerHTML = svg(W, H, paper(W, H, { drop: 12, line: 6.5, ...t.page })); leaf.replaceChildren(); leaf.className = `leaf p-${id}`; const mine = turn, draw = (): void => { page.rows = []; page.first = undefined; page.flip = () => false; PAGES[id](page); if (go) into(true); };
      // The sheet turns at once. What is drawn on it follows one frame later, so that slow phones answer right away too.
      if (same) draw(); else requestAnimationFrame(() => { if (mine === turn) draw(); }); if (!same) { g.snd.sfx('page', { rate: 0.95 + to * 0.04 }); book.animate([{ transform: `perspective(2600px) rotateY(${from < to ? -24 : 16}deg) translateX(${from < to ? -40 : 30}px)`, filter: 'brightness(.7)' }, { transform: 'perspective(2600px) rotateY(0deg)', filter: 'none' }], { duration: 240, easing: 'cubic-bezier(.2,1.1,.4,1)' }); }
    };
    TABS.forEach((t, i) => tabs.append(h('button.tab', { style: `top:${34 + i * 152}px;color:${t.ink}`, html: svg(304, 146, tabArt(304, 146, i + 2, t.fill)), 'data-go': `tab.${t.id}`, onclick: () => show(t.id) }, h('span.in', null, doodlePic(t.icon, 58, t.ink, 7, i + 1), h(`span${weigh(g.tr(M[t.id])) > 10 ? '.long' : ''}`, null, g.tr(M[t.id]))))));
    const end = btn(g.tr(M.back), () => { g.snd.sfx('ui_back'); close(); }, { seed: 9, go: 'back', cls: 'big.end', run: 0.1, key: 'back' }); root.append(h('div.tm-dim', { style: '--dim:.7' }), tabs, book, h('div.keys1', null, cap('prev'), cap('next')), end); g.ui.root.append(root);
    /**
     * With keys and pads you walk over the page. To the right of everything lies the column with the tabs: there up and down turn the pages at once, and to the left you are back on the page.
     * Q and E (the shoulders of a pad) turn to the next tab from wherever you are.
     */
    const tab = (): HTMLElement => tabs.querySelector<HTMLElement>('.yes')!, col = (): boolean => { const e = nav?.el; return !!e && (tabs.contains(e) || e === end); }, start = (): HTMLElement => page.first ?? page.rows[0]?.[0] ?? tab();
    const into = (quiet = false): boolean => { const e = start(); if (e === nav.el) return false; nav.focus(from?.isConnected && !quiet ? from : e, quiet); return true; }, out = (): boolean => { from = nav.el; nav.focus(tab()); return true; };
    const step = (d: number): void => { const side = col(), i = (TABS.findIndex((t) => t.id === now) + d + TABS.length) % TABS.length; show(TABS[i].id, false, !side && g.input.mode === 'keys'); if (side) nav.focus(tabs.children[i] as HTMLElement, true); };
    nav = new Nav(g, root, {
      modal: true, back: () => { g.snd.sfx('ui_back'); close(); }, first: start, rows: () => (col() ? [...[...tabs.children].map((t) => [t as HTMLElement]), [end]] : page.rows), turn: step,
      edge: (k) => (k === 'left' ? (col() ? into() : page.flip(-1)) : k === 'right' && !col() ? page.flip(1) || out() : false),
      key: (k) => { const e = nav.el; if (!e || !col()) return false; if (k === 'ok' && e === tab()) return into(); const i = [...tabs.children].indexOf(e) + (k === 'up' ? -1 : 1); if (k === 'up' && e === end) { nav.focus(tab()); return true; } if ((k !== 'up' && k !== 'down') || e === end || !TABS[i]) return false; show(TABS[i].id); nav.focus(tabs.children[i] as HTMLElement, true); return true; },
    });
    show(at, false, g.input.mode === 'keys');
  });
}
/** What a page may use, and what it tells the book about itself. `turn()` gives a test that is true as long as the page is still open. */
interface Page {
  g: Game; leaf: HTMLElement; readonly nav: Nav; turn: () => () => boolean; leave: () => void;
  /** What can be chosen, row by row, and where to begin (else with the first one). */ rows: HTMLElement[][]; first?: HTMLElement;
  /** To the sheet before or after this one. False if there is none. */ flip: (d: 1 | -1) => boolean;
  /** Draws the page again. With keys or a pad the focus goes to what the function finds on the new one. */ again: (at: () => HTMLElement | null | undefined) => void;
}
const PAGES: Record<Tab, (p: Page) => void> = { endings: endingsPage, truths: truthsPage, mouths: mouthsPage, feats: featsPage, nights: nightsPage };
/** What the page is about. Whoever has everything does not need to be told how to get it. */
const head = (text: string, n: number, of: number, seed: number, says: string): HTMLElement[] => [h('h1', null, lettering(text, seed), h('small', null, `${n}/${of}`)), ...(n < of ? [h('p.says', null, ...whole(says))] : [])];
/** Pages with more than one sheet: a corner to turn it by, where there is something to turn to. With keys you simply walk over the edge. */
let way: 1 | -1 = 1;
function corners(p: Page, at: number, of: number, go: (i: number) => void): void {
  if (of < 2) return; const corner = (d: 1 | -1): HTMLElement | null => p.leaf.querySelector(d < 0 ? '.turn.left' : '.turn:not(.left)');
  const flip = (d: 1 | -1): boolean => {
    const i = at + d, e = p.nav.el, row = p.rows.findIndex((r) => r.includes(e!)), by = !!e?.matches('.turn'); if (i < 0 || i >= of) return false; way = d; p.g.snd.sfx('page'); go(i);
    p.again(() => { const r = p.rows[Math.min(row, p.rows.length - 2)]; return by || !r ? corner(d) ?? corner(d < 0 ? 1 : -1) : d > 0 ? r[0] : r.at(-1); }); return true;
  };
  for (const d of [-1, 1] as const) if (at + d >= 0 && at + d < of) p.leaf.append(h(`button.turn${d < 0 ? '.left' : ''}`, { html: svg(190, 172, cornerArt(d < 0)), 'data-go': d < 0 ? 'before' : 'after', 'aria-label': d < 0 ? '<' : '>', onclick: () => void flip(d) }));
  const l = corner(-1), r = corner(1), first = (way < 0 ? l ?? r : r ?? l)!; p.leaf.append(h('div.count', null, `${at + 1}/${of}`)); p.flip = flip;
  // Nothing to choose on this page: she sits on a corner, and the arrow keys turn the sheet.
  if (p.rows.length) p.rows.push([l, r].filter((x): x is HTMLElement => !!x)); else { p.rows.push([first]); p.first = first; }
}

// ---------------------------------------------------------------- endings
function endingsPage(p: Page): void {
  const { g, leaf } = p, got = (e: Ending): boolean => g.data.endings.includes(e.id), Y0 = [44, 368, 692], P = 312; leaf.append(h('span.ink', { html: svg(W, H, wallpaper() + Y0.map((y, i) => sagging(y, W, 40, i + 3)).join('')) }));
  const hang = (i: number, e: HTMLElement, w: number): void => { const c = i % 5, r = Math.floor(i / 5), x = 50 + c * P, t = (x + w / 2) / W, y = Y0[r] + Math.sin(t * Math.PI) * 40; e.style.cssText += `;left:${x}px;top:${y + 14}px;--r:${(wob(i, 5) * 3.6).toFixed(1)}deg;--i:${i}`; e.append(h('span.peg', { html: `<svg viewBox="0 0 60 110" width="46" height="84">${peg(i + 1, ['#e8b878', '#ff9dc0', '#dfe5c8'][i % 3])}</svg>`, style: `left:${w / 2 - 23}px` })); leaf.append(e); };
  const shots = [...endings].sort((a, b) => a.n - b.n).map((e, i) => { const yes = got(e), b = h(`button.end1${yes ? '' : '.no'}`, { 'data-go': `ending.${e.id}`, onclick: () => bigEnding(p, e) }, print(yes ? h('img', { src: art(e.id), alt: '', draggable: false }) : dark(e, 268, 153), 268, 153, { seed: e.n, pad: 10, foot: 46, cap: yes ? g.tr(e.name).toLowerCase() : g.tr(M.clue) }), yes ? null : h('span.what', { html: svg(120, 130, unknown(e.n)) }), h('span.num1', { html: svg(76, 52, tape(76, 52, e.n + 3)) }, h('b', null, String(e.n)))); hang(i, b, 320); return b; });
  p.rows.push(shots.slice(0, 5), shots.slice(5, 10), shots.slice(10)); p.first = shots[(endings.find((e) => e.id === seen)?.n ?? 1) - 1]; const s = g.data.n, rows: [string, number][] = [[g.tr(M.stats.weeks), g.data.weeks], [g.tr(M.stats.hands), s.hands ?? 0], [g.tr(M.stats.won), s.won ?? 0], [g.tr(M.stats.dark), s.out ?? 0], [g.tr(M.stats.best), g.data.best], [g.tr(M.stats.cord), s.cord ?? 0]];
  const lines = rows.map(([a, b]) => h('p', null, h('span', null, a), h('b', null, String(b)))); if (endings.length < 15) hang(14, h('div.end1.bill', null, h('span', { html: svg(250, 280, receipt(250, 280)) }), h('div.rows', null, ...lines)), 250); requestAnimationFrame(() => { for (const x of lines) if (x.isConnected) snug(x, 60, x.offsetWidth, 28); });
}
/** A picture that nobody has seen yet: film from before it is developed. */
const dark = (e: Ending, w: number, hh: number): HTMLElement => h('span.dark1', { html: svg(w, hh, at(poly([[0, 0], [w, 0], [w, hh], [0, hh]]), '#1a0f33') + hatch(-20, hh * 0.62, w + 60, hh * 0.42, '#2d1f56', { gap: 24, lean: 0.8, width: 9, seed: e.n }) + hatch(w * 0.5, -10, w * 0.6, hh * 0.4, '#251848', { gap: 26, lean: 0.8, width: 8, seed: e.n + 3 })) });
/** Moths on the wall of her page, so thin that nobody looks at them twice. */
const wallpaper = (): string => Array.from({ length: 28 }, (_, i) => { const x = 60 + (i % 7) * 232 + (Math.floor(i / 7) % 2) * 110, y = 60 + Math.floor(i / 7) * 262; return `<g transform="translate(${x} ${y}) rotate(${Math.round(wob(i, 2) * 24)}) scale(.62)" opacity=".5">${doodle('moth', '#8d2a69', 6, i % 5)}</g>`; }).join('');
const unknown = (s: number): string => { const Q: P3[] = [[33, 42, 5], [38, 24, 10], [54, 12, 13], [74, 11, 14], [89, 23, 14], [91, 42, 13], [80, 57, 12], [66, 68, 11], [60, 80, 9], [59, 90, 4]], D: P3[] = [[60, 108, 13], [63, 111, 13]], fat = (p: P3[]): P3[] => p.map(([x, y, w]) => [x, y, w + 7]); return line(fat(Q), INK, s, 0.3) + line(fat(D), INK, s, 0.3) + line(Q, CREAM, s, 0.3) + line(D, CREAM, s, 0.3); };
/** A drawing in the margin. On a picture that is still dark it is one more hint. */
const SIGN: Partial<Record<EndingId, Doodle>> = { goodnight: 'zzz', lightsout: 'bulb', wrapped: 'heart', window: 'eye', threadbare: 'moth', specimen: 'letter', bzzt: 'star', sleep: 'zzz', winner: 'crown', onemore: 'cards', stairs: 'arrow', moonrise: 'moon', knock: 'toast', oldmaids: 'cat' };
/** The album also opens in the middle of a night (`g.paused`). Then nothing may start from here, the table would be cleared under the hand: the sheets say where it works. */
function bigEnding(p: Page, e: Ending): void {
  const { g } = p, yes = g.data.endings.includes(e.id), im = yes ? h('img', { src: art(e.id), alt: '', draggable: false }) : dark(e, 1090, 623); g.snd.sfx('page'); p.nav.on = false;
  const w = win(g, { w: 1740, h: 990, y: 40, rot: 0.6, cls: 'tm-bigend', tape: false, sheet: { seed: e.n + 20, torn: 'r', drop: 18 }, dim: 0.72, first: (q) => q.querySelector<HTMLElement>('.tm-btn'), onClose: () => { p.nav.on = true; } });
  w.page.append(h(`div.shot1${yes ? '' : '.no'}`, null, print(im, 1090, 623, { seed: e.n, pad: 20, foot: 22 }), yes ? null : h('span.what', { html: svg(120, 130, unknown(e.n)) }), h('span.tp1', { html: svg(230, 66, tape(230, 66, 5)) })), h('div.banner', null, lettering(yes ? g.tr(e.name) : g.tr(M.locked), e.n, 0.8)), h('p.closer', null, ...whole(g.tr(yes ? e.closer : e.hint))),
    h('p.no1', null, `${e.n}/${endings.length}`), h('span.sign', { html: svg(120, 120, `<g transform="translate(10 10)">${doodle(SIGN[e.id] ?? 'moth', yes ? PINK : '#b9add6', 5.5, e.n)}</g>`) }), h('div.stack', null, yes && g.paused ? h('p.later', null, ...whole(g.tr(M.watchLater))) : yes ? btn(g.tr(M.watch), () => { g.snd.sfx('ui_ok'); w.close(); p.leave(); replay(g, e.id); }, { seed: 4, fill: PINK, edge: INK, icon: 'eye', go: 'watch', cls: 'big' }) : null, yes ? saver(g, fileOf(e), () => compose(g, e)) : null, btn(g.tr(M.back), () => { g.snd.sfx('ui_back'); w.close(); }, { seed: 6, go: 'back', cls: 'big', key: 'back' })));
  // Three lines of it would run off the sheet.
  const last = w.page.querySelector<HTMLElement>('.closer')!; for (let f = 42; f > 32 && last.offsetHeight > 118; f -= 2) last.style.fontSize = `${f}px`;
  const ban = w.page.querySelector<HTMLElement>('.banner')!; paint(ban, (a, b) => swash(a, b, { seed: e.n + 3, fill: INK, edge: PINK, run: 0.25 }));
}
/** The one that was watched last: she waits there when you come back. */ let seen: EndingId | null = null;
/** Shows an ending again, with a cross in the corner to leave early. The week on the table is put aside first: an ending clears the table, and the title puts it back (see `title`). */
function replay(g: Game, id: EndingId): void {
  seen = id; save('aside', { run: g.data.run }); const leave = h('button.tm-leave', { html: svg(116, 108, spot(60, 57, 48, PINK, 3) + spot(56, 52, 45, INK, 4) + `<g transform="translate(30 26) scale(.52)">${doodle('cross', CREAM, 13, 2)}</g>`), onclick: () => go() }), veil = h('div.tm-noMenu', null, leave), go = (): void => { veil.remove(); g.snd.sfx('page'); last = 'endings'; g.flow((y) => title(y, 'endings')); }; g.ui.root.append(veil);
  g.flow(async (x) => { x.gfx.post.fade = 0; const end = corner(x, leave, { word: M.toAlbum, go, esc: 'only' }); try { await rerun(x, id, () => { end(); veil.remove(); }); } finally { end(); veil.remove(); } last = 'endings'; x.flow((y) => title(y, 'endings')); });
}

// ---------------------------------------------------------------- truths
let truthAt = 0;
function truthsPage(p: Page): void {
  const { g, leaf } = p, per = 6, of = Math.max(1, Math.ceil(truths.length / per)); truthAt = Math.min(truthAt, of - 1); const heard = truths.filter((t) => g.data.truths.includes(t.id)).length; leaf.append(...head(g.tr(M.truths), heard, truths.length, 5, g.tr(M.truthsSub)));
  truths.slice(truthAt * per, truthAt * per + per).forEach((t, i) => {
    const yes = g.data.truths.includes(t.id), c = i % 2, r = Math.floor(i / 2), says = t.a.flatMap((b) => ('write' in b && b.write ? [g.tr(b.write)] : [])); leaf.append(h(`div.truth${yes ? '' : '.no'}`, { style: `left:${104 + c * 762}px;top:${148 + r * 255}px;--r:${(wob(i, 8) * 0.35).toFixed(2)}deg` }, h('p.q', null, yes ? g.tr(t.q) : '???'), yes ? h('div.a', null, ...says.map((s) => h('p', null, ...whole(s)))) : h('span', { html: svg(420, 70, scribble(380, 46, '#cbbfe0', { turns: 9, width: 4, seed: i + 3 })) })));
  }); corners(p, truthAt, of, (i) => { truthAt = i; });
}

// ---------------------------------------------------------------- mouths
let mouthAt = 0; const shots = new WeakMap<Drawn, HTMLCanvasElement>();
const MOOD: readonly Pose[] = [{ eyes: 'happy', ant: 'up', wings: 'open' }, { eyes: 'sly', ant: 'calm', wings: 'fold' }, { eyes: 'wide', ant: 'twitch', wings: 'calm' }, { eyes: 'closed', ant: 'droop', wings: 'calm' }, { eyes: 'calm', ant: 'left', wings: 'open' }, { eyes: 'away', ant: 'flat', wings: 'fold' }, { eyes: 'cross', ant: 'flat', wings: 'calm' }];
/** Film that has not developed yet. */
const film = (seed: number): string => `<svg viewBox="0 0 292 292">${at(poly([[0, 0], [292, 0], [292, 292], [0, 292]]), '#22143f')}${hatch(-20, 180, 340, 120, '#33205c', { gap: 26, lean: 0.8, width: 9, seed })}<g transform="translate(86 84) scale(1.2)">${doodle('lips', '#4a3180', 8, seed)}</g></svg>`;
function mouthsPage(p: Page): void {
  const { g, leaf } = p, all = [...g.data.mouths].reverse(), per = 8, of = Math.max(1, Math.ceil(all.length / per)), alive = p.turn(); mouthAt = Math.min(mouthAt, of - 1);
  leaf.append(h('span.ink', { html: svg(W, H, Array.from({ length: 20 }, (_, i) => `<g transform="translate(${70 + (i % 5) * 330 + (Math.floor(i / 5) % 2) * 150} ${70 + Math.floor(i / 5) * 262}) rotate(${Math.round(wob(i, 6) * 30)}) scale(.9)" opacity=".7">${doodle('lips', '#ff8fb9', 5, i % 4)}</g>`).join('')) }), ...head(g.tr(M.mouths), all.length, MOUTHS, 6, g.tr(M.mouthsSub, { n: MOUTHS })));
  if (!all.length) { leaf.append(h('div.none', null, print(h('div.film', { html: film(4) }), 420, 420, { seed: 3, cap: '?', foot: 90 }), h('p', null, ...whole(g.tr(M.noMouths))))); return; }
  const jobs: (() => void)[] = [], mugs: HTMLElement[] = []; all.slice(mouthAt * per, mouthAt * per + per).forEach((m, i) => {
    const n = all.length - (mouthAt * per + i), slot = h('div.film', { html: film(n) }), b = h('button.mug', { 'data-go': 'mouth', 'data-perch': 'side' /* above the second one stands how many there are */, style: `left:${64 + (i % 4) * 392 + wob(i, 3) * 10}px;top:${146 + Math.floor(i / 4) * 408}px;--r:${(wob(i, 9) * 5).toFixed(1)}deg;--i:${i}`, onclick: () => bigMouth(p, m, n, all.length) }, print(slot, 292, 292, { seed: n + 2, pad: 14, foot: 58, cap: g.tr(M.mouthNo, { n, k: all.length }) })); leaf.append(b); mugs.push(b); const old = shots.get(m);
    if (old) slot.append(old); else jobs.push(() => { const c = photo(g, { pose: { ...MOOD[n % MOOD.length] }, drawn: m, zoom: 2.6, y: 128, back: 'night', hands: 'none' }, 440, 440); shots.set(m, c); slot.append(c); slot.classList.add('new'); g.snd.sfx('pencil', { vol: 0.15 }); });
  }); p.rows.push(...[mugs.slice(0, 4), mugs.slice(4)].filter((r) => r.length)); corners(p, mouthAt, of, (i) => { mouthAt = i; }); later(jobs, alive);
}
/** Pictures are taken one after the other, so that the page opens at once. */
function later(jobs: (() => void)[], alive: () => boolean): void { const step = (): void => { if (!alive()) return; const j = jobs.shift(); if (!j) return; j(); setTimeout(() => requestAnimationFrame(step), 24); }; setTimeout(() => requestAnimationFrame(step), 260); }
function bigMouth(p: Page, m: Drawn, n: number, of: number): void {
  const { g } = p, slot = h('div.film'); g.snd.sfx('page'); p.nav.on = false; let pic: HTMLCanvasElement | null = null; const w = win(g, { w: 1560, h: 1010, y: 34, rot: -0.7, cls: 'tm-bigmouth', tape: false, sheet: { seed: 17, fill: '#fff6e4', drop: 18 }, dim: 0.72, first: (q) => q.querySelector<HTMLElement>('.tm-btn'), onClose: () => { p.nav.on = true; } });
  const keep = saver(g, `moth-girl-mouth-${n}.png`, async () => { while (!pic && slot.isConnected) await new Promise((r) => setTimeout(r, 60)); return pic ? new Promise<Blob | null>((r) => pic!.toBlob(r, 'image/png')) : null; });
  w.page.append(h('div.shot1', null, slot), h('div.side', null, h('p.no1', null, g.tr(M.mouthNo, { n, k: of })), h('p.hand', null, ...whole(g.tr(M.mouthMe))), keep, btn(g.tr(M.back), () => { g.snd.sfx('ui_back'); w.close(); }, { seed: 6, go: 'back', cls: 'big', key: 'back' }), h('span.kiss', { html: kiss(m) })));
  setTimeout(() => void poster(g, m, n).then((c) => { pic = c; slot.append(c); slot.classList.add('new'); }), 300);
}
/** The same mouth on the page: once with a full lipstick and once with a dry one. The paper shows through where the stick has skipped. */
function kiss(m: Drawn): string {
  const p = m.flat(), x0 = Math.min(...p.map((q) => q[0])), x1 = Math.max(...p.map((q) => q[0])), y0 = Math.min(...p.map((q) => q[1])), y1 = Math.max(...p.map((q) => q[1])), k = Math.min(250 / Math.max(20, x1 - x0), 130 / Math.max(10, y1 - y0), 4.4); let lips = '', dry = '';
  m.forEach((a, i) => { const q = a.map(([x, y, w], n): [number, number, number] => [(x - (x0 + x1) / 2) * k, (y - (y0 + y1) / 2) * k, Math.min(30, 5 + w * k * 0.62) * (0.4 + 0.6 * Math.sin(Math.PI * Math.min(1, (n + 0.3) / (a.length - 0.4))))]); lips += line(q, '#e8276a', i + 3, 1);
    for (let n = 1; n < q.length; n++) { const [ax, ay, aw] = q[n - 1], [bx, by, bw] = q[n], l = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / l, uy = (by - ay) / l; for (let d = 6 * dice(n, i); d < l; d += 13 + 16 * dice(d, i + n)) { const t = d / l, r = ((aw + (bw - aw) * t) / 2) * 0.8 * wob(d, n + 9), o = 6 + 13 * dice(d, i + 2), X = ax + (bx - ax) * t - uy * r, Y = ay + (by - ay) * t + ux * r; dry += line([[X - ux * o, Y - uy * o, 0], [X, Y, 1.2 + 2 * dice(d, n)], [X + ux * o, Y + uy * o, 0]], '#fff6e4', n); } } });
  return svg(460, 290, `<g transform="translate(268 176) rotate(10) scale(.94)" opacity=".22">${lips}</g><g transform="translate(190 112) rotate(-7)">${lips}${dry}</g>`);
}
/** The picture to save and to share, 1080 x 1080: a taped photo, one line in her hand, the logo in the corner. */
export async function poster(g: Game, m: Drawn, n = 1): Promise<HTMLCanvasElement> {
  const S = 1080, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d')!; const draw = async (inner: string): Promise<void> => { const im = new Image(); im.src = `data:image/svg+xml,${encodeURIComponent(svg(S, S, inner))}`; await im.decode(); x.drawImage(im, 0, 0, S, S); };
  const shot = photo(g, { pose: { ...MOOD[n % MOOD.length], wings: 'open', hands: 'chin' }, drawn: m, zoom: 1.36, y: 20, back: 'night', table: true }, 960, 860); await draw(`<rect width="${S}" height="${S}" fill="#ff5c9b"/>` + Array.from({ length: 16 }, (_, i) => `<g transform="translate(${(i % 4) * 280 - 20 + (Math.floor(i / 4) % 2) * 120} ${Math.floor(i / 4) * 280 - 10}) rotate(${Math.round(wob(i, 6) * 30)}) scale(1.1)">${doodle(i % 2 ? 'moth' : 'lips', '#ff7fb2', 5, i % 4)}</g>`).join('') + `<g transform="translate(34 24) rotate(-1.2 500 500)">${paper(1012, 1030, { seed: 5, fill: '#fffaf0', drop: 16, line: 7, bow: 0.5 })}</g>`);
  x.save(); x.translate(S / 2, S / 2); x.rotate(-0.021); x.translate(-S / 2, -S / 2); x.drawImage(shot, 74, 66, 932, 835); x.restore();
  await draw(`<g transform="rotate(-1.2 540 540)">${edges([[73, 65], [1007, 67], [1006, 901], [74, 902]], 9, 4, 12)}</g><g transform="translate(420 2) rotate(2)">${tape(240, 66, 5)}</g><g transform="translate(664 846) rotate(-3) scale(${384 / 1360})">${logo({ lit: true, wire: false })}</g>`);
  const said = g.tr(ready(m) ? M.mouthTaken : M.mouthPic), pen = `64px ${face('hand')}`; try { await document.fonts.load(pen, said); } catch { /* the default hand will do */ } x.save(); x.translate(92, 988); x.rotate(-0.035); x.font = pen; x.fillStyle = x.strokeStyle = INK; x.lineWidth = 64 * thick(); x.fillText(said, 0, 0, 530); if (x.lineWidth && thick()) x.strokeText(said, 0, 0, 530); x.restore(); return c;
}

// ---------------------------------------------------------------- achievements
const GLYPH: Record<string, Doodle> = { 'first-win': 'crown', called: 'cards', 'one-light': 'heart', watts: 'star', dark: 'moon', truths: 'note', dares: 'spiral', artist: 'lips', noes: 'cross', noticed: 'eye', 'insomnia-5': 'cup', 'insomnia-12': 'toast' };
function featsPage(p: Page): void {
  const { g, leaf } = p, rows = [7, 6, 7, 6], name = h('p.nm'), desc = h('p.ds'), strip = h('div.strip', { html: svg(1130, 150, swash(1130, 150, { seed: 5, fill: '#fff3dc', edge: INK, dry: 12, run: 0.25 })) }, name, desc); const has = (a: Achievement): boolean => g.data.done.includes(a.id), wires: string[] = []; let k = 0, best: HTMLElement | null = null;
  const tell = (a: Achievement, e: HTMLElement): void => { leaf.querySelector('.feat.pick')?.classList.remove('pick'); e.classList.add('pick'); const yes = has(a), of = yes ? undefined : endOf(a), hide = !yes && (!!a.hidden || !!of); name.replaceChildren(lettering(hide ? g.tr(M.hid) : g.tr(a.name), 3, 0.5)); desc.style.fontSize = ''; desc.replaceChildren(...whole(of ? g.tr(M.endClue, { n: of.n, hint: g.tr(of.hint) }) : hide ? g.tr(M.secretSub) : g.tr(a.desc))); snug(desc, 60, 980, 28); strip.classList.toggle('yes', yes); strip.animate([{ transform: 'rotate(-1.6deg) scale(.97)' }, { transform: 'rotate(-.6deg)' }], { duration: 160, easing: 'cubic-bezier(.2,1.7,.4,1)' }); };
  /** Which ending a lamp belongs to. Its name is as secret here as on the page of the endings, and its hint is the same. */ const endOf = (a: Achievement): Ending | undefined => (a.id.startsWith('end.') ? endings.find((e) => 'end.' + e.id === a.id) : undefined); const newest = [...g.data.done].reverse().find((id) => achievements.some((a) => a.id === id)); const bulbs: HTMLElement[] = [];
  rows.forEach((n, r) => { const y = 8 + r * 206; wires.push(sagging(y, W, 34, r + 4)); for (let i = 0; i < n && k < achievements.length; i++, k++) { const a = achievements[k], yes = has(a), end = endOf(a)?.n, cx = 118 + (n === 6 ? 117 : 0) + i * 234, t = cx / W; const e = h(`button.feat${yes ? '.lit' : ''}`, { 'data-go': 'feat', 'aria-label': yes || !(a.hidden || end) ? g.tr(a.name) : g.tr(M.hid), style: `left:${cx - 75}px;top:${y + Math.sin(t * Math.PI) * 34}px;--r:${(wob(k, 7) * 5).toFixed(1)}deg;--i:${k}`, html: svg(150, 190, lampArt(yes, end ?? (!yes && a.hidden ? '?' : GLYPH[a.id] ?? 'star'), k + 1)), onclick: () => { g.snd.sfx(has(a) ? 'bulb_on' : 'bulb_squeak', { vol: 0.5 }); tell(a, e); } }); e.addEventListener('pick', () => tell(a, e)); bulbs.push(e); (p.rows[r] ??= []).push(e); if (a.id === newest || (!best && !newest)) { best = e; tell(a, e); } } });
  leaf.append(h('span.ink', { html: svg(W, H, wires.join('')) }), ...bulbs, strip, h('div.sum', null, h('b', null, String(achievements.filter(has).length)), ` / ${achievements.length}`)); if (best) { p.first = best; (best as HTMLElement).classList.add('pick'); }
}

// ---------------------------------------------------------------- nights
const GLOW: Record<string, string> = { warm: '#ff9d3c', rose: '#ff5c9b', mint: '#6fd6a0', violet: '#8f6fe0', night: '#5a7be0', gold: '#ffe27a', moon: '#dfe6ff' };
function nightsPage(p: Page): void {
  const { g, leaf } = p, seen = nights.map((_, i) => g.data.nights[i] ?? null), next = seen.findIndex((r) => !r); leaf.append(h('span.ink.wall', { html: svg(W - 40, H - 40, house(W - 40, H - 40)) }));
  nights.forEach((x, n) => { const r = seen[n], lit = !!r, b = h(`button.win1${lit ? '.lit' : ''}`, { 'data-go': lit ? `night.${n}` : undefined, style: `left:${70 + (n % 4) * 388}px;top:${134 + Math.floor(n / 4) * 436}px;--i:${n}`, html: svg(336, 300, windowArt(n, lit, r ? r.bulbs.map((b) => ({ c: GLOW[b.kind] ?? WARM, on: b.on })) : [], n === next)), onclick: () => { if (r) bigNight(p, n, r); else { g.snd.sfx('knock', { vol: 0.5 }); } } }, h('b', null, n ? g.tr(M.night, { n }) : g.tr(M.contFirst)), h('small', null, lit ? g.tr(x.title) : g.tr(M.locked))); leaf.append(b); (p.rows[n >> 2] ??= []).push(b); if (lit) p.first = b; });
}
function bigNight(p: Page, n: number, r: Run): void {
  const { g } = p, saved = g.data.run; g.snd.sfx('window_open'); g.snd.sfx('page'); p.nav.on = false; const w = win(g, { w: 1540, h: saved && !g.paused ? 760 : 680, rot: 0.8, cls: 'tm-bignight', sheet: { seed: 8, torn: 'b', drop: 18 }, dim: 0.72, first: (q) => q.querySelector<HTMLElement>(saved && !g.paused ? '.stay' /* a week lies on the table and would be lost: the careful answer first, as in `ask` */ : '.hot'), onClose: () => { p.nav.on = true; } });
  w.page.append(h('div.pane', { html: svg(336, 300, windowArt(n, true, r.bulbs.map((b) => ({ c: GLOW[b.kind] ?? WARM, on: b.on })), false).replaceAll(`tmW${n}`, `tmX${n}`)) }), h('div.side', null, h('p.no1', null, `${n ? g.tr(M.night, { n }) : g.tr(M.contFirst)}  ·  ${nights[n].clock}`), h('h2', null, lettering(g.tr(nights[n].title), n + 3, 0.7)), h('p.closer', null, ...whole(g.tr(g.paused ? M.playLater : M.nightSub))), saved && !g.paused ? h('p.warn', null, ...whole(glue(getLang(), saved.night ? g.tr(M.over, { n: saved.night }) : '', g.tr(M.overSub)))) : null),
    h('div.row', null, g.paused ? null : btn(g.tr(M.play), () => { g.snd.sfx('ui_ok'); g.snd.sfx('bulb_on'); w.close(); p.leave(); const c = copy(r); c.hand = 0; g.run = c; g.flow((x) => week(x)); }, { seed: 4, fill: PINK, edge: INK, icon: 'moon', go: 'play', cls: 'big' }), btn(g.tr(M.back), () => { g.snd.sfx('ui_back'); w.close(); }, { seed: 6, go: 'back', cls: 'big.stay', key: 'back' })));
}
