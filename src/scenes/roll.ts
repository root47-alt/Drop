import type { P2, P3 } from '../art/brush.ts';
import { h } from '../engine/dom.ts';
import { marked, type T } from '../engine/i18n.ts';
import type { Game } from '../game.ts';
import { brushShape, paperShape } from '../ui/ink.ts';
import { caps, loud, whole } from '../ui/loud.ts';
import { Nav, scroller } from '../ui/nav.ts';
import { btn, cap, cutout, doodlePic } from '../ui/parts.ts';
import { INK, PINK, at, doodle, hatch, line, poly, svg, uri, wob } from '../ui/scrawl.ts';
import { M } from '../ui/strings_menu.ts';
import type { Voice } from '../ui/ui.ts';
import { photo } from './photo.ts';

/**
 * "What did she say?" She takes the minutes, on toilet paper: everything that was said tonight, with the voice that said it.
 * Her mouth is a dark brush stroke with lips beside it and may lie. Her hand writes straight on the paper. The game has its white cards, your answers are stuck on.
 * The newest line is just above the roll; pull the paper down for what came before.
 */
type Who = Voice | 'you';
type Slots = Record<string, string | number>;
interface Said { who: Who; /** Kept as it was given and read when it is shown: somebody may have changed the language. */ text: T | string; v?: Slots }
const MOST = 40, WIDE = 1060, SHEET = 540, R = 88;
let said: Said[] = [], older = false;

/** One more line. What the game itself says comes back in every hand: once is enough, at its latest place. */
export function jot(who: Who, text: T | string, v?: Slots): void { const now = marked(text, v), i = said.findIndex((x) => x.who === who && marked(x.text, x.v) === now); if (i >= 0 && (who === 'paper' || i === said.length - 1)) said.splice(i, 1); said.push({ who, text, ...(v ? { v } : {}) }); if (said.length > MOST) { said.shift(); older = true; } }
/** Listens to everything that goes through the interface. Called once. */
export function keepRoll(g: Game): void {
  const u = g.ui, put = u.put.bind(u), choose = u.choose.bind(u), title = u.title.bind(u);
  u.put = (k, text, v) => { put(k, text, v); jot(k, text, v); };
  u.choose = (l, o = {}) => { const p = choose(l, o); if (!o.cls?.includes('side')) void p.then((i) => { const x = l[i]; if (x && !x.html && !x.big) jot('you', x.t); }); return p; };
  /* a new night */ u.title = (clock, name) => { said = []; older = false; return title(clock, name); };
}

/** One sheet of the endless paper: the sides are ink, the pattern is pressed into it, above it is the perforation. */
const tile = (): string => {
  let r = at(poly([[14, 0], [WIDE - 14, 0], [WIDE - 14, SHEET], [14, SHEET]]), '#fffaf4'); for (let y = 30, i = 0; y < SHEET - 10; y += 77, i++) for (let x = 70 + (i % 2) * 60; x < WIDE - 40; x += 120) r += `<g transform="translate(${x - 17} ${y}) scale(.34)" opacity=".5">${doodle(i % 3 ? 'moth' : 'heart', '#dccfe9', 7, i)}</g>`;
  const side = (x: number, s: number): P3[] => Array.from({ length: 9 }, (_, i) => [x + (i % 8 ? wob(i, s) * 2.4 : 0), (i / 8) * SHEET, i % 8 ? 7 + wob(i, s + 1) * 1.6 : 7] as P3); return r + line(side(14, 3), INK, 1, 0.2) + line(side(WIDE - 14, 5), INK, 2, 0.2) + Array.from({ length: 34 }, (_, i) => line([[30 + i * 30, 2, 2], [46 + i * 30, 3, 3.4]], '#b9a9cf', i)).join('');
};
/** Where the last sheet was torn off. */
const torn = (): string => { const p: P2[] = Array.from({ length: 70 }, (_, i) => [14 + (i / 69) * (WIDE - 28), 20 + (i % 2 ? 7 : -5) + wob(i, 4) * 4]); return at(poly([...p, [WIDE - 14, 60], [14, 60]]), '#fffaf4') + line(p.map(([x, y]) => [x, y, 5] as P3), INK, 3) + line([[14, 18, 6], [14, 60, 7]], INK, 4) + line([[WIDE - 14, 18, 6], [WIDE - 14, 60, 7]], INK, 5); };
/** The roll itself, seen a little from the right. */
const roll = (): string => {
  const x0 = 14, x1 = WIDE - 14, y0 = 14, y1 = y0 + R * 2, cy = y0 + R, q = 34, arc = (x: number, a: number, b: number, k = 1): P2[] => Array.from({ length: 17 }, (_, i) => { const t = a + ((b - a) * i) / 16; return [x + Math.cos(t) * q * k, cy + Math.sin(t) * R * k]; }), P = Math.PI;
  const body = [...arc(x0 + 10, -P / 2, -P * 1.5), ...arc(x1, P / 2, -P / 2)], ink = (p: P2[], w: number, s: number): string => line(p.map(([x, y]) => [x, y, w] as P3), INK, s, 0.4); let rings = ''; for (const k of [0.84, 0.68, 0.53]) rings += line(arc(x1, 0, P * 2, k).map(([x, y], i) => [x, y, 2 + (i % 3)] as P3), '#a99bbf', k * 10);
  return at(poly(body), '#fffaf4') + at(poly([[x0 - 14, cy + 44], [x1, cy + 44], ...arc(x1, 0.54, P / 2), [x0 + 10, y1], ...arc(x0 + 10, P / 2, P - 0.54)]), '#d9cfe6') + hatch(x0 + 40, cy + 26, 900, 46, '#b9a9cf', { gap: 23, lean: 0.5, width: 5, seed: 4 }) + hatch(x0 + 2, cy - 50, 46, 100, '#b9a9cf', { gap: 14, lean: 0.2, width: 5, seed: 6 }) + at(poly(arc(x1, 0, P * 2)), '#efe6f5') + rings + at(poly(arc(x1, 0, P * 2, 0.4)), '#c98f52') + at(poly(arc(x1 - 3, 0, P * 2, 0.31)), INK) + ink(arc(x1, 0, P * 2), 7, 2) + ink(arc(x1, 0, P * 2, 0.4), 4, 3) + ink([[x0 + 10, y0], [x1, y0]], 7, 4) + ink([[x0 + 10, y1], [x1, y1]], 10, 5) + ink(arc(x0 + 10, -P / 2, -P * 1.5), 8, 6);
};

export function openRoll(g: Game): Promise<void> {
  return new Promise((over) => {
    const root = h('div.tm.tm-roll'), feed = h('div.rl-feed'), strip = h('div.rl-strip'), perf = [0, 1, 2].map(() => h('i')), core = h('div.rl-core', null, h('span', { html: svg(WIDE + 40, R * 2 + 30, roll()) }), ...perf); let open = true, goal = -1, was = -1, /** Nobody has pulled yet: the newest line stays just above the roll, even if a font or a line break comes late. */ still = true;
    const close = (): void => { if (!open) return; open = false; g.snd.sfx('ui_back'); nav.end(); root.classList.add('out'); setTimeout(() => root.remove(), 240); over(); }, end = btn(g.tr(M.back), close, { seed: 9, go: 'back', cls: 'big.end', run: 0.1, key: 'back' });
    strip.style.backgroundImage = uri(WIDE, SHEET, tile()); strip.append(h('span.rl-torn', { html: svg(WIDE, 60, torn()) }), h('p.rl-head', null, ...whole(g.tr(!said.length ? M.rollNone : older ? M.rollMore : M.rollHead))), ...said.map((s, i) => entry(s, i)));
    // She has stuck a photo of herself on the wall beside it. It looks at the paper.
    const cv = photo(g, { pose: { eyes: 'away', mouth: 'none', ant: 'left', wings: 'fold' }, zoom: 1.95, y: 96, back: [1, 0.24, 0.52] }, 520, 520); cv.style.cssText = 'width:100%;height:100%';
    feed.append(strip); root.append(h('div.tm-dim', { style: '--dim:.7' }), feed, core, h('div.rl-me', null, cutout(cv, 330, 330, 4)), h('div.rl-keys', null, cap('updown')), end); g.ui.root.append(root); scroller(g, feed);
    for (const e of strip.querySelectorAll<HTMLElement>('.rl-mouth p')) e.style.backgroundImage = brushShape(e.offsetWidth, e.offsetHeight, (e.textContent!.length % 7) + 1); for (const e of strip.querySelectorAll<HTMLElement>('.rl-paper, .rl-you')) e.style.backgroundImage = paperShape(e.offsetWidth, e.offsetHeight, (e.textContent!.length % 9) + 1, e.matches('.rl-you') ? '#ffe08a' : undefined);
    const by = (d: number): void => { const top = feed.scrollHeight - feed.clientHeight, from = goal < 0 ? feed.scrollTop : goal, to = Math.max(0, Math.min(top, from + d)); still = false; if (to === from) { strip.animate([{ translate: `0 ${d < 0 ? 14 : -14}px` }, { translate: '0 0' }], { duration: 170, easing: 'ease-out' }); return; } goal = to; g.snd.sfx('page', { vol: 0.22, rate: 1.3 }); };
    const nav = new Nav(g, root, { modal: true, back: close, first: () => end, turn: (d) => by(d * 640), key: (k) => { if (k !== 'up' && k !== 'down') return false; by(k === 'up' ? -210 : 210); return true; } });
    for (const k of ['wheel', 'pointerdown']) feed.addEventListener(k, () => { goal = -1; still = false; }); feed.scrollTop = feed.scrollHeight; if (feed.scrollHeight <= feed.clientHeight + 2) root.querySelector('.rl-keys')!.remove(); let last = performance.now();
    // The roll turns with the paper.
    const step = (now: number): void => {
      if (!root.isConnected) return; const dt = Math.min(0.05, (now - last) / 1000); last = now; if (still) feed.scrollTop = feed.scrollHeight; if (goal >= 0) { const d = goal - feed.scrollTop; if (Math.abs(d) < 1.5) { feed.scrollTop = goal; goal = -1; } else feed.scrollTop += Math.sign(d) * Math.max(1, Math.abs(d) * (1 - Math.exp(-dt * 16))); }
      if (feed.scrollTop !== was) { was = feed.scrollTop; perf.forEach((e, i) => { const a = (((was / R + (i * 2 * Math.PI) / 3) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI), c = Math.cos(a); e.style.transform = `translateY(${14 + R + Math.sin(a) * R}px) scaleY(${Math.max(0.2, c)})`; e.style.opacity = c > 0.08 ? '1' : '0'; }); } requestAnimationFrame(step);
    }; requestAnimationFrame(step); g.snd.sfx('page'); g.snd.sfx('card_place', { rate: 0.7, vol: 0.5, delay: 90 });
  });
}
function entry(s: Said, i: number): HTMLElement {
  const text = s.who === 'you' ? caps(s.text, s.v) : loud(s.text, s.v), lean = `--r:${(wob(i, 5) * 0.8).toFixed(2)}deg`;
  switch (s.who) {
    case 'speech': return h('div.rl-mouth', { style: lean }, doodlePic('lips', 62, PINK, 8, i), h('p', null, ...text));
    case 'writing': return h('p.rl-hand', { style: lean }, ...text);
    case 'tell': return h('p.rl-tale', null, ...text);
    case 'paper': return h('p.rl-paper', { style: lean }, ...text);
    default: return h('p.rl-you', { style: lean }, ...text);
  }
}
