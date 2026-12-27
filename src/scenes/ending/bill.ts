import { kiss } from '../../art/cards.ts';
import { h } from '../../engine/dom.ts';
import type { Game } from '../../game.ts';
import { CREAM, INK, bend, dice, fill, ink, line, poly, svg, wob, type P2, type P3 } from '../../ui/scrap.ts';
import { whole } from '../../ui/loud.ts';
import type { Line } from '../../ui/strings_ending.ts';
import { ICON } from './icons.ts';

/**
 * The long paper of the credits: an electricity bill with a small drawing for everybody who used some.
 * It is one drawing as long as the text needs it. Something has eaten a hole into it next to the wardrobe, and you can see the room through the hole.
 */
export const BILL = 900;
/** Teeth of the edge where the paper was torn off the roll. */
const teeth = (x0: number, x1: number, y: number, up: number, seed: number): P2[] => { const n = Math.round((x1 - x0) / 27) * 2; return Array.from({ length: n + 1 }, (_, i) => [x0 + ((x1 - x0) * (i + (i && i < n ? 0.42 * wob(i, seed + 1) : 0))) / n, y + (i % 2 ? up * (9 + 11 * dice(i, seed + 2)) : 0) + wob(i, seed) * 3] as P2); };
/** Three bites with a moth's patience. */
const bite = (x: number, y: number, r: number, seed: number): P2[] => { const p: P2[] = [], k = 6; for (let i = 0; i < k; i++) { const a = (i / k) * 6.2832; for (let j = 0; j < 5; j++) { const b = a - 1.15 + j * 0.56, q = r * (0.56 + 0.1 * dice(i, seed)); p.push([x + Math.cos(a) * r * 0.62 + Math.cos(b) * q, y + Math.sin(a) * r * 0.58 + Math.sin(b) * q]); } } return p; };

function paper(w: number, hh: number, holes: P2[][]): string {
  const side = (x: number, s: number): P2[] => { const n = Math.round(hh / 60); return Array.from({ length: n + 1 }, (_, i) => [x + bend((i * 60) / 330, s) * 8, 26 + ((hh - 52) * i) / n] as P2); };
  const l = side(24, 3), r = side(w - 30, 9), t = teeth(l[0][0], r[0][0], 26, -1, 4), b = teeth(l[l.length - 1][0], r[r.length - 1][0], hh - 26, 1, 7); const d = poly([...t, ...r, ...[...b].reverse(), ...[...l].reverse()]) + holes.map((x) => poly(x)).join(''); let m = '';
  for (let i = 0; i < hh / 60; i++) { const x = 60 + dice(i, 5) * (w - 130), y = 60 + dice(i, 6) * (hh - 120), a = dice(i, 8) * 3, q = 6 + dice(i, 9) * 14; m += line([[x, y, 0.8], [x + Math.cos(a) * q * 0.5, y + Math.sin(a) * q * 0.5, 1.9], [x + Math.cos(a) * q, y + Math.sin(a) * q, 0.6]], i % 3 ? '#e9d8bd' : '#cdb8cf', i); }
  // It comes off a roll and still wants to go back: along the right side it turns away from the light, here more and there less.
  let soft = '', hard = ''; for (let y = 48, i = 0; y < hh - 44; y += 8, i++) { const k = bend(y / 230, 21) + 0.35, l = (14 + 34 * k) * (0.65 + 0.6 * dice(i, 22)), x = w - 31 + bend(y / 330, 9) * 8; if (k > 0.06) soft += ink([[x, y, 4], [x - l * 0.5, y + 1, 3], [x - l, y + 3 * wob(i, 23), 0.6]], i, 0.4, 3); if (k > 0.55 && dice(i, 24) > 0.15) hard += ink([[x, y + 3, 3], [x - l * 0.25, y + 3, 2.2], [x - Math.min(26, l * 0.6), y + 3 + 2 * wob(i, 25), 0.5]], i + 5, 0.4, 3); } m += fill(soft, '#e2ccae') + fill(hard, INK);
  const edge = (p: P2[], lw: number, s: number): string => line(p.map(([x, y], i) => [x, y, lw * (0.7 + 0.5 * dice(i, s))] as P3), INK, s, 0.4);
  return svg(w, hh, fill(d, INK, 'fill-rule="evenodd" transform="translate(13 17)" opacity=".8"') + fill(d, CREAM, 'fill-rule="evenodd"') + m + edge(l, 6, 2) + edge(r, 9, 3) + edge(t, 4.5, 5) + edge(b, 5.5, 6) + holes.map((x, i) => edge([...x, x[0]], 5, 20 + i)).join(''));
}

/** Her mouth, as she leaves it on things. */
const print = (): string => `<img src="${kiss().toDataURL()}" alt="" style="width:138px;left:-4px;top:4px;rotate:-14deg">`;

export interface Row { id: string; el: HTMLElement; /** Its middle, from the top edge of the paper. */ y: number }
/** Builds the paper with its lines. It has to hang in the document before `rows` can be measured, so `host` comes first. */
export function bill(g: Game, host: HTMLElement, list: readonly Line[], words: Record<string, string>): { el: HTMLElement; rows: Row[]; height: number } {
  const say = (x: NonNullable<Line['text']>): string => g.tr(x, words); let turn = 0; const rows: Row[] = [], inner = h('div.en-lines'), el = h('div.en-bill', { style: { width: `${BILL}px` } }, inner);
  for (const x of list) {
    const id = x.id ?? '', draw = id === 'mouth' ? print : ICON[id], r = wob(++turn, 11) * 0.9; let e: HTMLElement;
    if (x.head) e = h(`div.en-head${id === 'top' ? '.top' : ''}`, null, h('b', null, say(x.head)), x.w ? h('em', null, x.w) : null);
    else if (x.who) e = h('div.en-item', null, h('i.en-ico', { html: draw ? draw() : '', style: { transform: `rotate(${r * 6}deg)` } }), h('div', null, h('p', null, h('b', null, say(x.who)), ...(x.w ? [h('u'), h('em', null, x.w)] : [])), h('span', null, ...whole(x.what ? say(x.what) : ''))));
    else e = h(`div.en-word${id ? '.' + id : ''}`, null, ...whole(say(x.text!)));
    e.style.transform = `rotate(${r * 0.5}deg)`; inner.append(e); rows.push({ id, el: e, y: 0 });
  }
  host.append(el); const height = el.offsetHeight; for (const r of rows) r.y = r.el.offsetTop + r.el.offsetHeight / 2; const hole = rows.find((r) => r.id === 'hole');
  const bites = hole ? [bite(BILL - 104, hole.y - 28, 50, 3), bite(BILL - 70, hole.y + 48, 16, 5), bite(BILL - 112, hole.y + 76, 11, 8)] : []; el.prepend(h('i.en-roll2', { html: paper(BILL, height, bites) }));
  // The cable leaves the bill and goes where it always goes.
  const plug = rows.find((r) => r.id === 'plug')?.el; if (plug) { const y = plug.offsetTop + plug.querySelector<HTMLElement>('.en-ico')!.offsetTop + 104, way = (w: number, d = 0): P3[] => [[290 + d, 0 + d, w], [280 + d, 34 + d, w], [238 + d, 50 + d, w], [196 + d, 36 + d, w * 1.05], [156 + d, 60 + d, w * 1.08], [134 + d, 128 + d, w * 1.1], [66 + d, 152 + d, w * 1.1], [-10 + d, 250 + d, w * 1.1], [-60 + d, 330 + d, w * 1.1]]; el.append(h('i.en-cable', { style: { top: `${y}px` }, html: svg(320, 330, line(way(13), INK, 4) + line(way(6.5, -1), '#7a55c0', 4) + line(way(1.6, -3), '#b9a2ea', 4)) })); }
  return { el, rows, height };
}
/** A kiss across the total. */
export const paid = (): HTMLElement => h('img.en-paid', { src: kiss().toDataURL(), alt: '' });
