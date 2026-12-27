import { endings } from '../../content/index.ts';
import type { Ending, EndingId } from '../../content/types.ts';
import { h } from '../../engine/dom.ts';
import { inOutCubic, inOutQuad, outBack, outCubic } from '../../engine/ease.ts';
import { getLang, type T } from '../../engine/i18n.ts';
import { words } from '../../engine/words.ts';
import type { Game, SaveData } from '../../game.ts';
import { brushShape, paperShape } from '../../ui/ink.ts';
import { logo } from '../../ui/logo.ts';
import { face, whole } from '../../ui/loud.ts';
import { Nav } from '../../ui/nav.ts';
import { CREAM, INK, LILAC, PINK, WARM, back, data, doodle, group, line, outline, peg, pin, scribble, sheet, sheetBack, stampFrame, svg, swipe, tape, wob, type P3 } from '../../ui/scrap.ts';
import { E } from '../../ui/strings_ending.ts';
import { Live } from '../phone/shell.ts';

/**
 * The end of a week, on paper: the picture unrolls over the room and is pinned up, then it goes to its place among the others.
 * Lumi stays where she is and only the camera steps aside, so whenever she is still in the room she looks at the picture too.
 */
export interface Way { id: string; t: T; sub?: T; /** Leads on: the robot may press it. */ go?: boolean; dark?: boolean }
const PW = 1330, PH = 968, IX = 72, IY = 58, IW = 1186, IH = 667;
export const picture = (id: EndingId): string => `art/end/${id}.webp`;

// ---------------------------------------------------------------- parts of the poster
export const button = (g: Game, w: Way, seed: number, f: (b: HTMLButtonElement) => void): HTMLButtonElement => {
  const b = h(`button.en-btn${w.dark ? '.dark' : ''}`, { onclick: () => f(b) }, h('span.t', null, g.tr(w.t)), w.sub ? h('small', null, g.tr(w.sub)) : null) as HTMLButtonElement; if (w.go) b.dataset.go = w.id; b.dataset.id = w.id; b.dataset.seed = String(seed); return b;
};
/** Shapes are cut to the size of the words, so this runs when the button is in the page. */
export function cut(b: HTMLElement, seed = Number(b.dataset.seed ?? 1)): void { const t = b.querySelector<HTMLElement>('.t'); if (t) { let f = parseFloat(getComputedStyle(t).fontSize); while (t.offsetHeight > f * 2.5 && f > 46) t.style.fontSize = `${(f -= 3)}px`; } b.style.backgroundImage = b.classList.contains('dark') ? brushShape(b.offsetWidth, b.offsetHeight, seed, INK, PINK) : paperShape(b.offsetWidth, b.offsetHeight, seed); }
/** Makes the words fit: starts big and steps down. */
export function fit(e: HTMLElement, width: number, from: number, least = 60): void { let s = from; e.style.fontSize = `${s}px`; while (e.scrollWidth > width && s > least) e.style.fontSize = `${(s -= 3)}px`; }
const frame = (w: number, hh: number, seed = 3, lw = 7): string => outline([[6, 7], [w - 7, 5], [w - 5, hh - 7], [7, hh - 5]], lw, INK, seed, false);
const art = (cls: string, s: string): HTMLElement => h(cls, { html: s });
/** A moth that has found the poster. */
export const sitter = (): HTMLElement => h('div.en-moth', null, h('i.l'), h('i.r'), h('i.m'));

/** "Ending 10 of 14", and how big it may be: the tape is as long in every language. */
function count(g: Game, e: Ending): { s: string; px: number } { const s = g.tr(E.no, { n: e.n, m: endings.length }), x = document.createElement('canvas').getContext('2d')!; x.font = `400 48px ${face('num')}`; return { s, px: Math.min(48, Math.floor((48 * 326) / x.measureText(s).width)) }; }
function sheetOf(g: Game, e: Ending, fresh: boolean): HTMLElement {
  const name = h('div.en-name', null, h('span', null, g.tr(e.name))), tab = count(g, e), no = art('div.en-no', svg(400, 88, tape(400, 88, e.n)) + `<b style="font-size:${tab.px}px">${tab.s}</b>`);
  return h('div.en-poster', { style: { width: `${PW}px`, height: `${PH}px` } }, art('div.en-paper', svg(PW, PH, sheet(PW, PH, { seed: e.n + 2, torn: e.n % 2 ? 'b' : 'br', line: 6, drop: 16 }))),
    h('div.en-pic', { style: { left: `${IX}px`, top: `${IY}px`, width: `${IW}px`, height: `${IH}px` } }, h('img', { src: picture(e.id), alt: '', draggable: false }), art('i', svg(IW, IH, frame(IW, IH, e.n)))),
    name, h('div.en-closer', null, h('span', null, ...whole(g.tr(e.closer)))), art('div.en-logo', logo({ width: 236, lit: e.id !== 'lightsout' && e.id !== 'oldmaids' })), no,
    art('div.en-pin', svg(64, 64, pin(PINK, e.n))), fresh ? h('div.en-new', { style: { backgroundImage: sheetBack(300, 172, { seed: 4, line: 4, drop: 7 }) } }, art('i', svg(300, 172, group(stampFrame(250, 118), 24, 24))), h('b', null, g.tr(E.fresh))) : null);
}

/** Words that are written now and once more after every change of language, as long as the thing hangs there. */
const speaks = (el: HTMLElement): { do: (f: () => void) => void; end: () => void } => { const l = new Live(); return { do: (f) => l.do(() => { if (el.isConnected) f(); else l.end(); }), end: () => l.end() }; };

/** Shows the picture of an ending, then the wall with all of them. Resolves with the button that was pressed. */
export async function hang(g: Game, e: Ending, o: { fresh?: boolean; ways?: Way[]; wall?: boolean; /** Out of the album: Esc and "back" lead there. */ again?: boolean } = {}): Promise<string> {
  const fresh = !!o.fresh, ways = o.ways ?? [{ id: 'on', t: E.cont, go: true, dark: true }], w = g.world; g.ui.hush(); g.spot = ''; w.look(-640, ways.length > 1 ? 40 : -26, ways.length > 1 ? 1.03 : 1); /* with three buttons she peeks over the top one */ w.lumi.gaze = { x: -0.9, y: 0.1 };
  const wash = art('div.en-wash', svg(1650, 1290, swipe(1650, 1290, 4))); const P = sheetOf(g, e, fresh), roll = h('div.en-roll', { style: { backgroundImage: back(PW + 40, 92, sheet(PW + 40, 92, { seed: 9, line: 5, drop: 12, flecks: 0 }) + line([[30, 62, 2], [PW / 2, 66, 9], [PW, 60, 2]] as P3[], '#dcc9b0', 3)) } });
  const side = h('div.en-side'), root = h('div.en-wall', null, wash, P, roll, side); let res!: (id: string) => void; const pressed = new Promise<string>((r) => { res = r; }); let made: Promise<Blob | null> | null = null, busy = false;
  const save = async (b: HTMLButtonElement): Promise<void> => { if (busy) return; busy = true; const say = (t: T): void => { b.querySelector('.t')!.textContent = g.tr(t); }; say(E.saving); const ok = await keep(g, e, made ?? compose(g, e)); say(ok ? E.saved : E.failed); if (ok) g.snd.sfx('t_photo'); busy = false; setTimeout(() => { if (b.isConnected && !busy) say(E.save); }, 2600); };
  const btns = ways.map((x, i) => button(g, x, i + 2, () => { g.snd.sfx('ui_ok'); res(x.id); })); const camera = button(g, { id: 'save', t: E.save }, 5, (b) => void save(b)); camera.prepend(art('i.pic', svg(100, 100, doodle('camera', CREAM, 2)))); camera.classList.add('save'); side.append(camera, ...btns); g.ui.layer.append(root); 
  const name = P.querySelector<HTMLElement>('.en-name')!, word = name.firstElementChild as HTMLElement, last = P.querySelector<HTMLElement>('.en-closer')!, live = speaks(root); // the menu can be opened here, and the language changed in it
  live.do(() => { word.textContent = g.tr(e.name); name.style.width = ''; fit(word, PW - 190, 134); name.style.width = `${word.offsetWidth + 130}px`; name.style.backgroundImage = brushShape(word.offsetWidth + 130, 168, e.n % 7 + 1, INK, PINK); last.textContent = g.tr(e.closer); last.style.fontSize = ''; for (let f = 43; last.scrollHeight > last.clientHeight && f > 36; f--) last.style.fontSize = `${f}px`; P.querySelector('.en-no b')!.textContent = g.tr(E.no, { n: e.n, m: endings.length }); const nu = P.querySelector<HTMLElement>('.en-new b'); if (nu) { nu.textContent = g.tr(E.fresh); for (let f = 76; f > 44; f -= 2) { nu.style.fontSize = `${f}px`; if (nu.offsetWidth < 184) break; } } });
  live.do(() => { [...btns, camera].forEach((b, i) => { const x = ways[i]; b.querySelector('.t')!.textContent = g.tr(x ? x.t : E.save); if (x?.sub) b.querySelector('small')!.textContent = g.tr(x.sub); (b.querySelector('.t') as HTMLElement).style.fontSize = ''; cut(b); }); });
  // Paper first, then the pins, then the words. A tap finishes all of it.
  for (const q of P.querySelectorAll<HTMLElement>('.en-new, .en-no')) q.dataset.clear = q.classList.contains('en-new') ? '2' : '1'; const steps = [...P.querySelectorAll<HTMLElement>('.en-name, .en-closer, .en-logo, .en-new, .en-pin, .en-no')]; for (const s of [...steps, ...side.children] as HTMLElement[]) s.classList.add('wait'); const hurry = g.listen({ down: () => { g.dir.rush(); return true; }, key: (k) => { if (k !== 'ok' && k !== 'skip') return false; g.dir.rush(); return true; } });
  const on = (sel: string, from: Keyframe, ms = 260): void => { for (const x of root.querySelectorAll<HTMLElement>(sel)) { x.classList.remove('wait'); x.animate([from, {}], { duration: ms, easing: 'cubic-bezier(.2,1.7,.4,1)' }); } };
  P.style.clipPath = 'inset(-60px -60px 100% -60px)'; await g.dir.tween(300, (k) => { wash.style.transform = `translateX(${(k - 1) * 2000}px) rotate(-2deg)`; }, outCubic); g.snd.sfx('poster');
  await g.dir.tween(620, (k) => { P.style.clipPath = `inset(-60px -60px ${100 * (1 - k)}% -60px)`; roll.style.transform = `translateY(${k * (PH - 40)}px) scaleY(${1 - k * 0.72})`; }, inOutCubic); roll.remove(); P.style.clipPath = ''; void g.dir.tween(420, (k) => { P.style.transform = `rotate(${-1.7 + (1 - k) * 2.6}deg)`; }, outBack);
  on('.en-no', { transform: 'translate(-90px, -60px) rotate(-22deg)', opacity: '0' }); g.snd.sfx('card_place'); await g.wait(110); on('.en-pin', { transform: 'translateY(-70px) scale(1.8)', opacity: '0' }, 200); g.snd.sfx('press'); await g.wait(200); on('.en-name', { transform: 'translate(-60px, 10px) rotate(-7deg) scale(1.25)', opacity: '0' }); w.shake(0.12); await g.wait(260); on('.en-closer', { transform: 'translateY(20px)', opacity: '0' }, 300); on('.en-logo', { transform: 'scale(.6)', opacity: '0' }, 300); await g.wait(fresh ? 420 : 200);
  g.unlock('end.' + e.id); if (fresh) { on('.en-new', { transform: 'rotate(24deg) scale(2.6)', opacity: '0' }, 190); await g.wait(110); g.snd.sfx('stamp'); w.shake(0.3); await g.wait(220); }
  on('.en-side > *', { transform: 'translateX(420px)' }, 320); g.dir.hold(); hurry(); P.append(sitter()); if (!g.robot) live.do(() => { made = compose(g, e).catch(() => null); });
  const nav = new Nav(g, root, { first: () => btns[0], ...(o.again ? { back: () => res('on'), key: (k) => k === 'menu' && (res('on'), true) } : {}) }); g.spot = 'poster'; const id = await pressed; g.spot = ''; live.end(); w.lumi.gaze = null;
  if (o.wall !== false && id === 'on') { nav.end(); side.remove(); await gallery(g, root, P, e); } else { nav.end(); await g.dir.tween(260, (k) => { root.style.opacity = String(1 - k); P.style.transform = `translateY(${k * 90}px) rotate(${-1.7 - 5 * k}deg)`; }, inOutQuad); }
  root.remove(); w.look(0, 0, 1); return id;
}

// ---------------------------------------------------------------- all of them
/** The order in which hints are given: the ones that a normal next week can reach come first. */
const NEXT: readonly EndingId[] = ['moonrise', 'winner', 'onemore', 'lightsout', 'goodnight', 'sleep', 'threadbare', 'window', 'wrapped', 'stairs', 'specimen', 'bzzt', 'oldmaids'];
/** A missing ending to point at: one that can be reached now, and the one that was shown least often. */
export function nextHint(d: Pick<SaveData, 'endings' | 'n'>): Ending | null {
  const list = NEXT.filter((x) => !d.endings.includes(x)); if (d.endings.includes('moonrise') && !d.endings.includes('knock')) list.unshift('knock'); if (!list.length) return endings.find((x) => !d.endings.includes(x.id)) ?? null;
  const seen = (x: EndingId): number => d.n['hint.' + x] ?? 0, least = Math.min(...list.map(seen)); return endings.find((x) => x.id === list.find((y) => seen(y) === least))!;
}
const CW = 236, CH = 158; const slot = (i: number): { x: number; y: number; r: number } => { const k = i % 7, row = Math.floor(i / 7); return { x: 74 + k * 256, y: 250 + row * 262 + Math.sin((k / 6) * Math.PI) * 24, r: [-3, 2, -1.5, 3, -2.5, 1.5, -3.5][(k + row * 3) % 7] }; };
/** A small print on the line. Missing ones are a pencil frame with a number. */
function print(e: Ending, has: boolean): HTMLElement {
  const box = h(`${has ? 'button' : 'div'}.en-print${has ? '' : '.en-none'}`), s = slot(e.n - 1); box.style.left = `${s.x}px`; box.style.top = `${s.y}px`; box.style.setProperty('--r', `${s.r}deg`);
  if (has) box.append(art('i.bg', svg(CW, CH, sheet(CW, CH, { seed: e.n, line: 4, drop: 8, flecks: 0 }))), h('img', { src: picture(e.id), alt: '', draggable: false }), art('i.bg', svg(CW, CH, group(frame(CW - 32, CH - 34, e.n, 4), 15, 13)))); else box.append(art('i.bg', svg(CW, CH, outline([[14, 13], [CW - 14, 11], [CW - 13, CH - 14], [13, CH - 12]], 3.4, LILAC, e.n, false) + group(scribble(CW - 60, CH - 60, '#5d4a86', { seed: e.n, width: 3 }), 30, 30))), h('b', null, String(e.n)));
  box.append(art('i.en-peg', svg(60, 120, peg(e.n)))); return box;
}
async function gallery(g: Game, root: HTMLElement, P: HTMLElement, e: Ending): Promise<void> {
  const have = g.data.endings.filter((x) => endings.some((y) => y.id === x)).length, left = endings.length - have, hint = nextHint(g.data), s = slot(e.n - 1); const cord = (y: number, k: number): string => { const p = (d: number, a: number, b: number): P3[] => [[-20, y - 34 + d, a], [480, y + 12 + d, b], [960, y + 26 + d, a], [1440, y + 10 + d, b], [1940, y - 40 + d, a]]; let twist = ''; for (let i = 0; i < 74; i++) { const x = i * 26 + 9 * wob(i, k), u = x / 960 - 1, yy = y + 26 - 63 * u * u; twist += line([[x - 5, yy + 4, 0.8], [x + 1, yy, 2.6], [x + 6, yy - 4, 0.8]] as P3[], INK, i); } return line(p(3, 10, 12), INK, k) + line(p(0, 5, 6.5), '#6d55a6', k) + line(p(-1.5, 0.8, 2), '#a994dc', k + 1) + twist; };
  const lines = art('div.en-cords', svg(1920, 700, cord(274, 3) + cord(536, 8))), prints = endings.map((x) => print(x, g.data.endings.includes(x.id))), name = h('div.en-cap'), head = h('div.en-count');
  const note = h('div.en-hint'); let res!: () => void; const pressed = new Promise<void>((r) => { res = r; }); const go = button(g, { id: 'wall', t: E.cont, go: true, dark: true }, 3, () => { g.snd.sfx('ui_ok'); res(); }); go.classList.add('en-last'); const wall = h('div.en-gallery', null, lines, ...prints, head, name, note, go); head.dataset.clear = '1'; name.dataset.clear = '2'; root.insertBefore(wall, P); let shown = e; const live = speaks(wall);
  live.do(() => { head.replaceChildren(h('b', null, g.tr(E.of, { n: have, m: endings.length })), h('span', null, left ? (left === 1 ? g.tr(E.missing1) : g.tr(E.missing, { n: left })) : g.tr(E.all))); name.textContent = g.tr(shown.name); note.replaceChildren(h('b', null, hint ? g.tr(E.hint, { n: hint.n }) : ''), h('span', null, ...whole(g.tr(hint ? hint.hint : E.noHint)))); note.style.backgroundImage = sheetBack(note.offsetWidth, note.offsetHeight, { seed: 6, fill: '#ffe08a', torn: 'b', drop: 9 }); const t = go.querySelector<HTMLElement>('.t')!; t.textContent = g.tr(E.cont); t.style.fontSize = ''; cut(go); });
  if (hint) { g.data.n['hint.' + hint.id] = (g.data.n['hint.' + hint.id] ?? 0) + 1; g.store(); const q = slot(hint.n - 1), x0 = 470, x1 = q.x + CW / 2, y1 = q.y + CH + 26, dx = Math.sign(x1 - 700) || 1; wall.append(art('div.en-arrow', svg(1920, 1080, line([[Math.min(1180, Math.max(x0, x1 - dx * 190)), 812, 3], [x1 - dx * 60, 812 - (812 - y1) * 0.42, 6], [x1, y1, 7]] as P3[], WARM, 5) + line([[x1 - 26, y1 + 30, 2], [x1, y1 - 4, 8], [x1 + 27, y1 + 26, 2]] as P3[], WARM, 6)))); }
  // The big one becomes the small one.
  const mine = prints[e.n - 1], wash = root.querySelector<HTMLElement>('.en-wash')!; mine.style.opacity = '0'; wall.style.opacity = '0'; g.world.look(0, 0, 1); g.snd.sfx('page'); const k0 = CW / PW, x0 = 70, y0 = 50; P.style.transformOrigin = '0 0'; const hurry = g.listen({ down: () => { g.dir.rush(); return true; }, key: (k) => { if (k !== 'ok') return false; g.dir.rush(); return true; } });
  await g.dir.tween(560, (k) => { const z = 1 + (k0 - 1) * k; P.style.transform = `translate(${(s.x - x0) * k}px, ${(s.y - y0) * k + Math.sin(k * Math.PI) * 60}px) rotate(${-1.7 + (s.r + 1.7) * k}deg) scale(${z})`; wall.style.opacity = String(Math.min(1, k * 1.8)); wash.style.transform = `translateX(${k * 200}px) rotate(-2deg) scale(${1 + k * 0.9})`; }, inOutCubic); P.remove(); mine.style.opacity = ''; mine.classList.add('new'); g.snd.sfx('card_place'); g.dir.hold(); hurry();
  for (const p of prints) p.addEventListener('pick', () => { shown = endings[prints.indexOf(p)]; name.textContent = g.tr(shown.name); }); for (const p of prints) p.addEventListener('click', () => { p.dispatchEvent(new CustomEvent('pick')); g.snd.sfx('card_hover'); p.animate([{ transform: 'rotate(var(--r)) scale(1)' }, { transform: 'rotate(4deg) scale(1.12)' }, { transform: 'rotate(var(--r)) scale(1)' }], { duration: 300 }); });
  const nav = new Nav(g, wall, { first: () => go }); g.spot = 'wall'; await pressed; g.spot = ''; live.end(); nav.end(); await g.dir.tween(240, (k) => { root.style.opacity = String(1 - k); }, inOutQuad);
}

// ---------------------------------------------------------------- a picture to keep
const load = (src: string): Promise<HTMLImageElement | null> => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
/** The same poster as a 1920 x 1080 picture: the painting over the whole sheet, a torn strip with the words. */
export async function draw(g: Game, e: Ending): Promise<HTMLCanvasElement> {
  const W = 1920, H = 1080, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d')!; const strip = 292, name = g.tr(e.name); const [pic, paper, tab, mark] = await Promise.all([load(picture(e.id)), load(data(svg(W + 120, strip + 80, sheet(W + 120, strip + 80, { seed: e.n + 5, torn: 't', line: 7, drop: 0 })))), load(data(svg(420, 96, tape(420, 96, e.n)))), load(data(logo({ width: 1000, lit: true })))]);
  x.fillStyle = '#1a1033'; x.fillRect(0, 0, W, H); if (pic) { const k = Math.max(W / pic.width, (H - strip + 60) / pic.height), w = pic.width * k, h2 = pic.height * k; x.drawImage(pic, (W - w) / 2, Math.min(0, (H - strip + 60 - h2) / 2), w, h2); }
  if (paper) x.drawImage(paper, -60, H - strip); x.textBaseline = 'alphabetic'; let size = 148; const font = (s: number): string => `700 ${s}px ${face('title')}`; x.font = font(size); while (x.measureText(name).width > 1500 && size > 70) x.font = font((size -= 4)); const nw = x.measureText(name).width; const b = await load(brushShape(Math.round(nw + 150), 186, e.n % 7 + 1, INK, PINK).slice(5, -2));
  x.save(); x.translate(70, H - strip + 60); x.rotate(-0.03); if (b) x.drawImage(b, -14, -130, nw + 150, 186); x.fillStyle = CREAM; x.fillText(name, 52, size * 0.3 - 40 + 18); x.restore();
  x.fillStyle = '#17101f'; let fs = 50; const text = g.tr(e.closer), rows = (s: number): string[] => { x.font = `400 ${s}px ${face('body')}`; const out: string[] = []; let row = ''; for (const wd of words(text, getLang())) { if (!wd.space && row.trim() && x.measureText(row + wd.s).width > 1370) { out.push(row.trim()); row = wd.s; } else if (row || !wd.space) row += wd.s; } out.push(row.trim()); return out; }; let R = rows(fs); while (R.length > 2 && fs > 38) R = rows((fs -= 2)); R.forEach((r, i) => x.fillText(r, 108, H - 100 + (i - (R.length - 1) / 2) * fs * 1.2 + 14));
  if (mark) { const lw = 340, lh = (lw * mark.height) / mark.width; x.drawImage(mark, W - lw - 44, H - lh - 28, lw, lh); } x.save(); x.translate(250, 74); x.rotate(-0.05); if (tab) x.drawImage(tab, -210, -48); x.fillStyle = '#17101f'; const no = count(g, e); x.font = `400 ${no.px + 2}px ${face('num')}`; x.textAlign = 'center'; x.fillText(no.s, 0, 17); x.restore(); return c;
}
const compose = async (g: Game, e: Ending): Promise<Blob | null> => { const c = await draw(g, e); return new Promise((r) => c.toBlob(r, 'image/png')); };
/** Gives the picture to the person: the share sheet on a phone, a download everywhere else. */
async function keep(g: Game, e: Ending, ready: Promise<Blob | null>): Promise<boolean> {
  const b = await ready; if (!b) return false; if (g.robot || g.q.has('monkey')) return true; const name = `moth-girl-blackout-${String(e.n).padStart(2, '0')}-${e.id}.png`, file = new File([b], name, { type: 'image/png' });
  if (g.input.mode === 'touch' && navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); return true; } catch (x) { if ((x as Error).name === 'AbortError') return false; } }
  const a = h('a', { href: URL.createObjectURL(b), download: name }) as HTMLAnchorElement; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 8000); return true;
}
