import { kiss } from '../../art/cards.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { CREAM, INK, LILAC, PINK, WARM, area, bend, dice, doodle, fill, form, group, line, poly, round, spot, svg, wob, type P2, type P3 } from '../../ui/scrap.ts';
import { whole } from '../../ui/loud.ts';
import type { Line } from '../../ui/strings_ending.ts';
import { bus } from './props.ts';

/**
 * The long paper of the credits: an electricity bill with a small drawing for everybody who used some.
 * It is one drawing as long as the text needs it. Something has eaten a hole into it next to the wardrobe, and you can see the room through the hole.
 */
const L = (p: P3[], c = INK, s = 1): string => line(p, c, s);
const box = (inner: string): string => svg(130, 130, inner);
/** Small drawings, about 130 x 130 each. */
const ICON: Record<string, () => string> = {
  lumi: () => box(group(doodle('moth', '#dfe5c8', 3), 4, 8, 1.2)),
  mouth: () => `<img src="${kiss().toDataURL()}" alt="" style="width:138px;transform:rotate(-14deg)">`,
  // It has seen a lot this week, and it is not going to talk about it.
  lamp: () => box(form([[65, 8], [98, 20], [108, 52], [90, 80], [82, 94], [50, 94], [42, 80], [22, 52], [32, 20]], WARM, 7, 2) + form([[48, 94], [84, 94], [81, 116], [66, 122], [52, 116]], '#8b8299', 5, 3) + spot(50, 50, 5.5, INK) + spot(82, 49, 5.5, INK, 2) + spot(40, 62, 8, '#ff9d72', 3, 0.6) + spot(93, 61, 8, '#ff9d72', 4, 0.6) + L([[55, 67, 3], [66, 66, 5], [78, 67, 3]]) + area([[38, 40], [44, 24], [54, 19], [44, 40]], '#fff6d8')),
  noa: () => box(form([[14, 26], [70, 14], [118, 28], [120, 76], [74, 90], [46, 88], [20, 112], [26, 84], [10, 70]], '#ffd873', 7, 4) + [40, 66, 92].map((x, i) => spot(x, 54 - (i === 1 ? 7 : 0), 7.5, INK, i)).join('')),
  watt: () => box(form([[24, 112], [10, 66], [28, 22], [70, 8], [116, 20], [112, 58], [84, 88], [50, 104]], '#cbb8dc', 7, 5) + spot(82, 40, 17, INK, 2) + spot(85, 37, 7, PINK, 3) + L([[22, 72, 2], [48, 62, 4], [62, 76, 4], [98, 72, 2]], INK, 6) + L([[60, 74, 2], [66, 96, 3.4]], INK, 7) + L([[46, 60, 1], [40, 34, 3.6], [54, 12, 2]], INK, 8) + form([[52, 50], [80, 58], [74, 76], [46, 68]], '#fff3d0', 4, 3, false)),
  // From below, with feeling.
  broom: () => box(L([[28, 124, 13], [62, 66, 14]], INK, 2) + L([[28, 122, 7], [62, 66, 8]], '#c98f52', 2) + form([[52, 52], [84, 72], [108, 34], [70, 12]], '#ffc861', 7, 4, false) + L([[66, 56, 1], [82, 24, 4]], INK, 5) + L([[76, 62, 1], [96, 30, 4]], INK, 6) + L([[24, 22, 2], [44, 34, 7]], PINK, 3) + L([[14, 52, 2], [36, 54, 7]], PINK, 4) + L([[52, 4, 2], [56, 18, 6]], PINK, 5)),
  fridge: () => box(form([[16, 20], [82, 14], [86, 120], [18, 122]], '#cfe3e6', 7, 3, false) + L([[18, 54, 3], [50, 52, 6], [84, 53, 3]], INK, 2) + L([[72, 28, 5], [72, 42, 5]], INK, 4) + form(round(48, 84, 15, 1.1, 9, 3), INK, 3, 5) + spot(48, 91, 8, PINK, 2, 0.7) + spot(34, 64, 4, INK) + spot(61, 63, 4, INK, 2) + L([[102, 62, 3], [104, 24, 5], [122, 30, 6]], INK, 3) + spot(97, 64, 9, INK, 5, 0.8)),
  bus: () => box(group(bus(), -4, 34, 0.18) + `<text x="107" y="52" style="font-family:var(--num)" font-size="26" fill="${PINK}" text-anchor="middle">9</text>` + L([[2, 112, 2], [40, 110, 4], [84, 112, 2]], LILAC, 3)),
  moon: () => box(group(doodle('moon', '#fff6d6', 4), 6, 8, 1.18)),
  pen: () => box(form([[20, 112], [26, 84], [92, 14], [116, 36], [50, 104]], '#ffc861', 7, 2, false) + area([[92, 14], [116, 36], [104, 48], [81, 26]], PINK, false) + L([[80, 27, 3], [104, 49, 4]], INK, 3) + area([[20, 112], [23, 96], [34, 108]], INK, false) + L([[60, 122, 2], [84, 114, 4], [104, 122, 4], [124, 114, 1.5]], INK, 5)),
  brush: () => box(L([[118, 10, 13], [58, 74, 14]], INK, 2) + L([[117, 11, 6], [60, 72, 7]], '#b37a45', 2) + form([[44, 70], [66, 88], [56, 104], [18, 118], [26, 84]], PINK, 7, 4) + L([[52, 66, 7], [72, 86, 8]], '#8b8299', 3) + spot(104, 100, 14, PINK, 6, 0.8) + spot(88, 116, 6, PINK, 7)),
  hum: () => box(L([[34, 100, 4], [36, 26, 7], [98, 10, 10], [100, 84, 6]], INK, 2) + L([[36, 46, 3], [98, 30, 8]], INK, 4) + spot(22, 100, 17, INK, 3, 0.78) + spot(88, 86, 17, INK, 4, 0.78) + L([[112, 40, 2], [122, 30, 5], [118, 18, 2]], PINK, 5)),
  toast: () => box(group(doodle('toast', CREAM, 3), 6, 8, 1.18)),
  plug: () => box(form([[42, 40], [92, 34], [100, 78], [76, 98], [52, 92], [38, 68]], '#4b2a86', 7, 3) + L([[54, 38, 8], [50, 10, 8]], INK, 2) + L([[82, 35, 8], [80, 7, 8]], INK, 3) + L([[54, 36, 3], [51, 14, 3]], '#cbb8dc', 2) + L([[82, 33, 3], [80, 11, 3]], '#cbb8dc', 3)),
  wall: () => box([[8, 70, 52, 26], [62, 72, 54, 24], [22, 98, 52, 24], [76, 98, 46, 26]].map(([x, y, w, hh], i) => form([[x, y], [x + w, y + 1], [x + w - 1, y + hh], [x + 1, y + hh - 1]], i % 2 ? '#a9566d' : '#c26a7d', 5, i, false)).join('') + group(form([[-20, -30], [20, -30], [20, 30], [-20, 30]], CREAM, 6, 3, false) + spot(0, 0, 9, INK), 52, 34, 0.92, -24) + L([[84, 20, 2], [96, 34, 6], [90, 48, 2]], INK, 4) + L([[102, 14, 2], [114, 32, 6], [108, 52, 2]], INK, 5)),
  door: () => box(form([[24, 8], [96, 6], [98, 122], [24, 124]], '#4b2a86', 7, 2, false) + form([[36, 20], [84, 19], [85, 54], [36, 56]], '#33225c', 4, 3, false) + form([[36, 68], [85, 66], [86, 110], [36, 112]], '#33225c', 4, 4, false) + spot(82, 62, 6, WARM, 2) + L([[108, 40, 2], [122, 34, 6]], PINK, 3) + L([[108, 62, 2], [126, 62, 6]], PINK, 4) + L([[108, 84, 2], [122, 90, 6]], PINK, 5)),
  umbrella: () => box(form([[10, 62], [26, 26], [66, 8], [104, 26], [122, 62], [102, 54], [84, 64], [66, 54], [48, 64], [30, 54]], PINK, 7, 3, false) + L([[66, 54, 5], [66, 108, 7], [52, 116, 6], [42, 104, 4]], INK, 4) + L([[66, 12, 1], [48, 60, 3.4]], INK, 5) + L([[66, 12, 1], [84, 60, 3.4]], INK, 6) + spot(24, 90, 5, '#8fa8ff', 2, 1.4) + spot(106, 84, 5, '#8fa8ff', 3, 1.4) + spot(96, 110, 4, '#8fa8ff', 4, 1.4)),
  you: () => box(form(round(65, 66, 50, 0.96, 11, 4), CREAM, 7, 4) + spot(48, 58, 6, INK) + spot(82, 57, 6, INK, 2) + L([[42, 80, 2], [64, 96, 8], [90, 78, 2]], INK, 5) + spot(34, 76, 8, '#ffb3cf', 3, 0.7) + spot(97, 74, 8, '#ffb3cf', 4, 0.7)),
};

export const BILL = 900;
/** Teeth of the edge where the paper was torn off the roll. */
const teeth = (x0: number, x1: number, y: number, up: number, seed: number): P2[] => { const n = Math.round((x1 - x0) / 27) * 2; return Array.from({ length: n + 1 }, (_, i) => [x0 + ((x1 - x0) * i) / n, y + (i % 2 ? up * 15 : 0) + wob(i, seed) * 3] as P2); };
/** Three bites with a moth's patience. */
const bite = (x: number, y: number, r: number, seed: number): P2[] => { const p: P2[] = [], k = 6; for (let i = 0; i < k; i++) { const a = (i / k) * 6.2832; for (let j = 0; j < 5; j++) { const b = a - 1.15 + j * 0.56, q = r * (0.56 + 0.1 * dice(i, seed)); p.push([x + Math.cos(a) * r * 0.62 + Math.cos(b) * q, y + Math.sin(a) * r * 0.58 + Math.sin(b) * q]); } } return p; };

function paper(w: number, hh: number, holes: P2[][]): string {
  const side = (x: number, s: number): P2[] => { const n = Math.round(hh / 60); return Array.from({ length: n + 1 }, (_, i) => [x + bend((i * 60) / 330, s) * 8, 26 + ((hh - 52) * i) / n] as P2); };
  const l = side(24, 3), r = side(w - 30, 9), t = teeth(l[0][0], r[0][0], 26, -1, 4), b = teeth(l[l.length - 1][0], r[r.length - 1][0], hh - 26, 1, 7); const d = poly([...t, ...r, ...[...b].reverse(), ...[...l].reverse()]) + holes.map((x) => poly(x)).join(''); let m = '';
  for (let i = 0; i < hh / 60; i++) { const x = 60 + dice(i, 5) * (w - 130), y = 60 + dice(i, 6) * (hh - 120), a = dice(i, 8) * 3, q = 6 + dice(i, 9) * 14; m += line([[x, y, 0.8], [x + Math.cos(a) * q * 0.5, y + Math.sin(a) * q * 0.5, 1.9], [x + Math.cos(a) * q, y + Math.sin(a) * q, 0.6]], i % 3 ? '#e9d8bd' : '#cdb8cf', i); }
  const edge = (p: P2[], lw: number, s: number): string => line(p.map(([x, y], i) => [x, y, lw * (0.7 + 0.5 * dice(i, s))] as P3), INK, s, 0.4);
  return svg(w, hh, fill(d, INK, 'fill-rule="evenodd" transform="translate(13 17)" opacity=".8"') + fill(d, CREAM, 'fill-rule="evenodd"') + m + edge(l, 6, 2) + edge(r, 9, 3) + edge(t, 4.5, 5) + edge(b, 5.5, 6) + holes.map((x, i) => edge([...x, x[0]], 5, 20 + i)).join(''));
}

export interface Row { id: string; el: HTMLElement; /** Its middle, from the top edge of the paper. */ y: number }
/** Builds the paper with its lines. It has to hang in the document before `rows` can be measured, so `host` comes first. */
export function bill(g: Game, host: HTMLElement, list: readonly Line[], words: Record<string, string>): { el: HTMLElement; rows: Row[]; height: number } {
  const say = (x: NonNullable<Line['text']>): string => g.tr(x, words); let turn = 0; const rows: Row[] = [], inner = h('div.en-lines'), el = h('div.en-bill', { style: { width: `${BILL}px` } }, inner);
  for (const x of list) {
    const id = x.id ?? '', draw = ICON[id], r = wob(++turn, 11) * 0.9; let e: HTMLElement;
    if (x.head) e = h(`div.en-head${id === 'top' ? '.top' : ''}`, null, h('b', null, say(x.head)), x.w ? h('em', null, x.w) : null);
    else if (x.who) e = h('div.en-item', null, h('i.en-ico', { html: draw ? draw() : '', style: { transform: `rotate(${r * 6}deg)` } }), h('div', null, h('p', null, h('b', null, say(x.who)), h('u'), x.w ? h('em', null, x.w) : null), h('span', null, ...whole(x.what ? say(x.what) : ''))));
    else e = h(`div.en-word${id ? '.' + id : ''}`, null, ...whole(say(x.text!)));
    e.style.transform = `rotate(${r * 0.5}deg)`; inner.append(e); rows.push({ id, el: e, y: 0 });
  }
  host.append(el); const height = el.offsetHeight; for (const r of rows) r.y = r.el.offsetTop + r.el.offsetHeight / 2; const hole = rows.find((r) => r.id === 'hole');
  const bites = hole ? [bite(BILL - 104, hole.y - 28, 50, 3), bite(BILL - 70, hole.y + 48, 16, 5), bite(BILL - 112, hole.y + 76, 11, 8)] : []; el.prepend(h('i.en-roll2', { html: paper(BILL, height, bites) }));
  // The cable leaves the bill and goes where it always goes.
  const plug = rows.find((r) => r.id === 'plug'); if (plug) { const y = plug.el.offsetTop + 88; el.append(h('i.en-cable', { style: { top: `${y - 20}px` }, html: svg(260, 330, L([[238, 10, 10], [214, 70, 12], [150, 66, 12], [120, 130, 13], [60, 150, 13], [-10, 250, 13], [-60, 330, 13]], INK, 4) + L([[238, 10, 4], [214, 70, 5], [150, 66, 5], [120, 130, 5], [60, 150, 5], [-10, 250, 5], [-60, 330, 5]], '#7a55c0', 4)) })); }
  return { el, rows, height };
}
/** A kiss across the total. */
export const paid = (): HTMLElement => h('img.en-paid', { src: kiss().toDataURL(), alt: '' });
