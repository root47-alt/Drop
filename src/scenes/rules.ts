import { iconUrl, type Icon } from '../art/icons.ts';
import { h } from '../engine/dom.ts';
import type { Game } from '../game.ts';
import { hiddenBy, lights } from '../game/run.ts';
import type { P3 } from '../art/brush.ts';
import { backArt, btn, cutout, doodlePic, keyed, lettering, win } from '../ui/parts.ts';
import { INK, PINK, line, spot, svg, swash, wob } from '../ui/scrawl.ts';
import { M } from '../ui/strings_menu.ts';
import { photo } from './photo.ts';

/**
 * The rules on two pages of her notebook. Page one, in the middle: the one thing that matters, which part of her points where.
 * Left: how a hand goes. Right: how light changes her. Page two, the small print: lies that are found out, bluffing, and what is at stake.
 * What has not come up yet is only hinted at. Every sentence has to agree with TEACH in strings.ts and with src/game/talk.ts.
 */
export function openRules(g: Game): Promise<void> {
  const r = g.run, late = !!r && (r.endless || r.again || r.night >= 4), now = r ? lights(r) : -1, w = win(g, { w: 1800, h: 1036, y: 22, rot: 0.5, cls: 'tm-rules', tape: false, sheet: { seed: 24, grid: 48, ear: 'tr' }, first: (p) => p.querySelector<HTMLElement>('.end') });
  const p = (text: string, x: number, y: number, wd: number, cls = ''): HTMLElement => h(`p${cls ? '.' + cls : ''}`, { style: `left:${x}px;top:${y}px;width:${wd}px` }, keyed(text)); const card = (k: string, x: number, y: number, r0: number, wd = 128): HTMLElement => h('i.card', { style: `left:${x}px;top:${y}px;width:${wd}px;height:${wd * 1.4}px;transform:rotate(${r0}deg);background-image:${(g.world.art.urls as Record<string, string>)[k]}` });
  const back = (x: number, y: number, r0: number, wd = 104): HTMLElement => h('i.card', { style: `left:${x}px;top:${y}px;width:${wd}px;height:${wd * 1.4}px;transform:rotate(${r0}deg)`, html: svg(wd, wd * 1.4, backArt(wd, wd * 1.4, Math.abs(r0) + 1)) }); const icon = (k: Icon, x: number, y: number, s: number, r0 = 0, bg?: string): HTMLElement => h('i.icon', { style: `left:${x}px;top:${y}px;width:${s}px;height:${s}px;transform:rotate(${r0}deg);background-image:${iconUrl(k, 160, bg)}` });
  const arrow = (q: P3[], c: string, sd = 1): string => { const n = q.length, [x, y] = q[n - 1], a = Math.atan2(y - q[n - 2][1], x - q[n - 2][0]), z = (d: number, l: number, t: number): P3 => [x + Math.cos(a + d) * l, y + Math.sin(a + d) * l, t]; return line(q, c, sd) + line([z(2.55, 38, 2), z(2.75, 18, 7), [x, y, 8]], c, sd + 1) + line([z(-2.5, 40, 2), z(-2.7, 19, 7), [x, y, 8]], c, sd + 2); };
  const ink = (inner: string): HTMLElement => h('span.ink', { html: svg(1800, 1036, inner) });
  // Her face is a cut-out, glued into the middle of the page.
  const face = photo(g, { pose: { eyes: 'sly', mouth: 'grin', ant: 'twitch', wings: 'open' }, drawn: r && r.night >= 3 ? g.world.lumi.drawn : null, zoom: 1.5, y: 46, back: [1, 0.24, 0.52] }, 1000, 820), hide = photo(g, { pose: { eyes: 'wide', mouth: 'none', ant: 'up', wings: 'fold' }, zoom: 1.95, y: 96, back: [0.3, 0.17, 0.52] }, 520, 440);
  const row = (k: number, y: number, a: string, b: string, masks: number, on: boolean): HTMLElement => h(`div.lamp${on ? '.now' : ''}`, { style: `top:${y}px` }, h('span.bul', { html: svg(204, 62, Array.from({ length: k }, (_, i) => { const [x, z] = k > 5 ? [18 + (i % 4) * 38 + wob(i, 3) * 2, 16 + Math.floor(i / 4) * 31] : [17 + i * (k > 3 ? 31.5 : 38), 31 + wob(i, 5) * 3]; return spot(x, z, 14.5, INK, i) + spot(x, z - 0.6, 10.6, '#ffc861', i + 2) + spot(x + 4, z + 4, 4.6, '#f2992c', i + 4) + spot(x - 3, z - 4, 3.2, '#fff', i); }).join('')) }), h('span.much', null, a), h('span.who', null, ...Array.from({ length: masks }, (_, i) => h('i.icon', { style: `position:static;width:48px;height:48px;margin-right:${i < masks - 1 ? -14 : 6}px;background-image:${iconUrl('mask')}` })), b));
  const covered = !!r && hiddenBy(r).length > 0, one = h('div.pg', null, h('h1', null, lettering(g.tr(M.rules), 4), doodlePic('cards', 92, PINK, 6, 3, 'd1')),
    // ---- left: a hand
    back(96, 196, -13), back(150, 184, -2), back(204, 194, 10), ink(arrow([[322, 262, 3], [366, 236, 8], [410, 250, 7]], PINK, 3)), card('cake', 430, 186, -9, 108), card('cake', 492, 196, 8, 108), p(g.tr(M.rPairs), 96, 350, 520),
    card('blackout', 92, 496, -7, 132), ink(line([[70, 690, 2], [150, 706, 9], [248, 688, 3]], PINK, 5) + line([[92, 710, 2], [160, 720, 6], [226, 706, 2]], PINK, 6)), p(g.tr(M.rBlackout), 254, 496, 356),
    ink(line([[84, 776, 3], [210, 796, 5], [350, 790, 5], [500, 768, 3]], INK, 8)), ...[0, 1, 2, 3].map((i) => h('i.icon', { style: `left:${104 + i * 104}px;top:${[768, 780, 778, 764][i]}px;width:96px;height:96px;transform:rotate(${[6, -4, 3, -9][i]}deg)`, html: `<svg viewBox="-6 -6 112 112" width="96" height="96">${spot(50, 36, 31, i === 3 ? '#4a3d66' : '#ffd05f', i)}<g>${bulbLine(i === 3)}</g>${i === 3 ? `<g transform="translate(28 14) scale(.5) rotate(-12)">${lipsMark()}</g>` : ''}</svg>` })), p(g.tr(M.rLose), 96, 866, 520),
    // ---- middle: the one thing that matters
    h('div.face', null, cutout(face, 500, 410, 6)), ink(arrow([[920, 268, 5], [842, 304, 11], [766, 372, 12], [740, 486, 8]], '#d9155a', 2) + arrow([[1044, 226, 5], [1140, 270, 11], [1162, 380, 12], [1108, 486, 8]], '#1d7a4a', 7)),
    card('teacup', 676, 500, -8, 140), icon('mouth', 768, 486, 78, 12, '#ffd0e0'), card('blackout', 1010, 500, 7, 140), icon('eyes', 990, 486, 78, -10, '#d8cdf5'), p(g.tr(M.rActing), 640, 716, 292, 'mid'), p(g.tr(M.rReal), 960, 716, 274, 'mid'), h('div.lipnote', null, p(g.tr(late ? M.rMouth4 : M.rMouth), 0, 0, 600)),
    // ---- right: light
    p(g.tr(M.rLight) + (covered ? ' ' + g.tr(M.rCovered) : ''), 1278, covered ? 46 : 92, covered ? 420 : 400), row(3, 188, g.tr(M.r13), g.tr(M.r0p), 0, now > 0 && now < 4), row(5, 266, g.tr(M.r45), g.tr(M.r1p), 1, now === 4 || now === 5), row(8, 344, g.tr(M.r68), g.tr(M.r2p), 2, now > 5),
    h('div.hide', null, cutout(hide, 260, 220, 11), back(50, 104, -9, 86), back(130, 100, 8, 86)), p(g.tr(M.rLast), 1512, 456, 256), h('i.icon', { style: 'left:1262px;top:700px;width:150px;height:150px;transform:rotate(-14deg)', html: `<svg viewBox="-6 -6 112 112" width="150" height="150"><circle cx="50" cy="36" r="46" fill="#ffc861" opacity=".28"/>${spot(50, 36, 31, '#ffd05f', 2)}${bulbLine(false)}</svg>` }), doodlePic('heart', 62, PINK, 9, 2, 'give'), p(g.tr(M.rGive), 1438, 688, 318));
  // ================================================================ page two
  const far = !r ? 9 : r.endless || r.again || g.data.endings.length ? 9 : r.night, later = (n: number, text: string): string => (far >= n ? text : g.tr(M.rLater)), coin = (x: number, y: number, s: number): HTMLElement => icon('dust', x, y, s, 8, '#ffd36b'), hand = h('img.icon', { src: 'art/cards/finger.webp', alt: '', style: 'left:852px;top:52px;width:112px;height:auto;transform:rotate(-7deg)' });
  const two = h('div.pg.off', null, h('h1', null, lettering(g.tr(M.rMore), 6), doodlePic('eye', 92, PINK, 6, 3, 'd1')),
    // ---- left: lies that are found out
    card('teacup', 104, 190, -7, 104), icon('wings', 174, 178, 74, 9, '#f9e3b0'), ink(arrow([[262, 266, 3], [312, 238, 8], [366, 252, 7]], PINK, 3)), coin(392, 196, 104), h('b.plus', { style: 'left:498px;top:204px' }, '+1'), p(g.tr(M.rCalled), 96, 350, 520),
    icon('wings', 108, 520, 92, -6, '#f9e3b0'), ink(line([[214, 566, 3], [262, 556, 7], [306, 566, 6]], '#1d7a4a', 4) + arrow([[214, 566, 3], [268, 556, 8], [322, 564, 7]], '#d9155a', 5)), icon('mask', 226, 492, 74, 4), icon('eyes', 340, 520, 92, 7, '#d8cdf5'), icon('antennae', 446, 522, 92, -5, '#cdeed8'), p(g.tr(M.rMoves), 96, 630, 520),
    back(100, 852, -15, 84), back(142, 842, -2, 84), back(184, 850, 12, 84), p(g.tr(M.rShuffle), 306, 838, 330),
    // ---- middle: the Blackout is yours
    card('bell', 690, 262, -10, 138), card('spool', 1000, 262, 10, 138), card('blackout', 846, 206, 1, 142), hand, ink(line([[700, 476, 3], [930, 492, 8], [1140, 470, 3]], INK, 5)), p(g.tr(M.rLift), 676, 510, 490, 'mid'),
    p(later(4, g.tr(M.rHold)), 676, 690, 490, 'mid'), p(far >= 4 ? g.tr(M.rLearns) : '', 676, 868, 490, 'mid'),
    // ---- right: what it costs and what it pays
    ...[0, 1, 2, 3].map((i) => h('i.icon', { style: `left:${1262 + i * 112}px;top:${[74, 86, 84, 70][i]}px;width:96px;height:96px;transform:rotate(${[6, -4, 3, -9][i]}deg)`, html: `<svg viewBox="-6 -6 112 112" width="96" height="96">${spot(50, 36, 31, '#ffd05f', i)}<g>${bulbLine(false)}</g>${i > 1 ? `<g transform="translate(24 12) scale(.56) rotate(-12)">${lipsMark()}</g>` : ''}</svg>` })), ink(line([[1240, 82, 3], [1380, 102, 5], [1540, 98, 5], [1700, 74, 3]], INK, 8)), p(g.tr(M.rKiss), 1250, 186, 480),
    p(later(3, g.tr(M.rDouble)), 1250, 288, 480), icon('question', 1262, 394, 80, -5, '#ffd0e0'), icon('heart', 1372, 388, 80, 5, '#d8cdf5'), coin(1484, 392, 80), p(g.tr(M.rPrize), 1250, 484, 490), p(g.tr(M.rDust), 1250, 626, 490), p(g.tr(M.rDark), 1250, 768, 490));
  const turn = (on: boolean): void => { one.classList.toggle('off', on); two.classList.toggle('off', !on); g.snd.sfx('page', { rate: on ? 1.05 : 0.95 }); label(on); }, more = btn(g.tr(M.rMore), () => turn(two.classList.contains('off')), { seed: 5, paper: true, fill: '#ffe9a8', cls: 'flipover' }), label = (on: boolean): void => { more.querySelector('.tx')!.replaceChildren(lettering(g.tr(on ? M.rules : M.rMore), 5)); };
  w.page.append(one, two, h('div.feet', null, more, btn(g.tr(M.got), () => { g.snd.sfx('ui_back'); w.close(); }, { seed: 9, fill: PINK, edge: INK, go: 'back', cls: 'big.end' })));
  const cur = w.page.querySelector<HTMLElement>('.lamp.now'); if (cur) cur.prepend(h('span.loop', { html: svg(580, 92, swash(580, 92, { seed: 4, fill: '#ffd873', edge: '#ffd873', dry: 11, run: 0.22 })) })); g.snd.sfx('page'); return w.done;
}
const bulbLine = (dead: boolean): string => line([[38, 72, 5], [36, 60, 5], [21, 44, 5.5], [24, 21, 6], [44, 8, 6], [69, 13, 6], [79, 34, 6], [68, 56, 5.5], [62, 70, 5]], INK, 1) + line([[36, 74, 5], [62, 72, 6]], INK, 2) + line([[38, 83, 5], [62, 81, 6]], INK, 3) + line([[42, 60, 3], [38, 42, 3.4], [48, 50, 3], [56, 40, 3.4], [56, 60, 3]], dead ? '#8d84ab' : '#c25a12', 4);
const lipsMark = (): string => `<path d="M4 50C20 30 38 24 50 34C62 24 80 30 96 50C80 78 62 84 50 84C38 84 20 78 4 50Z" fill="#d8679f"/>` + line([[8, 51, 3], [30, 48, 7], [50, 54, 7], [70, 48, 7], [92, 51, 3]], '#4a3d66', 2);
